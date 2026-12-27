import { measureStepCount } from "./timingEngine";
import type {
  FingerpickPattern,
  FingerpickStep,
  PianoBrokenPattern,
  PianoBrokenStep,
  StrumPattern,
  StrumStroke,
  TimeSignature,
} from "./types";

function tsKey(ts: TimeSignature): string {
  return `${ts.numerator}/${ts.denominator}`;
}

export const BUILTIN_STRUM_PATTERNS: StrumPattern[] = [
  // 4/4
  {
    id: "strum_44_six",
    nameKey: "audio.preset.strumSix",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: ["D", ".", "D", "U", ".", "U", "D", "U"],
    accentSteps: [0, 4],
  },
  {
    id: "strum_44_four",
    nameKey: "audio.preset.strumFourChuck",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: ["D", "U", "X", "U", "D", "U", "X", "U"],
    accentSteps: [0, 4],
  },
  {
    id: "strum_44_pop",
    nameKey: "audio.preset.strumPopRock",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: ["D", ".", "D", ".", "D", "U", "D", "U"],
    accentSteps: [0, 4],
  },
  {
    id: "strum_44_ballad",
    nameKey: "audio.preset.strumBallad",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: ["D", ".", "D", "U", "D", ".", "D", "U"],
    accentSteps: [0, 4],
  },
  {
    id: "strum_44_country",
    nameKey: "audio.preset.strumCountry",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: ["B", ".", "D", "U", "B", ".", "D", "U"],
    accentSteps: [0, 4],
  },
  {
    id: "strum_44_reggae",
    nameKey: "audio.preset.strumReggae",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [".", "X", ".", "U", ".", "X", ".", "U"],
    accentSteps: [3, 7],
  },
  {
    id: "strum_44_16_groove",
    nameKey: "audio.preset.strumGroove16",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 16,
    steps: ["D", ".", ".", "U", "X", ".", "D", "U", ".", "U", "D", ".", "X", ".", "D", "U"],
    accentSteps: [0, 4, 12],
  },
  // 3/4
  {
    id: "strum_34_waltz",
    nameKey: "audio.preset.strumWaltz",
    timeSignature: { numerator: 3, denominator: 4 },
    subdivision: 8,
    steps: ["B", ".", "D", ".", "d", "."],
    accentSteps: [0],
  },
  {
    id: "strum_34_waltz_6",
    nameKey: "audio.preset.strumWaltzFlow",
    timeSignature: { numerator: 3, denominator: 4 },
    subdivision: 8,
    steps: ["B", ".", "D", "U", "D", "U"],
    accentSteps: [0],
  },
  // 6/8
  {
    id: "strum_68_ballad",
    nameKey: "audio.preset.strumBallad68",
    timeSignature: { numerator: 6, denominator: 8 },
    subdivision: 8,
    steps: ["D", ".", "d", "D", "U", "d"],
    accentSteps: [0, 3],
  },
  // 2/4
  {
    id: "strum_24_march",
    nameKey: "audio.preset.strumMarch24",
    timeSignature: { numerator: 2, denominator: 4 },
    subdivision: 8,
    steps: ["B", "U", "D", "U"],
    accentSteps: [0],
  },
  // 5/4
  {
    id: "strum_54_odd",
    nameKey: "audio.preset.strumOdd54",
    timeSignature: { numerator: 5, denominator: 4 },
    subdivision: 8,
    steps: ["D", ".", "D", "U", "D", ".", "D", ".", "D", "U"],
    accentSteps: [0, 6],
  },
  // 7/8
  {
    id: "strum_78_folk",
    nameKey: "audio.preset.strumFolk78",
    timeSignature: { numerator: 7, denominator: 8 },
    subdivision: 8,
    steps: ["D", "U", "D", "U", "D", "U", "d"],
    accentSteps: [0, 2, 4],
  },
];

