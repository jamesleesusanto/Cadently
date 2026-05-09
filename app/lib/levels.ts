export type Interval = {
  id: string;
  label: string;
  semitones: number;
};

export type TechnicalRow = {
  pattern: string;
  keys: string;
  played: string;
  bpm: number;
  note?: string;
};

export type Triad = {
  label: string;
  quality: "major" | "minor";
  midi: [number, number, number];
};

export type LevelConfig = {
  id: string;
  label: string;
  available: boolean;
  intervals: Interval[];
  triads: Triad[];
  technical: TechnicalRow[];
  examMarks: { technical: number; earTests: number; sightReading: number; total: number };
};

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    id: "level-1",
    label: "Level 1",
    available: true,

    // Ear tests — intervals: only minor 3rd and major 3rd (ascending and descending)
    intervals: [
      { id: "m3", label: "minor 3rd", semitones: 3 },
      { id: "M3", label: "major 3rd", semitones: 4 },
    ],

    // Ear tests — chord quality: major and minor triads in root position
    triads: [
      { label: "C major", quality: "major", midi: [60, 64, 67] },
      { label: "G major", quality: "major", midi: [67, 71, 74] },
      { label: "F major", quality: "major", midi: [65, 69, 72] },
      { label: "A minor", quality: "minor", midi: [69, 72, 76] },
      { label: "E minor", quality: "minor", midi: [64, 67, 71] },
      { label: "D minor", quality: "minor", midi: [62, 65, 69] },
    ],

    // Technical requirements — matches RCM 2022 Level 1 exactly
    technical: [
      {
        pattern: "Two-octave scales (legato)",
        keys: "C, G, F major · A, E, D minor (natural and harmonic)",
        played: "HS · 2 octaves",
        bpm: 69,
      },
      {
        pattern: "Contrary motion",
        keys: "C major",
        played: "HT · 2 octaves",
        bpm: 69,
      },
      {
        pattern: "Chromatic scale",
        keys: "Starting on C",
        played: "HS · 1 octave",
        bpm: 69,
        note: "Tonic to dominant",
      },
      {
        pattern: "Tonic triads — broken",
        keys: "C, G, F major · A, E, D minor",
        played: "HS · 1 octave · root position + inversions",
        bpm: 50,
      },
      {
        pattern: "Tonic triads — solid/blocked",
        keys: "C, G, F major · A, E, D minor",
        played: "HS · 1 octave · root position + inversions",
        bpm: 100,
      },
    ],

    examMarks: { technical: 14, earTests: 10, sightReading: 10, total: 100 },
  },
  ...["Prep A", "Prep B", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6", "Level 7", "Level 8", "Level 9", "Level 10"].map(
    (label) => ({
      id: label.toLowerCase().replace(/ /g, "-"),
      label,
      available: false,
      intervals: [],
      triads: [],
      technical: [],
      examMarks: { technical: 0, earTests: 0, sightReading: 0, total: 0 },
    }),
  ),
];

export const LEVEL_1 = LEVEL_CONFIGS[0];
