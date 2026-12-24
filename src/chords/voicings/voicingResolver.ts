import type {
  ActiveInstrumentConfig,
  ChordSymbol,
  ChordVoicing,
  FingerNumber,
  FretValue,
  PitchClass,
  VoicingResolveOptions,
} from "../types";
import {
  getCuratedSlashVoicings,
  getGuitarVoicingsForRootAndQuality,
  STANDARD_GUITAR_TUNING_PC,
} from "./guitarDb";
import {
  DEFAULT_INSTRUMENT_CONFIG,
  getInstrumentProfile,
  isStandardHighGUkulele,
  isStandardSixStringGuitar,
} from "./instruments";
import { resolvePianoVoicings } from "./pianoVoicings";
import { getCuratedUkuleleVoicings } from "./ukuleleDb";
import { assignFingersAndBarres, solveFretboardVoicings } from "./voicingSolver";

/**
 * Fallback reduction chain for uncommon extended/altered quality keys on static guitar DB.
 */
const QUALITY_FALLBACKS: Record<string, string[]> = {
  maj13: ["maj9", "maj7", "maj"],
  m13: ["m11", "m9", "m7", "m"],
  mMaj9: ["mMaj7", "m"],
  "7alt": ["7#9", "7b9", "7#5", "7"],
  "7#11": ["7b5", "7"],
  "7b13": ["7#5", "7"],
  "9sus4": ["7sus4", "sus4"],
  "13sus4": ["7sus4", "sus4"],
  add11: ["sus4", "maj"],
  madd11: ["m11", "m"],
  add13: ["6", "maj"],
  madd13: ["m6", "m"],
  "9b5": ["7b5", "9", "7"],
  "9#5": ["7#5", "9", "7"],
  aug7: ["7#5", "aug"],
  dim9: ["dim7", "dim"],
};

function computeBaseFret(frets: FretValue[]): number {
  const positive = frets.filter((f): f is number => typeof f === "number" && f > 0);
  if (positive.length === 0) return 1;
  const minF = Math.min(...positive);
  const maxF = Math.max(...positive);
  return maxF <= 4 ? 1 : minF;
}

/**
 * Builds an explicit user-supplied voicing like `C [x32010]` or `C [0003]`.
 */
function buildExplicitVoicing(frets: FretValue[], allowThumb = false): ChordVoicing {
  const assigned = assignFingersAndBarres(frets, allowThumb);
  const fingers: FingerNumber[] =
    assigned?.fingers ?? new Array<FingerNumber>(frets.length).fill(0);
  return {
    frets: [...frets],
    fingers,
    usesThumb: assigned?.usesThumb || undefined,
    baseFret: computeBaseFret(frets),
    barres: assigned?.barres ?? [],
    difficulty: assigned?.difficulty ?? "easy",
    shapeFamily: "custom",
    positionIndex: 0,
    source: "explicit",
  };
}

/**
 * Returns the true acoustic lowest sounding pitch class of a voicing
 * (for piano: min MIDI note; for fretted: min `tuningMidi[s] + fret` across sounding strings).
 */
export function getLowestSoundingPitchClass(
  voicing: ChordVoicing,
  tuningMidi?: number[]
): PitchClass | null {
  if (voicing.shapeFamily === "piano" && voicing.midiNotes && voicing.midiNotes.length > 0) {
    const minM = Math.min(...voicing.midiNotes);
    return (((minM % 12) + 12) % 12) as PitchClass;
  }

  let lowestMidi = Infinity;
  let fallbackPc: PitchClass | null = null;
  for (let s = 0; s < voicing.frets.length; s++) {
    const f = voicing.frets[s];
    if (typeof f === "number") {
      if (tuningMidi && tuningMidi[s] !== undefined) {
        const midi = tuningMidi[s] + f;
        if (midi < lowestMidi) lowestMidi = midi;
      } else if (fallbackPc === null) {
        const base = STANDARD_GUITAR_TUNING_PC[s] ?? 4;
        fallbackPc = ((((base + f) % 12) + 12) % 12) as PitchClass;
      }
    }
  }

  if (lowestMidi < Infinity) {
    return (((lowestMidi % 12) + 12) % 12) as PitchClass;
  }
  return fallbackPc;
}

/**
 * Adapts standard 6-string guitar voicings to satisfy a requested slash bass note.
 */
