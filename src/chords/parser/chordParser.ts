import type {
  ChordQuality,
  ChordSymbol,
  FretValue,
  NotationSystem,
  PitchClass,
} from "../types";
import { normalizeChordToken } from "./normalizer";

const NOTE_BASE_INTL: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const NOTE_BASE_EU_H: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 10,
  H: 11,
};

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;

export function pitchClassToName(
  pc: PitchClass,
  preferFlats = false,
  notation: NotationSystem = "intl"
): string {
  if (notation === "eu_h") {
    if (pc === 11) return "H";
    if (pc === 10) return "B";
  }
  return preferFlats ? FLAT_NAMES[pc] : SHARP_NAMES[pc];
}

export function parseNoteName(
  letter: string,
  accidental: string,
  notation: NotationSystem = "intl"
): { pitchClass: PitchClass; displayName: string } | null {
  const upper = letter.toUpperCase();
  const baseMap = notation === "eu_h" ? NOTE_BASE_EU_H : NOTE_BASE_INTL;
  const base = baseMap[upper];
  if (base === undefined) return null;

  let offset = 0;
  if (accidental === "#") offset = 1;
  else if (accidental === "b") offset = -1;
  else if (accidental !== "") return null;

  // In European H notation, Hb is Bb (10)
  const pc = (((base + offset) % 12) + 12) % 12 as PitchClass;
  const displayName = `${upper}${accidental}`;
  return { pitchClass: pc, displayName };
}

function parseExplicitFrets(rawBracket: string): FretValue[] | null {
  const inner = rawBracket.trim();
  let parts: string[];
  if (/^[xX0-9]{3,8}$/.test(inner)) {
    parts = inner.split("");
  } else {
    parts = inner.split(/[\s,-]+/).filter(Boolean);
  }
  if (parts.length < 3 || parts.length > 8) return null;

  const frets: FretValue[] = [];
  for (const p of parts) {
    if (p.toLowerCase() === "x") {
      frets.push("x");
    } else if (/^\d{1,2}$/.test(p)) {
      const n = Number(p);
      if (n < 0 || n > 24) return null;
      frets.push(n);
    } else {
      return null;
    }
  }
  return frets;
}

interface ParsedSuffix {
  quality: ChordQuality;
  extension: string;
  alterations: string[];
  added: string[];
  qualityKey: string;
  prettySuffix: string;
}

/**
 * Parses the suffix part after the root note (and before any slash bass).
 */
