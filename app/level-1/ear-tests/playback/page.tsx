"use client";

import { useState, useCallback } from "react";
import { Play, RefreshCw, Check, X } from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import ProgressBar from "../../../components/ProgressBar";
import PianoKeyboard from "../../../components/PianoKeyboard";
import { playNoteSequence, playNote } from "../../../lib/audio";
import { saveProgress } from "../../../lib/progress";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Ear tests", href: "/level-1/ear-tests" },
  { label: "Playback" },
];

// RCM Level 1: C major, G major, A minor — first five notes
// Beginning note: tonic or dominant
const PENTASCALES: Record<string, number[]> = {
  C: [60, 62, 64, 65, 67],   // C D E F G
  G: [67, 69, 71, 72, 74],   // G A B C D
  Am: [69, 71, 72, 74, 76],  // A B C D E
};

const KEY_LABELS: Record<string, string> = {
  C: "C major",
  G: "G major",
  Am: "A minor",
};

// Piano display ranges — wide enough for context
const PIANO_RANGES: Record<string, [number, number]> = {
  C: [60, 72],
  G: [67, 79],
  Am: [67, 79],
};

const TOTAL_ROUNDS = 6;

function generateMelody(scale: number[]): number[] {
  // Stepwise, one direction, includes a repeated note, 5 notes
  const ascending = Math.random() > 0.5;
  const notes = ascending ? [...scale] : [...scale].reverse();
  // Start on tonic (index 0) or dominant (index 4 ascending / 0 descending)
  const repeatAt = Math.floor(Math.random() * 3);
  const mel = [...notes.slice(0, 4)];
  mel.splice(repeatAt + 1, 0, mel[repeatAt]);
  return mel.slice(0, 5);
}

type Phase = "idle" | "played" | "answering" | "correct" | "wrong";

export default function PlaybackPage() {
  const [round, setRound] = useState(1);
  const [key, setKey] = useState<string>("C");
  const [melody, setMelody] = useState<number[]>(() => generateMelody(PENTASCALES["C"]));
  const [phase, setPhase] = useState<Phase>("idle");
  const [played, setPlayed] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const handlePlay = useCallback(async () => {
    await playNoteSequence(melody, 72);
    setPhase("played");
  }, [melody]);

  const handleNote = useCallback(
    (midi: number) => {
      if (phase !== "played" && phase !== "answering") return;
      setPhase("answering");
      setPlayed((prev) => {
        const next = [...prev, midi];
        if (next.length === melody.length) {
          const ok = next.every((n, i) => n === melody[i]);
          if (ok) setScore((s) => s + 1);
          setPhase(ok ? "correct" : "wrong");
          setTimeout(() => nextRound(), 1600);
        }
        return next;
      });
    },
    [phase, melody], // eslint-disable-line react-hooks/exhaustive-deps
  );

  function nextRound() {
    if (round >= TOTAL_ROUNDS) {
      saveProgress({ playback: Math.round((score / TOTAL_ROUNDS) * 100) });
      setDone(true);
      return;
    }
    const keys = Object.keys(PENTASCALES);
    const newKey = keys[Math.floor(Math.random() * keys.length)];
    setRound((r) => r + 1);
    setKey(newKey);
    setMelody(generateMelody(PENTASCALES[newKey]));
    setPhase("idle");
    setPlayed([]);
  }

  // Preview individual notes when hovering isn't enough — let them click
  const handlePreviewNote = useCallback(async (midi: number) => {
    if (phase === "idle") await playNote(midi);
  }, [phase]);

  const progressPct = ((round - 1) / TOTAL_ROUNDS) * 100;
  const [rangeFrom, rangeTo] = PIANO_RANGES[key];

  if (done) {
    const pct = Math.round((score / TOTAL_ROUNDS) * 100);
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="bg-white border border-teal rounded-xl p-8 text-center">
          <p className="text-4xl font-medium text-navy mb-2">{score} / {TOTAL_ROUNDS}</p>
          <p className="text-steel mb-6">
            {pct >= 80 ? "Excellent ear!" : pct >= 50 ? "Good — keep listening carefully." : "Try humming the notes as you listen."}
          </p>
          <ProgressBar percent={pct} />
          <button
            onClick={() => { setRound(1); setKey("C"); setMelody(generateMelody(PENTASCALES["C"])); setPhase("idle"); setPlayed([]); setScore(0); setDone(false); }}
            className="mt-6 px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const correctSet = phase === "correct" ? new Set(melody) : new Set<number>();
  const wrongSet = phase === "wrong" ? new Set(played) : new Set<number>();

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />

      <div className="flex items-start justify-between mb-2">
        <div>
          <h1 className="text-2xl font-medium text-navy">Playback</h1>
          <p className="text-steel mt-1">Listen to the melody, then play it back.</p>
        </div>
        <span className="text-sm text-steel shrink-0 mt-1">Round {round} / {TOTAL_ROUNDS}</span>
      </div>

      <div className="mt-3 mb-8">
        <ProgressBar percent={progressPct} />
      </div>

      <div className="bg-mint border border-teal rounded-xl p-6 mb-6 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlay}
            className="w-14 h-14 rounded-full bg-steel text-white flex items-center justify-center hover:opacity-90 transition-opacity active:scale-95"
          >
            <Play size={22} fill="white" />
          </button>
          {phase !== "idle" && (
            <button onClick={handlePlay} className="flex items-center gap-1 text-xs text-steel hover:text-navy transition-colors">
              <RefreshCw size={12} /> Replay
            </button>
          )}
        </div>
        <p className="text-sm text-steel text-center">
          {phase === "idle"
            ? "Press play to hear the melody"
            : phase === "answering"
            ? `${played.length} / ${melody.length} notes — keep going`
            : phase === "correct"
            ? "Correct!"
            : phase === "wrong"
            ? "Not quite — listen again next round"
            : `${KEY_LABELS[key]} — 5 notes`}
        </p>
        {(phase === "correct" || phase === "wrong") && (
          phase === "correct"
            ? <Check size={18} className="text-green-600" />
            : <X size={18} className="text-red-500" />
        )}
      </div>

      <p className="text-xs font-medium text-steel uppercase tracking-wide mb-3">
        {KEY_LABELS[key]} · play it back
      </p>

      <div className="bg-white border border-teal rounded-xl p-4 overflow-x-auto">
        <PianoKeyboard
          from={rangeFrom}
          to={rangeTo}
          onNote={phase === "idle" ? handlePreviewNote : handleNote}
          correct={correctSet}
          wrong={wrongSet}
        />
      </div>

      <p className="text-xs text-steel mt-3 text-center">
        {phase === "played" || phase === "answering"
          ? "Click keys to play the melody back"
          : phase === "idle"
          ? "Listen first, then play it back"
          : ""}
      </p>

      <div className="flex justify-between items-center mt-6">
        <p className="text-sm text-steel">
          Score: <span className="text-navy font-medium">{score} / {Math.max(round - 1, 0)}</span>
        </p>
      </div>
    </div>
  );
}
