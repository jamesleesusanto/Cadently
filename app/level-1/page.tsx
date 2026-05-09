"use client";

import { Headphones, Music2, Eye, ClipboardCheck, Lightbulb, ArrowRight } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "../components/Breadcrumb";
import ModuleCard from "../components/ModuleCard";
import ProgressBar from "../components/ProgressBar";
import { useProgress } from "../hooks/useProgress";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1" },
];

export default function Level1Page() {
  const { dashboard } = useProgress();

  const modules = [
    {
      href: "/level-1/ear-tests",
      icon: Headphones,
      title: "Ear tests",
      subtitle: "Clapback, playback, intervals",
      percent: dashboard.earTests,
    },
    {
      href: "/level-1/technical",
      icon: Music2,
      title: "Technical",
      subtitle: "Scales, triads, chromatic",
      percent: dashboard.technical,
    },
    {
      href: "/level-1/sight-reading",
      icon: Eye,
      title: "Sight reading",
      subtitle: "Rhythm reader, note reader",
      percent: dashboard.sightReading,
    },
  ];

  // Find the weakest section for the suggestion
  const suggestions: [string, number, string][] = [
    ["ear tests", dashboard.earTests, "/level-1/ear-tests"],
    ["technical quiz", dashboard.technical, "/level-1/technical"],
    ["sight reading", dashboard.sightReading, "/level-1/sight-reading"],
  ];
  const [weakLabel, , weakHref] = suggestions.sort((a, b) => a[1] - b[1])[0];

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />

      <h1 className="text-2xl font-medium text-navy">Level 1 practice</h1>
      <p className="text-steel mt-1 mb-8">
        Choose a section to drill, or take a full mock exam.
      </p>

      <div className="bg-white border border-teal rounded-xl p-5 mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-navy">Overall progress</span>
          <span className="text-sm font-medium text-steel">{dashboard.overall}%</span>
        </div>
        <ProgressBar percent={dashboard.overall} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {modules.map((m) => (
          <ModuleCard key={m.href} {...m} />
        ))}
        <ModuleCard
          href="/level-1/mock-exam"
          icon={ClipboardCheck}
          title="Mock exam"
          subtitle=""
          variant="exam"
          examScore="Run all sections in sequence"
        />
      </div>

      <div className="mt-8 bg-mint border border-teal rounded-xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Lightbulb size={18} className="text-steel mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-navy">Suggested next</p>
            <p className="text-sm text-steel mt-0.5">
              Your {weakLabel} score is lowest — give it a go.
            </p>
          </div>
        </div>
        <Link
          href={weakHref}
          className="flex items-center gap-1.5 bg-steel text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity shrink-0"
        >
          Start
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
