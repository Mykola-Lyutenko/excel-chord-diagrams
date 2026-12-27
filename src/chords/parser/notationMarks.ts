import type { CellNotationMarks, NavMarkKind, RepeatBarKind } from "../types";

interface PrefixRule {
  re: RegExp;
  apply: (m: RegExpExecArray, marks: CellNotationMarks) => void;
}

interface SuffixRule {
  re: RegExp;
  apply: (m: RegExpExecArray, marks: CellNotationMarks) => void;
}

function pushLeading(marks: CellNotationMarks, kind: NavMarkKind): void {
  marks.leadingMarks = marks.leadingMarks ?? [];
  if (!marks.leadingMarks.includes(kind)) {
    marks.leadingMarks.push(kind);
  }
}

function pushTrailing(marks: CellNotationMarks, kind: NavMarkKind): void {
  marks.trailingMarks = marks.trailingMarks ?? [];
  if (!marks.trailingMarks.includes(kind)) {
    marks.trailingMarks.push(kind);
  }
}

function normalizeVoltaLabel(raw: string): string {
  const cleaned = raw.replace(/\s+/g, "").replace(/-/g, "–");
  return cleaned.endsWith(".") ? cleaned : `${cleaned}.`;
}

/**
 * Leading musical form marks that may precede chords (or appear standalone):
 *  - Volta brackets: `[1.]`, `[2.]`, `[1-2.]`, `[1,2.]`, `1.`, `2.`, `1)`
 *  - Start repeat: `|:`, `||:`, `𝄆`, `:|:`
 *  - Segno / Coda / Navigation: `𝄋`, `Segno`, `𝄌`, `⊕`, `Coda`, `D.S. al Coda`, `D.C. al Fine`, `Fine`, `To Coda`
 */
