import type {
  CellNotationMarks,
  ChordSymbol,
  NotationSystem,
  ParsedCellResult,
  RepeatBarKind,
} from "../types";
import { parseChordSymbol } from "./chordParser";
import { normalizeCellInput } from "./normalizer";
import {
  detectInlineRepeat,
  extractCellNotationMarks,
  hasNotationMarks,
} from "./notationMarks";

/**
 * Splits a cell string into raw tokens while keeping `[...]` voicing hints attached
 * to their preceding chord and preserving separator characters (`|:`, `:|`, `:|:`, `|`, `,`, `-`, `→`, whitespace).
 */
function splitCellIntoTokensAndSeparators(input: string): {
  tokens: string[];
  leadingSeparator: string;
  separators: string[];
  trailingSeparator: string;
} {
  // Collapse space before inline voicing bracket: "C [x32010]" -> "C[x32010]"
  const compact = input.replace(/\s+(\[[^\]]+\])/g, "$1");

  // Match separator chunks (including inline repeat bars `:|:`, `|:`, `:|`, `𝄆`, `𝄇`, `|`)
  // Hyphen '-' is treated as a separator ONLY when surrounded by whitespace (e.g. "Am - F").
  const parts = compact.split(
    /(\s*(?::\|{1,2}:|\|{1,2}:|:\|{1,2}|𝄆|𝄇|\||,|;|→|->|\s-\s)\s*|\s+)/g
  );

  const tokens: string[] = [];
  const separators: string[] = [];
  let leadingSeparator = "";
  let pendingSep = "";

  for (const part of parts) {
    if (!part) continue;
    const trimmed = part.trim();
    const isSep =
      trimmed === "" ||
      trimmed === "|" ||
      trimmed === "|:" ||
      trimmed === "||:" ||
      trimmed === ":|" ||
      trimmed === ":||" ||
      trimmed === ":|:" ||
      trimmed === ":||:" ||
      trimmed === "𝄆" ||
      trimmed === "𝄇" ||
      trimmed === "," ||
      trimmed === ";" ||
      trimmed === "→" ||
      trimmed === "->" ||
      trimmed === "-";

    if (isSep) {
      if (tokens.length === 0) {
        leadingSeparator += part;
      } else {
        pendingSep += part;
      }
    } else {
      if (tokens.length > 0) {
        separators.push(pendingSep);
        pendingSep = "";
      }
      tokens.push(part);
    }
  }

  return { tokens, leadingSeparator, separators, trailingSeparator: pendingSep };
}

/**
 * Heuristically determines if a failed token looks like a mistyped chord (e.g. "Am99", "C#maj15")
 * versus ordinary prose/headings ("Приспів:", "Куплет", "120", "Intro").
 */
function looksLikeChordTypo(token: string, notation: NotationSystem): boolean {
  const rootRe = notation === "eu_h" ? /^[A-GH][#b]?/ : /^[A-G][#b]?/;
  if (!rootRe.test(token)) return false;
  if (token.length > 14) return false;
  return /^[A-GH][#b]?(?:m|min|maj|dim|aug|sus|add|[0-9#b/()-])+$/.test(token);
}

/**
 * Parses an Excel cell value into:
 *  - `single` / `progression` (chords with optional reprises, voltas, codas, segno, D.S./D.C./Fine)
 *  - `notation` (standalone repeat sign, volta bracket, coda, segno, D.S./D.C./Fine cell)
 *  - `empty` / `ignored` (prose, numbers, headings) / `invalid` (chord typos)
 */
export function parseCellText(
  rawText: string,
  notation: NotationSystem = "intl"
): ParsedCellResult {
  const cleaned = normalizeCellInput(rawText);
  if (!cleaned) {
    return { kind: "empty", rawText, chords: [], separators: [] };
  }

  // Ignore pure numbers/timestamps immediately
  if (/^[\d.,:\s%+-]+$/.test(cleaned)) {
    return { kind: "ignored", rawText, chords: [], separators: [] };
  }

  // 1. Extract leading & trailing musical form marks (reprises, voltas, codas, segno, D.S., D.C., Fine)
  const extracted = extractCellNotationMarks(cleaned);

  // Pure standalone musical notation cell (e.g. `|:`, `:| x2`, `[1.]`, `Coda`, `D.S. al Coda`, `Fine`)
  if (extracted.coreText === "" && extracted.hasAnyMark) {
    return {
      kind: "notation",
      rawText,
      chords: [],
      leadingSeparator: extracted.leadingRaw,
      separators: [],
      trailingSeparator: extracted.trailingRaw,
      marks: extracted.marks,
    };
  }

  // Ignore regular section labels ending with ":" when NO musical mark was recognized (e.g. "Приспів:")
  if (!extracted.hasAnyMark && cleaned.endsWith(":")) {
    return { kind: "ignored", rawText, chords: [], separators: [] };
  }

  const { tokens, leadingSeparator, separators, trailingSeparator } =
    splitCellIntoTokensAndSeparators(extracted.coreText);

  if (tokens.length === 0) {
    if (extracted.hasAnyMark) {
      return {
        kind: "notation",
        rawText,
        chords: [],
        leadingSeparator: extracted.leadingRaw,
        separators: [],
        trailingSeparator: extracted.trailingRaw,
        marks: extracted.marks,
      };
    }
    return { kind: "empty", rawText, chords: [], separators: [] };
  }

  const chords: ChordSymbol[] = [];
  const invalidTokens: string[] = [];

  for (const tok of tokens) {
    const parsed = parseChordSymbol(tok, notation);
    if (parsed) {
      chords.push(parsed);
    } else {
      invalidTokens.push(tok);
    }
  }

  if (invalidTokens.length === 0) {
    const marks: CellNotationMarks = { ...extracted.marks };

    // Detect any inline repeat bars (`|:`, `:|`, `:|:`) inside inner separators
    const innerRepeats: Record<number, RepeatBarKind> = {};
    for (let i = 0; i < separators.length; i++) {
      const rep = detectInlineRepeat(separators[i]);
      if (rep) {
        innerRepeats[i + 1] = rep;
      }
    }
    if (Object.keys(innerRepeats).length > 0) {
      marks.innerRepeats = innerRepeats;
    }

    return {
      kind: chords.length === 1 ? "single" : "progression",
      rawText,
      chords,
      leadingSeparator: extracted.leadingRaw + leadingSeparator,
      separators,
      trailingSeparator: trailingSeparator + extracted.trailingRaw,
      marks: hasNotationMarks(marks) ? marks : undefined,
    };
  }

  // Guard against false volta match on numbered prose like `"1. Вступ"` or `"2. Приспів"`
  const hasChordLikeTypo = invalidTokens.some((t) => looksLikeChordTypo(t, notation));
  if (chords.length > 0 && hasChordLikeTypo && invalidTokens.length <= chords.length) {
    return {
      kind: "invalid",
      rawText,
      chords,
      separators,
      invalidTokens,
    };
  }

  if (tokens.length === 1 && hasChordLikeTypo) {
    return {
      kind: "invalid",
      rawText,
      chords: [],
      separators: [],
      invalidTokens,
    };
  }

  return {
    kind: "ignored",
    rawText,
    chords: [],
    separators: [],
  };
}
