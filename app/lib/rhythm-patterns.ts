export type Beat = {
  duration: number; // in quarter-note units (1 = quarter, 2 = half, 0.5 = eighth)
  isRest?: boolean;
  label: string;
};

export type RhythmPattern = {
  timeSignature: string;
  bpm: number;
  beats: Beat[];
};

// Only 3/4 and 4/4, matching RCM Level 1 requirements.
// Note values used: whole (4), half (2), dotted-quarter (1.5), quarter (1), eighth (0.5)
export const RHYTHM_PATTERNS: RhythmPattern[] = [
  // 4/4 patterns
  {
    timeSignature: "4/4",
    bpm: 72,
    beats: [
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
    ],
  },
  {
    timeSignature: "4/4",
    bpm: 72,
    beats: [
      { duration: 2, label: "𝅗𝅥" },
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
    ],
  },
  {
    timeSignature: "4/4",
    bpm: 72,
    beats: [
      { duration: 1, label: "♩" },
      { duration: 0.5, label: "♪" },
      { duration: 0.5, label: "♪" },
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
    ],
  },
  {
    timeSignature: "4/4",
    bpm: 72,
    beats: [
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
      { duration: 0.5, label: "♪" },
      { duration: 0.5, label: "♪" },
      { duration: 1, label: "♩" },
    ],
  },
  // 3/4 patterns
  {
    timeSignature: "3/4",
    bpm: 72,
    beats: [
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
      { duration: 1, label: "♩" },
    ],
  },
  {
    timeSignature: "3/4",
    bpm: 72,
    beats: [
      { duration: 2, label: "𝅗𝅥" },
      { duration: 1, label: "♩" },
    ],
  },
  {
    timeSignature: "3/4",
    bpm: 72,
    beats: [
      { duration: 1, label: "♩" },
      { duration: 0.5, label: "♪" },
      { duration: 0.5, label: "♪" },
      { duration: 1, label: "♩" },
    ],
  },
];

// Sight-reading rhythm section uses 4/4 only (two measures)
export const SIGHT_READING_PATTERNS: RhythmPattern[] = RHYTHM_PATTERNS.filter(
  (p) => p.timeSignature === "4/4",
);

export function patternToBeatTimes(pattern: RhythmPattern): number[] {
  const beatDur = 60 / pattern.bpm;
  const times: number[] = [];
  let elapsed = 0;
  for (const beat of pattern.beats) {
    if (!beat.isRest) times.push(elapsed);
    elapsed += beat.duration * beatDur;
  }
  return times;
}

export function patternTotalDuration(pattern: RhythmPattern): number {
  const beatDur = 60 / pattern.bpm;
  return pattern.beats.reduce((sum, b) => sum + b.duration * beatDur, 0);
}

export function randomPattern(pool = RHYTHM_PATTERNS): RhythmPattern {
  return pool[Math.floor(Math.random() * pool.length)];
}
