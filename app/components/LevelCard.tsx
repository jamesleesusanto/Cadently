import Link from "next/link";
import { Lock, ArrowRight } from "lucide-react";

type LevelCardProps = {
  label: string;
  href?: string;
  active?: boolean;
};

export default function LevelCard({ label, href, active = false }: LevelCardProps) {
  if (active && href) {
    return (
      <Link
        href={href}
        className="flex flex-col justify-between p-4 rounded-xl border border-navy bg-steel text-white h-28 hover:opacity-90 transition-opacity"
      >
        <span className="text-xs font-medium text-teal">Available now</span>
        <div className="flex items-center justify-between">
          <span className="font-medium">{label}</span>
          <ArrowRight size={16} />
        </div>
      </Link>
    );
  }

  return (
    <div className="flex flex-col justify-between p-4 rounded-xl border border-teal bg-cream h-28 opacity-60">
      <Lock size={14} className="text-steel" />
      <div className="flex items-center justify-between">
        <span className="font-medium text-navy">{label}</span>
        <span className="text-xs text-steel">Coming soon</span>
      </div>
    </div>
  );
}
