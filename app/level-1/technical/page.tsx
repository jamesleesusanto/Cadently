"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumb";
import ProgressBar from "../../components/ProgressBar";
import { saveProgress } from "../../lib/progress";
import { LEVEL_1 } from "../../lib/levels";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Technical" },
];

const QUIZ_QUESTIONS = [
  {
    q: "What tempo (bpm) is required for all scales at Level 1?",
    options: ["♩ = 52", "♩ = 60", "♩ = 69", "♩ = 80"],
    answer: "♩ = 69",
  },
  {
    q: "All scales at Level 1 are to be played…",
    options: ["Staccato", "Legato", "Either legato or staccato", "Portato"],
    answer: "Legato",
  },
  {
    q: "The two-octave scales are performed hands separately (HS). How many octaves?",
    options: ["1 octave", "2 octaves", "3 octaves", "4 octaves"],
    answer: "2 octaves",
  },
  {
    q: "The contrary motion scale is performed in which key?",
    options: ["G major", "F major", "C major", "A minor"],
    answer: "C major",
  },
  {
    q: "Contrary motion is performed…",
    options: ["Hands separately", "Hands together", "Right hand only", "Left hand only"],
    answer: "Hands together",
  },
  {
    q: "The chromatic scale starts on C and goes up how far?",
    options: ["One octave (to C)", "To the dominant (G)", "To the leading tone (B)", "Two octaves"],
    answer: "To the dominant (G)",
  },
  {
    q: "What tempo is required for broken tonic triads?",
    options: ["♩ = 69", "♩ = 80", "♩ = 50", "♩ = 100"],
    answer: "♩ = 50",
  },
  {
    q: "What tempo is required for solid/blocked tonic triads?",
    options: ["♩ = 50", "♩ = 69", "♩ = 80", "♩ = 100"],
    answer: "♩ = 100",
  },
  {
    q: "Tonic triads are performed in which positions?",
    options: ["Root position only", "Root position and inversions", "First inversion only", "All inversions only"],
    answer: "Root position and inversions",
  },
  {
    q: "Which minor scales are required at Level 1?",
    options: [
      "A, E, D minor",
      "A, B, C minor",
      "C, G, F minor",
      "D, E, G minor",
    ],
    answer: "A, E, D minor",
  },
];

type Mode = "table" | "quiz";

export default function TechnicalPage() {
  const [mode, setMode] = useState<Mode>("table");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [quizPhase, setQuizPhase] = useState<"answering" | "correct" | "wrong" | "done">("answering");
  const [score, setScore] = useState(0);

  function resetQuiz() {
    setQIndex(0);
    setSelected(null);
    setQuizPhase("answering");
    setScore(0);
  }

  function submitAnswer() {
    if (!selected || quizPhase !== "answering") return;
    const ok = selected === QUIZ_QUESTIONS[qIndex].answer;
    const newScore = score + (ok ? 1 : 0);
    if (ok) setScore(newScore);
    setQuizPhase(ok ? "correct" : "wrong");
    setTimeout(() => {
      if (qIndex + 1 >= QUIZ_QUESTIONS.length) {
        saveProgress({ technical: Math.round((newScore / QUIZ_QUESTIONS.length) * 100) });
        setQuizPhase("done");
      } else {
        setQIndex((i) => i + 1);
        setSelected(null);
        setQuizPhase("answering");
      }
    }, 1400);
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />
      <h1 className="text-2xl font-medium text-navy mb-1">Technical requirements</h1>
      <p className="text-steel mb-6">14 marks total, all performed from memory.</p>

      <div className="flex gap-2 mb-8">
        {(["table", "quiz"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); if (m === "quiz") resetQuiz(); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${m === mode ? "bg-steel text-white" : "bg-white border border-teal text-steel hover:border-steel"}`}
          >
            {m === "table" ? "Requirements" : "Knowledge quiz"}
          </button>
        ))}
      </div>

      {mode === "table" && (
        <div className="rounded-xl border border-teal overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-navy text-white">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Pattern</th>
                <th className="text-left px-4 py-3 font-medium">Keys</th>
                <th className="text-left px-4 py-3 font-medium">Played</th>
                <th className="text-left px-4 py-3 font-medium whitespace-nowrap">Tempo</th>
              </tr>
            </thead>
            <tbody>
              {LEVEL_1.technical.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-cream"}>
                  <td className="px-4 py-3 text-navy font-medium">{row.pattern}</td>
                  <td className="px-4 py-3 text-steel">{row.keys}</td>
                  <td className="px-4 py-3 text-steel">
                    {row.played}
                    {row.note && <span className="block text-xs text-teal mt-0.5">{row.note}</span>}
                  </td>
                  <td className="px-4 py-3 text-steel whitespace-nowrap">♩ = {row.bpm}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 bg-cream border-t border-teal">
            <p className="text-xs text-steel italic">All scales are to be played legato.</p>
          </div>
        </div>
      )}

      {mode === "quiz" && (
        <>
          {quizPhase === "done" ? (
            <div className="bg-white border border-teal rounded-xl p-8 text-center">
              <p className="text-4xl font-medium text-navy mb-2">{score} / {QUIZ_QUESTIONS.length}</p>
              <p className="text-steel mb-4">
                {Math.round((score / QUIZ_QUESTIONS.length) * 100) >= 80 ? "Excellent!" : "Review the requirements table and try again."}
              </p>
              <ProgressBar percent={Math.round((score / QUIZ_QUESTIONS.length) * 100)} />
              <button onClick={resetQuiz} className="mt-6 px-6 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90">
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm text-steel">Question {qIndex + 1} / {QUIZ_QUESTIONS.length}</span>
              </div>
              <div className="mb-5">
                <ProgressBar percent={(qIndex / QUIZ_QUESTIONS.length) * 100} />
              </div>
              <div className="bg-mint border border-teal rounded-xl p-5 mb-5">
                <p className="font-medium text-navy">{QUIZ_QUESTIONS[qIndex].q}</p>
              </div>
              <div className="flex flex-col gap-2 mb-6">
                {QUIZ_QUESTIONS[qIndex].options.map((opt) => {
                  const isSelected = selected === opt;
                  const isCorrect = opt === QUIZ_QUESTIONS[qIndex].answer;
                  let cls = "flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors text-left ";
                  if (quizPhase === "correct" && isCorrect) cls += "bg-green-100 border-green-600 text-green-800";
                  else if (quizPhase === "wrong" && isSelected) cls += "bg-red-100 border-red-500 text-red-800";
                  else if (quizPhase === "wrong" && isCorrect) cls += "bg-green-100 border-green-600 text-green-800";
                  else if (isSelected) cls += "bg-steel border-navy text-white";
                  else cls += "bg-white border-teal text-navy hover:border-steel cursor-pointer";
                  return (
                    <button key={opt} onClick={() => { if (quizPhase === "answering") setSelected(opt); }} className={cls}>
                      {quizPhase === "correct" && isCorrect && <Check size={14} />}
                      {quizPhase === "wrong" && isSelected && <X size={14} />}
                      {quizPhase === "wrong" && isCorrect && !isSelected && <Check size={14} />}
                      {opt}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button onClick={submitAnswer} disabled={!selected || quizPhase !== "answering"} className="px-5 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                  Submit
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