function adaptVoicingsForSlashBass(
  baseVoicings: ChordVoicing[],
  bass: PitchClass,
  useThumb = true
): ChordVoicing[] {
  const adapted: ChordVoicing[] = [];
  const seen = new Set<string>();

  const pushUnique = (v: ChordVoicing) => {
    const sig = v.frets.join(",");
    if (seen.has(sig)) return;
    seen.add(sig);
    adapted.push({ ...v, positionIndex: adapted.length });
  };

  for (const v of baseVoicings) {
    if (getLowestSoundingPitchClass(v) === bass) {
      pushUnique(v);
      continue;
    }

    for (let cut = 1; cut <= 2; cut++) {
      const f = v.frets[cut];
      if (typeof f === "number" && (STANDARD_GUITAR_TUNING_PC[cut] + f) % 12 === bass) {
        const newFrets = [...v.frets];
        const newFingers = [...v.fingers];
        for (let k = 0; k < cut; k++) {
          newFrets[k] = "x";
          newFingers[k] = 0;
        }
        const soundingCount = newFrets.filter((x) => typeof x === "number").length;
        if (soundingCount >= 4) {
          pushUnique({
            ...v,
            frets: newFrets,
            fingers: newFingers,
            usesThumb: undefined,
            baseFret: computeBaseFret(newFrets),
            barres: v.barres
              .filter((b) => b.toString >= cut)
              .map((b) => ({
                ...b,
                fromString: Math.max(b.fromString, cut),
              })),
            source: "slash_adapted",
          });
        }
      }
    }

    if (v.frets[0] === "x") {
      const posFrets = v.frets.filter((x): x is number => typeof x === "number" && x > 0);
      const minF = posFrets.length ? Math.min(...posFrets) : 1;
      const maxF = posFrets.length ? Math.max(...posFrets) : 3;

      const bassFretLow = (bass - STANDARD_GUITAR_TUNING_PC[0] + 12) % 12;
      const candidates = bassFretLow === 0 ? [0, 12] : [bassFretLow];
      for (const bf of candidates) {
        const reachable =
          bf === 0 ||
          (bf >= Math.max(1, minF - 2) &&
            bf <= maxF + 2 &&
            Math.max(maxF, bf) - Math.min(minF, bf) <= 4);
        if (reachable) {
          const newFrets = [...v.frets];
          newFrets[0] = bf;
          if (bf === 0) {
            const newFingers = [...v.fingers];
            newFingers[0] = 0;
            pushUnique({
              ...v,
              frets: newFrets,
              fingers: newFingers,
              usesThumb: undefined,
              baseFret: computeBaseFret(newFrets),
              source: "slash_adapted",
            });
          } else if (
            useThumb &&
            bf <= 12 &&
            (v.frets[1] === 0 || v.frets[1] === "x") &&
            bf >= minF - 2 &&
            bf <= maxF + 1
          ) {
            // Ergonomic thumb (`0`) wrap over 6th string preserves upper fingers 1..4 intact!
            const newFingers = [...v.fingers];
            newFingers[0] = 0;
            pushUnique({
              ...v,
              frets: newFrets,
              fingers: newFingers,
              usesThumb: true,
              baseFret: computeBaseFret(newFrets),
              difficulty: v.difficulty === "open" ? "open" : "easy",
              source: "slash_adapted",
            });
          } else {
            // Non-thumb: recompute valid non-colliding fingers 1..4 via finger solver
            const assigned = assignFingersAndBarres(newFrets, useThumb);
            if (assigned) {
              pushUnique({
                ...v,
                frets: newFrets,
                fingers: assigned.fingers,
                usesThumb: assigned.usesThumb || undefined,
                barres: assigned.barres,
                baseFret: computeBaseFret(newFrets),
                difficulty: assigned.difficulty,
                source: "slash_adapted",
              });
            }
          }
        }
      }
    }
  }

  return adapted;
}

function mergeUniqueVoicings(lists: ChordVoicing[][]): ChordVoicing[] {
  const merged: ChordVoicing[] = [];
  const seen = new Set<string>();
  for (const list of lists) {
    for (const v of list) {
      const sig = v.frets.length > 0 ? v.frets.join(",") : (v.midiNotes ?? []).join(",");
      if (!seen.has(sig)) {
        seen.add(sig);
        merged.push({ ...v, positionIndex: merged.length });
      }
    }
  }
  return merged;
}

