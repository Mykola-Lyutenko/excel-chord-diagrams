export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type NotationSystem = "intl" | "eu_h";

export type ChordQuality = "major" | "minor" | "dim" | "aug" | "sus2" | "sus4" | "5";

export type FretValue = number | "x";

export type FingerNumber = 0 | 1 | 2 | 3 | 4;

export type SixStringTuple<T> = [T, T, T, T, T, T];

export type VoicingDifficulty = "open" | "easy" | "barre" | "jazz";

export type VoicingShapeFamily =
  | "open"
  | "e_barre"
  | "a_barre"
  | "d_shape"
  | "c_shape"
  | "power"
  | "movable"
  | "piano"
  | "custom";

export type InstrumentKind = "fretted" | "piano";

export type InstrumentId =
  | "guitar-6"
  | "ukulele"
  | "ukulele-baritone"
  | "mandolin"
  | "bass-4"
  | "bass-5"
  | "banjo-4"
  | "banjo-5"
  | "guitar-7-classic"
  | "guitar-7-elec"
  | "guitar-8"
  | "guitalele"
  | "domra-3"
  | "balalaika-3"
  | "piano";

export interface TuningPreset {
  id: string;
  name: string;
  /** Open-string MIDI pitches from lowest/leftmost string to highest/rightmost string */
  midi: number[];
  /** Human-readable note labels (e.g. ["D", "A", "D", "G", "B", "E"]) */
  labels: string[];
  reentrant?: boolean;
}

export interface InstrumentProfile {
  id: InstrumentId;
  name: string;
  category: "guitar" | "folk_small" | "bass" | "keys";
  kind: InstrumentKind;
  /** Number of strings (3..8 for fretted; 0 for piano) */
  stringCount: number;
  maxFretSpan: number;
  defaultTuningId: string;
  tunings: TuningPreset[];
}

export interface ActiveInstrumentConfig {
  instrumentId: InstrumentId;
  tuningId: string;
  /** Custom or active open-string MIDI pitches (empty [] for piano) */
  tuningMidi: number[];
}

export interface BarreSpan {
  fret: number;
  /** 0 = leftmost string, stringCount - 1 = rightmost string */
  fromString: number;
  toString: number;
  finger: FingerNumber;
}

export interface ChordSymbol {
  raw: string;
  displayName: string;
  root: PitchClass;
  rootName: string;
  quality: ChordQuality;
  extension: string;
  alterations: string[];
  added: string[];
  bass?: PitchClass;
  bassName?: string;
  explicitBaseFret?: number;
  /** Supports 3..8 strings for any fretted instrument */
  explicitFrets?: FretValue[];
  /** Lookup key for quality without root, e.g. "maj", "m", "m7", "maj7", "7b9" */
  qualityKey: string;
  /** Canonical key including root and optional bass, e.g. "9:m7" or "0:maj/7" */
  canonicalKey: string;
}

export interface ChordVoicing {
  /** Fret values per string (length 3..8 for fretted; empty [] for piano) */
  frets: FretValue[];
  /** Finger numbers per string (length 3..8 for fretted; 0 = open/muted, or thumb when `usesThumb` is true on string 0) */
  fingers: FingerNumber[];
  /** True when the thumb (`0`) is used on the lowest (6th) string (`frets[0] > 0`, `fingers[0] === 0`) */
  usesThumb?: boolean;
  baseFret: number;
  barres: BarreSpan[];
  /** Sounded MIDI note numbers (primary representation for piano; optional for fretted) */
  midiNotes?: number[];
  /** Optional descriptive label (e.g. "1-ше обернення" for piano) */
  label?: string;
  difficulty: VoicingDifficulty;
  shapeFamily: VoicingShapeFamily;
  positionIndex: number;
  source:
    | "db"
    | "transposed_shape"
    | "csp_solver"
    | "piano_inversion"
    | "explicit"
    | "slash_adapted"
    | "fallback";
}

