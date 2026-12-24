import type {
  BarreSpan,
  ChordVoicing,
  FingerNumber,
  FretValue,
  PitchClass,
  SixStringTuple,
  VoicingDifficulty,
  VoicingShapeFamily,
} from "../types";

/** Standard 6-string guitar open string pitch classes (E2 A2 D3 G3 B3 E4) */
export const STANDARD_GUITAR_TUNING_PC: SixStringTuple<PitchClass> = [4, 9, 2, 7, 11, 4];

/** Standard 6-string guitar open string MIDI numbers */
export const STANDARD_GUITAR_TUNING_MIDI: SixStringTuple<number> = [40, 45, 50, 55, 59, 64];

interface OpenVoicingSpec {
  frets: SixStringTuple<FretValue>;
  fingers: SixStringTuple<FingerNumber>;
  usesThumb?: boolean;
  barres?: BarreSpan[];
  difficulty: VoicingDifficulty;
  shapeFamily?: VoicingShapeFamily;
}

interface MovableTemplate {
  /** Which string holds the root (0 = low E, 1 = A, 2 = D) */
  rootString: 0 | 1 | 2;
  /** Fret offsets relative to rootFret (or "x" for muted) */
  offsets: SixStringTuple<number | "x">;
  fingers: SixStringTuple<FingerNumber>;
  /** Relative barre definitions (fretOffset relative to rootFret) */
  barres?: Array<{ fretOffset: number; fromString: number; toString: number; finger: FingerNumber }>;
  difficulty: VoicingDifficulty;
  shapeFamily: VoicingShapeFamily;
  /** Minimum root fret so no shifted fret goes <= 0 (or < 1) */
  minRootFret: number;
  maxRootFret?: number;
}

function computeBaseFret(frets: SixStringTuple<FretValue>): number {
  const positive = frets.filter((f): f is number => typeof f === "number" && f > 0);
  if (positive.length === 0) return 1;
  const minF = Math.min(...positive);
  const maxF = Math.max(...positive);
  // Show nut when all fretted notes fit within frets 1..4
  if (maxF <= 4) return 1;
  return minF;
}

/**
 * Curated open-position guitar voicings keyed by `${rootPitchClass}:${qualityKey}`.
 */