export const BUILTIN_FINGERPICK_PATTERNS: FingerpickPattern[] = [
  // 4/4
  {
    id: "pick_44_eight",
    nameKey: "audio.preset.pickEight",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S3"] },
      { roles: ["S1"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S3"] },
    ],
  },
  {
    id: "pick_44_four_pinch",
    nameKey: "audio.preset.pickFourPinch",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2", "S1"] },
      { roles: ["S3"] },
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2", "S1"] },
      { roles: ["S3"] },
    ],
  },
  {
    id: "pick_44_travis",
    nameKey: "audio.preset.pickTravis",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B", "S1"], accent: true },
      { roles: ["S3"] },
      { roles: ["B2"] },
      { roles: ["S2"] },
      { roles: ["B"], accent: true },
      { roles: ["S1"] },
      { roles: ["B2"] },
      { roles: ["S2"] },
    ],
  },
  {
    id: "pick_44_wave",
    nameKey: "audio.preset.pickWave",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S1"] },
      { roles: ["S2"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S1"] },
    ],
  },
  {
    id: "pick_44_bassline",
    nameKey: "audio.preset.pickBassline",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: [] },
      { roles: ["B"] },
      { roles: [] },
      { roles: ["B2"], accent: true },
      { roles: [] },
      { roles: ["B"] },
      { roles: [] },
    ],
  },
  // 3/4
  {
    id: "pick_34_six",
    nameKey: "audio.preset.pickSix",
    timeSignature: { numerator: 3, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S1"] },
      { roles: ["S2"] },
      { roles: ["S3"] },
    ],
  },
  {
    id: "pick_34_waltz_pinch",
    nameKey: "audio.preset.pickWaltzPinch",
    timeSignature: { numerator: 3, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: [] },
      { roles: ["S3", "S2", "S1"] },
      { roles: [] },
      { roles: ["S3", "S2", "S1"] },
      { roles: [] },
    ],
  },
  // 6/8
  {
    id: "pick_68_six",
    nameKey: "audio.preset.pickSix68",
    timeSignature: { numerator: 6, denominator: 8 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S1"], accent: true },
      { roles: ["S2"] },
      { roles: ["S3"] },
    ],
  },
  // 2/4
  {
    id: "pick_24_four",
    nameKey: "audio.preset.pickFour24",
    timeSignature: { numerator: 2, denominator: 4 },
    subdivision: 8,
    steps: [
      { roles: ["B"], accent: true },
      { roles: ["S3"] },
      { roles: ["S2"] },
      { roles: ["S1"] },
    ],
  },
];

export const BUILTIN_PIANO_BROKEN_PATTERNS: PianoBrokenPattern[] = [
  // 4/4
  {
    id: "piano_44_alberti",
    nameKey: "audio.preset.pianoAlberti",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [2] },
      { targets: [1] },
      { targets: [2] },
      { targets: [0], accent: true },
      { targets: [2] },
      { targets: [1] },
      { targets: [2] },
    ],
  },
  {
    id: "piano_44_ballad",
    nameKey: "audio.preset.pianoBallad",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [1] },
      { targets: [2] },
      { targets: [3] },
      { targets: [2], accent: true },
      { targets: [1] },
      { targets: [2] },
      { targets: [1] },
    ],
  },
  {
    id: "piano_44_pop_acomp",
    nameKey: "audio.preset.pianoPopAcomp",
    timeSignature: { numerator: 4, denominator: 4 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [] },
      { targets: ["upper"] },
      { targets: [] },
      { targets: [0], accent: true },
      { targets: [] },
      { targets: ["upper"] },
      { targets: [] },
    ],
  },
  // 3/4
  {
    id: "piano_34_waltz",
    nameKey: "audio.preset.pianoWaltz",
    timeSignature: { numerator: 3, denominator: 4 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [] },
      { targets: ["upper"] },
      { targets: [] },
      { targets: ["upper"] },
      { targets: [] },
    ],
  },
  // 6/8
  {
    id: "piano_68_rolling",
    nameKey: "audio.preset.pianoRolling68",
    timeSignature: { numerator: 6, denominator: 8 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [1] },
      { targets: [2] },
      { targets: [3], accent: true },
      { targets: [2] },
      { targets: [1] },
    ],
  },
  // 2/4
  {
    id: "piano_24_oompah",
    nameKey: "audio.preset.pianoMarch24",
    timeSignature: { numerator: 2, denominator: 4 },
    subdivision: 8,
    steps: [
      { targets: [0], accent: true },
      { targets: [] },
      { targets: ["upper"] },
      { targets: [] },
    ],
  },
];

