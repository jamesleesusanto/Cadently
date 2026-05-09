// Client-only: only import from "use client" components
import * as Tone from "tone";

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function midiToNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[midi % 12]}${octave}`;
}

let _synth: Tone.PolySynth | null = null;

function getSynth(): Tone.PolySynth {
  if (!_synth) {
    _synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.02, decay: 0.4, sustain: 0.25, release: 1.5 },
      volume: -8,
    }).toDestination();
  }
  return _synth;
}

export async function playInterval(
  semitones: number,
  rootMidi = 60,
  speedMultiplier = 1,
  descending = false,
): Promise<void> {
  await Tone.start();
  const s = getSynth();
  const lower = midiToNote(rootMidi);
  const upper = midiToNote(rootMidi + semitones);
  const first = descending ? upper : lower;
  const second = descending ? lower : upper;
  const gap = 0.8 * speedMultiplier;
  const now = Tone.now();
  s.triggerAttackRelease(first, "2n", now);
  s.triggerAttackRelease(second, "2n", now + gap);
}

// Play a triad broken (arpeggiated) then solid/blocked, as in the RCM exam
export async function playChordQuality(midiNotes: [number, number, number]): Promise<void> {
  await Tone.start();
  const s = getSynth();
  const now = Tone.now();
  // Broken form
  midiNotes.forEach((midi, i) => {
    s.triggerAttackRelease(midiToNote(midi), "8n", now + i * 0.28);
  });
  // Solid/blocked form after a short gap
  const solidAt = now + midiNotes.length * 0.28 + 0.4;
  s.triggerAttackRelease(midiNotes.map(midiToNote), "2n", solidAt);
}

export async function playNote(midi: number): Promise<void> {
  await Tone.start();
  const s = getSynth();
  s.triggerAttackRelease(midiToNote(midi), "8n");
}

export async function playNoteSequence(midis: number[], bpm = 80): Promise<void> {
  await Tone.start();
  const s = getSynth();
  const beatDur = 60 / bpm;
  const now = Tone.now();
  midis.forEach((midi, i) => {
    s.triggerAttackRelease(midiToNote(midi), "4n", now + i * beatDur);
  });
}

// Play a metronome count-in at the given bpm.
// Beat 1 uses a higher pitch to mark the downbeat.
// Returns the total duration in milliseconds so the caller can schedule the next phase.
export async function playCountIn(bpm: number, numBeats: number): Promise<number> {
  await Tone.start();
  const beatDur = 60 / bpm;
  const click = new Tone.MembraneSynth({
    pitchDecay: 0.01,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.1 },
    volume: -2,
  }).toDestination();
  const now = Tone.now();
  for (let i = 0; i < numBeats; i++) {
    click.triggerAttackRelease(i === 0 ? "C2" : "A1", "32n", now + i * beatDur);
  }
  const totalMs = numBeats * beatDur * 1000;
  setTimeout(() => click.dispose(), totalMs + 500);
  return totalMs;
}

export async function playRhythm(
  beatTimes: number[],
): Promise<() => void> {
  await Tone.start();
  const click = new Tone.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    volume: -3,
  }).toDestination();
  const now = Tone.now();
  beatTimes.forEach((t) => {
    click.triggerAttackRelease("C2", "32n", now + t);
  });
  const totalDuration = (beatTimes[beatTimes.length - 1] ?? 0) + 1;
  const tid = setTimeout(() => click.dispose(), totalDuration * 1000 + 500);
  return () => {
    clearTimeout(tid);
    click.dispose();
  };
}
