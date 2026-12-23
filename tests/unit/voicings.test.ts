import { describe, expect, it } from "vitest";
import { parseChordSymbol } from "../../src/chords/parser/chordParser";
import {
  getGuitarVoicingsForRootAndQuality,
  STANDARD_GUITAR_TUNING_PC,
  SUPPORTED_QUALITY_KEYS,
} from "../../src/chords/voicings/guitarDb";
import {
  getLowestSoundingPitchClass,
  resolveChordVoicings,
} from "../../src/chords/voicings/voicingResolver";
import type { ChordVoicing, PitchClass } from "../../src/chords/types";

/**
 * Expected allowed pitch-class intervals (semitones from root) for every supported qualityKey.
 * Used to mathematically audit EVERY voicing in guitarDb across all 12 keys.
 */
const QUALITY_ALLOWED_INTERVALS: Record<string, { required: number[]; allowed: number[] }> = {
  maj: { required: [0, 4], allowed: [0, 4, 7] },
  m: { required: [0, 3], allowed: [0, 3, 7] },
  "5": { required: [0, 7], allowed: [0, 7] },
  "7": { required: [0, 4, 10], allowed: [0, 4, 7, 10] },
  m7: { required: [0, 3, 10], allowed: [0, 3, 7, 10] },
  maj7: { required: [0, 4, 11], allowed: [0, 4, 7, 11] },
  mMaj7: { required: [0, 3, 11], allowed: [0, 3, 7, 11] },
  sus2: { required: [0, 2], allowed: [0, 2, 7] },
  sus4: { required: [0, 5], allowed: [0, 5, 7] },
  "7sus4": { required: [0, 5, 10], allowed: [0, 5, 7, 10] },
  "6": { required: [0, 4, 9], allowed: [0, 4, 7, 9] },
  m6: { required: [0, 3, 9], allowed: [0, 3, 7, 9] },
  "6/9": { required: [0, 4, 9, 2], allowed: [0, 2, 4, 7, 9] },
  dim: { required: [0, 3, 6], allowed: [0, 3, 6] },
  dim7: { required: [0, 3, 6, 9], allowed: [0, 3, 6, 9] },
  m7b5: { required: [0, 3, 6, 10], allowed: [0, 3, 6, 10] },
  aug: { required: [0, 4, 8], allowed: [0, 4, 8] },
  add9: { required: [0, 4, 2], allowed: [0, 2, 4, 7] },
  madd9: { required: [0, 3, 2], allowed: [0, 2, 3, 7] },
  "9": { required: [0, 4, 10, 2], allowed: [0, 2, 4, 7, 10] },
  m9: { required: [0, 3, 10, 2], allowed: [0, 2, 3, 7, 10] },
  maj9: { required: [0, 4, 2], allowed: [0, 2, 4, 7, 11] },
  "11": { required: [0, 5, 10], allowed: [0, 2, 4, 5, 7, 10] },
  m11: { required: [0, 3, 5, 10], allowed: [0, 2, 3, 5, 7, 10] },
  "13": { required: [0, 4, 10, 9], allowed: [0, 2, 4, 7, 9, 10] },
  "7b9": { required: [0, 4, 10, 1], allowed: [0, 1, 4, 7, 10] },
  "7#9": { required: [0, 4, 10, 3], allowed: [0, 3, 4, 7, 10] },
  "7b5": { required: [0, 4, 6, 10], allowed: [0, 4, 6, 10] },
  "7#5": { required: [0, 4, 8, 10], allowed: [0, 4, 8, 10] },
};

function getVoicingIntervals(root: PitchClass, v: ChordVoicing): Set<number> {
  const intervals = new Set<number>();
  for (let s = 0; s < 6; s++) {
    const f = v.frets[s];
    if (typeof f === "number") {
      const pc = (STANDARD_GUITAR_TUNING_PC[s] + f) % 12;
      intervals.add((pc - root + 12) % 12);
    }
  }
  return intervals;
}

describe("guitarDb musical integrity audit", () => {
  it("generates mathematically valid voicings for all 12 roots x all supported qualities", () => {
    const allRoots: PitchClass[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

    for (const qualityKey of SUPPORTED_QUALITY_KEYS) {
      const spec = QUALITY_ALLOWED_INTERVALS[qualityKey];
      expect(spec, `Missing audit spec for ${qualityKey}`).toBeDefined();

      for (const root of allRoots) {
        const voicings = getGuitarVoicingsForRootAndQuality(root, qualityKey);
        expect(voicings.length, `No voicings for root=${root} quality=${qualityKey}`).toBeGreaterThan(0);

        for (const v of voicings) {
          expect(v.frets).toHaveLength(6);
          expect(v.fingers).toHaveLength(6);
          expect(v.baseFret).toBeGreaterThanOrEqual(1);

          for (const b of v.barres) {
            expect(b.fromString).toBeLessThan(b.toString);
            expect(b.fret).toBeGreaterThan(0);
          }

          const intervals = getVoicingIntervals(root, v);
          for (const req of spec.required) {
            expect(
              intervals.has(req),
              `Missing interval ${req} in root=${root} quality=${qualityKey} frets=[${v.frets.join(",")}]`
            ).toBe(true);
          }
          for (const actual of intervals) {
            expect(
              spec.allowed.includes(actual),
              `Unexpected interval ${actual} in root=${root} quality=${qualityKey} frets=[${v.frets.join(",")}]`
            ).toBe(true);
          }
        }
      }
    }
  });
});

describe("resolveChordVoicings", () => {
  it("returns multiple neck positions for common chords to enable progression optimization", () => {
    const am = parseChordSymbol("Am")!;
    const voicings = resolveChordVoicings(am);
    expect(voicings.length).toBeGreaterThanOrEqual(3);
    expect(voicings[0].frets).toEqual(["x", 0, 2, 2, 1, 0]);
    expect(voicings.some((v) => v.baseFret === 5)).toBe(true);
  });

  it("resolves curated and adapted slash chords with matching lowest bass note", () => {
    for (const token of ["C/G", "D/F#", "G/B", "Am/G", "F/C", "Em/G"]) {
      const chord = parseChordSymbol(token)!;
      const voicings = resolveChordVoicings(chord);
      expect(voicings.length).toBeGreaterThan(0);
      expect(getLowestSoundingPitchClass(voicings[0])).toBe(chord.bass);
    }
  });

  it("respects explicit fret bracket and base-fret hint", () => {
    const explicit = resolveChordVoicings(parseChordSymbol("C [x32010]")!);
    expect(explicit).toHaveLength(1);
    expect(explicit[0].frets).toEqual(["x", 3, 2, 0, 1, 0]);
    expect(explicit[0].source).toBe("explicit");

    const hinted = resolveChordVoicings(parseChordSymbol("Am(5)")!);
    expect(hinted[0].baseFret).toBe(5);
  });

  it("gracefully falls back for uncommon extended chords", () => {
    const exotic = resolveChordVoicings(parseChordSymbol("Cmaj13")!);
    expect(exotic.length).toBeGreaterThan(0);
    expect(exotic[0].source).toBe("fallback");
  });
});