export function findStrumPatternById(
  id: string,
  customPatterns: StrumPattern[] = []
): StrumPattern {
  return (
    customPatterns.find((p) => p.id === id) ??
    BUILTIN_STRUM_PATTERNS.find((p) => p.id === id) ??
    BUILTIN_STRUM_PATTERNS[0]
  );
}

export function findFingerpickPatternById(
  id: string,
  customPatterns: FingerpickPattern[] = []
): FingerpickPattern {
  return (
    customPatterns.find((p) => p.id === id) ??
    BUILTIN_FINGERPICK_PATTERNS.find((p) => p.id === id) ??
    BUILTIN_FINGERPICK_PATTERNS[0]
  );
}

export function findPianoBrokenPatternById(
  id: string,
  customPatterns: PianoBrokenPattern[] = []
): PianoBrokenPattern {
  return (
    customPatterns.find((p) => p.id === id) ??
    BUILTIN_PIANO_BROKEN_PATTERNS.find((p) => p.id === id) ??
    BUILTIN_PIANO_BROKEN_PATTERNS[0]
  );
}

export function pickBestStrumPresetForMeter(ts: TimeSignature): StrumPattern {
  const key = tsKey(ts);
  return (
    BUILTIN_STRUM_PATTERNS.find((p) => tsKey(p.timeSignature) === key) ??
    BUILTIN_STRUM_PATTERNS[0]
  );
}

export function pickBestFingerpickPresetForMeter(ts: TimeSignature): FingerpickPattern {
  const key = tsKey(ts);
  return (
    BUILTIN_FINGERPICK_PATTERNS.find((p) => tsKey(p.timeSignature) === key) ??
    BUILTIN_FINGERPICK_PATTERNS[0]
  );
}

export function pickBestPianoBrokenPresetForMeter(ts: TimeSignature): PianoBrokenPattern {
  const key = tsKey(ts);
  return (
    BUILTIN_PIANO_BROKEN_PATTERNS.find((p) => tsKey(p.timeSignature) === key) ??
    BUILTIN_PIANO_BROKEN_PATTERNS[0]
  );
}

/**
 * Adapts a strum pattern's step array cleanly to a target measure's step count (cycling or truncating).
 */
export function fitStrumStepsToMeasure(
  pattern: StrumPattern,
  ts: TimeSignature
): StrumStroke[] {
  const targetLen = measureStepCount(ts, pattern.subdivision);
  const src = pattern.steps.length > 0 ? pattern.steps : (["D"] as StrumStroke[]);
  const out: StrumStroke[] = [];
  for (let i = 0; i < targetLen; i++) {
    out.push(src[i % src.length]);
  }
  return out;
}

export function fitFingerpickStepsToMeasure(
  pattern: FingerpickPattern,
  ts: TimeSignature
): FingerpickStep[] {
  const targetLen = measureStepCount(ts, pattern.subdivision);
  const src: FingerpickStep[] =
    pattern.steps.length > 0 ? pattern.steps : [{ roles: ["B"] }];
  const out: FingerpickStep[] = [];
  for (let i = 0; i < targetLen; i++) {
    const s = src[i % src.length];
    out.push({ roles: [...s.roles], mute: s.mute, accent: s.accent });
  }
  return out;
}

export function fitPianoBrokenStepsToMeasure(
  pattern: PianoBrokenPattern,
  ts: TimeSignature
): PianoBrokenStep[] {
  const targetLen = measureStepCount(ts, pattern.subdivision);
  const src: PianoBrokenStep[] =
    pattern.steps.length > 0 ? pattern.steps : [{ targets: ["all"] }];
  const out: PianoBrokenStep[] = [];
  for (let i = 0; i < targetLen; i++) {
    const s = src[i % src.length];
    out.push({ targets: [...s.targets], mute: s.mute, accent: s.accent });
  }
  return out;
}
