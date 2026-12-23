import type { ChordSymbol, NotationSystem, PitchClass } from "../types";
import { parseChordSymbol, pitchClassToName } from "../parser/chordParser";
import { parseCellText } from "../parser/tokenizer";

export interface TransposeOptions {
  preferFlats?: boolean;
  notation?: NotationSystem;
}

/**
 * Transposes a PitchClass by `semitones` (positive or negative).
 */
export function transposePitchClass(pc: PitchClass, semitones: number): PitchClass {
  return ((((pc + semitones) % 12) + 12) % 12) as PitchClass;
}

/**
 * Transposes a single parsed ChordSymbol by `semitones`.
 * Preserves quality, extensions, alterations, and slash bass (transposed accordingly).
 * Drops explicit fret/position hints since transposition moves the chord.
 */
export function transposeChordSymbol(
  chord: ChordSymbol,
  semitones: number,
  options: TransposeOptions = {}
): ChordSymbol {
  if (semitones % 12 === 0) return chord;

  const notation = options.notation ?? "intl";
  const preferFlats =
    options.preferFlats ?? (chord.rootName.includes("b") || (chord.bassName?.includes("b") ?? false));

  const newRoot = transposePitchClass(chord.root, semitones);
  const newRootName = pitchClassToName(newRoot, preferFlats, notation);

  const suffix = chord.qualityKey === "maj" ? "" : chord.qualityKey;
  let newBass: PitchClass | undefined;
  let newBassName: string | undefined;

  if (chord.bass !== undefined) {
    newBass = transposePitchClass(chord.bass, semitones);
    newBassName = pitchClassToName(newBass, preferFlats, notation);
  }

  const rebuilt = `${newRootName}${suffix}${newBassName ? `/${newBassName}` : ""}`;
  return parseChordSymbol(rebuilt, notation) ?? {
    ...chord,
    raw: rebuilt,
    displayName: rebuilt,
    root: newRoot,
    rootName: newRootName,
    bass: newBass,
    bassName: newBassName,
    explicitBaseFret: undefined,
    explicitFrets: undefined,
    canonicalKey: `${newRoot}:${chord.qualityKey}${newBass !== undefined ? `/${newBass}` : ""}`,
  };
}

/**
 * Transposes all chords inside a cell text string while keeping original separators (`|`, `,`, spaces).
 */
export function transposeCellText(
  cellText: string,
  semitones: number,
  options: TransposeOptions = {}
): string {
  const notation = options.notation ?? "intl";
  const parsed = parseCellText(cellText, notation);
  if (parsed.kind !== "single" && parsed.kind !== "progression") {
    return cellText;
  }

  const transposed = parsed.chords.map((c) => transposeChordSymbol(c, semitones, options));
  if (transposed.length === 1) {
    return `${parsed.leadingSeparator ?? ""}${transposed[0].displayName}${parsed.trailingSeparator ?? ""}`;
  }

  let out = parsed.leadingSeparator ?? "";
  for (let i = 0; i < transposed.length; i++) {
    out += transposed[i].displayName;
    if (i < parsed.separators.length) {
      out += parsed.separators[i];
    }
  }
  out += parsed.trailingSeparator ?? "";
  return out;
}
