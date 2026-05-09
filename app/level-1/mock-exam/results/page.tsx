"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Breadcrumb from "../../../components/Breadcrumb";
import ProgressBar from "../../../components/ProgressBar";
import { ArrowLeft, RefreshCw } from "lucide-react";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Mock exam", href: "/level-1/mock-exam" },
  { label: "Results" },
];

type ExamResult = {
  intervalScore: number;
  chordScore: number;
  clapScore: number;
  clapPossible: number;
  playbackScore: number;
};

const INTERVAL_QS = 5;
const CHORD_QS = 4;
const PLAYBACK_QS = 3;

function grade(pct: number): string {
  if (pct >= 90) return "First class honours with distinction";
  if (pct >= 80) return "First class honours";
  if (pct >= 70) return "Honours";
  if (pct >= 60) return "Pass";
  return "Below pass — keep practising";
}

export default function ResultsPage() {
  const [result, setResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("cadently_mock_result");
    if (raw) {
      try { setResult(JSON.parse(raw)); } catch {}
    }
  }, []);

  if (!result) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-10">
        <Breadcrumb crumbs={breadcrumbs} />
        <p className="text-steel">No exam result found. <Link href="/level-1/mock-exam" className="underline">Take the exam</Link>.</p>
      </div>
    );
  }

  const ivPct = Math.round((result.intervalScore / INTERVAL_QS) * 100);
  const chordPct = Math.round((result.chordScore / CHORD_QS) * 100);
  const clapPct = result.clapPossible > 0 ? Math.round((result.clapScore / result.clapPossible) * 100) : 0;
  const pbPct = Math.round((result.playbackScore / PLAYBACK_QS) * 100);
  const overall = Math.round((ivPct + chordPct + clapPct + pbPct) / 4);

  const sections = [
    { label: "Interval identification", score: result.intervalScore, total: INTERVAL_QS, pct: ivPct },
    { label: "Chord quality", score: result.chordScore, total: CHORD_QS, pct: chordPct },
    { label: "Clapback", score: result.clapScore, total: result.clapPossible, pct: clapPct },
    { label: "Melodic playback", score: result.playbackScore, total: PLAYBACK_QS, pct: pbPct },
  ];

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />

      <h1 className="text-2xl font-medium text-navy mb-1">Exam results</h1>
      <p className="text-steel mb-8">Your mock exam score breakdown.</p>

      <div className="bg-steel text-white rounded-xl p-6 mb-6 text-center">
        <p className="text-5xl font-medium mb-2">{overall}%</p>
        <p className="text-teal text-sm">{grade(overall)}</p>
      </div>

      <div className="flex flex-col gap-3 mb-8">
        {sections.map((s) => (
          <div key={s.label} className="bg-white border border-teal rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-navy">{s.label}</span>
              <span className="text-sm text-steel">{s.score} / {s.total}</span>
            </div>
            <ProgressBar percent={s.pct} />
          </div>
        ))}
      </div>

      <div className="bg-mint border border-teal rounded-xl p-4 text-sm text-steel mb-8">
        <p className="font-medium text-navy mb-1">RCM Level 1 — passing grades</p>
        <p>Pass: 60% · Honours: 70% · First class: 80% · Distinction: 90%</p>
      </div>

      <div className="flex gap-3">
        <Link href="/level-1/mock-exam" className="flex items-center gap-2 px-5 py-2.5 bg-steel text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">
          <RefreshCw size={14} /> Retake exam
        </Link>
        <Link href="/level-1" className="flex items-center gap-2 px-5 py-2.5 border border-teal text-steel text-sm font-medium rounded-lg hover:border-steel transition-colors">
          <ArrowLeft size={14} /> Back to Level 1
        </Link>
      </div>
    </div>
  );
}
