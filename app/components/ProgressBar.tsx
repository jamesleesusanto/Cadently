export default function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="w-full bg-teal rounded-full h-1.5">
      <div
        className="bg-steel h-1.5 rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}
