"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Play, RefreshCw } from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import ProgressBar from "../../../components/ProgressBar";
import { playRhythm, playCountIn } from "../../../lib/audio";
import { saveProgress } from "../../../lib/progress";
import {
  randomPattern,
  patternToBeatTimes,
  patternTotalDuration,
  type RhythmPattern,
} from "../../../lib/rhythm-patterns";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Ear tests", href: "/level-1/ear-tests" },
  { label: "Clapback" },
];

const TOTAL_ROUNDS = 6;
const TOLERANCE_MS = 250;

type RoundPhase = "idle" | "listening" | "ready" | "counting" | "tapping" | "result";

function scoreTaps(expected: number[], actual: number[]): number {
  let hits = 0;
  const used = new Set<number>();
  for (const exp of expected) {
    for (let i = 0; i < actual.length; i++) {
      if (used.has(i)) continue;
      if (Math.abs(actual[i] - exp) * 1000 <= TOLERANCE_MS) {
        hits++;
        used.add(i);
        break;
      }
    }
  }
  return hits;
}

function beatsPerMeasure(timeSignature: string): number {
  return parseInt(timeSignature.split("/")[0], 10);
}

export default function ClapbackPage() {
  const [round, setRound] = useState(1);
  const [pattern, setPattern] = useState<RhythmPattern>(() => randomPattern());
  const [phase, setPhase] = useState<RoundPhase>("idle");
  const [beatNum, setBeatNum] = useState(0);
  const [taps, setTaps] = useState<number[]>([]);
  const [roundScore, setRoundScore] = useState<number | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [totalPossible, setTotalPossible] = useState(0);
  const [done, setDone] = useState(false);

  const tapStartRef = useRef<number | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const beatTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const expectedTimes = patternToBeatTimes(pattern);
  const totalDur = patternTotalDuration(pattern);
  const beatDurMs = (60 / pattern.bpm) * 1000;
  const countInBeats = beatsPerMeasure(pattern.timeSignature);

  const handlePlay = useCallback(async () => {
    setPhase("listening");
    setTaps([]);
    setRoundScore(null);
    const stop = await playRhythm(expectedTimes);
    stopRef.current = stop;
    // Play it a second time after a short gap
    setTimeout(async () => {
      const stop2 = await playRhythm(expectedTimes);
      stopRef.current = stop2;
      setTimeout(() => {
        setPhase("ready");
      }, totalDur * 1000 + 300);
    }, totalDur * 1000 + 400);
  }, [expectedTimes, totalDur]);

  const startCountIn = useCallback(async () => {
    setPhase("counting");
    setBeatNum(1);
    setTaps([]);

    beatTimersRef.current.forEach(clearTimeout);
    beatTimersRef.current = [];

    // Schedule beat indicator updates
    for (let i = 2; i <= countInBeats; i++) {
      const t = setTimeout(() => setBeatNum(i), (i - 1) * beatDurMs);
      beatTimersRef.current.push(t);
    }

    const countInMs = await playCountIn(pattern.bpm, countInBeats);

    const startTimer = setTimeout(() => {
      tapStartRef.current = performance.now() / 1000;
      setBeatNum(0);
      setPhase("tapping");

      const endTimer = setTimeout(() => {
        setPhase((p) => (p === "tapping" ? "result" : p));
      }, totalDur * 1000 + 600);
      beatTimersRef.current.push(endTimer);
    }, countInMs);

    beatTimersRef.current.push(startTimer);
  }, [pattern.bpm, countInBeats, beatDurMs, totalDur]);

  const handleTap = useCallback(() => {
    if (phase !== "tapping" || tapStartRef.current === null) return;
    setTaps((prev) => [...prev, performance.now() / 1000 - tapStartRef.current!]);
  }, [phase]);

  useEffect(() => {
    if (phase !== "result") return;
    const hits = scoreTaps(expectedTimes, taps);
    const possible = expectedTimes.length;
    setRoundScore(hits);
    setTotalScore((s) => s + hits);
    setTotalPossible((p) => p + possible);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") { e.preventDefault(); handleTap(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleTap]);

  useEffect(() => {
    return () => beatTimersRef.current.forEach(clearTimeout);
  }, []);

  function nextRound() {
    if (round >= TOTAL_ROUNDS) {
      const pct = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;
      saveProgress({ clapback: pct });
      setDone(true);
      return;
    }
    setRound((r) => r + 1);
    setPattern(randomPattern());
    setPhase("idle");
    setTaps([]);
    setRoundScore(null);
    setBeatNum(0);
  }

  const progressPct = ((round - 1) / TOTAL_ROUNDS) * 100;

  if (done) {
    const pct = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="bg-white border border-teal rounded-xl p-8 text-center">
          <p className="text-4xl font-medium text-navy mb-2">{totalScore} / {totalPossible}</p>
          <p className="text-steel mb-6">
            {pct >= 80 ? "Great timing!" : pct >= 50 ? "Keep working on your rhythm." : "Practise clapping along with music daily."}
          </p>
          <ProgressBar percent={pct} />
          <button
            onClick={() => { setRound(1); setPattern(randomPattern()); setPhase("idle"); setTaps([]); setRoundScore(null); setTotalScore(0); setTotalPossible(0); setDone(false); }}
            className="mt-6 px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />

      <div className="flex items-start justify-between mb-2">
        <div>
          <h1 className="text-2xl font-medium text-navy">Clapback</h1>
          <p className="text-steel mt-1">Listen to the rhythm twice, then clap it back.</p>
        </div>
        <span className="text-sm text-steel shrink-0 mt-1">Round {round} / {TOTAL_ROUNDS}</span>
      </div>

      <div className="mt-3 mb-8">
        <ProgressBar percent={progressPct} />
      </div>

      {/* Time signature info — shown until tapping starts */}
      {phase !== "tapping" && phase !== "result" && (
        <div className="bg-mint border border-teal rounded-xl px-5 py-4 mb-6 flex items-center justify-between">
          <span className="text-sm text-steel">Time signature</span>
          <span className="text-lg font-medium text-navy">{pattern.timeSignature}</span>
        </div>
      )}

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handlePlay}
            className="flex items-center gap-2 px-6 py-3 bg-steel text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            <Play size={18} fill="white" />
            Listen (plays twice)
          </button>
          <p className="text-xs text-steel">You will not see the rhythm — only hear it</p>
        </div>
      )}

      {phase === "listening" && (
        <p className="text-center text-steel text-sm py-4">Listening — the rhythm will play twice…</p>
      )}

      {phase === "ready" && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-steel mb-1">Ready? You&apos;ll hear a count-in, then clap it back.</p>
          <button
            onClick={startCountIn}
            className="px-6 py-3 bg-navy text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            Start clapping
          </button>
          <button onClick={handlePlay} className="flex items-center gap-1 text-xs text-steel hover:text-navy">
            <RefreshCw size={12} /> Listen again
          </button>
        </div>
      )}

      {phase === "counting" && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-steel">Count-in…</p>
          <div className="flex gap-3">
            {Array.from({ length: countInBeats }, (_, i) => i + 1).map((b) => (
              <div
                key={b}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-75 ${
                  beatNum === b
                    ? b === 1
                      ? "bg-navy text-white scale-125"
                      : "bg-steel text-white scale-110"
                    : beatNum > b
                    ? "bg-teal text-steel"
                    : "bg-white border border-teal text-steel"
                }`}
              >
                {b}
              </div>
            ))}
          </div>
          <p className="text-xs text-steel">Get ready to clap after the count-in</p>
        </div>
      )}

      {phase === "tapping" && (
        <div className="flex flex-col items-center gap-3">
          <button
            onPointerDown={handleTap}
            className="w-28 h-28 rounded-full bg-steel text-white text-sm font-medium flex items-center justify-center active:scale-95 transition-transform select-none shadow-lg"
          >
            Clap!
          </button>
          <p className="text-xs text-steel">{taps.length} tap{taps.length !== 1 ? "s" : ""} recorded · or press spacebar</p>
        </div>
      )}

      {phase === "result" && roundScore !== null && (
        <div className="bg-white border border-teal rounded-xl p-6 text-center">
          <p className="text-2xl font-medium text-navy mb-1">
            {roundScore} / {expectedTimes.length} beats
          </p>
          <p className="text-sm text-steel mb-4">
            {roundScore === expectedTimes.length
              ? "Perfect!"
              : roundScore >= Math.ceil(expectedTimes.length * 0.7)
              ? "Good — a few beats off."
              : "Keep practising your timing."}
          </p>
          <button
            onClick={nextRound}
            className="px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
          >
            {round >= TOTAL_ROUNDS ? "See results" : "Next rhythm"}
          </button>
        </div>
      )}
    </div>
  );
}
