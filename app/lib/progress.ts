export type SectionProgress = {
  intervals: number;
  chords: number;
  clapback: number;
  playback: number;
  technical: number;
  sightRhythm: number;
};

const KEY = "cadently_progress_v1";

function load(): SectionProgress {
  if (typeof window === "undefined") return defaultProgress();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultProgress();
    return { ...defaultProgress(), ...JSON.parse(raw) };
  } catch {
    return defaultProgress();
  }
}

function defaultProgress(): SectionProgress {
  return {
    intervals: 0,
    chords: 0,
    clapback: 0,
    playback: 0,
    technical: 0,
    sightRhythm: 0,
  };
}

export function getProgress(): SectionProgress {
  return load();
}

export function saveProgress(updates: Partial<SectionProgress>): void {
  if (typeof window === "undefined") return;
  const current = load();
  const updated = { ...current, ...updates };
  window.localStorage.setItem(KEY, JSON.stringify(updated));
}

export function computeDashboard(p: SectionProgress) {
  const earTests = Math.round((p.intervals + p.chords + p.clapback + p.playback) / 4);
  const technical = p.technical;
  const sightReading = p.sightRhythm;
  const overall = Math.round((earTests + technical + sightReading) / 3);
  return { earTests, technical, sightReading, overall };
}
