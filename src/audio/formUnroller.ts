import type { NavMarkKind } from "../chords/types";
import type { ScoreMeasure } from "./types";

export const MAX_UNROLLED_MEASURES = 500;

export interface UnrolledMeasureRef {
  measure: ScoreMeasure;
  sourceIndex: number;
}

/**
 * Parses a volta bracket label such as `"1."`, `"2."`, `"1–2."`, `"1,2."`, `"1-3."`
 * into the set of 1-based repeat pass numbers where this volta applies.
 */
export function parseVoltaPasses(volta: string | undefined): Set<number> | null {
  if (!volta) return null;
  const cleaned = volta.replace(/[.\s]/g, "").replace(/–/g, "-");
  const passes = new Set<number>();
  for (const part of cleaned.split(",")) {
    if (!part) continue;
    const rangeMatch = /^(\d+)-(\d+)$/.exec(part);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      for (let p = Math.min(a, b); p <= Math.max(a, b); p++) {
        if (p >= 1 && p <= 16) passes.add(p);
      }
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p >= 1 && p <= 16) passes.add(p);
    }
  }
  return passes.size > 0 ? passes : null;
}

function hasNav(measure: ScoreMeasure, target: NavMarkKind, position?: "leading" | "trailing"): boolean {
  const m = measure.marks;
  if (!m) return false;
  if (position === "leading") {
    return Boolean(m.leadingMarks?.includes(target));
  }
  if (position === "trailing") {
    return Boolean(m.trailingMarks?.includes(target));
  }
  return Boolean(m.leadingMarks?.includes(target) || m.trailingMarks?.includes(target));
}

function hasAnyTrailingJump(measure: ScoreMeasure): NavMarkKind | null {
  const list = measure.marks?.trailingMarks ?? [];
  for (const k of list) {
    if (
      k === "ds" ||
      k === "ds_al_coda" ||
      k === "ds_al_fine" ||
      k === "dc" ||
      k === "dc_al_coda" ||
      k === "dc_al_fine"
    ) {
      return k;
    }
  }
  return null;
}

/**
 * Finds the matching repeat start index (`|:`) at or before `endIdx`,
 * or 0 (beginning of the piece) if no explicit `|:` appears before `endIdx`.
 */
function findRepeatStartIndex(measures: ScoreMeasure[], endIdx: number): number {
  for (let i = endIdx; i >= 0; i--) {
    if (measures[i].marks?.repeatStart) return i;
    // Stop searching backwards past a previous repeatEnd (unless that bar is also repeatStart `:|:`)
    if (i < endIdx && measures[i].marks?.repeatEnd) {
      return i + 1;
    }
  }
  return 0;
}

/**
 * Computes which volta pass set applies to each bar index.
 * A volta label `[1.]` on bar `i` spans forward through subsequent bars until:
 *  - a `repeatEnd` bar (inclusive), or
 *  - another volta bracket `[2.]`, or
 *  - a `coda` / `segno` / `repeatStart` boundary.
 */
function buildVoltaSpanMap(measures: ScoreMeasure[]): Array<Set<number> | null> {
  const spans: Array<Set<number> | null> = new Array(measures.length).fill(null);
  let active: Set<number> | null = null;

  for (let i = 0; i < measures.length; i++) {
    const m = measures[i];
    const explicit = parseVoltaPasses(m.marks?.volta);
    if (explicit) {
      active = explicit;
    } else if (
      active &&
      (m.marks?.repeatStart || hasNav(m, "coda", "leading") || hasNav(m, "segno", "leading"))
    ) {
      active = null;
    }

    spans[i] = active;

    if (active && m.marks?.repeatEnd) {
      // End of first/middle volta bracket right after the repeat barline
      active = null;
    }
  }

  return spans;
}

/**
 * Expands musical form marks (`|:`, `:|`, `:| xN`, `[1.]`, `[2.]`, `Segno`, `Coda`,
 * `To Coda`, `D.S.`, `D.C.`, `Fine`) into a linear playback sequence of measures.
 *
 * When `respectFormMarks` is `false`, returns the original measures linearly.
 */
