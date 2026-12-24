import type {
  ActiveInstrumentConfig,
  BarreSpan,
  ChordSymbol,
  ChordVoicing,
  FingerNumber,
  FretValue,
  VoicingDifficulty,
} from "../types";
import { getChordIntervals } from "./chordFormulas";
import { getInstrumentProfile, isActiveTuningReentrant } from "./instruments";

const SOLVER_CACHE = new Map<string, ChordVoicing[]>();
const MAX_CACHE_ENTRIES = 600;

interface FingerAssignment {
  fingers: FingerNumber[];
  barres: BarreSpan[];
  difficulty: VoicingDifficulty;
  usesThumb?: boolean;
}

function computeBaseFret(frets: FretValue[]): number {
  const pos = frets.filter((f): f is number => typeof f === "number" && f > 0);
  if (pos.length === 0) return 1;
  const minF = Math.min(...pos);
  const maxF = Math.max(...pos);
  return maxF <= 4 ? 1 : minF;
}

/**
 * Checks physical hand playability (<= 4 fingers or valid index-finger barre + <= 3 remaining fingers,
 * plus optional thumb (`0`) wrap over the 6th string on 6-string guitars)
 * and assigns idiomatic finger numbers 1..4 (and `0` for thumb when `usesThumb` is true).
 */
