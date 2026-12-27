import {
  PPQN,
  type ArpeggioRhythm,
  type ExpandedSlotTiming,
  type MeasurePlaybackOverride,
  type MusicalDurationId,
  type TempoUnit,
  type TimeSignature,
} from "./types";

const WHOLE_NOTE_TICKS = PPQN * 4; // 3840

export const MUSICAL_DURATION_TICKS: Record<MusicalDurationId, number> = {
  "1/1": WHOLE_NOTE_TICKS,           // 3840
  "1/2.": (WHOLE_NOTE_TICKS * 3) / 4, // 2880
  "1/2": WHOLE_NOTE_TICKS / 2,        // 1920
  "1/4.": (PPQN * 3) / 2,             // 1440
  "1/4": PPQN,                        // 960
  "1/8.": (PPQN * 3) / 4,             // 720
  "1/8": PPQN / 2,                    // 480
  "1/8T": PPQN / 3,                   // 320
  "1/16": PPQN / 4,                   // 240
};

export function durationIdToTicks(id: MusicalDurationId): number {
  return MUSICAL_DURATION_TICKS[id] ?? PPQN;
}

export function arpeggioRhythmToTicks(rhythm: ArpeggioRhythm): number {
  if (rhythm === "1/16") return PPQN / 4; // 240
  if (rhythm === "1/8T") return PPQN / 3; // 320
  return PPQN / 2;                        // 480
}

/**
 * Duration of one denominator beat unit in ticks (e.g., 960 for /4, 480 for /8, 1920 for /2, 240 for /16).
 */
export function ticksPerDenominatorBeat(ts: TimeSignature): number {
  return WHOLE_NOTE_TICKS / ts.denominator;
}

/**
 * Total duration of one full measure in PPQN ticks.
 */
export function measureDurationTicks(ts: TimeSignature): number {
  return ts.numerator * ticksPerDenominatorBeat(ts);
}

/**
 * Duration of a single pattern subdivision step in ticks (8 -> 480, 12 -> 320, 16 -> 240).
 */
export function subdivisionStepTicks(subdivision: 8 | 12 | 16): number {
  return WHOLE_NOTE_TICKS / subdivision;
}

/**
 * Number of steps in one measure for a given pattern subdivision (e.g. 4/4 at 8th -> 8 steps, 3/4 at 8th -> 6 steps).
 */
export function measureStepCount(ts: TimeSignature, subdivision: 8 | 12 | 16): number {
  const stepTicks = subdivisionStepTicks(subdivision);
  return Math.max(1, Math.round(measureDurationTicks(ts) / stepTicks));
}

/**
 * True for compound meters (6/8, 9/8, 12/8) where dotted-quarter beat feel is common.
 */
export function isCompoundMeter(ts: TimeSignature): boolean {
  return ts.denominator === 8 && ts.numerator >= 6 && ts.numerator % 3 === 0;
}

/**
 * Converts PPQN ticks to seconds for the given BPM and tempo unit.
 *  - `quarter`: 1 quarter note (960 ticks) = 60 / bpm seconds
 *  - `dotted_quarter`: 1 dotted quarter (1440 ticks) = 60 / bpm seconds (for 6/8, 9/8, 12/8 feel)
 */
export function ticksToSeconds(
  ticks: number,
  bpm: number,
  tempoUnit: TempoUnit = "quarter"
): number {
  const safeBpm = Math.max(20, Math.min(300, bpm || 100));
  const beatTicks = tempoUnit === "dotted_quarter" ? (PPQN * 3) / 2 : PPQN;
  return (ticks / beatTicks) * (60 / safeBpm);
}

export function secondsToTicks(
  seconds: number,
  bpm: number,
  tempoUnit: TempoUnit = "quarter"
): number {
  const safeBpm = Math.max(20, Math.min(300, bpm || 100));
  const beatTicks = tempoUnit === "dotted_quarter" ? (PPQN * 3) / 2 : PPQN;
  return (seconds * safeBpm / 60) * beatTicks;
}

/**
 * Partitions a measure's ticks among `slotCount` chords inside a cell:
 *  - `"equal"` (default): splits `measureTicks` into equal parts (exact integers for 1,2,3,4,5,6,8 in 4/4).
 *  - `"custom"`: uses `override.chordBeats` (in denominator units). If custom beats sum to `ts.numerator`,
 *    exact beat ticks are used; otherwise custom beats act as weights scaled cleanly to fill `measureTicks`.
 */
