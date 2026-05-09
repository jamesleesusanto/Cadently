"use client";

import { useState, useCallback, useEffect } from "react";
import { Play, RefreshCw, Check, X } from "lucide-react";
import Breadcrumb from "../../../components/Breadcrumb";
import ProgressBar from "../../../components/ProgressBar";
import { playInterval } from "../../../lib/audio";
import { saveProgress } from "../../../lib/progress";
import { LEVEL_1, type Interval } from "../../../lib/levels";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Ear tests", href: "/level-1/ear-tests" },
  { label: "Interval ID" },
];

const TOTAL_QUESTIONS = 10;

type Phase = "idle" | "played" | "correct" | "wrong" | "done";

function randomInterval(intervals: Interval[]): Interval {
  return intervals[Math.floor(Math.random() * intervals.length)];
}

export default function IntervalIDPage() {
  const intervals = LEVEL_1.intervals;
  const [question, setQuestion] = useState(1);
  const [target, setTarget] = useState<Interval>(() => randomInterval(intervals));
  const [descending, setDescending] = useState(() => Math.random() > 0.5);
  const [selected, setSelected] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [correct, setCorrect] = useState(0);
  const [missed, setMissed] = useState(0);
  const [slower, setSlower] = useState(false);

  const handlePlay = useCallback(async () => {
    await playInterval(target.semitones, 60, slower ? 2 : 1, descending);
    setPhase((p) => (p === "idle" ? "played" : p));
  }, [target.semitones, slower, descending]);

  const advance = useCallback(() => {
    if (question >= TOTAL_QUESTIONS) {
      setPhase("done");
      return;
    }
    setQuestion((q) => q + 1);
    setTarget(randomInterval(intervals));
    setDescending(Math.random() > 0.5);
    setSelected(null);
    setSlower(false);
    setPhase("idle");
  }, [question, intervals]);

  const handleSubmit = useCallback(() => {
    if (!selected || phase === "correct" || phase === "wrong") return;
    const ok = selected === target.id;
    if (ok) setCorrect((c) => c + 1);
    else setMissed((m) => m + 1);
    setPhase(ok ? "correct" : "wrong");
    setTimeout(advance, 1800);
  }, [selected, phase, target.id, advance]);

  const handleSkip = useCallback(() => {
    setMissed((m) => m + 1);
    advance();
  }, [advance]);

  useEffect(() => {
    if (phase === "done") {
      saveProgress({ intervals: Math.round((correct / TOTAL_QUESTIONS) * 100) });
    }
  }, [phase, correct]);

  const progress = ((question - 1) / TOTAL_QUESTIONS) * 100;

  if (phase === "done") {
    const pct = Math.round((correct / TOTAL_QUESTIONS) * 100);
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <div className="bg-white border border-teal rounded-xl p-8 text-center">
          <p className="text-4xl font-medium text-navy mb-2">{correct} / {TOTAL_QUESTIONS}</p>
          <p className="text-steel mb-6">
            {pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good effort — keep drilling." : "Keep practising — you'll get there."}
          </p>
          <ProgressBar percent={pct} />
          <button
            onClick={() => { setQuestion(1); setTarget(randomInterval(intervals)); setDescending(Math.random() > 0.5); setSelected(null); setPhase("idle"); setCorrect(0); setMissed(0); }}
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
          <h1 className="text-2xl font-medium text-navy">Interval identification</h1>
          <p className="text-steel mt-1">Listen and pick the correct interval.</p>
        </div>
        <span className="text-sm text-steel shrink-0 mt-1">
          Question {question} / {TOTAL_QUESTIONS}
        </span>
      </div>

      <div className="mt-3 mb-8">
        <ProgressBar percent={progress} />
      </div>

      <div className="bg-mint border border-teal rounded-xl p-8 flex flex-col items-center gap-4 mb-6">
        <button
          onClick={handlePlay}
          className="w-16 h-16 rounded-full bg-steel text-white flex items-center justify-center hover:opacity-90 transition-opacity active:scale-95"
          aria-label="Play interval"
        >
          <Play size={24} fill="white" />
        </button>
        <p className="text-sm text-steel text-center">
          {phase === "idle"
            ? "Press play to hear the interval"
            : `Played melodically — ${descending ? "descending" : "ascending"}`}
        </p>
        {phase !== "idle" && (
          <div className="flex gap-4 text-xs text-steel">
            <button onClick={handlePlay} className="flex items-center gap-1 hover:text-navy transition-colors">
              <RefreshCw size={12} /> Replay
            </button>
            <button onClick={() => { setSlower(true); handlePlay(); }} className="hover:text-navy transition-colors">
              Slower
            </button>
          </div>
        )}
      </div>

      <p className="text-xs font-medium text-steel uppercase tracking-wide mb-3">Your answer</p>
      <div className="grid grid-cols-2 gap-3 mb-8">
        {intervals.map((interval) => {
          const isSelected = selected === interval.id;
          const isTarget = interval.id === target.id;
          let cls = "py-4 px-4 rounded-xl border text-sm font-medium transition-colors flex items-center justify-center gap-2 ";
          if (phase === "correct" && isTarget) cls += "bg-green-100 border-green-600 text-green-800";
          else if (phase === "wrong" && isSelected) cls += "bg-red-100 border-red-500 text-red-800";
          else if (phase === "wrong" && isTarget) cls += "bg-green-100 border-green-600 text-green-800";
          else if (isSelected) cls += "bg-steel border-navy text-white";
          else cls += "bg-white border-teal text-navy hover:border-steel cursor-pointer";
          return (
            <button
              key={interval.id}
              onClick={() => {
                if (phase === "correct" || phase === "wrong") return;
                setSelected(interval.id);
                if (phase === "idle") setPhase("played");
              }}
              className={cls}
            >
              {phase === "correct" && isTarget && <Check size={14} />}
              {phase === "wrong" && isSelected && <X size={14} />}
              {phase === "wrong" && isTarget && !isSelected && <Check size={14} />}
              {interval.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-steel">
          Correct: <span className="text-navy font-medium">{correct}</span>
          {" / "}
          Missed: <span className="text-navy font-medium">{missed}</span>
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleSkip}
            disabled={phase === "correct" || phase === "wrong"}
            className="px-4 py-2 text-sm font-medium border border-teal text-steel rounded-lg hover:border-steel transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Skip
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selected || phase === "correct" || phase === "wrong"}
            className="px-4 py-2 text-sm font-medium bg-steel text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