function parseChordSuffix(rawSuffix: string): ParsedSuffix | null {
  const s = rawSuffix.trim();
  if (s === "" || s === "M" || s === "maj") {
    return {
      quality: "major",
      extension: "",
      alterations: [],
      added: [],
      qualityKey: "maj",
      prettySuffix: "",
    };
  }

  // Exact fast-path normalized aliases for the most common guitar chord notations
  const cleaned = s.replace(/\(([^)]+)\)/g, "$1");

  // Power chord
  if (cleaned === "5") {
    return {
      quality: "5",
      extension: "",
      alterations: [],
      added: [],
      qualityKey: "5",
      prettySuffix: "5",
    };
  }

  // Match structured suffix:
  // [quality prefix] [extension] [sus] [add] [alterations]
  const re =
    /^(maj|min|dim|aug|m|M|-|\+)?(maj13|maj9|maj7|M13|M9|M7|6\/9|69|13|11|9|7|6)?(sus2|sus4|sus)?((?:add(?:2|4|9|11|13))*)((?:(?:b5|#5|b9|#9|#11|b13|alt))*)$/;

  const match = re.exec(cleaned);
  if (!match) return null;

  const [, rawQual = "", rawExt = "", rawSus = "", rawAdd = "", rawAlt = ""] = match;

  // Reject impossible empty or duplicate combinations like "mM" without extension or "majmaj7"
  if (rawQual === "maj" && rawExt.startsWith("maj")) return null;
  if ((rawQual === "M" || rawQual === "maj") && rawExt === "" && rawSus === "" && rawAdd === "" && rawAlt === "") {
    return {
      quality: "major",
      extension: "",
      alterations: [],
      added: [],
      qualityKey: "maj",
      prettySuffix: "",
    };
  }

  let quality: ChordQuality = "major";
  if (rawQual === "m" || rawQual === "min" || rawQual === "-") quality = "minor";
  else if (rawQual === "dim") quality = "dim";
  else if (rawQual === "aug" || rawQual === "+") quality = "aug";

  let extension = rawExt;
  if (extension === "M7") extension = "maj7";
  else if (extension === "M9") extension = "maj9";
  else if (extension === "M13") extension = "maj13";
  else if (extension === "69") extension = "6/9";

  // Handle "maj" quality prefix combined with numeric extension like Cmaj7, Cmaj9, Cmaj13
  if ((rawQual === "maj" || rawQual === "M") && (extension === "7" || extension === "9" || extension === "13")) {
    extension = `maj${extension}`;
  }
  // Reject nonsensical "maj" + non-7/9/13 like "Cmaj6" or "Cmaj11" unless valid
  if ((rawQual === "maj" || rawQual === "M") && extension !== "" && !extension.startsWith("maj")) {
    return null;
  }

  // Handle sus
  if (rawSus) {
    if (quality !== "major") return null;
    quality = rawSus === "sus2" ? "sus2" : "sus4";
  }

  const added = rawAdd ? rawAdd.match(/add(?:2|4|9|11|13)/g) ?? [] : [];
  const alterations = rawAlt ? rawAlt.match(/b5|#5|b9|#9|#11|b13|alt/g) ?? [] : [];

  // Normalize "add2" -> "add9" for lookup compatibility
  const normAdded = added.map((a) => (a === "add2" ? "add9" : a));

  // Build canonical qualityKey & prettySuffix
  const qualityKey = buildQualityKey(quality, extension, normAdded, alterations);
  const prettySuffix = buildPrettySuffix(quality, extension, added, alterations);

  return {
    quality,
    extension,
    alterations,
    added: normAdded,
    qualityKey,
    prettySuffix,
  };
}

function buildQualityKey(
  quality: ChordQuality,
  extension: string,
  added: string[],
  alterations: string[]
): string {
  const altStr = alterations.join("");
  const addStr = added.join("");

  if (quality === "5") return "5";
  if (quality === "sus2") return extension ? `${extension}sus2` : "sus2";
  if (quality === "sus4") return extension ? `${extension}sus4` : "sus4";
  if (quality === "dim") return `${extension ? `dim${extension}` : "dim"}${addStr}${altStr}`;
  if (quality === "aug") return `${extension ? `aug${extension}` : "aug"}${addStr}${altStr}`;

  if (quality === "minor") {
    if (extension === "maj7") return `mMaj7${addStr}${altStr}`;
    if (extension === "maj9") return `mMaj9${addStr}${altStr}`;
    return `m${extension}${addStr}${altStr}`;
  }

  // Major
  if (!extension && !addStr && !altStr) return "maj";
  return `${extension}${addStr}${altStr}`;
}

function buildPrettySuffix(
  quality: ChordQuality,
  extension: string,
  added: string[],
  alterations: string[]
): string {
  const key = buildQualityKey(quality, extension, added, alterations);
  return key === "maj" ? "" : key;
}

/**
 * Parses a single chord symbol token (optionally with `(baseFret)` or `[x32010]`).
 * Returns null if the token is not a valid chord.
 */
export function parseChordSymbol(
  rawToken: string,
  notation: NotationSystem = "intl"
): ChordSymbol | null {
  const normalized = normalizeChordToken(rawToken);
  if (!normalized) return null;

  let working = normalized;
  let explicitFrets: FretValue[] | undefined;
  let explicitBaseFret: number | undefined;

  // 1. Optional explicit fret notation at end: e.g. "C[x32010]" or "C [x32010]"
  const bracketMatch = /^(.*?)\s*\[([^\]]+)\]$/.exec(working);
  if (bracketMatch) {
    const parsedFrets = parseExplicitFrets(bracketMatch[2]);
    if (!parsedFrets) return null;
    explicitFrets = parsedFrets;
    working = bracketMatch[1].trim();
  }

  // 2. Optional explicit base fret hint at end: e.g. "Am(5)"
  const fretHintMatch = /^(.*?)\((\d{1,2})\)$/.exec(working);
  if (fretHintMatch) {
    const fret = Number(fretHintMatch[2]);
    if (fret < 1 || fret > 15) return null;
    explicitBaseFret = fret;
    working = fretHintMatch[1].trim();
  }

  // 3. Extract root note
  const rootPattern = notation === "eu_h" ? /^([A-GH])([#b]?)(.*)$/ : /^([A-G])([#b]?)(.*)$/;
  const rootMatch = rootPattern.exec(working);
  if (!rootMatch) return null;

  const [, rootLetter, rootAcc, remainder] = rootMatch;
  const parsedRoot = parseNoteName(rootLetter, rootAcc, notation);
  if (!parsedRoot) return null;

  // 4. Split optional slash bass, taking care NOT to split "6/9"
  let suffixPart = remainder;
  let bass: PitchClass | undefined;
  let bassName: string | undefined;

  const bassPattern =
    notation === "eu_h" ? /^(.*)\/([A-GH][#b]?)$/ : /^(.*)\/([A-G][#b]?)$/;
  const bassMatch = bassPattern.exec(remainder);
  if (bassMatch) {
    suffixPart = bassMatch[1];
    const bStr = bassMatch[2];
    const parsedBass = parseNoteName(bStr[0], bStr.slice(1), notation);
    if (!parsedBass) return null;
    bass = parsedBass.pitchClass;
    bassName = parsedBass.displayName;
  }

  // 5. Parse quality, extensions, alterations
  const parsedSuffix = parseChordSuffix(suffixPart);
  if (!parsedSuffix) return null;

  const bassSuffix = bass !== undefined ? `/${bass}` : "";
  const bassDisplay = bassName ? `/${bassName}` : "";

  return {
    raw: rawToken.trim(),
    displayName: `${parsedRoot.displayName}${parsedSuffix.prettySuffix}${bassDisplay}`,
    root: parsedRoot.pitchClass,
    rootName: parsedRoot.displayName,
    quality: parsedSuffix.quality,
    extension: parsedSuffix.extension,
    alterations: parsedSuffix.alterations,
    added: parsedSuffix.added,
    bass,
    bassName,
    explicitBaseFret,
    explicitFrets,
    qualityKey: parsedSuffix.qualityKey,
    canonicalKey: `${parsedRoot.pitchClass}:${parsedSuffix.qualityKey}${bassSuffix}`,
  };
}