export type RepeatBarKind = "start" | "end" | "both";

export type NavMarkKind =
  | "segno"
  | "coda"
  | "to_coda"
  | "ds"
  | "ds_con_rep"
  | "ds_al_coda"
  | "ds_con_rep_al_coda"
  | "ds_al_fine"
  | "ds_con_rep_al_fine"
  | "dc"
  | "dc_con_rep"
  | "dc_al_coda"
  | "dc_con_rep_al_coda"
  | "dc_al_fine"
  | "dc_con_rep_al_fine"
  | "fine";

export interface CellNotationMarks {
  repeatStart?: boolean;
  repeatEnd?: boolean;
  /** Optional repeat count on end repeat, e.g. 2 for `:| x2` */
  repeatCount?: number;
  /** Volta bracket label e.g. "1.", "2.", "1-2." */
  volta?: string;
  /** Structural/form marks before chords (e.g. Segno, Coda) */
  leadingMarks?: NavMarkKind[];
  /** Structural/form marks after chords (e.g. To Coda, D.S. al Coda, Fine) */
  trailingMarks?: NavMarkKind[];
  /** Repeat barlines occurring *between* chords: key = chord index after the barline */
  innerRepeats?: Record<number, RepeatBarKind>;
}

export interface ParsedCellResult {
  kind: "single" | "progression" | "notation" | "empty" | "ignored" | "invalid";
  rawText: string;
  chords: ChordSymbol[];
  /** Leading text/delimiters before the first chord (used for lossless transposition) */
  leadingSeparator?: string;
  /** Separators between chords (length = max(0, chords.length - 1)) */
  separators: string[];
  /** Trailing text/delimiters after the last chord (used for lossless transposition) */
  trailingSeparator?: string;
  /** Musical form notation marks (reprises, voltas, codas, segno, D.S., D.C., Fine) */
  marks?: CellNotationMarks;
  invalidTokens?: string[];
}

export type RenderThemeId = "light" | "print-bw" | "dark" | "transparent";

export interface RenderConfig {
  theme: RenderThemeId;
  dprScale: 2 | 3;
  showFingers: boolean;
  showNoteNames: boolean;
  highlightRoot: boolean;
  leftHanded: boolean;
  visibleFrets: 4 | 5;
  maxChordsPerRow: number;
  showBarDividers: boolean;
  /** Show open-string tuning note labels under the fretboard ("auto" shows for non-standard guitar tunings) */
  showTuningLabels: "auto" | "always" | "never";
}

export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  theme: "light",
  dprScale: 3,
  showFingers: true,
  showNoteNames: false,
  highlightRoot: true,
  leftHanded: false,
  visibleFrets: 4,
  maxChordsPerRow: 4,
  showBarDividers: true,
  showTuningLabels: "auto",
};

export interface VoicingResolveOptions {
  /** Allow thumb (`0`) wrap on the 6th string for ergonomic 6-string guitar voicings (e.g. D/F#) */
  useThumbOnSixthString?: boolean;
}

export interface OptimizerOptions {
  enabled?: boolean;
  /** Cyclic return weight from last chord to first chord (0 = linear, ~0.25 = repeating loop) */
  loopWeight?: number;
  /** Map from chord index in progression -> fixed voicing index */
  pinnedIndices?: Record<number, number>;
  /** Multiplier for open-chord preference (default 1.0) */
  preferOpenBias?: number;
}

export interface ProgressionOptimizationResult {
  voicings: ChordVoicing[];
  selectedIndices: number[];
  totalCost: number;
  stepTransitionCosts: number[];
}

export interface ChordDiagramItem {
  chord: ChordSymbol;
  voicing: ChordVoicing;
  /** True if a simple barline '|' preceded this chord in the cell */
  barBefore?: boolean;
  /** Optional repeat barline directly preceding this chord inside a multi-chord cell */
  repeatBefore?: RepeatBarKind;
}
