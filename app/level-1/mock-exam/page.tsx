"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Play, RefreshCw } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumb";
import ProgressBar from "../../components/ProgressBar";
import PianoKeyboard from "../../components/PianoKeyboard";
import { playInterval, playChordQuality, playNoteSequence, playRhythm } from "../../lib/audio";
import { LEVEL_1, type Interval, type Triad } from "../../lib/levels";
import {
  randomPattern,
  patternToBeatTimes,
  patternTotalDuration,
} from "../../lib/rhythm-patterns";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Mock exam" },
];

const INTERVAL_QS = 5;
const CHORD_QS = 4;
const RHYTHM_QS = 3;
const PLAYBACK_QS = 3;
const TOLERANCE_MS = 300;

type Section = "intro" | "intervals" | "chords" | "clapback" | "playback" | "done";

const PENTASCALES: Record<string, number[]> = {
  C: [60, 62, 64, 65, 67],
  G: [67, 69, 71, 72, 74],
  Am: [69, 71, 72, 74, 76],
};
const PIANO_RANGES: Record<string, [number, number]> = {
  C: [60, 72], G: [67, 79], Am: [67, 79],
};

function rnd<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

function generateMelody(scale: number[]): number[] {
  const asc = Math.random() > 0.5 ? [...scale] : [...scale].reverse();
  const seg = asc.slice(0, 4);
  const ri = Math.floor(Math.random() * 3);
  const mel = [...seg];
  mel.splice(ri + 1, 0, mel[ri]);
  return mel.slice(0, 5);
}

function scoreTaps(expected: number[], actual: number[]): number {
  let hits = 0;
  const used = new Set<number>();
  for (const exp of expected) {
    for (let i = 0; i < actual.length; i++) {
      if (used.has(i)) continue;
      if (Math.abs(actual[i] - exp) * 1000 <= TOLERANCE_MS) { hits++; used.add(i); break; }
    }
  }
  return hits;
}

