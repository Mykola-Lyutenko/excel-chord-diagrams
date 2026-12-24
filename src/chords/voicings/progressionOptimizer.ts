import type {
  ChordVoicing,
  OptimizerOptions,
  ProgressionOptimizationResult,
  VoicingDifficulty,
} from "../types";

const DIFFICULTY_COST: Record<VoicingDifficulty, number> = {
  open: 0.0,
  easy: 0.45,
  barre: 1.35,
  jazz: 2.0,
};

interface PrecomputedVoicingFeatures {
  voicing: ChordVoicing;
  sig: string;
  isPiano: boolean;
  handCenter: number;
  unaryCost: number;
  isFullBarre: boolean;
  midiSorted: number[];
  midiSet: Set<number>;
  meanMidi: number;
  /** Indexed 0..4 where 0 = thumb on 6th string (`usesThumb`), 1..4 = fingers 1..4 */
  fHas: [boolean, boolean, boolean, boolean, boolean];
  fStr: [number, number, number, number, number];
  fFret: [number, number, number, number, number];
}

/**
 * Computes the ergonomic center fret of the fretting hand (for 3..8 strings; ignores open & muted strings).
 */
export function computeHandCenterFret(voicing: ChordVoicing): number {
  let sum = 0;
  let count = 0;
  for (let s = 0; s < voicing.frets.length; s++) {
    const f = voicing.frets[s];
    if (typeof f === "number" && f > 0) {
      sum += f;
      count++;
    }
  }
  return count > 0 ? sum / count : 1.0;
}

/**
 * Computes unary playability cost of holding a single voicing on its own (fretted OR piano).
 */
export function computePlayabilityCost(
  voicing: ChordVoicing,
  preferOpenBias = 1.0
): number {
  if (voicing.shapeFamily === "piano" && voicing.midiNotes && voicing.midiNotes.length > 0) {
    const mean =
      voicing.midiNotes.reduce((a, b) => a + b, 0) / voicing.midiNotes.length;
    // Gentle center-register preference around C4..F4 (MIDI 62)
    const centerBias = Math.abs(mean - 62) * 0.08;
    const diffBase = DIFFICULTY_COST[voicing.difficulty] * 0.35;
    return centerBias + diffBase + voicing.positionIndex * 0.1;
  }

  const diffBase = DIFFICULTY_COST[voicing.difficulty];
  const diffWeighted = voicing.difficulty === "open" ? 0 : diffBase * preferOpenBias;

  let registerPenalty = 0;
  if (voicing.baseFret > 9) {
    registerPenalty = (voicing.baseFret - 9) * 0.45 + 0.5;
  } else if (voicing.baseFret > 5) {
    registerPenalty = (voicing.baseFret - 5) * 0.14;
  }

  return diffWeighted + registerPenalty + voicing.positionIndex * 0.12;
}