export function assignFingersAndBarres(
  frets: FretValue[],
  allowThumb = false
): FingerAssignment | null {
  const sCount = frets.length;
  const f0 = frets[0];

  // Try ergonomic thumb (`0`) on 6th string when enabled on 6-string instruments and appropriate:
  // string 0 is fretted (1..12), and either string 1 is open/muted (thumb naturally wraps over low E
  // leaving fingers 1..4 free on the upper strings, e.g. D/F# 200232, Dm/F 1x0231, F 1x3211, B7sus4/F# 202200)
  // OR standard 4-finger assignment fails without thumb!
  const tryThumbAssignment = (): FingerAssignment | null => {
    if (!allowThumb || sCount !== 6 || typeof f0 !== "number" || f0 <= 0 || f0 > 12) {
      return null;
    }
    const upperFrets: FretValue[] = ["x", ...frets.slice(1)];
    const upperPressed = upperFrets
      .map((f, s) => ({ s, f }))
      .filter((p): p is { s: number; f: number } => typeof p.f === "number" && p.f > 0);
    if (upperPressed.length === 0) return null;

    const minUpper = Math.min(...upperPressed.map((p) => p.f));
    const maxUpper = Math.max(...upperPressed.map((p) => p.f));
    // Thumb can comfortably sit at or slightly below/above the upper hand position (within ±2 frets)
    if (f0 < minUpper - 2 || f0 > maxUpper + 1 || maxUpper - Math.min(minUpper, f0) > 4) {
      return null;
    }

    const upperAssign = assignFingersAndBarres(upperFrets, false);
    if (!upperAssign) return null;

    const thumbFingers: FingerNumber[] = [0, ...upperAssign.fingers.slice(1)];
    const hasOpen = frets.some((f) => f === 0);
    const maxFret = Math.max(f0, maxUpper);
    const difficulty: VoicingDifficulty =
      upperAssign.barres.length > 0
        ? "easy"
        : hasOpen && maxFret <= 4
          ? "open"
          : upperAssign.difficulty;

    return {
      fingers: thumbFingers,
      barres: upperAssign.barres,
      difficulty,
      usesThumb: true,
    };
  };

  // Prefer thumb immediately when string 1 (A string) is open/muted and >= 2 upper strings are fretted
  // (classic thumb-over-6th grip like D/F# 200232, B7sus4/F# 202200, G/F# 2x0033, F 1x3211)
  if (allowThumb && sCount === 6 && typeof f0 === "number" && f0 > 0) {
    const str1Unfretted = frets[1] === 0 || frets[1] === "x";
    const upperFrettedCount = frets
      .slice(1)
      .filter((f): f is number => typeof f === "number" && f > 0).length;
    if (str1Unfretted && upperFrettedCount >= 2) {
      const thumbRes = tryThumbAssignment();
      if (thumbRes) return thumbRes;
    }
  }

  const fingers: FingerNumber[] = new Array<FingerNumber>(sCount).fill(0);
  const pressed: Array<{ s: number; f: number }> = [];

  for (let s = 0; s < sCount; s++) {
    const f = frets[s];
    if (typeof f === "number" && f > 0) {
      pressed.push({ s, f });
    }
  }

  if (pressed.length === 0) {
    return { fingers, barres: [], difficulty: "open" };
  }

  const minFret = Math.min(...pressed.map((p) => p.f));
  const atMin = pressed.filter((p) => p.f === minFret);
  const aboveMin = pressed.filter((p) => p.f > minFret);
  const hasOpenStrings = frets.some((f) => f === 0);

  // Check if index-finger barre at minFret is feasible (no open string strictly inside barre span)
  const firstMinS = atMin[0].s;
  const lastMinS = atMin[atMin.length - 1].s;
  let openInsideBarre = false;
  for (let s = firstMinS + 1; s < lastMinS; s++) {
    if (frets[s] === 0) {
      openInsideBarre = true;
      break;
    }
  }

  const needsBarre = pressed.length > 4 || (atMin.length >= 3 && !openInsideBarre);

  if (needsBarre) {
    if (atMin.length < 2 || openInsideBarre || aboveMin.length > 3) {
      // Check rare mini-barre on a higher fret (e.g. A-shape with 3 notes on fret r+2 and 1 note on fret r)
      const byFret = new Map<number, number[]>();
      for (const p of pressed) {
        const list = byFret.get(p.f) ?? [];
        list.push(p.s);
        byFret.set(p.f, list);
      }
      // Try allowing one barre on any single fret that has >= 2 contiguous notes with no lower fret inside
      let rescued = false;
      for (const [bFret, strs] of byFret) {
        if (strs.length < 2) continue;
        const lo = strs[0];
        const hi = strs[strs.length - 1];
        let blocked = false;
        for (let s = lo + 1; s < hi; s++) {
          const val = frets[s];
          if (typeof val === "number" && val < bFret) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        const others = pressed.filter((p) => p.f !== bFret);
        if (others.length <= 3) {
          // Valid single barre + <= 3 other fingers
          const orderedGroups: Array<{ fret: number; strings: number[]; isBarre: boolean }> = [
            { fret: bFret, strings: strs, isBarre: true },
            ...others.map((o) => ({ fret: o.f, strings: [o.s], isBarre: false })),
          ].sort((a, b) => a.fret - b.fret || a.strings[0] - b.strings[0]);

          const barres: BarreSpan[] = [];
          let nextFinger = 1;
          for (const g of orderedGroups) {
            const fn = Math.min(4, nextFinger) as FingerNumber;
            nextFinger++;
            for (const s of g.strings) fingers[s] = fn;
            if (g.isBarre) {
              barres.push({
                fret: g.fret,
                fromString: g.strings[0],
                toString: g.strings[g.strings.length - 1],
                finger: fn,
              });
            }
          }
          rescued = true;
          return {
            fingers,
            barres,
            difficulty: barres[0].toString - barres[0].fromString >= 3 ? "barre" : "easy",
          };
        }
      }
      if (!rescued) {
        // Fallback rescue via thumb on 6th string (e.g. 5-finger thumb chord like 1-3-3-2-1-x)
        return tryThumbAssignment();
      }
    }

    // Standard index-finger barre at minFret + fingers 2..4 above
    for (const p of atMin) fingers[p.s] = 1;
    aboveMin.sort((a, b) => a.f - b.f || a.s - b.s);
    aboveMin.forEach((p, idx) => {
      fingers[p.s] = Math.min(4, idx + 2) as FingerNumber;
    });

    const barre: BarreSpan = {
      fret: minFret,
      fromString: firstMinS,
      toString: lastMinS,
      finger: 1,
    };

    const isWideBarre = lastMinS - firstMinS >= 3;
    return {
      fingers,
      barres: [barre],
      difficulty: isWideBarre ? "barre" : hasOpenStrings ? "easy" : "barre",
    };
  }

  // Up to 4 individual fretted notes — assign fingers 1..4 cleanly by (fret asc, string asc)
  const sorted = [...pressed].sort((a, b) => a.f - b.f || a.s - b.s);
  sorted.forEach((p, idx) => {
    fingers[p.s] = Math.min(4, idx + 1) as FingerNumber;
  });

  // Ergonomic guitar rule: when a 6-string voicing has 2..3 fretted notes spanning from bass string 6 (s=0)
  // all the way to treble string 1 (s=5), use pinky (4) on string 1 rather than stretching finger 3 across 5 strings
  if (
    sCount === 6 &&
    pressed.length >= 2 &&
    pressed.length <= 3 &&
    typeof frets[0] === "number" &&
    frets[0] > 0 &&
    typeof frets[5] === "number" &&
    frets[5] > 0 &&
    fingers[5] === 3 &&
    !fingers.includes(4)
  ) {
    fingers[5] = 4;
  }

  const maxFret = Math.max(...pressed.map((p) => p.f));
  const span = maxFret - minFret;
  const difficulty: VoicingDifficulty =
    hasOpenStrings && maxFret <= 4 ? "open" : span <= 2 ? "easy" : "jazz";

  return { fingers, barres: [], difficulty };
}

interface ScoredCandidate {
  frets: FretValue[];
  assignment: FingerAssignment;
  baseFret: number;
  score: number;
  midiNotes: number[];
}

/**
 * Universal CSP fretboard voicing solver for ANY fretted instrument (3..8 strings)
 * in ANY tuning (Drop D, Open G, DADGAD, Eb, Ukulele, Mandolin, Bass 4/5, Banjo 4/5, 7/8-string, Domra/Balalaika, custom).
 */
export function solveFretboardVoicings(
  chord: ChordSymbol,
  instrument: ActiveInstrumentConfig,
  maxResults = 5,
  allowThumb = false
): ChordVoicing[] {
  const tuningMidi = instrument.tuningMidi;
  const sCount = tuningMidi.length;
  if (sCount < 3) return [];

  const canThumb =
    allowThumb &&
    sCount === 6 &&
    (instrument.instrumentId === "guitar-6" || instrument.instrumentId === "guitalele");

  const cacheKey = `${instrument.instrumentId}:${tuningMidi.join(",")}:${chord.canonicalKey}:${maxResults}:${canThumb ? 1 : 0}`;
  const cached = SOLVER_CACHE.get(cacheKey);
  if (cached) return cached;

  const profile = getInstrumentProfile(instrument.instrumentId);
  const reentrant = isActiveTuningReentrant(instrument);
  const isBass = profile.category === "bass";
  const maxSpan = Math.min(5, Math.max(3, profile.maxFretSpan));
  const formula = getChordIntervals(chord);

  // Adapt required intervals for 3- or 4-string instruments when a chord has more tones than strings
  let requiredIntervals = [...formula.required];
  if (requiredIntervals.length > sCount) {
    // Keep root (0), 3rd/sus (second item), and top tension/7th
    requiredIntervals = [
      requiredIntervals[0],
      requiredIntervals[1],
      ...requiredIntervals.slice(-(sCount - 2)),
    ];
  }

  let reqMask = 0;
  for (const iv of requiredIntervals) reqMask |= 1 << iv;
  let allowedMask = 0;
  for (const iv of formula.allowed) allowedMask |= 1 << iv;
  let optMask = 0;
  for (const iv of formula.optional) optMask |= 1 << iv;

  const hasExplicitSlash = chord.bass !== undefined && chord.bass !== chord.root;
  const minSounding = sCount <= 4 ? Math.min(sCount, 3) : isBass ? 3 : 4;
  // On 7/8-string guitars, don't force playing all 8 strings; 4..6 contiguous sounding strings is ergonomic
  const preferredSounding = Math.min(sCount, isBass ? 4 : 6);

  const bestBySig = new Map<string, ScoredCandidate>();
  const maxWinStart = isBass ? 11 : 10;

  // Precompute open-string interval bit for each string
  const openInterval: number[] = tuningMidi.map((m) => (((m - chord.root) % 12) + 12) % 12);
  const openAllowed: boolean[] = openInterval.map((iv) => (allowedMask & (1 << iv)) !== 0);

  for (let winStart = 1; winStart <= maxWinStart; winStart++) {
    const winEnd = winStart + maxSpan - 1;

    // Build per-string candidate fret list for this window
    const perStringChoices: FretValue[][] = new Array(sCount);
    for (let s = 0; s < sCount; s++) {
      const choices: FretValue[] = [];
      // Open string option only makes musical sense for lower positions (or reentrant / drone instruments)
      if (openAllowed[s] && (winStart <= 3 || reentrant)) {
        choices.push(0);
      }
      for (let f = winStart; f <= winEnd; f++) {
        const iv = (openInterval[s] + f) % 12;
        if ((allowedMask & (1 << iv)) !== 0) {
          choices.push(f);
        }
      }
      // Allow muting outer bass strings, or up to 1 string on >=5-string instruments
      choices.push("x");
      perStringChoices[s] = choices;
    }

    const current: FretValue[] = new Array<FretValue>(sCount);

    const dfs = (
      s: number,
      presentMask: number,
      soundingCount: number,
      startedSounding: boolean,
      internalMutes: number,
      frettedCount: number,
      minFretSeen: number,
      aboveMinCount: number
    ) => {
      // Prune: not enough strings left to meet minSounding
      if (soundingCount + (sCount - s) < minSounding) return;
      // Prune: limit internal muted gaps (0 allowed for <= 4 strings, max 1 for 5+ strings)
      const maxInternalMutes = sCount <= 4 ? 0 : 1;
      if (internalMutes > maxInternalMutes) return;
      // Prune: impossible hand finger budget (> 4 fretted notes AND > 3 notes above minFret; allow +1 with thumb on string 0)
      const maxSingleFingers = canThumb && typeof current[0] === "number" && current[0] > 0 ? 5 : 4;
      if (frettedCount > maxSingleFingers && aboveMinCount > maxSingleFingers - 1) return;

      if (s === sCount) {
        if ((presentMask & reqMask) !== reqMask) return;

        // Trim trailing "x" penalty doesn't count as internal mute
        const sig = current.join(",");
        if (bestBySig.has(sig)) return;

        const assignment = assignFingersAndBarres(current, canThumb);
        if (!assignment) return;

        // Score the playable voicing
        const midiNotes: number[] = [];
        let openCount = 0;
        let actualMinF = 99;
        let actualMaxF = 0;
        let lowestSoundingS = -1;
        let highestSoundingS = -1;

        for (let i = 0; i < sCount; i++) {
          const val = current[i];
          if (typeof val === "number") {
            if (lowestSoundingS === -1) lowestSoundingS = i;
            highestSoundingS = i;
            midiNotes.push(tuningMidi[i] + val);
            if (val === 0) {
              openCount++;
            } else {
              if (val < actualMinF) actualMinF = val;
              if (val > actualMaxF) actualMaxF = val;
            }
          }
        }

        // Count true internal mutes (strictly between lowestSoundingS and highestSoundingS)
        let trueInternalMutes = 0;
        for (let i = lowestSoundingS + 1; i < highestSoundingS; i++) {
          if (current[i] === "x") trueInternalMutes++;
        }
        if (trueInternalMutes > maxInternalMutes) return;

        // Lowest sounding pitch class check (true acoustic lowest MIDI pitch!)
        const lowestMidi = Math.min(...midiNotes);
        const lowestMidiPc = ((lowestMidi % 12) + 12) % 12;
        const leftmostPc =
          (((tuningMidi[lowestSoundingS] + (current[lowestSoundingS] as number)) % 12) + 12) % 12;
        // For slash chords, ALWAYS require true acoustic lowest MIDI pitch == bassPc!
        const bassMatches = hasExplicitSlash
          ? lowestMidiPc === formula.bassPc
          : reentrant
            ? lowestMidiPc === formula.bassPc || leftmostPc === formula.bassPc
            : leftmostPc === formula.bassPc;

        let score = 0;

        // 1. Bass accuracy (mandatory priority for slash chords!)
        if (bassMatches) {
          score += hasExplicitSlash ? 25 : 6.5;
        } else if (hasExplicitSlash) {
          score -= 25;
        } else if (!reentrant) {
          score -= 2.5;
        }

        // 2. Completeness of optional tones (e.g. 5th present)
        let optHits = 0;
        for (const iv of formula.optional) {
          if ((presentMask & (1 << iv)) !== 0) optHits++;
        }
        score += optHits * 1.8;

        // 3. String fullness (closer to preferredSounding is better)
        score += Math.min(soundingCount, preferredSounding) * 1.1;
        // Slight penalty for muting treble top string on guitar/ukulele
        if (!isBass && current[sCount - 1] === "x") {
          score -= 1.5;
        }

        // 4. Open strings & low neck ergonomics
        score += openCount * 1.25;
        const baseFret = computeBaseFret(current);
        score -= (baseFret - 1) * 0.45;

        // 5. Compact fret span
        const fretSpan = actualMaxF >= actualMinF ? actualMaxF - actualMinF : 0;
        score -= fretSpan * 0.65;

        // 6. Internal mutes & barre ergonomics
        score -= trueInternalMutes * 3.2;
        if (assignment.barres.length > 0) {
          score -= 0.7;
        }

        // 7. Bass-specific clarity: avoid muddy low-register 3rds below MIDI 40 (E2)
        if (isBass) {
          const sortedMidi = [...midiNotes].sort((a, b) => a - b);
          for (let k = 1; k < sortedMidi.length; k++) {
            const gap = sortedMidi[k] - sortedMidi[k - 1];
            if (sortedMidi[k - 1] < 40 && gap <= 4) {
              score -= 3.5;
            }
          }
          // Prefer clean 3-4 note voicings on bass
          if (soundingCount > 4) score -= 2.0;
        }

        bestBySig.set(sig, {
          frets: [...current],
          assignment,
          baseFret,
          score,
          midiNotes,
        });
        return;
      }

      const choices = perStringChoices[s];
      for (let i = 0; i < choices.length; i++) {
        const ch = choices[i];
        current[s] = ch;
        if (ch === "x") {
          // Only count as potential internal mute if we've already started sounding
          dfs(
            s + 1,
            presentMask,
            soundingCount,
            startedSounding,
            startedSounding ? internalMutes + 1 : internalMutes,
            frettedCount,
            minFretSeen,
            aboveMinCount
          );
        } else {
          const iv = (openInterval[s] + ch) % 12;
          const nextMask = presentMask | (1 << iv);
          let nextFretted = frettedCount;
          let nextMin = minFretSeen;
          let nextAbove = aboveMinCount;
          if (ch > 0) {
            nextFretted++;
            if (ch < nextMin) {
              // Previous minFret notes are now strictly above new min
              nextAbove = frettedCount;
              nextMin = ch;
            } else if (ch > nextMin) {
              nextAbove++;
            }
          }
          dfs(
            s + 1,
            nextMask,
            soundingCount + 1,
            true,
            internalMutes,
            nextFretted,
            nextMin,
            nextAbove
          );
        }
      }
    };

    dfs(0, 0, 0, false, 0, 0, 99, 0);
  }

  // Fallback: if strict required intervals found nothing (e.g. exotic chord on 3-string balalaika),
  // relax to root + 3rd/sus only
  if (bestBySig.size === 0 && requiredIntervals.length > 2) {
    const relaxedChord: ChordSymbol = {
      ...chord,
      qualityKey: chord.quality === "minor" ? "m" : "maj",
      canonicalKey: `${chord.root}:${chord.quality === "minor" ? "m" : "maj"}`,
    };
    const fallback = solveFretboardVoicings(
      relaxedChord,
      instrument,
      maxResults,
      allowThumb
    ).map((v) => ({
      ...v,
      source: "fallback" as const,
    }));
    return fallback;
  }

  // Sort all candidates by score descending.
  // For explicit slash chords, strictly filter to exact-bass voicings whenever at least one exists!
  let allCandidates = Array.from(bestBySig.values()).sort((a, b) => b.score - a.score);
  if (hasExplicitSlash) {
    const exactBass = allCandidates.filter((c) => {
      const lowMidi = Math.min(...c.midiNotes);
      return (((lowMidi % 12) + 12) % 12) === formula.bassPc;
    });
    if (exactBass.length > 0) {
      allCandidates = exactBass;
    }
  }
  const selected: ScoredCandidate[] = [];
  const usedRegionCounts = new Map<number, number>();

  const regionOf = (baseFret: number): number => {
    if (baseFret <= 2) return 0;
    if (baseFret <= 5) return 1;
    if (baseFret <= 8) return 2;
    return 3;
  };

  // First pass: pick top candidates while promoting fretboard diversity (at most 2 per neck region)
  for (const cand of allCandidates) {
    if (selected.length >= maxResults) break;
    const reg = regionOf(cand.baseFret);
    const cnt = usedRegionCounts.get(reg) ?? 0;
    if (cnt < 2) {
      selected.push(cand);
      usedRegionCounts.set(reg, cnt + 1);
    }
  }
  // Second pass: fill up to maxResults if fewer regions existed
  if (selected.length < maxResults) {
    for (const cand of allCandidates) {
      if (selected.length >= maxResults) break;
      if (!selected.includes(cand)) {
        selected.push(cand);
      }
    }
  }

  const voicings: ChordVoicing[] = selected.map((c, idx) => ({
    frets: c.frets,
    fingers: c.assignment.fingers,
    usesThumb: c.assignment.usesThumb || undefined,
    baseFret: c.baseFret,
    barres: c.assignment.barres,
    midiNotes: c.midiNotes,
    difficulty: c.assignment.difficulty,
    shapeFamily:
      c.assignment.difficulty === "open"
        ? "open"
        : c.assignment.barres.length > 0
          ? "movable"
          : "movable",
    positionIndex: idx,
    source: "csp_solver",
  }));

  if (SOLVER_CACHE.size >= MAX_CACHE_ENTRIES) {
    const firstKey = SOLVER_CACHE.keys().next().value;
    if (firstKey !== undefined) SOLVER_CACHE.delete(firstKey);
  }
  SOLVER_CACHE.set(cacheKey, voicings);

  return voicings;
}
