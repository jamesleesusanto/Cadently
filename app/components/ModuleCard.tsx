import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import ProgressBar from "./ProgressBar";

type ModuleCardProps = {
  href: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  percent?: number;
  variant?: "default" | "exam";
  examScore?: string;
};

export default function ModuleCard({
  href,
  icon: Icon,
  title,
  subtitle,
  percent,
  variant = "default",
  examScore,
}: ModuleCardProps) {
  if (variant === "exam") {
    return (
      <Link
        href={href}
        className="flex flex-col justify-between p-5 rounded-xl border border-navy bg-steel text-white h-40 hover:opacity-90 transition-opacity"
      >
        <div className="flex items-start justify-between">
          <Icon size={20} className="text-teal" />
        </div>
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-sm text-teal mt-1">{examScore}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="flex flex-col justify-between p-5 rounded-xl border border-teal bg-white h-40 hover:border-steel transition-colors"
    >
      <div className="flex items-start justify-between">
        <Icon size={20} className="text-steel" />
      </div>
      <div>
        <p className="font-medium text-navy">{title}</p>
        <p className="text-xs text-steel mt-0.5">{subtitle}</p>
        {typeof percent === "number" && (
          <div className="mt-3">
            <ProgressBar percent={percent} />
          </div>
        )}
      </div>
    </Link>
  );
}
