"use client";

import { useCallback } from "react";
import { playNote } from "../lib/audio";

type PianoKeyboardProps = {
  from?: number;
  to?: number;
  onNote?: (midi: number) => void;
  highlighted?: Set<number>;
  correct?: Set<number>;
  wrong?: Set<number>;
};

const WHITE_STEPS = [0, 2, 4, 5, 7, 9, 11]; // semitone offsets within octave for white keys
// Black key: offset from root, and which white key index it sits between
const BLACK_KEYS_LAYOUT = [
  { offset: 1, afterWhite: 0 },  // C#
  { offset: 3, afterWhite: 1 },  // D#
  { offset: 6, afterWhite: 3 },  // F#
  { offset: 8, afterWhite: 4 },  // G#
  { offset: 10, afterWhite: 5 }, // A#
];

const WHITE_W = 44;
const WHITE_H = 120;
const BLACK_W = 26;
const BLACK_H = 76;

function buildKeys(from: number, to: number) {
  const whites: { midi: number; x: number }[] = [];
  const blacks: { midi: number; x: number }[] = [];

  let whiteX = 0;
  for (let midi = from; midi <= to; midi++) {
    const semitone = midi % 12;
    if (WHITE_STEPS.includes(semitone)) {
      whites.push({ midi, x: whiteX });
      whiteX += WHITE_W;
    }
  }

  // Build blacks: for each white key, check if there's a black key after it
  for (let i = 0; i < whites.length - 1; i++) {
    const midi = whites[i].midi;
    const semitone = midi % 12;
    // Is there a black key between this white key and the next?
    const nextSemitone = (semitone + 1) % 12;
    if (!WHITE_STEPS.includes(nextSemitone)) {
      const blackMidi = midi + 1;
      if (blackMidi >= from && blackMidi <= to) {
        blacks.push({ midi: blackMidi, x: whites[i].x + WHITE_W - BLACK_W / 2 - 2 });
      }
    }
  }

  return { whites, blacks, totalWidth: whiteX };
}

export default function PianoKeyboard({
  from = 60,
  to = 72,
  onNote,
  highlighted = new Set(),
  correct = new Set(),
  wrong = new Set(),
}: PianoKeyboardProps) {
  const { whites, blacks, totalWidth } = buildKeys(from, to);

  const handleNote = useCallback(
    async (midi: number) => {
      await playNote(midi);
      onNote?.(midi);
    },
    [onNote],
  );

  function whiteClass(midi: number) {
    if (correct.has(midi)) return "fill-green-200 stroke-green-600";
    if (wrong.has(midi)) return "fill-red-200 stroke-red-500";
    if (highlighted.has(midi)) return "fill-teal stroke-steel";
    return "fill-white stroke-navy/30 hover:fill-mint active:fill-teal cursor-pointer";
  }

  function blackClass(midi: number) {
    if (correct.has(midi)) return "fill-green-600";
    if (wrong.has(midi)) return "fill-red-500";
    if (highlighted.has(midi)) return "fill-steel";
    return "fill-navy hover:fill-steel active:fill-steel cursor-pointer";
  }

  return (
    <div className="overflow-x-auto">
      <svg
        width={totalWidth}
        height={WHITE_H + 4}
        className="select-none"
        style={{ touchAction: "none" }}
      >
        {whites.map(({ midi, x }) => (
          <rect
            key={midi}
            x={x + 1}
            y={2}
            width={WHITE_W - 2}
            height={WHITE_H}
            rx={4}
            strokeWidth={1}
            className={`transition-colors ${whiteClass(midi)}`}
            onPointerDown={() => handleNote(midi)}
          />
        ))}
        {blacks.map(({ midi, x }) => (
          <rect
            key={midi}
            x={x}
            y={2}
            width={BLACK_W}
            height={BLACK_H}
            rx={3}
            className={`transition-colors ${blackClass(midi)}`}
            onPointerDown={(e) => { e.stopPropagation(); handleNote(midi); }}
          />
        ))}
      </svg>
    </div>
  );
}
