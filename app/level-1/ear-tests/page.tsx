import { Headphones, Music2, Hand, Piano, ArrowRight } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "../../components/Breadcrumb";

const breadcrumbs = [
  { label: "All levels", href: "/" },
  { label: "Level 1", href: "/level-1" },
  { label: "Ear tests" },
];

const modes = [
  {
    href: "/level-1/ear-tests/intervals",
    icon: Music2,
    title: "Interval identification",
    description: "Identify a minor 3rd or major 3rd played melodically (ascending or descending).",
    detail: "2 interval types",
  },
  {
    href: "/level-1/ear-tests/chords",
    icon: Piano,
    title: "Chord quality",
    description: "Identify whether a tonic triad is major or minor — played broken then solid.",
    detail: "Major vs minor",
  },
  {
    href: "/level-1/ear-tests/clapback",
    icon: Hand,
    title: "Clapback",
    description: "Listen to a short rhythm twice, then clap or tap it back.",
    detail: "3/4 and 4/4",
  },
  {
    href: "/level-1/ear-tests/playback",
    icon: Headphones,
    title: "Playback",
    description: "Listen to a short melody, then play it back on the keyboard.",
    detail: "C, G major · A minor",
  },
];

export default function EarTestsPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <Breadcrumb crumbs={breadcrumbs} />

      <h1 className="text-2xl font-medium text-navy">Ear tests</h1>
      <p className="text-steel mt-1 mb-8">
        Choose a drill to practise. The exam includes all four sections (10 marks total).
      </p>

      <div className="flex flex-col gap-3">
        {modes.map((mode) => (
          <Link
            key={mode.href}
            href={mode.href}
            className="flex items-center justify-between p-5 bg-white border border-teal rounded-xl hover:border-steel transition-colors group"
          >
            <div className="flex items-start gap-4">
              <div className="mt-0.5 text-steel">
                <mode.icon size={20} />
              </div>
              <div>
                <p className="font-medium text-navy">{mode.title}</p>
                <p className="text-sm text-steel mt-0.5">{mode.description}</p>
                <p className="text-xs text-teal mt-1">{mode.detail}</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-teal group-hover:text-steel transition-colors shrink-0 ml-4" />
          </Link>
        ))}
      </div>
    </div>
  );
}