const OPEN_VOICINGS: Record<string, OpenVoicingSpec[]> = {
  // C (0)
  "0:maj": [
    { frets: ["x", 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], difficulty: "open" },
  ],
  "0:7": [
    { frets: ["x", 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], difficulty: "open" },
  ],
  "0:maj7": [
    { frets: ["x", 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], difficulty: "open" },
  ],
  "0:add9": [
    { frets: ["x", 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0], difficulty: "open" },
    { frets: ["x", 3, 2, 0, 3, 3], fingers: [0, 2, 1, 0, 3, 4], difficulty: "open" },
  ],
  "0:sus4": [
    { frets: ["x", 3, 3, 0, 1, 1], fingers: [0, 3, 4, 0, 1, 1], barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }], difficulty: "easy" },
  ],
  "0:6": [
    { frets: ["x", 3, 2, 2, 1, 0], fingers: [0, 4, 2, 3, 1, 0], difficulty: "open" },
  ],
  "0:9": [
    { frets: ["x", 3, 2, 3, 3, 0], fingers: [0, 2, 1, 3, 4, 0], difficulty: "open" },
  ],
  "0:maj9": [
    { frets: ["x", 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0], difficulty: "open" },
  ],

  // D (2)
  "2:maj": [
    { frets: ["x", "x", 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], difficulty: "open" },
  ],
  "2:m": [
    { frets: ["x", "x", 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], difficulty: "open" },
  ],
  "2:7": [
    { frets: ["x", "x", 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], difficulty: "open" },
  ],
  "2:m7": [
    {
      frets: ["x", "x", 0, 2, 1, 1],
      fingers: [0, 0, 0, 2, 1, 1],
      barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }],
      difficulty: "open",
    },
  ],
  "2:maj7": [
    {
      frets: ["x", "x", 0, 2, 2, 2],
      fingers: [0, 0, 0, 1, 1, 1],
      barres: [{ fret: 2, fromString: 3, toString: 5, finger: 1 }],
      difficulty: "open",
    },
  ],
  "2:mMaj7": [
    { frets: ["x", "x", 0, 2, 2, 1], fingers: [0, 0, 0, 2, 3, 1], difficulty: "open" },
  ],
  "2:sus2": [
    { frets: ["x", "x", 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], difficulty: "open" },
  ],
  "2:sus4": [
    { frets: ["x", "x", 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], difficulty: "open" },
  ],
  "2:7sus4": [
    { frets: ["x", "x", 0, 2, 1, 3], fingers: [0, 0, 0, 2, 1, 4], difficulty: "open" },
  ],
  "2:6": [
    { frets: ["x", "x", 0, 2, 0, 2], fingers: [0, 0, 0, 1, 0, 2], difficulty: "open" },
  ],
  "2:m6": [
    { frets: ["x", "x", 0, 2, 0, 1], fingers: [0, 0, 0, 2, 0, 1], difficulty: "open" },
  ],
  "2:dim": [
    { frets: ["x", "x", 0, 1, 3, 1], fingers: [0, 0, 0, 1, 3, 2], difficulty: "open" },
  ],
  "2:dim7": [
    { frets: ["x", "x", 0, 1, 0, 1], fingers: [0, 0, 0, 1, 0, 2], difficulty: "open" },
  ],
  "2:5": [
    { frets: ["x", "x", 0, 2, 3, "x"], fingers: [0, 0, 0, 1, 3, 0], difficulty: "open", shapeFamily: "power" },
  ],

  // E (4)
  "4:maj": [
    { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], difficulty: "open" },
  ],
  "4:m": [
    { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], difficulty: "open" },
  ],
  "4:7": [
    { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], difficulty: "open" },
    { frets: [0, 2, 2, 1, 3, 0], fingers: [0, 2, 3, 1, 4, 0], difficulty: "open" },
  ],
  "4:m7": [
    { frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], difficulty: "open" },
    { frets: [0, 2, 2, 0, 3, 0], fingers: [0, 2, 3, 0, 4, 0], difficulty: "open" },
    { frets: [0, 2, 2, 0, 3, 3], fingers: [0, 1, 2, 0, 3, 4], difficulty: "open" },
  ],
  "4:maj7": [
    { frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0], difficulty: "open" },
  ],
  "4:mMaj7": [
    { frets: [0, 2, 1, 0, 0, 0], fingers: [0, 2, 1, 0, 0, 0], difficulty: "open" },
  ],
  "4:sus4": [
    { frets: [0, 2, 2, 2, 0, 0], fingers: [0, 1, 2, 3, 0, 0], difficulty: "open" },
  ],
  "4:7sus4": [
    { frets: [0, 2, 0, 2, 0, 0], fingers: [0, 2, 0, 3, 0, 0], difficulty: "open" },
  ],
  "4:6": [
    { frets: [0, 2, 2, 1, 2, 0], fingers: [0, 2, 3, 1, 4, 0], difficulty: "open" },
  ],
  "4:m6": [
    { frets: [0, 2, 2, 0, 2, 0], fingers: [0, 1, 2, 0, 3, 0], difficulty: "open" },
  ],
  "4:9": [
    { frets: [0, 2, 0, 1, 0, 2], fingers: [0, 2, 0, 1, 0, 3], difficulty: "open" },
  ],
  "4:m9": [
    { frets: [0, 2, 0, 0, 0, 2], fingers: [0, 2, 0, 0, 0, 3], difficulty: "open" },
  ],
  "4:add9": [
    { frets: [0, 2, 2, 1, 0, 2], fingers: [0, 2, 3, 1, 0, 4], difficulty: "open" },
  ],
  "4:madd9": [
    { frets: [0, 2, 2, 0, 0, 2], fingers: [0, 1, 2, 0, 0, 3], difficulty: "open" },
  ],
  "4:5": [
    { frets: [0, 2, 2, "x", "x", "x"], fingers: [0, 1, 2, 0, 0, 0], difficulty: "open", shapeFamily: "power" },
  ],

  // F (5)
  "5:maj": [
    {
      frets: [1, 3, 3, 2, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barres: [{ fret: 1, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
    },
    {
      frets: ["x", "x", 3, 2, 1, 1],
      fingers: [0, 0, 3, 2, 1, 1],
      barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }],
      difficulty: "easy",
    },
  ],
  "5:maj7": [
    { frets: ["x", "x", 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], difficulty: "open" },
  ],

  // G (7)
  "7:maj": [
    { frets: [3, 2, 0, 0, 0, 3], fingers: [3, 2, 0, 0, 0, 4], difficulty: "open" },
    { frets: [3, 2, 0, 0, 3, 3], fingers: [2, 1, 0, 0, 3, 4], difficulty: "open" },
  ],
  "7:7": [
    { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1], difficulty: "open" },
  ],
  "7:maj7": [
    { frets: [3, 2, 0, 0, 0, 2], fingers: [3, 1, 0, 0, 0, 2], difficulty: "open" },
  ],
  "7:6": [
    { frets: [3, 2, 0, 0, 0, 0], fingers: [2, 1, 0, 0, 0, 0], difficulty: "open" },
  ],
  "7:add9": [
    { frets: [3, 2, 0, 2, 0, 3], fingers: [2, 1, 0, 3, 0, 4], difficulty: "open" },
  ],
  "7:sus4": [
    { frets: [3, 3, 0, 0, 1, 3], fingers: [2, 3, 0, 0, 1, 4], difficulty: "easy" },
  ],

  // A (9)
  "9:maj": [
    { frets: ["x", 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], difficulty: "open" },
  ],
  "9:m": [
    { frets: ["x", 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], difficulty: "open" },
  ],
  "9:7": [
    { frets: ["x", 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], difficulty: "open" },
  ],
  "9:m7": [
    { frets: ["x", 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], difficulty: "open" },
  ],
  "9:maj7": [
    { frets: ["x", 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0], difficulty: "open" },
  ],
  "9:mMaj7": [
    { frets: ["x", 0, 2, 1, 1, 0], fingers: [0, 0, 3, 1, 2, 0], difficulty: "open" },
  ],
  "9:sus2": [
    { frets: ["x", 0, 2, 2, 0, 0], fingers: [0, 0, 2, 3, 0, 0], difficulty: "open" },
  ],
  "9:sus4": [
    { frets: ["x", 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], difficulty: "open" },
  ],
  "9:7sus4": [
    { frets: ["x", 0, 2, 0, 3, 0], fingers: [0, 0, 2, 0, 3, 0], difficulty: "open" },
  ],
  "9:6": [
    {
      frets: ["x", 0, 2, 2, 2, 2],
      fingers: [0, 0, 1, 1, 1, 1],
      barres: [{ fret: 2, fromString: 2, toString: 5, finger: 1 }],
      difficulty: "open",
    },
  ],
  "9:m6": [
    { frets: ["x", 0, 2, 2, 1, 2], fingers: [0, 0, 2, 3, 1, 4], difficulty: "open" },
  ],
  "9:add9": [
    { frets: ["x", 0, 2, 4, 2, 0], fingers: [0, 0, 1, 4, 2, 0], difficulty: "easy" },
  ],
  "9:madd9": [
    { frets: ["x", 0, 2, 4, 1, 0], fingers: [0, 0, 2, 4, 1, 0], difficulty: "easy" },
  ],
  "9:5": [
    { frets: ["x", 0, 2, 2, "x", "x"], fingers: [0, 0, 1, 2, 0, 0], difficulty: "open", shapeFamily: "power" },
  ],

  // B (11)
  "11:7": [
    { frets: ["x", 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], difficulty: "open" },
  ],
  "11:m7": [
    { frets: ["x", 2, 0, 2, 0, 2], fingers: [0, 1, 0, 2, 0, 3], difficulty: "open" },
  ],
};