function precomputeFeatures(
  voicing: ChordVoicing,
  preferOpenBias: number
): PrecomputedVoicingFeatures {
  const isPiano = voicing.shapeFamily === "piano" && voicing.frets.length === 0;
  const midiSorted = voicing.midiNotes ? [...voicing.midiNotes].sort((a, b) => a - b) : [];
  const midiSet = new Set(midiSorted);
  const meanMidi =
    midiSorted.length > 0
      ? midiSorted.reduce((a, b) => a + b, 0) / midiSorted.length
      : 60;

  const strSum = [0, 0, 0, 0, 0];
  const fretSum = [0, 0, 0, 0, 0];
  const counts = [0, 0, 0, 0, 0];

  for (let s = 0; s < voicing.frets.length; s++) {
    const fret = voicing.frets[s];
    const finger = voicing.fingers[s] ?? 0;
    if (typeof fret === "number" && fret > 0) {
      if (finger >= 1 && finger <= 4) {
        strSum[finger] += s;
        fretSum[finger] += fret;
        counts[finger]++;
      } else if (s === 0 && finger === 0 && voicing.usesThumb) {
        strSum[0] += s;
        fretSum[0] += fret;
        counts[0]++;
      }
    }
  }

  const fHas: [boolean, boolean, boolean, boolean, boolean] = [
    counts[0] > 0,
    counts[1] > 0,
    counts[2] > 0,
    counts[3] > 0,
    counts[4] > 0,
  ];
  const fStr: [number, number, number, number, number] = [
    counts[0] ? strSum[0] / counts[0] : 0,
    counts[1] ? strSum[1] / counts[1] : 0,
    counts[2] ? strSum[2] / counts[2] : 0,
    counts[3] ? strSum[3] / counts[3] : 0,
    counts[4] ? strSum[4] / counts[4] : 0,
  ];
  const fFret: [number, number, number, number, number] = [
    counts[0] ? fretSum[0] / counts[0] : 0,
    counts[1] ? fretSum[1] / counts[1] : 0,
    counts[2] ? fretSum[2] / counts[2] : 0,
    counts[3] ? fretSum[3] / counts[3] : 0,
    counts[4] ? fretSum[4] / counts[4] : 0,
  ];

  return {
    voicing,
    sig: isPiano ? `p:${midiSorted.join(",")}` : voicing.frets.join(","),
    isPiano,
    handCenter: computeHandCenterFret(voicing),
    unaryCost: computePlayabilityCost(voicing, preferOpenBias),
    isFullBarre: voicing.barres.length > 0 && voicing.difficulty === "barre",
    midiSorted,
    midiSet,
    meanMidi,
    fHas,
    fStr,
    fFret,
  };
}

function pianoVoiceLeadingCost(
  prev: PrecomputedVoicingFeatures,
  curr: PrecomputedVoicingFeatures
): number {
  if (prev.sig === curr.sig) return 0;
  if (prev.midiSorted.length === 0 || curr.midiSorted.length === 0) return 0;

  // 1. Average nearest-note voice movement (semitones)
  let totalMinMove = 0;
  let commonTones = 0;
  for (const nCurr of curr.midiSorted) {
    if (prev.midiSet.has(nCurr)) {
      commonTones++;
    } else {
      let bestDist = 24;
      for (const nPrev of prev.midiSorted) {
        const d = Math.abs(nCurr - nPrev);
        if (d < bestDist) bestDist = d;
      }
      totalMinMove += bestDist;
    }
  }
  const avgVoiceMove = totalMinMove / curr.midiSorted.length;

  // 2. Register centroid smoothness
  const centerShift = Math.abs(curr.meanMidi - prev.meanMidi);

  // 3. Common-tone retention reward
  const cost = avgVoiceMove * 0.75 + centerShift * 0.45 - commonTones * 0.65;
  return cost > 0 ? cost : 0;
}