/**
 * Resolves all playable voicings for a parsed ChordSymbol on ANY supported instrument & tuning.
 * Defaults to standard 6-string guitar when `instrument` is omitted.
 */
export function resolveChordVoicings(
  chord: ChordSymbol,
  instrument: ActiveInstrumentConfig = DEFAULT_INSTRUMENT_CONFIG,
  options?: VoicingResolveOptions
): ChordVoicing[] {
  const profile = getInstrumentProfile(instrument.instrumentId);
  const allowThumb =
    (options?.useThumbOnSixthString ?? true) &&
    (instrument.instrumentId === "guitar-6" || instrument.instrumentId === "guitalele");

  // 1. Piano / Keyboard
  if (profile.kind === "piano") {
    return resolvePianoVoicings(chord);
  }

  // 2. Explicit user-supplied frets matching active string count (e.g. `C [x32010]`, `C [0003]`)
  if (chord.explicitFrets && chord.explicitFrets.length === instrument.tuningMidi.length) {
    return [buildExplicitVoicing(chord.explicitFrets, allowThumb)];
  }

  let voicings: ChordVoicing[];

  // 3. Standard 6-string guitar: curated DB + CAGED templates (fast & textbook idiomatic)
  if (isStandardSixStringGuitar(instrument)) {
    const keysToTry = [
      chord.qualityKey,
      ...(QUALITY_FALLBACKS[chord.qualityKey] ?? []),
      chord.quality === "minor" ? "m" : "maj",
    ];

    let baseVoicings: ChordVoicing[] = [];
    for (const qk of keysToTry) {
      const found = getGuitarVoicingsForRootAndQuality(chord.root, qk, allowThumb);
      if (found.length > 0) {
        baseVoicings =
          qk === chord.qualityKey
            ? found
            : found.map((v) => ({ ...v, source: "fallback" as const }));
        break;
      }
    }

    if (chord.bass !== undefined && chord.bass !== chord.root) {
      const curatedSlash = getCuratedSlashVoicings(chord.canonicalKey, allowThumb);
      const adaptedSlash = adaptVoicingsForSlashBass(baseVoicings, chord.bass, allowThumb);
      const solvedSlash = solveFretboardVoicings(chord, instrument, 5, allowThumb);
      const combined = mergeUniqueVoicings([curatedSlash, adaptedSlash, solvedSlash]);
      // Strictly keep ONLY voicings whose acoustic lowest note is the requested slash bass!
      const exactBass = combined.filter(
        (v) => getLowestSoundingPitchClass(v, instrument.tuningMidi) === chord.bass
      );
      voicings =
        exactBass.length > 0
          ? exactBass.map((v, idx) => ({ ...v, positionIndex: idx }))
          : mergeUniqueVoicings([combined, baseVoicings]);
    } else {
      voicings = baseVoicings;
    }
  } else if (isStandardHighGUkulele(instrument)) {
    // 4. Standard High-G Ukulele: curated textbook open shapes + CSP solver higher positions
    const curatedUke =
      chord.bass === undefined || chord.bass === chord.root
        ? getCuratedUkuleleVoicings(chord.root, chord.qualityKey)
        : [];
    const solved = solveFretboardVoicings(chord, instrument, 5, false);
    voicings = mergeUniqueVoicings([curatedUke, solved]).slice(0, 6);
  } else {
    // 5. All other instruments & custom tunings (Drop D, Open G, DADGAD, Eb, Mandolin, Bass 4/5,
    //    Banjo 4/5, 7/8-string guitars, Guitalele, Domra, Balalaika, custom per-string tunings!)
    voicings = solveFretboardVoicings(chord, instrument, 5, allowThumb);
  }

  // 6. Explicit base-fret hint e.g. `Am(5)` prioritizes voicings nearest that fret
  if (chord.explicitBaseFret !== undefined && voicings.length > 1) {
    const targetFret = chord.explicitBaseFret;
    voicings = [...voicings]
      .sort((a, b) => Math.abs(a.baseFret - targetFret) - Math.abs(b.baseFret - targetFret))
      .map((v, idx) => ({ ...v, positionIndex: idx }));
  }

  return voicings;
}
