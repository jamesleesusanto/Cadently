"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Breadcrumb from "../../components/Breadcrumb";
import ProgressBar from "../../components/ProgressBar";
import { playCountIn } from "../../lib/audio";
import { saveProgress } from "../../lib/progress";
import {
  SIGHT_READING_PATTERNS,
  randomPattern,
  patternToBeatTimes,
  patternTotalDuration,
  type RhythmPattern,
} from "../../lib/rhythm-patterns";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Sight reading" },
];

const TOTAL_ROUNDS = 5;
const TOLERANCE_MS = 300;

// All sight-reading patterns are 4/4, so count-in is always 4 beats
const COUNT_IN_BEATS = 4;

type Phase = "idle" | "counting" | "clapping" | "result";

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

export default function SightReadingPage() {
  const [round, setRound] = useState(1);
  const [pattern, setPattern] = useState<RhythmPattern>(() =>
    randomPattern(SIGHT_READING_PATTERNS),
  );
  const [phase, setPhase] = useState<Phase>("idle");
  const [beatNum, setBeatNum] = useState(0); // 1–4 during count-in, 0 otherwise
  const [taps, setTaps] = useState<number[]>([]);
  const [roundScore, setRoundScore] = useState<number | null>(null);
  const [totalHits, setTotalHits] = useState(0);
  const [totalPossible, setTotalPossible] = useState(0);
  const [done, setDone] = useState(false);

  const tapStartRef = useRef<number | null>(null);
  const beatTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const expectedTimes = patternToBeatTimes(pattern);
  const totalDur = patternTotalDuration(pattern);
  const beatDurMs = (60 / pattern.bpm) * 1000;

  const handleStart = useCallback(async () => {
    setPhase("counting");
    setBeatNum(1);
    setTaps([]);
    setRoundScore(null);

    // Clear any leftover timers
    beatTimersRef.current.forEach(clearTimeout);
    beatTimersRef.current = [];

    // Schedule beat indicator updates (beats 2, 3, 4)
    for (let i = 2; i <= COUNT_IN_BEATS; i++) {
      const t = setTimeout(() => setBeatNum(i), (i - 1) * beatDurMs);
      beatTimersRef.current.push(t);
    }

    // Play count-in audio (returns total ms)
    const countInMs = await playCountIn(pattern.bpm, COUNT_IN_BEATS);

    // After count-in ends: start clapping phase
    const startTimer = setTimeout(() => {
      tapStartRef.current = performance.now() / 1000;
      setBeatNum(0);
      setPhase("clapping");

      // Auto-end clapping after rhythm duration + buffer
      const endTimer = setTimeout(() => {
        setPhase((p) => (p === "clapping" ? "result" : p));
      }, totalDur * 1000 + 600);
      beatTimersRef.current.push(endTimer);
    }, countInMs);

    beatTimersRef.current.push(startTimer);
  }, [pattern.bpm, beatDurMs, totalDur]);

  const handleTap = useCallback(() => {
    if (phase !== "clapping" || tapStartRef.current === null) return;
    setTaps((prev) => [...prev, performance.now() / 1000 - tapStartRef.current!]);
  }, [phase]);

  useEffect(() => {
    if (phase !== "result") return;
    const hits = scoreTaps(expectedTimes, taps);
    setRoundScore(hits);
    setTotalHits((h) => h + hits);
    setTotalPossible((p) => p + expectedTimes.length);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") { e.preventDefault(); handleTap(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleTap]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => beatTimersRef.current.forEach(clearTimeout);
  }, []);

  function nextRound() {
    if (round >= TOTAL_ROUNDS) {
      const pct = totalPossible > 0 ? Math.round((totalHits / totalPossible) * 100) : 0;
      saveProgress({ sightRhythm: pct });
      setDone(true);
      return;
    }
    setRound((r) => r + 1);
    setPattern(randomPattern(SIGHT_READING_PATTERNS));
    setPhase("idle");
    setTaps([]);
    setRoundScore(null);
    setBeatNum(0);
  }

  const progressPct = ((round - 1) / TOTAL_ROUNDS) * 100;

  if (done) {
    const pct = totalPossible > 0 ? Math.round((totalHits / totalPossible) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="bg-white border border-teal rounded-xl p-8 text-center">
          <p className="text-4xl font-medium text-navy mb-2">{totalHits} / {totalPossible}</p>
          <p className="text-steel mb-6">
            {pct >= 80 ? "Great rhythm!" : "Keep clapping along with music daily."}
          </p>
          <ProgressBar percent={pct} />
          <button
            onClick={() => {
              setRound(1);
              setPattern(randomPattern(SIGHT_READING_PATTERNS));
              setPhase("idle");
              setTaps([]);
              setRoundScore(null);
              setTotalHits(0);
              setTotalPossible(0);
              setDone(false);
            }}
            className="mt-6 px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90"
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
      <h1 className="text-2xl font-medium text-navy mb-1">Sight reading — rhythm</h1>
      <p className="text-steel mb-2">
        Read the rhythm below. When you press start, you&apos;ll hear a 4-beat count-in, then clap it.
      </p>
      <p className="text-xs text-steel mb-8">
        In the exam: tap a steady beat for one measure, then clap the given rhythm (4/4, two measures).
      </p>

      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-steel">Round {round} / {TOTAL_ROUNDS}</span>
      </div>
      <div className="mb-6">
        <ProgressBar percent={progressPct} />
      </div>

      {/* Rhythm display */}
      <div className="bg-mint border border-teal rounded-xl p-5 mb-6">
        <p className="text-xs font-medium text-steel uppercase tracking-wide mb-3">
          {pattern.timeSignature} — {pattern.bpm} bpm
        </p>
        <div className="flex items-end gap-1.5">
          {pattern.beats.map((beat, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded text-base select-none ${
                beat.isRest
                  ? "border border-dashed border-teal text-teal"
                  : "bg-steel text-white"
              }`}
              style={{ width: `${beat.duration * 44}px`, height: "40px", minWidth: "20px" }}
            >
              {beat.label}
            </div>
          ))}
        </div>
      </div>

      {/* Idle: Start button */}
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={handleStart}
            className="px-8 py-3 bg-steel text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            Start
          </button>
          <p className="text-xs text-steel">You&apos;ll hear a 4-beat count-in, then clap the rhythm</p>
        </div>
      )}

      {/* Count-in: visual beat indicator */}
      {phase === "counting" && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-steel">Count-in…</p>
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((b) => (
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
          <p className="text-xs text-steel">Get ready to clap after beat 4</p>
        </div>
      )}

      {/* Clapping phase */}
      {phase === "clapping" && (
        <div className="flex flex-col items-center gap-3">
          <button
            onPointerDown={handleTap}
            className="w-28 h-28 rounded-full bg-steel text-white text-sm font-medium flex items-center justify-center active:scale-95 transition-transform select-none shadow-lg"
          >
            Clap!
          </button>
          <p className="text-xs text-steel">
            {taps.length} tap{taps.length !== 1 ? "s" : ""} · or press spacebar
          </p>
        </div>
      )}

      {/* Result */}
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
            className="px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90"
          >
            {round >= TOTAL_ROUNDS ? "See results" : "Next rhythm"}
          </button>
        </div>
      )}
    </div>
  );
}
