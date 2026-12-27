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

interface ParsedJumpMark {
  kind: NavMarkKind;
  isDs: boolean;
  conRep: boolean;
  mode: "al_coda" | "al_fine" | "plain";
}

function getTrailingJump(measure: ScoreMeasure): ParsedJumpMark | null {
  const list = measure.marks?.trailingMarks ?? [];
  for (const k of list) {
    switch (k) {
      case "ds":
        return { kind: k, isDs: true, conRep: false, mode: "plain" };
      case "ds_con_rep":
        return { kind: k, isDs: true, conRep: true, mode: "plain" };
      case "ds_al_coda":
        return { kind: k, isDs: true, conRep: false, mode: "al_coda" };
      case "ds_con_rep_al_coda":
        return { kind: k, isDs: true, conRep: true, mode: "al_coda" };
      case "ds_al_fine":
        return { kind: k, isDs: true, conRep: false, mode: "al_fine" };
      case "ds_con_rep_al_fine":
        return { kind: k, isDs: true, conRep: true, mode: "al_fine" };
      case "dc":
        return { kind: k, isDs: false, conRep: false, mode: "plain" };
      case "dc_con_rep":
        return { kind: k, isDs: false, conRep: true, mode: "plain" };
      case "dc_al_coda":
        return { kind: k, isDs: false, conRep: false, mode: "al_coda" };
      case "dc_con_rep_al_coda":
        return { kind: k, isDs: false, conRep: true, mode: "al_coda" };
      case "dc_al_fine":
        return { kind: k, isDs: false, conRep: false, mode: "al_fine" };
      case "dc_con_rep_al_fine":
        return { kind: k, isDs: false, conRep: true, mode: "al_fine" };
      default:
        break;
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
    // Stop searching backwards past a previous repeatEnd ONLY if it is not itself a middle volta
    // inside the same multi-volta repeat section (`[1.] :| [2.] :| [3.]`).
    if (i < endIdx && measures[i].marks?.repeatEnd) {
      const nextExplicit = parseVoltaPasses(measures[i + 1]?.marks?.volta);
      if (!nextExplicit) {
        return i + 1;
      }
    }
  }
  return 0;
}

/**
 * Computes which volta pass set applies to each bar index.
 * A volta label `[1.]` or `[1-2.]` on bar `i` spans forward through subsequent bars until:
 *  - a `repeatEnd` bar (inclusive), or
 *  - a trailing `D.S.` / `D.C.` jump bar (inclusive), or
 *  - another volta bracket (e.g. `[1-2.]` narrowed by `[1.]`, then `[2.]`, then `[3.]`), or
 *  - a `coda` / `segno` / `repeatStart` / new section heading boundary.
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
      (m.marks?.repeatStart ||
        Boolean(m.sectionTitle) ||
        hasNav(m, "coda", "leading") ||
        hasNav(m, "segno", "leading"))
    ) {
      active = null;
    }

    spans[i] = active;

    if (active && (m.marks?.repeatEnd || getTrailingJump(m) !== null)) {
      // End of current volta branch right after its repeat barline or D.S./D.C. exit
      active = null;
    }
  }

  return spans;
}

/**
 * Expands musical form marks (`|:`, `:|`, `:| xN`, `[1.]`, `[2.]`, `[1-2.]`, `[3.]`,
 * `Segno`, `Coda`, `To Coda`, `D.S.`, `D.S. con rep.`, `D.C.`, `D.C. con rep.`, `Fine`)
 * into a linear playback sequence of measures.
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

  // Track repeat completions & deferred next-pass when a volta exits via `D.S. con rep.`
  const repeatEndDoneCount = new Map<number, number>();
  const pendingPassOnReentry = new Map<number, number>();
  const triggeredJumps = new Set<number>();

  let activeJumpMode: "none" | "al_coda" | "al_fine" | "plain" = "none";
  let skipRepeatsOnJumpReturn = false;
  let currentPass = 1;
  let activeRepeatStart = -1;

  const out: UnrolledMeasureRef[] = [];
  let idx = 0;
  let safetySteps = 0;
  const maxSteps = maxExpanded * 4;

  while (idx >= 0 && idx < measures.length && out.length < maxExpanded && safetySteps < maxSteps) {
    safetySteps++;
    const m = measures[idx];

    // Entering a repeatStart section: consume deferred pass (if exiting earlier volta via D.S. con rep.), else pass 1
    if (m.marks?.repeatStart && activeRepeatStart !== idx) {
      activeRepeatStart = idx;
      const deferred = pendingPassOnReentry.get(idx);
      if (deferred !== undefined) {
        currentPass = deferred;
        pendingPassOnReentry.delete(idx);
      } else {
        currentPass = 1;
      }
    }

    // Volta filtering: if this bar belongs to a volta bracket that does NOT include `currentPass`, skip it
    const allowedPasses = voltaSpans[idx];
    if (allowedPasses && !allowedPasses.has(currentPass)) {
      idx++;
      continue;
    }

    // Emit current measure!
    out.push({ measure: m, sourceIndex: idx });

    // 1. Check `Fine` (stops playback when returning from D.S./D.C. al Fine, or if no untriggered D.S./D.C. exists later)
    if (hasNav(m, "fine")) {
      if (activeJumpMode === "al_fine") {
        break;
      }
      const hasLaterUntriggeredJump = measures
        .slice(idx + 1)
        .some((later, relIdx) => getTrailingJump(later) !== null && !triggeredJumps.has(idx + 1 + relIdx));
      if (!hasLaterUntriggeredJump) {
        break;
      }
    }

    // 2. Check `To Coda` during a D.S. al Coda / D.C. al Coda return pass
    if (activeJumpMode === "al_coda" && hasNav(m, "to_coda") && codaIdx >= 0) {
      activeJumpMode = "none";
      skipRepeatsOnJumpReturn = false;
      currentPass = 1;
      activeRepeatStart = -1;
      idx = codaIdx;
      continue;
    }

    // 3. Check `repeatEnd` (`:|` or `:| xN`).
    //    Standard rule: plain D.S./D.C. skips inner repeats (`senza ripetizione`),
    //    while `D.S. con rep.` / `D.C. con rep.` plays repeats normally!
    if (m.marks?.repeatEnd && !skipRepeatsOnJumpReturn) {
      const explicitTarget = Math.max(2, Math.min(16, m.marks.repeatCount ?? 2));
      const nextVolta = parseVoltaPasses(measures[idx + 1]?.marks?.volta);
      const nextVoltaMin = nextVolta ? Math.min(...nextVolta) : 0;

      // Multi-volta support: e.g. `[2.] Em7 - D/F# :|` followed by `[3.] Am7` needs pass 3 automatically!
      const effectiveTarget = Math.max(explicitTarget, nextVoltaMin);
      const doneSoFar = (repeatEndDoneCount.get(idx) ?? 0) + 1;
      repeatEndDoneCount.set(idx, doneSoFar);

      const shouldRepeat =
        nextVoltaMin > currentPass
          ? true
          : currentPass < effectiveTarget && doneSoFar < effectiveTarget;

      if (shouldRepeat) {
        const startIdx = findRepeatStartIndex(measures, idx);
        currentPass = Math.max(currentPass + 1, doneSoFar + 1);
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
    const jump = getTrailingJump(m);
    if (jump && !triggeredJumps.has(idx)) {
      triggeredJumps.add(idx);
      const targetIdx = jump.isDs ? (segnoIdx >= 0 ? segnoIdx : 0) : 0;

      // If exiting an enclosing repeat section via a volta jump (e.g. `[1.] ... D.S. con rep.`),
      // remember that the next entry into that repeat section should advance to `currentPass + 1`!
      if (jump.conRep && activeRepeatStart >= 0 && voltaSpans[idx] !== null) {
        pendingPassOnReentry.set(activeRepeatStart, currentPass + 1);
      }

      // On `con rep.` return, clear repeat completions for bars between targetIdx and current bar
      // so inner repeats (like Verse 2) replay cleanly!
      if (jump.conRep) {
        for (const barIdx of Array.from(repeatEndDoneCount.keys())) {
          if (barIdx >= targetIdx && barIdx <= idx) {
            repeatEndDoneCount.delete(barIdx);
          }
        }
      }

      activeJumpMode = jump.mode;
      skipRepeatsOnJumpReturn = !jump.conRep;
      currentPass = 1;
      activeRepeatStart = -1;
      idx = targetIdx;
      continue;
    }

    idx++;
  }

  return out;
}