/**
 * Curated popular slash chord voicings keyed by canonicalKey (`root:quality/bass`).
 */
const SLASH_VOICINGS: Record<string, OpenVoicingSpec[]> = {
  // C slash chords
  "0:maj/7": [{ frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, 0, 1, 0], difficulty: "open" }], // C/G
  "0:maj/4": [{ frets: [0, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], difficulty: "open" }], // C/E
  "0:maj/11": [{ frets: ["x", 2, 2, 0, 1, 0], fingers: [0, 2, 3, 0, 1, 0], difficulty: "open" }], // C/B
  "0:maj/10": [{ frets: ["x", 1, 2, 0, 1, 0], fingers: [0, 1, 3, 0, 2, 0], difficulty: "easy" }], // C/Bb
  // G slash chords
  "7:maj/11": [{ frets: ["x", 2, 0, 0, 3, 3], fingers: [0, 1, 0, 0, 3, 4], difficulty: "open" }], // G/B
  "7:maj/6": [{ frets: [2, "x", 0, 0, 3, 3], fingers: [1, 0, 0, 0, 3, 4], difficulty: "open" }], // G/F#
  "7:maj/5": [{ frets: [1, "x", 0, 0, 0, 3], fingers: [1, 0, 0, 0, 0, 4], difficulty: "open" }], // G/F
  "7:maj/2": [{ frets: ["x", "x", 0, 0, 0, 3], fingers: [0, 0, 0, 0, 0, 3], difficulty: "open" }], // G/D
  // D slash chords
  "2:maj/6": [{ frets: [2, 0, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3], difficulty: "open" }], // D/F#
  "2:maj/9": [{ frets: ["x", 0, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], difficulty: "open" }], // D/A
  "2:maj/0": [{ frets: ["x", 3, 0, 2, 3, 2], fingers: [0, 2, 0, 1, 4, 3], difficulty: "easy" }], // D/C
  "2:maj/11": [{ frets: ["x", 2, 0, 2, 3, 2], fingers: [0, 1, 0, 2, 4, 3], difficulty: "easy" }], // D/B
  // Dm slash chords
  "2:m/5": [{ frets: ["x", "x", 3, 2, 3, 1], fingers: [0, 0, 3, 2, 4, 1], difficulty: "easy" }], // Dm/F
  "2:m/9": [{ frets: ["x", 0, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], difficulty: "open" }], // Dm/A
  "2:m/0": [{ frets: ["x", 3, 0, 2, 3, 1], fingers: [0, 3, 0, 2, 4, 1], difficulty: "easy" }], // Dm/C
  "2:m/11": [{ frets: ["x", 2, 0, 2, 3, 1], fingers: [0, 2, 0, 3, 4, 1], difficulty: "easy" }], // Dm/B
  // Am slash chords
  "9:m/7": [{ frets: [3, 0, 2, 2, 1, 0], fingers: [4, 0, 2, 3, 1, 0], difficulty: "open" }], // Am/G
  "9:m/6": [{ frets: [2, 0, 2, 2, 1, 0], fingers: [2, 0, 3, 4, 1, 0], difficulty: "open" }], // Am/F#
  "9:m/4": [{ frets: [0, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], difficulty: "open" }], // Am/E
  "9:m/0": [{ frets: ["x", 3, 2, 2, 1, 0], fingers: [0, 4, 2, 3, 1, 0], difficulty: "open" }], // Am/C
  // F slash chords
  "5:maj/0": [
    {
      frets: ["x", 3, 3, 2, 1, 1],
      fingers: [0, 3, 4, 2, 1, 1],
      barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }],
      difficulty: "easy",
    },
  ], // F/C
  "5:maj/9": [
    {
      frets: ["x", 0, 3, 2, 1, 1],
      fingers: [0, 0, 3, 2, 1, 1],
      barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }],
      difficulty: "easy",
    },
  ], // F/A
  // Em slash chords
  "4:m/7": [{ frets: [3, 2, 2, 0, 0, 0], fingers: [3, 1, 2, 0, 0, 0], difficulty: "open" }], // Em/G
  "4:m/11": [{ frets: ["x", 2, 2, 0, 0, 0], fingers: [0, 1, 2, 0, 0, 0], difficulty: "open" }], // Em/B
  "4:m/2": [{ frets: ["x", "x", 0, 0, 0, 0], fingers: [0, 0, 0, 0, 0, 0], difficulty: "open" }], // Em/D
  "4:m/6": [{ frets: [2, 2, 2, 0, 0, 0], fingers: [1, 2, 3, 0, 0, 0], difficulty: "open" }], // Em/F#
  // A & E slash chords
  "9:maj/1": [
    {
      frets: ["x", 4, 2, 2, 2, 0],
      fingers: [0, 4, 1, 1, 1, 0],
      barres: [{ fret: 2, fromString: 2, toString: 4, finger: 1 }],
      difficulty: "easy",
    },
  ], // A/C#
  "9:maj/7": [{ frets: [3, 0, 2, 2, 2, 0], fingers: [4, 0, 1, 2, 3, 0], difficulty: "easy" }], // A/G
  "9:maj/4": [{ frets: [0, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], difficulty: "open" }], // A/E
  "4:maj/8": [
    { frets: [4, "x", 2, 4, 5, "x"], fingers: [2, 0, 1, 3, 4, 0], difficulty: "jazz" },
    {
      frets: [4, 7, 6, 4, 5, 4],
      fingers: [1, 4, 3, 1, 2, 1],
      barres: [{ fret: 4, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
    },
  ], // E/G#
  "4:maj/11": [{ frets: ["x", 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], difficulty: "open" }], // E/B
  "4:maj/2": [{ frets: ["x", "x", 0, 1, 0, 0], fingers: [0, 0, 0, 1, 0, 0], difficulty: "open" }], // E/D
};

/**
 * Curated ergonomic thumb-over-6th-string voicings (thumb labeled `0` on string 6)
 * for open chords where thumb grip is idiomatic (e.g. Hendrix/folk F, Fmaj7).
 */
const THUMB_OPEN_VOICINGS: Record<string, OpenVoicingSpec[]> = {
  "5:maj": [
    {
      frets: [1, "x", 3, 2, 1, 1],
      fingers: [0, 0, 3, 2, 1, 1],
      usesThumb: true,
      barres: [{ fret: 1, fromString: 4, toString: 5, finger: 1 }],
      difficulty: "easy",
    },
  ],
  "5:maj7": [
    {
      frets: [1, "x", 3, 2, 1, 0],
      fingers: [0, 0, 3, 2, 1, 0],
      usesThumb: true,
      difficulty: "open",
    },
  ],
};

/**
 * Curated thumb-over-6th-string slash voicings (thumb = `0` on string 6),
 * prioritized when `useThumbOnSixthString` is enabled (e.g. D/F# = 200232 with fingers 0-0-0-1-3-2).
 */
const THUMB_SLASH_VOICINGS: Record<string, OpenVoicingSpec[]> = {
  // D family over F# / F
  "2:maj/6": [
    { frets: [2, 0, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], usesThumb: true, difficulty: "open" },
  ], // D/F#: 6th=0 (thumb), 5th & 4th open, 3rd=1, 2nd=3, 1st=2
  "2:7/6": [
    { frets: [2, 0, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], usesThumb: true, difficulty: "open" },
  ], // D7/F#
  "2:sus4/6": [
    { frets: [2, 0, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], usesThumb: true, difficulty: "open" },
  ], // Dsus4/F#
  "2:add9/6": [
    { frets: [2, 0, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], usesThumb: true, difficulty: "open" },
  ], // Dadd9/F#
  "2:m/5": [
    { frets: [1, "x", 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], usesThumb: true, difficulty: "open" },
  ], // Dm/F
  // G family over F# / F
  "7:maj/6": [
    { frets: [2, "x", 0, 0, 3, 3], fingers: [0, 0, 0, 0, 3, 4], usesThumb: true, difficulty: "open" },
    { frets: [2, "x", 0, 0, 0, 3], fingers: [0, 0, 0, 0, 0, 4], usesThumb: true, difficulty: "open" },
  ], // G/F#
  "7:maj/5": [
    { frets: [1, "x", 0, 0, 0, 3], fingers: [0, 0, 0, 0, 0, 4], usesThumb: true, difficulty: "open" },
    { frets: [1, "x", 0, 0, 3, 3], fingers: [0, 0, 0, 0, 3, 4], usesThumb: true, difficulty: "open" },
  ], // G/F
  // Am / A / Em over low bass
  "9:m/6": [
    { frets: [2, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], usesThumb: true, difficulty: "open" },
  ], // Am/F#
  "9:m/7": [
    { frets: [3, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], usesThumb: true, difficulty: "open" },
  ], // Am/G
  "9:m7/6": [
    { frets: [2, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], usesThumb: true, difficulty: "open" },
  ], // Am7/F#
  "9:m7/7": [
    { frets: [3, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], usesThumb: true, difficulty: "open" },
  ], // Am7/G
  "9:maj/7": [
    { frets: [3, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], usesThumb: true, difficulty: "open" },
  ], // A/G
  "4:m/6": [
    { frets: [2, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], usesThumb: true, difficulty: "open" },
  ], // Em/F#
  "4:m7/6": [
    { frets: [2, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], usesThumb: true, difficulty: "open" },
  ], // Em7/F#
};

/**
 * Authentic movable fretboard templates (E-barre, A-barre, D-shape, Jazz shell voicings).
 * Transposing these across all 12 keys provides 3–5 playable voicings across the neck
 * for every chord quality, empowering global Viterbi progression optimization.
 */
const MOVABLE_TEMPLATES: Record<string, MovableTemplate[]> = {
  maj: [
    {
      rootString: 0,
      offsets: [0, 2, 2, 1, 0, 0],
      fingers: [1, 3, 4, 2, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, 2, 0],
      fingers: [0, 1, 2, 3, 4, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 3, 2],
      fingers: [0, 0, 1, 2, 4, 3],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  m: [
    {
      rootString: 0,
      offsets: [0, 2, 2, 0, 0, 0],
      fingers: [1, 3, 4, 1, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, 1, 0],
      fingers: [0, 1, 3, 4, 2, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 3, 1],
      fingers: [0, 0, 1, 3, 4, 2],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  "5": [
    {
      rootString: 0,
      offsets: [0, 2, 2, "x", "x", "x"],
      fingers: [1, 3, 4, 0, 0, 0],
      difficulty: "easy",
      shapeFamily: "power",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, "x", "x"],
      fingers: [0, 1, 3, 4, 0, 0],
      difficulty: "easy",
      shapeFamily: "power",
      minRootFret: 1,
    },
  ],
  "7": [
    {
      rootString: 0,
      offsets: [0, 2, 0, 1, 0, 0],
      fingers: [1, 3, 1, 2, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 0, 2, 0],
      fingers: [0, 1, 3, 1, 4, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 1, 2],
      fingers: [0, 0, 1, 3, 2, 4],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  m7: [
    {
      rootString: 0,
      offsets: [0, 2, 0, 0, 0, 0],
      fingers: [1, 3, 1, 1, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 0, 1, 0],
      fingers: [0, 1, 3, 1, 2, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 1, 1],
      fingers: [0, 0, 1, 3, 2, 2],
      barres: [{ fretOffset: 1, fromString: 4, toString: 5, finger: 2 }],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  maj7: [
    {
      rootString: 1,
      offsets: ["x", 0, 2, 1, 2, 0],
      fingers: [0, 1, 3, 2, 4, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 0,
      offsets: [0, "x", 1, 1, 0, "x"],
      fingers: [1, 0, 3, 4, 2, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 2, 2],
      fingers: [0, 0, 1, 3, 3, 3],
      barres: [{ fretOffset: 2, fromString: 3, toString: 5, finger: 3 }],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  mMaj7: [
    {
      rootString: 1,
      offsets: ["x", 0, 2, 1, 1, 0],
      fingers: [0, 1, 4, 2, 3, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 0,
      offsets: [0, "x", 1, 0, 0, "x"],
      fingers: [1, 0, 4, 2, 3, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  sus2: [
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, 0, 0],
      fingers: [0, 1, 3, 4, 1, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 3, 0],
      fingers: [0, 0, 1, 3, 4, 1],
      barres: [{ fretOffset: 0, fromString: 2, toString: 5, finger: 1 }],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  sus4: [
    {
      rootString: 0,
      offsets: [0, 2, 2, 2, 0, 0],
      fingers: [1, 2, 3, 4, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, 3, 0],
      fingers: [0, 1, 2, 3, 4, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 2,
      offsets: ["x", "x", 0, 2, 3, 3],
      fingers: [0, 0, 1, 2, 3, 4],
      difficulty: "easy",
      shapeFamily: "d_shape",
      minRootFret: 1,
      maxRootFret: 10,
    },
  ],
  "7sus4": [
    {
      rootString: 0,
      offsets: [0, 2, 0, 2, 0, 0],
      fingers: [1, 3, 1, 4, 1, 1],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 0, 3, 0],
      fingers: [0, 1, 3, 1, 4, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
  ],
  "6": [
    {
      rootString: 0,
      offsets: [0, "x", -1, 1, 0, "x"],
      fingers: [2, 0, 1, 4, 3, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 2, 2, 2, 2],
      fingers: [0, 1, 3, 3, 3, 3],
      barres: [{ fretOffset: 2, fromString: 2, toString: 5, finger: 3 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
  ],
  m6: [
    {
      rootString: 0,
      offsets: [0, "x", -1, 0, 0, "x"],
      fingers: [2, 0, 1, 3, 4, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
    {
      rootString: 1,
      offsets: ["x", 0, -2, -1, -2, "x"],
      fingers: [0, 3, 1, 2, 1, 0],
      barres: [{ fretOffset: -2, fromString: 2, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 3,
    },
  ],
  "6/9": [
    {
      rootString: 1,
      offsets: ["x", 0, -1, -1, 0, 0],
      fingers: [0, 2, 1, 1, 3, 4],
      barres: [{ fretOffset: -1, fromString: 2, toString: 3, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, -1, -1, -1, 0, "x"],
      fingers: [2, 1, 1, 1, 3, 0],
      barres: [{ fretOffset: -1, fromString: 1, toString: 3, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
  ],
  dim: [
    {
      rootString: 1,
      offsets: ["x", 0, 1, 2, 1, "x"],
      fingers: [0, 1, 2, 4, 3, 0],
      difficulty: "easy",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 0,
      offsets: [0, 1, 2, 0, "x", "x"],
      fingers: [1, 2, 3, 1, 0, 0],
      barres: [{ fretOffset: 0, fromString: 0, toString: 3, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  dim7: [
    {
      rootString: 1,
      offsets: ["x", 0, 1, -1, 1, "x"],
      fingers: [0, 2, 3, 1, 4, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, "x", -1, 0, -1, "x"],
      fingers: [2, 0, 1, 3, 1, 0],
      barres: [{ fretOffset: -1, fromString: 2, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
  ],
  m7b5: [
    {
      rootString: 1,
      offsets: ["x", 0, 1, 0, 1, "x"],
      fingers: [0, 1, 3, 2, 4, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 0,
      offsets: [0, "x", 0, 0, -1, "x"],
      fingers: [2, 0, 3, 4, 1, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
  ],
  aug: [
    {
      rootString: 0,
      offsets: [0, "x", 2, 1, 1, "x"],
      fingers: [1, 0, 4, 2, 3, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, -1, -2, -2, "x"],
      fingers: [0, 3, 2, 1, 1, 0],
      barres: [{ fretOffset: -2, fromString: 3, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 3,
    },
  ],
  add9: [
    {
      rootString: 0,
      offsets: [0, "x", 2, 1, 0, 2],
      fingers: [1, 0, 3, 2, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 4, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, -1, 2, 0, "x"],
      fingers: [0, 2, 1, 4, 3, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
  ],
  madd9: [
    {
      rootString: 0,
      offsets: [0, "x", 2, 0, 0, 2],
      fingers: [1, 0, 3, 1, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 4, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  "9": [
    {
      rootString: 1,
      offsets: ["x", 0, -1, 0, 0, 0],
      fingers: [0, 2, 1, 3, 3, 3],
      barres: [{ fretOffset: 0, fromString: 3, toString: 5, finger: 3 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, 2, 0, 1, 0, 2],
      fingers: [1, 3, 1, 2, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  m9: [
    {
      rootString: 1,
      offsets: ["x", 0, -2, 0, 0, "x"],
      fingers: [0, 2, 1, 3, 4, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 3,
    },
    {
      rootString: 0,
      offsets: [0, 2, 0, 0, 0, 2],
      fingers: [1, 3, 1, 1, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  maj9: [
    {
      rootString: 1,
      offsets: ["x", 0, -1, 1, 0, "x"],
      fingers: [0, 2, 1, 4, 3, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, "x", 1, 1, 0, 2],
      fingers: [1, 0, 2, 3, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  "11": [
    {
      rootString: 1,
      offsets: ["x", 0, 0, 0, 0, 0],
      fingers: [0, 1, 1, 1, 1, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
  ],
  m11: [
    {
      rootString: 1,
      offsets: ["x", 0, 0, 0, 1, 0],
      fingers: [0, 1, 1, 1, 2, 1],
      barres: [{ fretOffset: 0, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
  ],
  "13": [
    {
      rootString: 0,
      offsets: [0, "x", 0, 1, 2, "x"],
      fingers: [1, 0, 2, 3, 4, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, -1, 0, 0, 2],
      fingers: [0, 2, 1, 3, 3, 4],
      barres: [{ fretOffset: 0, fromString: 3, toString: 4, finger: 3 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
  ],
  "7b9": [
    {
      rootString: 1,
      offsets: ["x", 0, -1, 0, -1, "x"],
      fingers: [0, 2, 1, 3, 1, 0],
      barres: [{ fretOffset: -1, fromString: 2, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, "x", 0, 1, 0, 1],
      fingers: [1, 0, 1, 2, 1, 3],
      barres: [{ fretOffset: 0, fromString: 0, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  "7#9": [
    {
      rootString: 1,
      offsets: ["x", 0, -1, 0, 1, "x"],
      fingers: [0, 2, 1, 3, 4, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 2,
    },
    {
      rootString: 0,
      offsets: [0, "x", 0, 1, 0, 3],
      fingers: [1, 0, 1, 2, 1, 4],
      barres: [{ fretOffset: 0, fromString: 0, toString: 4, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
  ],
  "7b5": [
    {
      rootString: 1,
      offsets: ["x", 0, 1, 0, 2, "x"],
      fingers: [0, 1, 3, 2, 4, 0],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
    {
      rootString: 0,
      offsets: [0, "x", 0, 1, -1, "x"],
      fingers: [2, 0, 3, 4, 1, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 2,
    },
  ],
  "7#5": [
    {
      rootString: 0,
      offsets: [0, "x", 0, 1, 1, "x"],
      fingers: [1, 0, 2, 3, 4, 0],
      difficulty: "jazz",
      shapeFamily: "e_barre",
      minRootFret: 1,
    },
    {
      rootString: 1,
      offsets: ["x", 0, 3, 0, 2, "x"],
      fingers: [0, 1, 4, 1, 3, 0],
      barres: [{ fretOffset: 0, fromString: 1, toString: 3, finger: 1 }],
      difficulty: "jazz",
      shapeFamily: "a_barre",
      minRootFret: 1,
    },
  ],
};

function instantiateMovableTemplate(
  root: PitchClass,
  tpl: MovableTemplate
): ChordVoicing[] {
  const openPc = STANDARD_GUITAR_TUNING_PC[tpl.rootString];
  let rootFret = (root - openPc + 12) % 12;
  const maxRoot = tpl.maxRootFret ?? 12;

  const candidateRootFrets: number[] = [];
  if (rootFret < tpl.minRootFret) {
    rootFret += 12;
  }
  if (rootFret <= maxRoot) {
    candidateRootFrets.push(rootFret);
  }
  // If base rootFret is very low (1..2) and +12 stays <= 13, skip >12 to keep neck practical
  // But if rootFret === 0 was shifted to 12, allow up to 12
  if (candidateRootFrets.length === 0 && rootFret <= 13) {
    candidateRootFrets.push(rootFret);
  }

  const results: ChordVoicing[] = [];
  for (const rf of candidateRootFrets) {
    const frets = tpl.offsets.map((off) => (off === "x" ? "x" : rf + off)) as SixStringTuple<FretValue>;
    if (frets.some((f) => typeof f === "number" && (f < 0 || f > 16))) continue;

    const barres: BarreSpan[] = (tpl.barres ?? [])
      .map((b) => ({
        fret: rf + b.fretOffset,
        fromString: b.fromString,
        toString: b.toString,
        finger: b.finger,
      }))
      .filter((b) => b.fret > 0);

    results.push({
      frets,
      fingers: [...tpl.fingers] as SixStringTuple<FingerNumber>,
      baseFret: computeBaseFret(frets),
      barres,
      difficulty: tpl.difficulty,
      shapeFamily: tpl.shapeFamily,
      positionIndex: 0,
      source: "transposed_shape",
    });
  }

  return results;
}

export function getCuratedSlashVoicings(
  canonicalKey: string,
  useThumb = true
): ChordVoicing[] {
  const thumbSpecs = useThumb ? THUMB_SLASH_VOICINGS[canonicalKey] ?? [] : [];
  const regularSpecs = SLASH_VOICINGS[canonicalKey] ?? [];
  const combined: OpenVoicingSpec[] = [];
  const seen = new Set<string>();
  for (const spec of [...thumbSpecs, ...regularSpecs]) {
    const sig = spec.frets.join(",");
    if (seen.has(sig)) continue;
    seen.add(sig);
    combined.push(spec);
  }
  return combined.map((spec, idx) => ({
    frets: [...spec.frets] as SixStringTuple<FretValue>,
    fingers: [...spec.fingers] as SixStringTuple<FingerNumber>,
    usesThumb: spec.usesThumb || undefined,
    baseFret: computeBaseFret(spec.frets),
    barres: spec.barres ? spec.barres.map((b) => ({ ...b })) : [],
    difficulty: spec.difficulty,
    shapeFamily: spec.shapeFamily ?? "open",
    positionIndex: idx,
    source: "db",
  }));
}

export function getGuitarVoicingsForRootAndQuality(
  root: PitchClass,
  qualityKey: string,
  useThumb = true
): ChordVoicing[] {
  const key = `${root}:${qualityKey}`;
  const list: ChordVoicing[] = [];
  const seen = new Set<string>();

  const pushUnique = (v: ChordVoicing) => {
    const sig = v.frets.join(",");
    if (seen.has(sig)) return;
    seen.add(sig);
    list.push({ ...v, positionIndex: list.length });
  };

  // 1. Open voicings first (most idiomatic)
  const openSpecs = OPEN_VOICINGS[key] ?? [];
  for (const spec of openSpecs) {
    pushUnique({
      frets: [...spec.frets] as SixStringTuple<FretValue>,
      fingers: [...spec.fingers] as SixStringTuple<FingerNumber>,
      usesThumb: spec.usesThumb || undefined,
      baseFret: computeBaseFret(spec.frets),
      barres: spec.barres ? spec.barres.map((b) => ({ ...b })) : [],
      difficulty: spec.difficulty,
      shapeFamily: spec.shapeFamily ?? "open",
      positionIndex: 0,
      source: "db",
    });
  }

  // 1b. Optional thumb-over-6th-string ergonomic alternatives (e.g. thumb F / Fmaj7)
  if (useThumb) {
    const thumbSpecs = THUMB_OPEN_VOICINGS[key] ?? [];
    for (const spec of thumbSpecs) {
      pushUnique({
        frets: [...spec.frets] as SixStringTuple<FretValue>,
        fingers: [...spec.fingers] as SixStringTuple<FingerNumber>,
        usesThumb: true,
        baseFret: computeBaseFret(spec.frets),
        barres: spec.barres ? spec.barres.map((b) => ({ ...b })) : [],
        difficulty: spec.difficulty,
        shapeFamily: spec.shapeFamily ?? "open",
        positionIndex: 0,
        source: "db",
      });
    }
  }

  // 2. Movable fretboard templates sorted by lower neck position first
  const templates = MOVABLE_TEMPLATES[qualityKey] ?? [];
  const generated: ChordVoicing[] = [];
  for (const tpl of templates) {
    generated.push(...instantiateMovableTemplate(root, tpl));
  }
  generated.sort((a, b) => a.baseFret - b.baseFret);
  for (const v of generated) {
    pushUnique(v);
  }

  return list;
}

export const SUPPORTED_QUALITY_KEYS = Object.keys(MOVABLE_TEMPLATES);