const LEADING_RULES: PrefixRule[] = [
  // Multi-word navigation marks first (longest match first: `con rep.` variants before base forms)
  {
    re: /^(?:\(\s*)?(?:D\.?\s*S\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Coda|al\s+Coda\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds_con_rep_al_coda"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*S\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Fine|al\s+Fine\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds_con_rep_al_fine"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*C\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Coda|al\s+Coda\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc_con_rep_al_coda"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*C\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Fine|al\s+Fine\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc_con_rep_al_fine"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*S\.?)\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds_con_rep"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*C\.?)\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc_con_rep"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*S\.?)\s+al\s+Coda(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds_al_coda"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*S\.?)\s+al\s+Fine(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds_al_fine"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*C\.?)\s+al\s+Coda(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc_al_coda"),
  },
  {
    re: /^(?:\(\s*)?(?:D\.?\s*C\.?)\s+al\s+Fine(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc_al_fine"),
  },
  {
    re: /^(?:\(\s*)?(?:(?:To|al|→|->)\s*(?:Coda|𝄌|⊕))(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "to_coda"),
  },
  {
    re: /^(?:\(\s*)?D\.S\.?(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "ds"),
  },
  {
    re: /^(?:\(\s*)?D\.C\.?(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "dc"),
  },
  {
    re: /^(?:\(\s*)?(?:𝄋|Segno)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "segno"),
  },
  {
    re: /^(?:\(\s*)?(?:𝄌|⊕|Coda)(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "coda"),
  },
  {
    re: /^(?:\(\s*)?Fine(?:\s*\))?:?\s*/i,
    apply: (_m, marks) => pushLeading(marks, "fine"),
  },
  // Explicit bracketed volta: `[1.]`, `[2]`, `[1-2.]`, `[1,2.]`
  {
    re: /^\[\s*([1-4](?:[-,][1-4])*\.?)\s*\]\s*/,
    apply: (m, marks) => {
      marks.volta = normalizeVoltaLabel(m[1]);
    },
  },
  // Unbracketed leading volta ONLY when followed by more content (`1. Am`, `2) G`, `1-2. Dm`)
  {
    re: /^([1-4](?:[-,][1-4])*)[.)]\s+(?=\S)/,
    apply: (m, marks) => {
      marks.volta = normalizeVoltaLabel(m[1]);
    },
  },
  // Double repeat bar `:|:` or `:||:` at start (e.g. standalone `:|:`)
  {
    re: /^:\|{1,2}:\s*/,
    apply: (_m, marks) => {
      marks.repeatEnd = true;
      marks.repeatStart = true;
    },
  },
  // Start repeat bar `|:`, `||:`, `𝄆`
  {
    re: /^(?:\|{1,2}:|𝄆)\s*/,
    apply: (_m, marks) => {
      marks.repeatStart = true;
    },
  },
  // Standalone end repeat at start (e.g. cell containing only `:|` or `:| x2`)
  {
    re: /^(?::\|{1,2}|𝄇)(?:\s*(?:\(\s*)?(?:[x×]\s*(\d{1,2})|(\d{1,2})\s*[x×])(?:\s*\))?)?\s*$/i,
    apply: (m, marks) => {
      marks.repeatEnd = true;
      const cnt = Number(m[1] || m[2]);
      if (cnt >= 2 && cnt <= 16) marks.repeatCount = cnt;
    },
  },
];

/**
 * Trailing musical form marks after chords:
 *  - End repeat + optional count: `:|`, `:||`, `𝄇`, `:| x2`, `:| 3x`, `:| (×4)`
 *  - Navigation marks: `To Coda`, `D.S. al Coda`, `D.C. al Fine`, `Fine`, `Coda`, `𝄌`
 */
const TRAILING_RULES: SuffixRule[] = [
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*S\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Coda|al\s+Coda\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds_con_rep_al_coda"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*S\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Fine|al\s+Fine\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds_con_rep_al_fine"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*C\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Coda|al\s+Coda\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc_con_rep_al_coda"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*C\.?)\s+(?:\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?\s+al\s+Fine|al\s+Fine\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc_con_rep_al_fine"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*S\.?)\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds_con_rep"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*C\.?)\s+\(?\s*(?:con\s+rep\.?|con\s+ripetizione|rep\.?)\s*\)?(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc_con_rep"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*S\.?)\s+al\s+Coda(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds_al_coda"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*S\.?)\s+al\s+Fine(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds_al_fine"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*C\.?)\s+al\s+Coda(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc_al_coda"),
  },
  {
    re: /\s*(?:\(\s*)?(?:D\.?\s*C\.?)\s+al\s+Fine(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc_al_fine"),
  },
  {
    re: /\s*(?:\(\s*)?(?:(?:To|al|→|->)\s*(?:Coda|𝄌|⊕))(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "to_coda"),
  },
  {
    re: /\s*(?:\(\s*)?D\.S\.?(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "ds"),
  },
  {
    re: /\s*(?:\(\s*)?D\.C\.?(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "dc"),
  },
  {
    re: /\s*(?:\(\s*)?Fine(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "fine"),
  },
  {
    re: /\s*(?:\(\s*)?(?:𝄌|⊕|Coda)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "coda"),
  },
  {
    re: /\s*(?:\(\s*)?(?:𝄋|Segno)(?:\s*\))?$/i,
    apply: (_m, marks) => pushTrailing(marks, "segno"),
  },
  // End repeat bar `:|`, `:||`, `𝄇` with optional repeat count (`x2`, `×3`, `2x`)
  {
    re: /\s*(?::\|{1,2}|𝄇)(?:\s*(?:\(\s*)?(?:[x×]\s*(\d{1,2})|(\d{1,2})\s*[x×])(?:\s*\))?)?$/i,
    apply: (m, marks) => {
      marks.repeatEnd = true;
      const cnt = Number(m[1] || m[2]);
      if (cnt >= 2 && cnt <= 16) marks.repeatCount = cnt;
    },
  },
  // Standalone repeat count after already-stripped end repeat? No, handled right above!
];

export interface ExtractedFormMarks {
  marks: CellNotationMarks;
  hasAnyMark: boolean;
  leadingRaw: string;
  coreText: string;
  trailingRaw: string;
}

export function hasNotationMarks(marks: CellNotationMarks | undefined): boolean {
  if (!marks) return false;
  return Boolean(
    marks.repeatStart ||
      marks.repeatEnd ||
      marks.volta ||
      (marks.leadingMarks && marks.leadingMarks.length > 0) ||
      (marks.trailingMarks && marks.trailingMarks.length > 0) ||
      (marks.innerRepeats && Object.keys(marks.innerRepeats).length > 0)
  );
}

/**
 * Returns true if the notation marks require a top header strip above the chord diagram
 * (volta bracket, segno/coda/navigation badges, or repeat count `×2`).
 */
export function hasHeaderNotationMarks(marks: CellNotationMarks | undefined): boolean {
  if (!marks) return false;
  return Boolean(
    marks.volta ||
      (marks.leadingMarks && marks.leadingMarks.length > 0) ||
      (marks.trailingMarks && marks.trailingMarks.length > 0) ||
      (marks.repeatCount && marks.repeatCount >= 2)
  );
}

/**
 * Strips leading and trailing musical form marks (reprises, voltas, codas, segno, D.S./D.C./Fine)
 * while capturing the exact raw leading/trailing substrings for lossless transposition.
 */
export function extractCellNotationMarks(input: string): ExtractedFormMarks {
  const marks: CellNotationMarks = {};
  let rest = input;
  let leadingRaw = "";
  let trailingRaw = "";

  // Iteratively peel leading marks (e.g. `𝄋 [1.] |: Am F`)
  let matchedPrefix = true;
  while (matchedPrefix && rest.length > 0) {
    matchedPrefix = false;
    for (const rule of LEADING_RULES) {
      const m = rule.re.exec(rest);
      if (m && m[0].length > 0) {
        rule.apply(m, marks);
        leadingRaw += m[0];
        rest = rest.slice(m[0].length);
        matchedPrefix = true;
        break;
      }
    }
  }

  // Iteratively peel trailing marks (e.g. `Am F :| x2 (To Coda)`)
  let matchedSuffix = true;
  while (matchedSuffix && rest.length > 0) {
    matchedSuffix = false;
    for (const rule of TRAILING_RULES) {
      const m = rule.re.exec(rest);
      if (m && m[0].length > 0) {
        rule.apply(m, marks);
        trailingRaw = m[0] + trailingRaw;
        rest = rest.slice(0, rest.length - m[0].length);
        matchedSuffix = true;
        break;
      }
    }
  }

  // Note: If trailingMarks were peeled in reverse order (outermost first), restore reading order!
  if (marks.trailingMarks && marks.trailingMarks.length > 1) {
    marks.trailingMarks.reverse();
  }

  return {
    marks,
    hasAnyMark: hasNotationMarks(marks),
    leadingRaw,
    coreText: rest.trim(),
    trailingRaw,
  };
}

/**
 * Detects whether an inline separator between two chords contains an inline repeat sign
 * (`:|:`, `|:`, or `:|`).
 */
export function detectInlineRepeat(separator: string): RepeatBarKind | undefined {
  if (/:\|{1,2}:/.test(separator)) return "both";
  if (/\|{1,2}:|𝄆/.test(separator)) return "start";
  if (/:\|{1,2}|𝄇/.test(separator)) return "end";
  return undefined;
}
