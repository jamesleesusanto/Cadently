import LevelCard from "./components/LevelCard";
import { LEVEL_CONFIGS } from "./lib/levels";

export default function Home() {
  const available = LEVEL_CONFIGS.filter((l) => l.available).length;

  return (
    <div>
      <section className="bg-mint px-6 py-14">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-medium text-navy leading-tight">
            Practice for your RCM piano exam
          </h1>
          <p className="mt-3 text-lg text-steel leading-relaxed max-w-xl">
            Drill ear tests, sight reading components, and technical knowledge — right in your browser.
          </p>
        </div>
      </section>

      <section className="px-6 py-10 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-medium text-navy">Choose your level</h2>
          <span className="text-sm text-steel">{available} of {LEVEL_CONFIGS.length} available</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {LEVEL_CONFIGS.map((level) => (
            <LevelCard
              key={level.id}
              label={level.label}
              href={level.available ? `/${level.id}` : undefined}
              active={level.available}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