function fastTransitionCost(
  prev: PrecomputedVoicingFeatures,
  curr: PrecomputedVoicingFeatures
): number {
  if (prev.isPiano && curr.isPiano) {
    return pianoVoiceLeadingCost(prev, curr);
  }

  if (prev.sig === curr.sig) return 0;

  const handShift = Math.abs(curr.handCenter - prev.handCenter);
  // Baseline non-identical chord switch cost keeps multi-anchor transitions (2-3 anchored fingers)
  // distinguishable above the 0 floor while rewarding true same-finger anchors far more than
  // same-fret notes that require swapping fingers.
  let cost = 1.8 + handShift * 0.85;

  // 1. Anchor fretted notes & anchor fingers bonus (works for any string count 3..8)
  const pFrets = prev.voicing.frets;
  const cFrets = curr.voicing.frets;
  const pFingers = prev.voicing.fingers;
  const cFingers = curr.voicing.fingers;
  const len = Math.min(pFrets.length, cFrets.length);
  for (let s = 0; s < len; s++) {
    const fp = pFrets[s];
    if (typeof fp === "number" && fp > 0 && fp === cFrets[s]) {
      cost -= 0.25;
      const sameRegularFinger = pFingers[s] > 0 && pFingers[s] === cFingers[s];
      const sameThumb =
        s === 0 &&
        pFingers[0] === 0 &&
        cFingers[0] === 0 &&
        Boolean(prev.voicing.usesThumb) &&
        Boolean(curr.voicing.usesThumb);
      if (sameRegularFinger || sameThumb) {
        cost -= 0.85;
      }
    }
  }

  // 2. Per-finger travel distance for shared fingers (0 = thumb, 1..4 = fingers)
  let fingerTravel = 0;
  let sharedFingers = 0;
  for (let f = 0; f < 5; f++) {
    if (prev.fHas[f] && curr.fHas[f]) {
      sharedFingers++;
      fingerTravel +=
        Math.abs(curr.fFret[f] - prev.fFret[f]) * 0.32 +
        Math.abs(curr.fStr[f] - prev.fStr[f]) * 0.18;
    }
  }
  if (sharedFingers > 0) {
    cost += fingerTravel / sharedFingers;
  }

  // 3. Same-shape movable slide bonus
  const sf = prev.voicing.shapeFamily;
  if (sf === curr.voicing.shapeFamily && sf !== "open" && sf !== "custom" && handShift <= 4) {
    cost -= 1.25;
  }

  // 4. Open <-> Barre posture switching cost
  if (prev.isFullBarre !== curr.isFullBarre) {
    cost += 0.4;
  }

  return cost > 0 ? cost : 0;
}

/**
 * Computes ergonomic transition cost between two consecutive chord voicings
 * (fretboard ergonomics for fretted instruments, voice-leading distance for piano).
 */
export function computeTransitionCost(prev: ChordVoicing, curr: ChordVoicing): number {
  return fastTransitionCost(precomputeFeatures(prev, 1.0), precomputeFeatures(curr, 1.0));
}

/**
 * Global Viterbi Dynamic Programming optimizer over a sequence of chords.
 * Evaluates ALL candidate voicings for EVERY chord including chord 0 (no greedy lock).
 */