export function unrollScoreForm(
  measures: ScoreMeasure[],
  respectFormMarks = true,
  maxExpanded = MAX_UNROLLED_MEASURES
): UnrolledMeasureRef[] {
  if (measures.length === 0) return [];
  if (!respectFormMarks) {
    return measures.map((measure, sourceIndex) => ({ measure, sourceIndex }));
  }

  const voltaSpans = buildVoltaSpanMap(measures);

  // Locate global navigation targets
  const segnoIdx = measures.findIndex((m) => hasNav(m, "segno"));
  const codaIdx = measures.findIndex((m) => hasNav(m, "coda"));

  // Track how many times each repeatEnd bar has been completed
  const repeatEndDoneCount = new Map<number, number>();
  const triggeredJumps = new Set<number>();

  let activeJumpMode: "none" | "al_coda" | "al_fine" | "plain" = "none";
  let currentPass = 1;
  let activeRepeatStart = -1;

  const out: UnrolledMeasureRef[] = [];
  let idx = 0;
  let safetySteps = 0;
  const maxSteps = maxExpanded * 4;

  while (idx >= 0 && idx < measures.length && out.length < maxExpanded && safetySteps < maxSteps) {
    safetySteps++;
    const m = measures[idx];

    // Entering a new repeatStart section starts at pass 1 (repeatEnd jumps set currentPass = 2..N directly)
    if (m.marks?.repeatStart && activeRepeatStart !== idx) {
      activeRepeatStart = idx;
      currentPass = 1;
    }

    // Volta filtering: if this bar belongs to a volta bracket that does NOT include `currentPass`, skip it
    const allowedPasses = voltaSpans[idx];
    if (allowedPasses && !allowedPasses.has(currentPass)) {
      idx++;
      continue;
    }

    // Emit current measure!
    out.push({ measure: m, sourceIndex: idx });

    // 1. Check `Fine` (stops playback when returning from D.S./D.C. al Fine, or if no D.S./D.C. exists after it)
    if (hasNav(m, "fine")) {
      if (activeJumpMode === "al_fine") {
        break;
      }
      // If `Fine` appears at the very end (like a Coda ending `G Fine`), stop cleanly if no trailing jump
      const hasLaterJump = measures.slice(idx + 1).some((later) => hasAnyTrailingJump(later) !== null);
      if (!hasLaterJump) {
        break;
      }
    }

    // 2. Check `To Coda` during a D.S. al Coda / D.C. al Coda return pass
    if (activeJumpMode === "al_coda" && hasNav(m, "to_coda") && codaIdx >= 0) {
      activeJumpMode = "none";
      currentPass = 1;
      activeRepeatStart = -1;
      idx = codaIdx;
      continue;
    }

    // 3. Check `repeatEnd` (`:|` or `:| xN`). Standard rule: repeats are skipped during D.S./D.C. return pass.
    if (m.marks?.repeatEnd && activeJumpMode === "none") {
      const targetPasses = Math.max(2, Math.min(16, m.marks.repeatCount ?? 2));
      const doneSoFar = (repeatEndDoneCount.get(idx) ?? 0) + 1;
      repeatEndDoneCount.set(idx, doneSoFar);

      if (doneSoFar < targetPasses) {
        const startIdx = findRepeatStartIndex(measures, idx);
        currentPass = doneSoFar + 1;
        activeRepeatStart = startIdx;
        idx = startIdx;
        continue;
      } else {
        // Finished all passes of this repeat block -> reset pass counter for downstream music
        currentPass = 1;
        activeRepeatStart = -1;
      }
    }

    // 4. Check trailing D.S. / D.C. jumps (each jump triggers at most once to prevent infinite loops)
    const jump = hasAnyTrailingJump(m);
    if (jump && !triggeredJumps.has(idx)) {
      triggeredJumps.add(idx);
      const isDs = jump === "ds" || jump === "ds_al_coda" || jump === "ds_al_fine";
      const targetIdx = isDs ? (segnoIdx >= 0 ? segnoIdx : 0) : 0;

      if (jump === "ds_al_coda" || jump === "dc_al_coda") {
        activeJumpMode = "al_coda";
      } else if (jump === "ds_al_fine" || jump === "dc_al_fine") {
        activeJumpMode = "al_fine";
      } else {
        activeJumpMode = "plain";
      }

      currentPass = 1;
      activeRepeatStart = -1;
      idx = targetIdx;
      continue;
    }

    idx++;
  }

  return out;
}
