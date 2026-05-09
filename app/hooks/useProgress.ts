"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getProgress,
  saveProgress,
  computeDashboard,
  type SectionProgress,
} from "../lib/progress";

export function useProgress() {
  const [progress, setProgress] = useState<SectionProgress>({
    intervals: 0,
    chords: 0,
    clapback: 0,
    playback: 0,
    technical: 0,
    sightRhythm: 0,
  });

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  const update = useCallback((updates: Partial<SectionProgress>) => {
    saveProgress(updates);
    setProgress(getProgress());
  }, []);

  return { progress, dashboard: computeDashboard(progress), update };
}