export function optimizeProgression(
  candidatesPerStep: ChordVoicing[][],
  options: OptimizerOptions = {}
): ProgressionOptimizationResult {
  const n = candidatesPerStep.length;
  if (n === 0) {
    return { voicings: [], selectedIndices: [], totalCost: 0, stepTransitionCosts: [] };
  }

  const enabled = options.enabled ?? true;
  const preferOpenBias = options.preferOpenBias ?? 1.0;
  const loopWeight = options.loopWeight ?? 0.25;
  const pinned = options.pinnedIndices ?? {};

  const featMatrix: PrecomputedVoicingFeatures[][] = candidatesPerStep.map((cands, i) => {
    if (cands.length === 0) {
      throw new Error(`No candidate voicings provided for step ${i}`);
    }
    return cands.map((v) => precomputeFeatures(v, preferOpenBias));
  });

  if (!enabled) {
    const selectedIndices = candidatesPerStep.map((cands, i) => {
      const pin = pinned[i];
      if (pin !== undefined && pin >= 0 && pin < cands.length) return pin;
      return 0;
    });
    const voicings = candidatesPerStep.map((cands, i) => cands[selectedIndices[i]]);
    const stepTransitionCosts: number[] = [];
    let totalCost = 0;
    for (let i = 0; i < n; i++) {
      totalCost += featMatrix[i][selectedIndices[i]].unaryCost;
      if (i > 0) {
        const tc = fastTransitionCost(
          featMatrix[i - 1][selectedIndices[i - 1]],
          featMatrix[i][selectedIndices[i]]
        );
        stepTransitionCosts.push(tc);
        totalCost += tc;
      }
    }
    return { voicings, selectedIndices, totalCost, stepTransitionCosts };
  }

  const allowedIdx: number[][] = candidatesPerStep.map((cands, i) => {
    const pin = pinned[i];
    if (pin !== undefined && pin >= 0 && pin < cands.length) {
      return [pin];
    }
    return cands.map((_, idx) => idx);
  });

  if (n === 1) {
    let bestIdx = allowedIdx[0][0];
    let bestCost = Infinity;
    for (const idx of allowedIdx[0]) {
      const c = featMatrix[0][idx].unaryCost;
      if (c < bestCost) {
        bestCost = c;
        bestIdx = idx;
      }
    }
    return {
      voicings: [candidatesPerStep[0][bestIdx]],
      selectedIndices: [bestIdx],
      totalCost: bestCost,
      stepTransitionCosts: [],
    };
  }

  const edgeCosts: number[][][] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    const prevList = featMatrix[i];
    const currList = featMatrix[i + 1];
    const table: number[][] = new Array(prevList.length);
    for (let p = 0; p < prevList.length; p++) {
      const row = new Array<number>(currList.length);
      for (let c = 0; c < currList.length; c++) {
        row[c] = fastTransitionCost(prevList[p], currList[c]);
      }
      table[p] = row;
    }
    edgeCosts[i] = table;
  }

  const startStates: Array<number | null> = loopWeight > 0 ? allowedIdx[0] : [null];
  let globalBestCost = Infinity;
  let globalBestPath: number[] = [];

  for (const fixedStart of startStates) {
    const step0States = fixedStart === null ? allowedIdx[0] : [fixedStart];
    const dp: number[][] = Array.from({ length: n }, (_, i) =>
      new Array<number>(featMatrix[i].length).fill(Infinity)
    );
    const parent: number[][] = Array.from({ length: n }, (_, i) =>
      new Array<number>(featMatrix[i].length).fill(-1)
    );

    for (const k of step0States) {
      dp[0][k] = featMatrix[0][k].unaryCost;
    }

    for (let i = 1; i < n; i++) {
      const prevAllowed = i === 1 ? step0States : allowedIdx[i - 1];
      const currAllowed = allowedIdx[i];
      const edges = edgeCosts[i - 1];

      for (const currIdx of currAllowed) {
        const unary = featMatrix[i][currIdx].unaryCost;
        let bestPrevCost = Infinity;
        let bestPrevIdx = -1;

        for (const prevIdx of prevAllowed) {
          const candidateCost = dp[i - 1][prevIdx] + edges[prevIdx][currIdx] + unary;
          if (candidateCost < bestPrevCost) {
            bestPrevCost = candidateCost;
            bestPrevIdx = prevIdx;
          }
        }

        dp[i][currIdx] = bestPrevCost;
        parent[i][currIdx] = bestPrevIdx;
      }
    }

    for (const lastIdx of allowedIdx[n - 1]) {
      let total = dp[n - 1][lastIdx];
      if (fixedStart !== null && loopWeight > 0) {
        total +=
          loopWeight *
          fastTransitionCost(featMatrix[n - 1][lastIdx], featMatrix[0][fixedStart]);
      }
      if (total < globalBestCost) {
        globalBestCost = total;
        const path = new Array<number>(n);
        let cur = lastIdx;
        for (let i = n - 1; i >= 0; i--) {
          path[i] = cur;
          if (i > 0) cur = parent[i][cur];
        }
        globalBestPath = path;
      }
    }
  }

  const voicings = globalBestPath.map((idx, step) => candidatesPerStep[step][idx]);
  const stepTransitionCosts: number[] = [];
  for (let i = 1; i < n; i++) {
    stepTransitionCosts.push(edgeCosts[i - 1][globalBestPath[i - 1]][globalBestPath[i]]);
  }

  return {
    voicings,
    selectedIndices: globalBestPath,
    totalCost: globalBestCost,
    stepTransitionCosts,
  };
}