export function resolveMeasureSlotTimings(
  ts: TimeSignature,
  slotCount: number,
  override?: MeasurePlaybackOverride
): ExpandedSlotTiming[] {
  const totalTicks = measureDurationTicks(ts);
  if (slotCount <= 0) return [];

  if (slotCount === 1) {
    return [
      {
        slotIndex: 0,
        startTick: 0,
        durationTicks: totalTicks,
        beats: ts.numerator,
      },
    ];
  }

  const useCustom =
    override?.durationMode === "custom" &&
    Array.isArray(override.chordBeats) &&
    override.chordBeats.length === slotCount &&
    override.chordBeats.every((b) => Number.isFinite(b) && b > 0);

  if (!useCustom) {
    const base = Math.floor(totalTicks / slotCount);
    let rem = totalTicks - base * slotCount;
    const out: ExpandedSlotTiming[] = [];
    let cursor = 0;
    const beatUnit = ticksPerDenominatorBeat(ts);
    for (let i = 0; i < slotCount; i++) {
      const dur = base + (rem > 0 ? 1 : 0);
      if (rem > 0) rem--;
      out.push({
        slotIndex: i,
        startTick: cursor,
        durationTicks: dur,
        beats: Number((dur / beatUnit).toFixed(3)),
      });
      cursor += dur;
    }
    return out;
  }

  const weights = override!.chordBeats!;
  const sumWeights = weights.reduce((acc, w) => acc + w, 0);
  const beatUnit = ticksPerDenominatorBeat(ts);
  const out: ExpandedSlotTiming[] = [];
  let cursor = 0;

  for (let i = 0; i < slotCount; i++) {
    const isLast = i === slotCount - 1;
    const dur = isLast
      ? Math.max(1, totalTicks - cursor)
      : Math.max(1, Math.round((weights[i] / sumWeights) * totalTicks));
    out.push({
      slotIndex: i,
      startTick: cursor,
      durationTicks: dur,
      beats: Number((dur / beatUnit).toFixed(3)),
    });
    cursor += dur;
  }

  return out;
}

/**
 * Applies musical swing to an off-beat step within a measure.
 *  - `swingPercent` in `0..50`: 0 = straight, 50 = classic 2:1 triplet swing (shifts odd step by +gridTicks/3).
 */
export function applySwingToTick(
  localTick: number,
  gridTicks: number,
  swingPercent: number
): number {
  if (swingPercent <= 0 || gridTicks <= 0) return localTick;
  // Swing applies to eighth-note or sixteenth-note pairs (not triplets)
  if (gridTicks !== PPQN / 2 && gridTicks !== PPQN / 4) return localTick;

  const stepIndex = Math.round(localTick / gridTicks);
  const isOnGrid = Math.abs(localTick - stepIndex * gridTicks) < 1;
  if (!isOnGrid || stepIndex % 2 === 0) return localTick;

  const shift = Math.round(((swingPercent / 50) * gridTicks) / 3);
  return localTick + shift;
}

/**
 * Deterministic pseudo-random number in `[-1, +1]` so humanization is identical
 * between live playback, offline WAV/MP3 export, and unit tests.
 */
export function deterministicJitter(seed: number): number {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return (x / 0xffffffff) * 2 - 1;
}

export interface QuickSplitPreset {
  label: string;
  beats: number[];
}

/**
 * Returns musically intuitive chord-duration split presets for a cell with `slotCount` chords.
 */
export function getQuickSplitPresets(
  ts: TimeSignature,
  slotCount: number
): QuickSplitPreset[] {
  const n = ts.numerator;
  if (slotCount <= 1) return [];

  const presets: QuickSplitPreset[] = [];
  const equalBeat = Number((n / slotCount).toFixed(2));
  presets.push({
    label: Array(slotCount).fill(equalBeat).join(" + "),
    beats: Array(slotCount).fill(n / slotCount),
  });

  if (slotCount === 2) {
    if (n === 4) {
      presets.push({ label: "3 + 1", beats: [3, 1] });
      presets.push({ label: "1 + 3", beats: [1, 3] });
      presets.push({ label: "2.5 + 1.5", beats: [2.5, 1.5] });
    } else if (n === 3) {
      presets.push({ label: "2 + 1", beats: [2, 1] });
      presets.push({ label: "1 + 2", beats: [1, 2] });
    } else if (n === 6) {
      presets.push({ label: "4 + 2", beats: [4, 2] });
      presets.push({ label: "2 + 4", beats: [2, 4] });
    } else if (n === 5) {
      presets.push({ label: "3 + 2", beats: [3, 2] });
      presets.push({ label: "2 + 3", beats: [2, 3] });
    } else if (n === 7) {
      presets.push({ label: "4 + 3", beats: [4, 3] });
      presets.push({ label: "3 + 4", beats: [3, 4] });
    } else if (n >= 2) {
      const a = Math.ceil(n * 0.75);
      const b = n - a;
      if (b > 0 && a !== b) {
        presets.push({ label: `${a} + ${b}`, beats: [a, b] });
        presets.push({ label: `${b} + ${a}`, beats: [b, a] });
      }
    }
  } else if (slotCount === 3) {
    if (n === 4) {
      presets.push({ label: "2 + 1 + 1", beats: [2, 1, 1] });
      presets.push({ label: "1 + 2 + 1", beats: [1, 2, 1] });
      presets.push({ label: "1 + 1 + 2", beats: [1, 1, 2] });
      presets.push({ label: "1.5 + 1.5 + 1", beats: [1.5, 1.5, 1] });
    } else if (n === 6) {
      presets.push({ label: "3 + 2 + 1", beats: [3, 2, 1] });
      presets.push({ label: "3 + 1.5 + 1.5", beats: [3, 1.5, 1.5] });
    } else if (n === 5) {
      presets.push({ label: "2 + 2 + 1", beats: [2, 2, 1] });
      presets.push({ label: "2 + 1 + 2", beats: [2, 1, 2] });
    }
  } else if (slotCount === 4 && n === 4) {
    presets.push({ label: "1.5 + 0.5 + 1 + 1", beats: [1.5, 0.5, 1, 1] });
  }

  return presets;
}
