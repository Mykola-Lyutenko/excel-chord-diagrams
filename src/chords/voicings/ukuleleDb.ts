import type { BarreSpan, ChordVoicing, FingerNumber, FretValue, PitchClass } from "../types";

interface UkeSpec {
  frets: [FretValue, FretValue, FretValue, FretValue];
  fingers: [FingerNumber, FingerNumber, FingerNumber, FingerNumber];
  barres?: BarreSpan[];
  difficulty: "open" | "easy" | "barre";
}

/**
 * Curated textbook open-position voicings for Standard High-G Ukulele (G4-C4-E4-A4).
 * Supplemented by the CSP solver for all extended chords and higher neck positions.
 */
const UKULELE_OPEN_DB: Record<string, UkeSpec[]> = {
  // C (0)
  "0:maj": [{ frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], difficulty: "open" }],
  "0:m": [{ frets: [0, 3, 3, 3], fingers: [0, 1, 2, 3], difficulty: "open" }],
  "0:7": [{ frets: [0, 0, 0, 1], fingers: [0, 0, 0, 1], difficulty: "open" }],
  "0:maj7": [{ frets: [0, 0, 0, 2], fingers: [0, 0, 0, 2], difficulty: "open" }],
  "0:m7": [{ frets: [3, 3, 3, 3], fingers: [1, 1, 1, 1], barres: [{ fret: 3, fromString: 0, toString: 3, finger: 1 }], difficulty: "barre" }],
  "0:sus4": [{ frets: [0, 0, 1, 3], fingers: [0, 0, 1, 3], difficulty: "open" }],
  "0:add9": [{ frets: [0, 2, 0, 3], fingers: [0, 1, 0, 2], difficulty: "open" }],

  // C# / Db (1)
  "1:maj": [{ frets: [1, 1, 1, 4], fingers: [1, 1, 1, 4], barres: [{ fret: 1, fromString: 0, toString: 2, finger: 1 }], difficulty: "barre" }],
  "1:m": [{ frets: [1, 1, 0, 4], fingers: [1, 2, 0, 4], difficulty: "easy" }],

  // D (2)
  "2:maj": [{ frets: [2, 2, 2, 0], fingers: [1, 2, 3, 0], difficulty: "open" }],
  "2:m": [{ frets: [2, 2, 1, 0], fingers: [2, 3, 1, 0], difficulty: "open" }],
  "2:7": [{ frets: [2, 2, 2, 3], fingers: [1, 1, 1, 2], barres: [{ fret: 2, fromString: 0, toString: 2, finger: 1 }], difficulty: "easy" }],
  "2:m7": [{ frets: [2, 2, 1, 3], fingers: [2, 3, 1, 4], difficulty: "easy" }],
  "2:maj7": [{ frets: [2, 2, 2, 4], fingers: [1, 1, 1, 3], barres: [{ fret: 2, fromString: 0, toString: 2, finger: 1 }], difficulty: "easy" }],
  "2:sus2": [{ frets: [2, 2, 0, 0], fingers: [1, 2, 0, 0], difficulty: "open" }],
  "2:sus4": [{ frets: [0, 2, 3, 0], fingers: [0, 1, 2, 0], difficulty: "open" }],

  // Eb (3)
  "3:maj": [{ frets: [0, 3, 3, 1], fingers: [0, 2, 3, 1], difficulty: "open" }],

  // E (4)
  "4:maj": [{ frets: [1, 4, 0, 2], fingers: [1, 4, 0, 2], difficulty: "easy" }],
  "4:m": [{ frets: [0, 4, 3, 2], fingers: [0, 3, 2, 1], difficulty: "open" }],
  "4:7": [{ frets: [1, 2, 0, 2], fingers: [1, 2, 0, 3], difficulty: "open" }],
  "4:m7": [{ frets: [0, 2, 0, 2], fingers: [0, 1, 0, 2], difficulty: "open" }],

  // F (5)
  "5:maj": [{ frets: [2, 0, 1, 0], fingers: [2, 0, 1, 0], difficulty: "open" }],
  "5:m": [{ frets: [1, 0, 1, 3], fingers: [1, 0, 2, 4], difficulty: "open" }],
  "5:7": [{ frets: [2, 3, 1, 0], fingers: [2, 3, 1, 0], difficulty: "open" }],
  "5:maj7": [{ frets: [2, 4, 1, 3], fingers: [2, 4, 1, 3], difficulty: "easy" }],
  "5:add9": [{ frets: [0, 0, 1, 0], fingers: [0, 0, 1, 0], difficulty: "open" }],

  // F# (6)
  "6:m": [{ frets: [2, 1, 2, 0], fingers: [2, 1, 3, 0], difficulty: "open" }],
  "6:m7": [{ frets: [2, 4, 2, 4], fingers: [1, 3, 2, 4], difficulty: "easy" }],

  // G (7)
  "7:maj": [{ frets: [0, 2, 3, 2], fingers: [0, 1, 3, 2], difficulty: "open" }],
  "7:m": [{ frets: [0, 2, 3, 1], fingers: [0, 2, 3, 1], difficulty: "open" }],
  "7:7": [{ frets: [0, 2, 1, 2], fingers: [0, 2, 1, 3], difficulty: "open" }],
  "7:maj7": [{ frets: [0, 2, 2, 2], fingers: [0, 1, 2, 3], difficulty: "open" }],
  "7:m7": [{ frets: [0, 2, 1, 1], fingers: [0, 2, 1, 1], barres: [{ fret: 1, fromString: 2, toString: 3, finger: 1 }], difficulty: "open" }],
  "7:sus4": [{ frets: [0, 2, 3, 3], fingers: [0, 1, 2, 3], difficulty: "open" }],

  // A (9)
  "9:maj": [{ frets: [2, 1, 0, 0], fingers: [2, 1, 0, 0], difficulty: "open" }],
  "9:m": [{ frets: [2, 0, 0, 0], fingers: [2, 0, 0, 0], difficulty: "open" }],
  "9:7": [{ frets: [0, 1, 0, 0], fingers: [0, 1, 0, 0], difficulty: "open" }],
  "9:m7": [{ frets: [0, 0, 0, 0], fingers: [0, 0, 0, 0], difficulty: "open" }],
  "9:maj7": [{ frets: [1, 1, 0, 0], fingers: [1, 2, 0, 0], difficulty: "open" }],
  "9:sus4": [{ frets: [2, 2, 0, 0], fingers: [1, 2, 0, 0], difficulty: "open" }],

  // Bb (10)
  "10:maj": [{ frets: [3, 2, 1, 1], fingers: [3, 2, 1, 1], barres: [{ fret: 1, fromString: 2, toString: 3, finger: 1 }], difficulty: "easy" }],
  "10:m": [{ frets: [3, 1, 1, 1], fingers: [3, 1, 1, 1], barres: [{ fret: 1, fromString: 1, toString: 3, finger: 1 }], difficulty: "barre" }],
  "10:7": [{ frets: [1, 2, 1, 1], fingers: [1, 2, 1, 1], barres: [{ fret: 1, fromString: 0, toString: 3, finger: 1 }], difficulty: "barre" }],

  // B (11)
  "11:maj": [{ frets: [4, 3, 2, 2], fingers: [3, 2, 1, 1], barres: [{ fret: 2, fromString: 2, toString: 3, finger: 1 }], difficulty: "barre" }],
  "11:m": [{ frets: [4, 2, 2, 2], fingers: [3, 1, 1, 1], barres: [{ fret: 2, fromString: 1, toString: 3, finger: 1 }], difficulty: "barre" }],
  "11:7": [{ frets: [2, 3, 2, 2], fingers: [1, 2, 1, 1], barres: [{ fret: 2, fromString: 0, toString: 3, finger: 1 }], difficulty: "barre" }],
};

const UKE_TUNING_MIDI = [67, 60, 64, 69];

export function getCuratedUkuleleVoicings(
  root: PitchClass,
  qualityKey: string
): ChordVoicing[] {
  const specs = UKULELE_OPEN_DB[`${root}:${qualityKey}`];
  if (!specs) return [];

  return specs.map((spec, idx) => ({
    frets: [...spec.frets],
    fingers: [...spec.fingers],
    baseFret: 1,
    barres: spec.barres ? spec.barres.map((b) => ({ ...b })) : [],
    midiNotes: spec.frets
      .map((f, s) => (typeof f === "number" ? UKE_TUNING_MIDI[s] + f : -1))
      .filter((n) => n >= 0),
    difficulty: spec.difficulty,
    shapeFamily: spec.difficulty === "open" ? "open" : "movable",
    positionIndex: idx,
    source: "db",
  }));
}