export default function MockExamPage() {
  const router = useRouter();

  const [section, setSection] = useState<Section>("intro");
  const [qIndex, setQIndex] = useState(0);

  // Scores
  const [intervalScore, setIntervalScore] = useState(0);
  const [chordScore, setChordScore] = useState(0);
  const [clapScore, setClapScore] = useState(0);
  const [clapPossible, setClapPossible] = useState(0);
  const [playbackScore, setPlaybackScore] = useState(0);

  // Interval state
  const [ivTarget, setIvTarget] = useState<Interval>(() => rnd(LEVEL_1.intervals));
  const [ivSelected, setIvSelected] = useState<string | null>(null);
  const [ivPhase, setIvPhase] = useState<"idle"|"played"|"correct"|"wrong">("idle");
  const [ivDescending, setIvDescending] = useState(() => Math.random() > 0.5);
  const [ivSlower, setIvSlower] = useState(false);

  // Chord state
  const [chordTarget, setChordTarget] = useState<Triad>(() => rnd(LEVEL_1.triads));
  const [chordSelected, setChordSelected] = useState<"major"|"minor"|null>(null);
  const [chordPhase, setChordPhase] = useState<"idle"|"played"|"correct"|"wrong">("idle");

  // Clapback state
  const [clapPattern, setClapPattern] = useState(() => randomPattern());
  const [clapPhase, setClapPhase] = useState<"idle"|"listening"|"ready"|"tapping"|"result">("idle");
  const [taps, setTaps] = useState<number[]>([]);
  const [tapScore, setTapScore] = useState<number | null>(null);
  const tapStartRef = useRef<number | null>(null);
  const clapExpected = patternToBeatTimes(clapPattern);
  const clapDur = patternTotalDuration(clapPattern);

  // Playback state
  const [pbKey, setPbKey] = useState("C");
  const [pbMelody, setPbMelody] = useState<number[]>(() => generateMelody(PENTASCALES["C"]));
  const [pbPlayed, setPbPlayed] = useState<number[]>([]);
  const [pbPhase, setPbPhase] = useState<"idle"|"played"|"answering"|"correct"|"wrong">("idle");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && clapPhase === "tapping") {
        e.preventDefault();
        if (tapStartRef.current !== null)
          setTaps((p) => [...p, performance.now() / 1000 - tapStartRef.current!]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clapPhase]);

  useEffect(() => {
    if (clapPhase !== "result") return;
    const hits = scoreTaps(clapExpected, taps);
    setTapScore(hits);
    setClapScore((s) => s + hits);
    setClapPossible((p) => p + clapExpected.length);
  }, [clapPhase]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Section starters ----
  function startIntervals() { setSection("intervals"); setQIndex(0); setIvTarget(rnd(LEVEL_1.intervals)); setIvSelected(null); setIvPhase("idle"); setIvDescending(Math.random() > 0.5); }
  function startChords() { setSection("chords"); setQIndex(0); setChordTarget(rnd(LEVEL_1.triads)); setChordSelected(null); setChordPhase("idle"); }
  function startClapback() { setSection("clapback"); setQIndex(0); setClapPattern(randomPattern()); setClapPhase("idle"); }
  function startPlayback() { setSection("playback"); setQIndex(0); const k = rnd(Object.keys(PENTASCALES)); setPbKey(k); setPbMelody(generateMelody(PENTASCALES[k])); setPbPhase("idle"); setPbPlayed([]); }

  function finishExam(finalPb: number) {
    sessionStorage.setItem("cadently_mock_result", JSON.stringify({ intervalScore, chordScore, clapScore, clapPossible, playbackScore: finalPb }));
    router.push("/level-1/mock-exam/results");
  }

  // ---- Interval handlers ----
  const playIv = useCallback(async () => {
    await playInterval(ivTarget.semitones, 60, ivSlower ? 2 : 1, ivDescending);
    setIvPhase((p) => (p === "idle" ? "played" : p));
  }, [ivTarget, ivSlower, ivDescending]);

  function submitInterval() {
    if (!ivSelected || ivPhase === "correct" || ivPhase === "wrong") return;
    const ok = ivSelected === ivTarget.id;
    if (ok) setIntervalScore((s) => s + 1);
    setIvPhase(ok ? "correct" : "wrong");
    setTimeout(() => {
      if (qIndex + 1 >= INTERVAL_QS) { startChords(); }
      else { setQIndex((i) => i + 1); setIvTarget(rnd(LEVEL_1.intervals)); setIvSelected(null); setIvPhase("idle"); setIvDescending(Math.random() > 0.5); setIvSlower(false); }
    }, 1500);
  }

  // ---- Chord handlers ----
  const playChord = useCallback(async () => {
    await playChordQuality(chordTarget.midi);
    setChordPhase((p) => (p === "idle" ? "played" : p));
  }, [chordTarget]);

  function submitChord() {
    if (!chordSelected || chordPhase === "correct" || chordPhase === "wrong") return;
    const ok = chordSelected === chordTarget.quality;
    if (ok) setChordScore((s) => s + 1);
    setChordPhase(ok ? "correct" : "wrong");
    setTimeout(() => {
      if (qIndex + 1 >= CHORD_QS) { startClapback(); }
      else { setQIndex((i) => i + 1); setChordTarget(rnd(LEVEL_1.triads)); setChordSelected(null); setChordPhase("idle"); }
    }, 1500);
  }

  // ---- Clapback handlers ----
  async function playClapback() {
    setClapPhase("listening"); setTaps([]); setTapScore(null);
    await playRhythm(clapExpected);
    setTimeout(async () => {
      await playRhythm(clapExpected);
      setTimeout(() => setClapPhase("ready"), clapDur * 1000 + 300);
    }, clapDur * 1000 + 400);
  }
  function startClapTapping() { tapStartRef.current = performance.now() / 1000; setTaps([]); setClapPhase("tapping"); setTimeout(() => setClapPhase((p) => (p === "tapping" ? "result" : p)), clapDur * 1000 + 600); }
  function tapBtn() { if (clapPhase === "tapping" && tapStartRef.current !== null) setTaps((p) => [...p, performance.now() / 1000 - tapStartRef.current!]); }
  function nextClapRound() {
    if (qIndex + 1 >= RHYTHM_QS) { startPlayback(); }
    else { setQIndex((i) => i + 1); setClapPattern(randomPattern()); setClapPhase("idle"); setTaps([]); setTapScore(null); }
  }

  // ---- Playback handlers ----
  async function playMelody() { await playNoteSequence(pbMelody, 72); setPbPhase("played"); }
  function handlePbNote(midi: number) {
    if (pbPhase !== "played" && pbPhase !== "answering") return;
    setPbPhase("answering");
    setPbPlayed((prev) => {
      const next = [...prev, midi];
      if (next.length === pbMelody.length) {
        const ok = next.every((n, i) => n === pbMelody[i]);
        if (ok) setPlaybackScore((s) => {
          const ns = s + 1;
          if (qIndex + 1 >= PLAYBACK_QS) { setPbPhase("correct"); setTimeout(() => finishExam(ns), 1500); }
          return ns;
        });
        else { setPbPhase("wrong"); }
        if (!ok) {
          if (qIndex + 1 >= PLAYBACK_QS) setTimeout(() => finishExam(playbackScore), 1500);
          else setTimeout(() => { setQIndex((i) => i + 1); const k = rnd(Object.keys(PENTASCALES)); setPbKey(k); setPbMelody(generateMelody(PENTASCALES[k])); setPbPhase("idle"); setPbPlayed([]); }, 1500);
        } else if (qIndex + 1 < PLAYBACK_QS) {
          setTimeout(() => { setQIndex((i) => i + 1); const k = rnd(Object.keys(PENTASCALES)); setPbKey(k); setPbMelody(generateMelody(PENTASCALES[k])); setPbPhase("idle"); setPbPlayed([]); }, 1500);
        }
      }
      return next;
    });
  }

  const [pbRangeFrom, pbRangeTo] = PIANO_RANGES[pbKey];

  // ---- Intro ----
  if (section === "intro") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <h1 className="text-2xl font-medium text-navy">Mock exam</h1>
        <p className="text-steel mt-1 mb-8">A run-through of all ear test sections in sequence.</p>
        <div className="flex flex-col gap-3 mb-8">
          {[
            { label: "Section 1 — Interval identification", sub: `${INTERVAL_QS} questions · minor 3rd or major 3rd, ascending/descending` },
            { label: "Section 2 — Chord quality", sub: `${CHORD_QS} questions · major or minor tonic triad` },
            { label: "Section 3 — Clapback", sub: `${RHYTHM_QS} rhythms · 3/4 and 4/4` },
            { label: "Section 4 — Melodic playback", sub: `${PLAYBACK_QS} melodies · C, G major or A minor` },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-teal rounded-xl p-4">
              <p className="font-medium text-navy text-sm">{s.label}</p>
              <p className="text-xs text-steel mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
        <button onClick={startIntervals} className="px-6 py-3 bg-steel text-white font-medium rounded-xl hover:opacity-90 transition-opacity">
          Begin exam
        </button>
      </div>
    );
  }

  // ---- Intervals ----
  if (section === "intervals") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xs text-steel uppercase tracking-wide mb-1">Section 1 of 4 — Interval identification</p>
            <h1 className="text-xl font-medium text-navy">Listen and identify the interval</h1>
          </div>
          <span className="text-sm text-steel shrink-0 mt-1">{qIndex + 1} / {INTERVAL_QS}</span>
        </div>
        <div className="mt-3 mb-6"><ProgressBar percent={(qIndex / INTERVAL_QS) * 100} /></div>
        <div className="bg-mint border border-teal rounded-xl p-6 flex flex-col items-center gap-3 mb-5">
          <button onClick={playIv} className="w-14 h-14 rounded-full bg-steel text-white flex items-center justify-center hover:opacity-90 active:scale-95">
            <Play size={22} fill="white" />
          </button>
          <p className="text-sm text-steel">
            {ivPhase === "idle" ? "Press play to hear the interval" : `Played melodically — ${ivDescending ? "descending" : "ascending"}`}
          </p>
          {ivPhase !== "idle" && (
            <div className="flex gap-4 text-xs text-steel">
              <button onClick={playIv} className="flex items-center gap-1 hover:text-navy"><RefreshCw size={11} />Replay</button>
              <button onClick={() => { setIvSlower(true); playIv(); }} className="hover:text-navy">Slower</button>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {LEVEL_1.intervals.map((iv) => {
            const isSel = ivSelected === iv.id;
            const isTgt = iv.id === ivTarget.id;
            let cls = "py-4 px-4 rounded-xl border text-sm font-medium transition-colors ";
            if (ivPhase === "correct" && isTgt) cls += "bg-green-100 border-green-600 text-green-800";
            else if (ivPhase === "wrong" && isSel) cls += "bg-red-100 border-red-500 text-red-800";
            else if (ivPhase === "wrong" && isTgt) cls += "bg-green-100 border-green-600 text-green-800";
            else if (isSel) cls += "bg-steel border-navy text-white";
            else cls += "bg-white border-teal text-navy hover:border-steel cursor-pointer";
            return (
              <button key={iv.id} onClick={() => { if (ivPhase === "correct" || ivPhase === "wrong") return; setIvSelected(iv.id); if (ivPhase === "idle") setIvPhase("played"); }} className={cls}>
                {iv.label}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={() => { if (qIndex + 1 >= INTERVAL_QS) startChords(); else { setQIndex((i) => i + 1); setIvTarget(rnd(LEVEL_1.intervals)); setIvSelected(null); setIvPhase("idle"); setIvDescending(Math.random() > 0.5); }}} disabled={ivPhase === "correct" || ivPhase === "wrong"} className="px-4 py-2 text-sm font-medium border border-teal text-steel rounded-lg hover:border-steel disabled:opacity-40">Skip</button>
          <button onClick={submitInterval} disabled={!ivSelected || ivPhase === "correct" || ivPhase === "wrong"} className="px-4 py-2 text-sm font-medium bg-steel text-white rounded-lg hover:opacity-90 disabled:opacity-40">Submit</button>
        </div>
      </div>
    );
  }

  // ---- Chord quality ----
  if (section === "chords") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xs text-steel uppercase tracking-wide mb-1">Section 2 of 4 — Chord quality</p>
            <h1 className="text-xl font-medium text-navy">Is the chord major or minor?</h1>
          </div>
          <span className="text-sm text-steel shrink-0 mt-1">{qIndex + 1} / {CHORD_QS}</span>
        </div>
        <div className="mt-3 mb-6"><ProgressBar percent={(qIndex / CHORD_QS) * 100} /></div>
        <div className="bg-mint border border-teal rounded-xl p-6 flex flex-col items-center gap-3 mb-5">
          <button onClick={playChord} className="w-14 h-14 rounded-full bg-steel text-white flex items-center justify-center hover:opacity-90 active:scale-95">
            <Play size={22} fill="white" />
          </button>
          <p className="text-sm text-steel">
            {chordPhase === "idle" ? "Press play to hear the chord" : "Played broken, then solid — root position"}
          </p>
          {chordPhase !== "idle" && <button onClick={playChord} className="flex items-center gap-1 text-xs text-steel hover:text-navy"><RefreshCw size={11} />Replay</button>}
          {(chordPhase === "correct" || chordPhase === "wrong") && (
            <p className={`text-sm font-medium ${chordPhase === "correct" ? "text-green-700" : "text-red-600"}`}>
              {chordPhase === "correct" ? `Correct — ${chordTarget.quality}` : `It was ${chordTarget.quality}`}
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {(["major", "minor"] as const).map((q) => {
            const isSel = chordSelected === q;
            const isTgt = q === chordTarget.quality;
            let cls = "py-5 rounded-xl border text-base font-medium transition-colors ";
            if (chordPhase === "correct" && isTgt) cls += "bg-green-100 border-green-600 text-green-800";
            else if (chordPhase === "wrong" && isSel) cls += "bg-red-100 border-red-500 text-red-800";
            else if (chordPhase === "wrong" && isTgt) cls += "bg-green-100 border-green-600 text-green-800";
            else if (isSel) cls += "bg-steel border-navy text-white";
            else cls += "bg-white border-teal text-navy hover:border-steel cursor-pointer";
            return (
              <button key={q} onClick={() => { if (chordPhase === "correct" || chordPhase === "wrong") return; setChordSelected(q); if (chordPhase === "idle") setChordPhase("played"); }} className={cls}>
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={() => { if (qIndex + 1 >= CHORD_QS) startClapback(); else { setQIndex((i) => i + 1); setChordTarget(rnd(LEVEL_1.triads)); setChordSelected(null); setChordPhase("idle"); }}} disabled={chordPhase === "correct" || chordPhase === "wrong"} className="px-4 py-2 text-sm font-medium border border-teal text-steel rounded-lg hover:border-steel disabled:opacity-40">Skip</button>
          <button onClick={submitChord} disabled={!chordSelected || chordPhase === "correct" || chordPhase === "wrong"} className="px-4 py-2 text-sm font-medium bg-steel text-white rounded-lg hover:opacity-90 disabled:opacity-40">Submit</button>
        </div>
      </div>
    );
  }

  // ---- Clapback ----
  if (section === "clapback") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xs text-steel uppercase tracking-wide mb-1">Section 3 of 4 — Clapback</p>
            <h1 className="text-xl font-medium text-navy">Listen and clap it back</h1>
          </div>
          <span className="text-sm text-steel shrink-0 mt-1">{qIndex + 1} / {RHYTHM_QS}</span>
        </div>
        <div className="mt-3 mb-6"><ProgressBar percent={(qIndex / RHYTHM_QS) * 100} /></div>
        <div className="bg-mint border border-teal rounded-xl p-5 mb-5">
          <p className="text-xs font-medium text-steel uppercase tracking-wide mb-3">{clapPattern.timeSignature} — {clapPattern.bpm} bpm</p>
          <div className="flex items-end gap-1.5">
            {clapPattern.beats.map((beat, i) => (
              <div key={i} className={`flex items-center justify-center rounded text-base select-none ${beat.isRest ? "border border-dashed border-teal text-teal" : "bg-steel text-white"}`} style={{ width: `${beat.duration * 44}px`, height: "40px", minWidth: "20px" }}>
                {beat.label}
              </div>
            ))}
          </div>
        </div>
        {clapPhase === "idle" && <div className="flex justify-center"><button onClick={playClapback} className="flex items-center gap-2 px-6 py-3 bg-steel text-white font-medium rounded-xl hover:opacity-90"><Play size={18} fill="white" />Listen (plays twice)</button></div>}
        {clapPhase === "listening" && <p className="text-center text-steel text-sm py-4">Listening…</p>}
        {clapPhase === "ready" && <div className="flex justify-center"><button onClick={startClapTapping} className="px-6 py-3 bg-navy text-white font-medium rounded-xl hover:opacity-90">Start clapping</button></div>}
        {clapPhase === "tapping" && (
          <div className="flex flex-col items-center gap-3">
            <button onPointerDown={tapBtn} className="w-20 h-20 rounded-full bg-steel text-white text-sm font-medium flex items-center justify-center active:scale-95 select-none">Tap!</button>
            <p className="text-xs text-steel">{taps.length} tap{taps.length !== 1 ? "s" : ""} · spacebar works too</p>
          </div>
        )}
        {clapPhase === "result" && tapScore !== null && (
          <div className="bg-white border border-teal rounded-xl p-5 text-center">
            <p className="text-2xl font-medium text-navy mb-1">{tapScore} / {clapExpected.length} beats</p>
            <button onClick={nextClapRound} className="mt-3 px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90">
              {qIndex + 1 >= RHYTHM_QS ? "Next section" : "Next rhythm"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---- Playback ----
  if (section === "playback") {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-xs text-steel uppercase tracking-wide mb-1">Section 4 of 4 — Melodic playback</p>
            <h1 className="text-xl font-medium text-navy">Listen, then play it back</h1>
          </div>
          <span className="text-sm text-steel shrink-0 mt-1">{qIndex + 1} / {PLAYBACK_QS}</span>
        </div>
        <div className="mt-3 mb-6"><ProgressBar percent={(qIndex / PLAYBACK_QS) * 100} /></div>
        <div className="bg-mint border border-teal rounded-xl p-5 flex flex-col items-center gap-3 mb-5">
          <button onClick={playMelody} className="w-12 h-12 rounded-full bg-steel text-white flex items-center justify-center hover:opacity-90 active:scale-95">
            <Play size={20} fill="white" />
          </button>
          <p className="text-sm text-steel">
            {pbPhase === "idle" ? "Press play to hear the melody" : pbPhase === "answering" ? `${pbPlayed.length} / ${pbMelody.length} notes…` : pbPhase === "correct" ? "Correct!" : pbPhase === "wrong" ? "Not quite." : `${pbKey === "Am" ? "A minor" : pbKey + " major"} — play it back`}
          </p>
          {pbPhase !== "idle" && pbPhase !== "correct" && pbPhase !== "wrong" && (
            <button onClick={playMelody} className="flex items-center gap-1 text-xs text-steel hover:text-navy"><RefreshCw size={11} />Replay</button>
          )}
        </div>
        <div className="bg-white border border-teal rounded-xl p-4 overflow-x-auto">
          <PianoKeyboard from={pbRangeFrom} to={pbRangeTo} onNote={handlePbNote} correct={pbPhase === "correct" ? new Set(pbMelody) : new Set()} wrong={pbPhase === "wrong" ? new Set(pbPlayed) : new Set()} />
        </div>
      </div>
    );
  }

  return null;
}
