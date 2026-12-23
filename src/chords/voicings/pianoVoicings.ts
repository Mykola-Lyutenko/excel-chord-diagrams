import type { ChordSymbol, ChordVoicing } from "../types";
import { getChordIntervals } from "./chordFormulas";

/** Keyboard display window: C3 (48) .. B4 (71) = 2 full octaves */
export const PIANO_MIN_MIDI = 48;
export const PIANO_MAX_MIDI = 71;

const INVERSION_LABELS = [
  "Основний вид",
  "1-ше обернення",
  "2-ге обернення",
  "3-тє обернення",
  "4-те обернення",
];

/**
 * Normalizes an ascending chord voicing so all notes fit comfortably inside
 * the 2-octave keyboard [C3..B4] (MIDI 48..71).
 */
function fitToKeyboardWindow(notes: number[]): number[] {
  let shifted = [...notes].sort((a, b) => a - b);
  while (shifted[shifted.length - 1] > PIANO_MAX_MIDI) {
    shifted = shifted.map((n) => n - 12);
  }
  while (shifted[0] < PIANO_MIN_MIDI) {
    shifted = shifted.map((n) => n + 12);
  }
  return shifted
    .map((n) => {
      let x = n;
      while (x > PIANO_MAX_MIDI) x -= 12;
      while (x < PIANO_MIN_MIDI) x += 12;
      return x;
    })
    .sort((a, b) => a - b);
}

/**
 * Generates idiomatic piano voicings (root position + inversions + strict-bass slash voicings).
 * For slash chords (`C/G`, `Am/F#`), EVERY voicing strictly keeps the requested bass note
 * as the lowest sounding key while offering smooth upper-structure inversions for Viterbi!
 */
export function resolvePianoVoicings(chord: ChordSymbol): ChordVoicing[] {
  const formula = getChordIntervals(chord);
  const rawIntervals = Array.from(new Set([...formula.required, ...formula.optional])).slice(0, 5);
  const baseRootMidi = 60 + chord.root; // C4..B4 anchor
  const rootPos: number[] = rawIntervals.map((iv) => baseRootMidi + iv).sort((a, b) => a - b);

  const voicings: ChordVoicing[] = [];
  const seen = new Set<string>();

  const pushUnique = (midi: number[], label: string, difficulty: "open" | "easy" | "jazz") => {
    const fitted = Array.from(new Set(midi)).sort((a, b) => a - b);
    const sig = fitted.join(",");
    if (seen.has(sig) || fitted.length === 0) return;
    seen.add(sig);
    voicings.push({
      frets: [],
      fingers: [],
      baseFret: 1,
      barres: [],
      midiNotes: fitted,
      label,
      difficulty,
      shapeFamily: "piano",
      positionIndex: voicings.length,
      source: "piano_inversion",
    });
  };

  // Strict slash-bass mode: ALWAYS keep `chord.bass` as the lowest sounding MIDI note!
  if (chord.bass !== undefined && chord.bass !== chord.root) {
    const bassMidi = PIANO_MIN_MIDI + chord.bass; // C3..B3 (48..59)
    let upper = [...rootPos];

    for (let inv = 0; inv < rootPos.length; inv++) {
      // Shift upper chord voicing so every upper note is strictly ABOVE bassMidi and <= PIANO_MAX_MIDI
      const placedUpper = upper.map((n) => {
        let x = n;
        while (x <= bassMidi) x += 12;
        while (x > PIANO_MAX_MIDI && x - 12 > bassMidi) x -= 12;
        return x;
      });
      const validUpper = placedUpper.filter((n) => n > bassMidi && n <= PIANO_MAX_MIDI);
      const allNotes = [bassMidi, ...validUpper];
      const lbl =
        inv === 0
          ? `Бас ${chord.bassName ?? ""}`.trim()
          : `Бас ${chord.bassName ?? ""} (${inv}-ше об.)`.trim();
      pushUnique(allNotes, lbl, inv === 0 ? "open" : "easy");

      const lowest = upper.shift()!;
      upper.push(lowest + 12);
      upper.sort((a, b) => a - b);
    }

    if (voicings.length > 0) {
      return voicings;
    }
  }

  // Standard (non-slash) root position + all inversions
  let current = [...rootPos];
  for (let inv = 0; inv < rootPos.length; inv++) {
    const label = INVERSION_LABELS[inv] ?? `Обернення ${inv}`;
    const diff = inv === 0 ? "open" : inv <= 2 ? "easy" : "jazz";

    const fitted = fitToKeyboardWindow(current);
    pushUnique(fitted, label, diff);

    const lower = fitted.map((n) => n - 12);
    if (lower[0] >= PIANO_MIN_MIDI) {
      pushUnique(lower, `${label} (нижче)`, diff);
    }

    const lowest = current.shift()!;
    current.push(lowest + 12);
    current.sort((a, b) => a - b);
  }

  return voicings;
}
