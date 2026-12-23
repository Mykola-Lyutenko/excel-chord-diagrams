import type { ChordSymbol, PitchClass } from "../types";

export interface ChordIntervalFormula {
  /** Semitone intervals (0..11) from root that MUST be present (when string count allows) */
  required: number[];
  /** Additional chord intervals (e.g. 5th) that enrich the chord and are allowed */
  optional: number[];
  /** Full set of valid chord intervals (required ∪ optional) */
  allowed: number[];
  /** Target bass pitch class (chord.bass ?? chord.root) */
  bassPc: PitchClass;
}

const FORMULA_BY_QUALITY: Record<string, { required: number[]; optional: number[] }> = {
  maj: { required: [0, 4], optional: [7] },
  m: { required: [0, 3], optional: [7] },
  "5": { required: [0, 7], optional: [] },
  "7": { required: [0, 4, 10], optional: [7] },
  m7: { required: [0, 3, 10], optional: [7] },
  maj7: { required: [0, 4, 11], optional: [7] },
  mMaj7: { required: [0, 3, 11], optional: [7] },
  sus2: { required: [0, 2], optional: [7] },
  sus4: { required: [0, 5], optional: [7] },
  "7sus4": { required: [0, 5, 10], optional: [7] },
  "6": { required: [0, 4, 9], optional: [7] },
  m6: { required: [0, 3, 9], optional: [7] },
  "6/9": { required: [0, 4, 9, 2], optional: [7] },
  dim: { required: [0, 3, 6], optional: [] },
  dim7: { required: [0, 3, 6, 9], optional: [] },
  m7b5: { required: [0, 3, 6, 10], optional: [] },
  aug: { required: [0, 4, 8], optional: [] },
  add9: { required: [0, 4, 2], optional: [7] },
  madd9: { required: [0, 3, 2], optional: [7] },
  "9": { required: [0, 4, 10, 2], optional: [7] },
  m9: { required: [0, 3, 10, 2], optional: [7] },
  maj9: { required: [0, 4, 11, 2], optional: [7] },
  "11": { required: [0, 5, 10], optional: [2, 7] },
  m11: { required: [0, 3, 5, 10], optional: [7, 2] },
  "13": { required: [0, 4, 10, 9], optional: [7, 2] },
  m13: { required: [0, 3, 10, 9], optional: [7, 2] },
  maj13: { required: [0, 4, 11, 9], optional: [7, 2] },
  "7b9": { required: [0, 4, 10, 1], optional: [7] },
  "7#9": { required: [0, 4, 10, 3], optional: [7] },
  "7b5": { required: [0, 4, 6, 10], optional: [] },
  "7#5": { required: [0, 4, 8, 10], optional: [] },
  "7#11": { required: [0, 4, 10, 6], optional: [7] },
  "7b13": { required: [0, 4, 10, 8], optional: [] },
  "7alt": { required: [0, 4, 10, 3], optional: [8, 1] },
  aug7: { required: [0, 4, 8, 10], optional: [] },
  "9sus4": { required: [0, 5, 10, 2], optional: [7] },
  add11: { required: [0, 4, 5], optional: [7] },
  madd11: { required: [0, 3, 5], optional: [7] },
};

/**
 * Returns the exact pitch-class interval formula for any parsed ChordSymbol.
 */
export function getChordIntervals(chord: ChordSymbol): ChordIntervalFormula {
  const bassPc = chord.bass ?? chord.root;
  const direct = FORMULA_BY_QUALITY[chord.qualityKey];

  let required: number[];
  let optional: number[];

  if (direct) {
    required = [...direct.required];
    optional = [...direct.optional];
  } else {
    // Synthesize dynamically from parsed AST fields
    required = [0];
    optional = [];
    if (chord.quality === "minor") {
      required.push(3);
      optional.push(7);
    } else if (chord.quality === "dim") {
      required.push(3, 6);
    } else if (chord.quality === "aug") {
      required.push(4, 8);
    } else if (chord.quality === "sus2") {
      required.push(2);
      optional.push(7);
    } else if (chord.quality === "sus4") {
      required.push(5);
      optional.push(7);
    } else if (chord.quality === "5") {
      required.push(7);
    } else {
      required.push(4);
      optional.push(7);
    }

    if (chord.extension === "6") required.push(9);
    else if (chord.extension === "6/9") required.push(9, 2);
    else if (chord.extension === "7") required.push(10);
    else if (chord.extension === "maj7") required.push(11);
    else if (chord.extension === "9") required.push(10, 2);
    else if (chord.extension === "maj9") required.push(11, 2);
    else if (chord.extension === "11") required.push(10, 5);
    else if (chord.extension === "13") required.push(10, 9);
    else if (chord.extension === "maj13") required.push(11, 9);

    for (const a of chord.added) {
      if (a === "add9") required.push(2);
      else if (a === "add11") required.push(5);
      else if (a === "add13") required.push(9);
    }
    for (const alt of chord.alterations) {
      if (alt === "b5") {
        optional = optional.filter((i) => i !== 7);
        required.push(6);
      } else if (alt === "#5") {
        optional = optional.filter((i) => i !== 7);
        required.push(8);
      } else if (alt === "b9") required.push(1);
      else if (alt === "#9") required.push(3);
      else if (alt === "#11") required.push(6);
      else if (alt === "b13") required.push(8);
    }
  }

  const reqSet = Array.from(new Set(required));
  const optSet = Array.from(new Set(optional.filter((i) => !reqSet.includes(i))));
  const allowedSet = new Set([...reqSet, ...optSet]);

  // If explicit slash bass is outside chord tones (e.g. C/D or Am/G), allow the bass interval!
  const bassInterval = (bassPc - chord.root + 12) % 12;
  allowedSet.add(bassInterval);

  return {
    required: reqSet,
    optional: optSet,
    allowed: Array.from(allowedSet),
    bassPc,
  };
}
