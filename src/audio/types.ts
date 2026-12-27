import type {
  ActiveInstrumentConfig,
  CellNotationMarks,
  ChordSymbol,
  ChordVoicing,
  InstrumentKind,
} from "../chords/types";

/**
 * Pulses Per Quarter Note.
 * 960 is divisible cleanly by 2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 24, 32, 48, 64 —
 * guaranteeing exact integer tick math for equal chord divisions & tuplets.
 */
export const PPQN = 960;

export type TimeSignatureDenominator = 2 | 4 | 8 | 16;

export interface TimeSignature {
  /** Beats per measure (1..16) */
  numerator: number;
  /** Beat value (2, 4, 8, or 16) */
  denominator: TimeSignatureDenominator;
}

/** Whether BPM refers to quarter notes (`♩`) or dotted quarter notes (`♩.` for 6/8, 9/8, 12/8). */
export type TempoUnit = "quarter" | "dotted_quarter";

export type SampleRateValue = 22050 | 32000 | 44100 | 48000 | 88200 | 96000;
export type Mp3SampleRateValue = 22050 | 32000 | 44100 | 48000;
export type LiveSampleRateMode = "auto" | "system" | "manual";

export const ALL_SAMPLE_RATES: readonly SampleRateValue[] = [
  22050, 32000, 44100, 48000, 88200, 96000,
] as const;

export const MP3_SAMPLE_RATES: readonly Mp3SampleRateValue[] = [
  22050, 32000, 44100, 48000,
] as const;

export type SampleBankId =
  | "guitar-steel"
  | "guitar-nylon"
  | "guitar-electric"
  | "bass-electric"
  | "piano-grand"
  | "piano-ep"
  | "ukulele"
  | "banjo"
  | "folk-plucked";

export type TimbreSelection = "auto" | SampleBankId;

export type FrettedPlayMode =
  | "single_strum"
  | "opening_arpeggio"
  | "strum_pattern"
  | "fingerpick_pattern";

/**
 * Strumming stroke symbol:
 *  - `D`: full downstroke
 *  - `d`: soft / light downstroke
 *  - `U`: upstroke
 *  - `u`: soft upstroke
 *  - `X`: percussive chuck / palm mute
 *  - `B`: bass strings downstroke
 *  - `.`: tie / let ring
 *  - `R`: rest / mute strings
 */
export type StrumStroke = "D" | "d" | "U" | "u" | "X" | "B" | "." | "R";

export interface StrumPattern {
  id: string;
  nameKey?: string;
  customName?: string;
  timeSignature: TimeSignature;
  subdivision: 8 | 16;
  steps: StrumStroke[];
  accentSteps?: number[];
}

/**
 * Musical string roles for instrument-independent fingerpicking (3..8 strings):
 *  - `B`: lowest acoustic pitch sounding string (handles re-entrant High-G uke / 5-str banjo!)
 *  - `B2`: alternate bass string
 *  - `S1`..`S6`: strings counted from thinnest/highest physical string downward
 */
export type StringRole = "B" | "B2" | "S1" | "S2" | "S3" | "S4" | "S5" | "S6";

export interface FingerpickStep {
  roles: StringRole[];
  mute?: boolean;
  accent?: boolean;
}

export interface FingerpickPattern {
  id: string;
  nameKey?: string;
  customName?: string;
  timeSignature: TimeSignature;
  /** 8 = eighth notes, 12 = eighth triplets, 16 = sixteenth notes */
  subdivision: 8 | 12 | 16;
  steps: FingerpickStep[];
}

export type PianoPlayMode = "block" | "arpeggio" | "broken_pattern";
export type RepeatPlayMode = "once" | "repeat";
export type PianoRepeatMode = RepeatPlayMode;

export type MusicalDurationId =
  | "1/1"
  | "1/2."
  | "1/2"
  | "1/4."
  | "1/4"
  | "1/8."
  | "1/8"
  | "1/8T"
  | "1/16";

export type ArpeggioDirection = "up" | "down" | "up_down" | "down_up";
export type ArpeggioRhythm = "1/16" | "1/8" | "1/8T";

/**
 * Target note(s) inside a piano voicing for broken-chord patterns:
 *  - `0..4`: specific note index sorted low-to-high (0 = bass/lowest note)
 *  - `"upper"`: all notes above the lowest note (or all notes if only 1 note)
 *  - `"all"`: entire chord simultaneously
 */
export type PianoBrokenTarget = number | "upper" | "all";

export interface PianoBrokenStep {
  targets: PianoBrokenTarget[];
  mute?: boolean;
  accent?: boolean;
}

export interface PianoBrokenPattern {
  id: string;
  nameKey?: string;
  customName?: string;
  timeSignature: TimeSignature;
  subdivision: 8 | 12 | 16;
  steps: PianoBrokenStep[];
}

export interface MeasurePlaybackOverride {
  /** Per-cell tempo in BPM (30..240) */
  bpm?: number;
  /** Per-cell BPM beat unit (`quarter` or `dotted_quarter`) */
  tempoUnit?: TempoUnit;
  /** Optional per-cell time signature override (e.g., a 2/4 bar inside a 4/4 song) */
  timeSignature?: TimeSignature;
  /** How chords inside this cell share the measure duration */
  durationMode?: "equal" | "custom";
  /** Explicit beat lengths per chord in denominator units (length matches cell slots) */
  chordBeats?: number[];
  /** Granular per-cell fretted playing style overrides */
  fretted?: Partial<FrettedAudioConfig>;
  /** Granular per-cell piano playing style overrides */
  piano?: Partial<PianoAudioConfig>;
  /** Legacy v1.3.0 flag: force a single strum/block chord at onset */
  singleHitOnly?: boolean;
}

export interface ScoreChordSlot {
  kind: "chord" | "rest";
  chord?: ChordSymbol;
  voicing?: ChordVoicing;
  label: string;
  slotIndex: number;
}

export interface ScoreMeasure {
  /** Stable workbook-scoped cell key (`${sheetId}!${cellAddress}`) */
  id: string;
  sheetId: string;
  sheetName: string;
  cellAddress: string;
  rowOffset: number;
  colOffset: number;
  rawText: string;
  /** Optional section heading captured from a preceding non-chord header cell (e.g., "ВСТУП") */
  sectionTitle?: string;
  instrument: ActiveInstrumentConfig;
  slots: ScoreChordSlot[];
  marks?: CellNotationMarks;
  /** True when the source cell was a bar-repeat `%` / `𝄎` cloned from the prior bar */
  isSimile?: boolean;
}

export interface ExpandedSlotTiming {
  slotIndex: number;
  startTick: number;
  durationTicks: number;
  beats: number;
  /** Absolute start time in seconds (populated by `compileAudioScore` using per-measure BPM) */
  startSec?: number;
  /** Exact duration in seconds (populated by `compileAudioScore` using per-measure BPM) */
  durationSec?: number;
}

export interface ExpandedMeasure {
  measure: ScoreMeasure;
  /** 0-based index in the unrolled playback sequence */
  playIndex: number;
  /** 0-based index in the original `ScoreMeasure[]` array */
  sourceIndex: number;
  startTick: number;
  durationTicks: number;
  /** Absolute start time in seconds (accounts for per-measure BPM changes) */
  startSec: number;
  /** Exact measure duration in seconds (accounts for per-measure BPM) */
  durationSec: number;
  /** Effective tempo in BPM for this measure */
  bpm: number;
  /** Effective BPM beat unit for this measure */
  tempoUnit: TempoUnit;
  timeSignature: TimeSignature;
  slotTimings: ExpandedSlotTiming[];
}

export interface ScheduledAudioEvent {
  kind: "note" | "chuck" | "metronome";
  startTick: number;
  durationTicks: number;
  startSec: number;
  durationSec: number;
  midi: number;
  velocity: number;
  bankId: SampleBankId | "perc-chuck";
  instrumentKind: InstrumentKind | "metronome";
  /** Physical string index (0..N-1) for fretted string monophony */
  stringIndex?: number;
  /** Stereo pan (-1 left .. +1 right) */
  pan?: number;
  /** Index into `CompiledAudioScore.measures` (-1 for count-in clicks) */
  measurePlayIndex: number;
  /** Slot index inside the measure (-1 for metronome) */
  slotIndex: number;
  /** True when piano sustain pedal holds this note to the chord boundary */
  sustain?: boolean;
  /** True on accented beat 1 / accented stroke */
  isAccent?: boolean;
}

export interface CompiledAudioScore {
  measures: ExpandedMeasure[];
  events: ScheduledAudioEvent[];
  countInTicks: number;
  countInSec: number;
  totalTicks: number;
  totalDurationSec: number;
  bpm: number;
  tempoUnit: TempoUnit;
  usedBanks: SampleBankId[];
}

export interface FrettedAudioConfig {
  mode: FrettedPlayMode;
  /** `"measure"` keeps rhythm aligned to bar beats across chord changes; `"chord"` restarts pattern at each chord */
  patternAlignment: "measure" | "chord";
  /** When a chord changes on a tie (`.`), trigger a fresh attack so the harmonic change is heard */
  attackOnChordChange: boolean;
  singleStrumDirection: "down" | "up";
  strumSpreadMs: number;
  singleStrumRepeatMode: RepeatPlayMode;
  singleStrumRepeatDuration: MusicalDurationId;
  arpeggioDirection: "up" | "down" | "up_down";
  arpeggioSpeedMode: "ms" | "rhythmic";
  arpeggioStepMs: number;
  arpeggioRhythm: ArpeggioRhythm;
  arpeggioRepeatMode: RepeatPlayMode;
  arpeggioRepeatDuration: MusicalDurationId;
  activeStrumPatternId: string;
  activeFingerpickPatternId: string;
  customStrumPatterns: StrumPattern[];
  customFingerpickPatterns: FingerpickPattern[];
  /** Unsaved working strum grid edited on the cell/selection without auto-creating a preset */
  inlineStrumPattern?: StrumPattern;
  /** Unsaved working fingerpicking grid edited on the cell/selection without auto-creating a preset */
  inlineFingerpickPattern?: FingerpickPattern;
}

export interface PianoAudioConfig {
  mode: PianoPlayMode;
  repeatMode: PianoRepeatMode;
  repeatDuration: MusicalDurationId;
  arpeggioDirection: ArpeggioDirection;
  arpeggioSpeedMode: "ms" | "rhythmic";
  arpeggioStepMs: number;
  arpeggioRhythm: ArpeggioRhythm;
  sustainPedal: boolean;
  /** Softly double the lowest chord note one octave below for fuller two-hand feel */
  addBassOctave: boolean;
  activeBrokenPatternId: string;
  customBrokenPatterns: PianoBrokenPattern[];
  /** Unsaved working broken-chord grid edited on the cell/selection without auto-creating a preset */
  inlineBrokenPattern?: PianoBrokenPattern;
}

export type AudioExportFormat = "wav" | "mp3" | "midi";
export type WavBitDepth = 16 | 24;
export type Mp3BitrateKbps = 128 | 192 | 320;

export interface AudioExportConfig {
  format: AudioExportFormat;
  sampleRate: SampleRateValue;
  wavBitDepth: WavBitDepth;
  mp3Bitrate: Mp3BitrateKbps;
  includeMetronome: boolean;
  repeatSongCount: number;
}

export interface AudioPlaybackSettings {
  scope: "selection" | "sheet";
  bpm: number;
  tempoUnit: TempoUnit;
  timeSignature: TimeSignature;
  respectFormMarks: boolean;
  loop: boolean;
  metronome: boolean;
  countIn: boolean;
  /** Swing amount 0..50% (0 = straight, 50 = triplet jazz swing) */
  swingPercent: number;
  /** Micro-timing & velocity humanization 0..100% */
  humanizePercent: number;
  masterVolume: number;
  reverbWet: number;
  timbreOverride: TimbreSelection;
  /** Live Web Audio playback sample rate mode: auto (48kHz w/ fallback), system (OS), manual (w/ fallback) */
  liveSampleRateMode: LiveSampleRateMode;
  liveManualSampleRate: SampleRateValue;
  fretted: FrettedAudioConfig;
  piano: PianoAudioConfig;
  export: AudioExportConfig;
}

export const DEFAULT_TIME_SIGNATURE: TimeSignature = {
  numerator: 4,
  denominator: 4,
};

export const DEFAULT_AUDIO_PLAYBACK_SETTINGS: AudioPlaybackSettings = {
  scope: "selection",
  bpm: 100,
  tempoUnit: "quarter",
  timeSignature: { ...DEFAULT_TIME_SIGNATURE },
  respectFormMarks: true,
  loop: false,
  metronome: false,
  countIn: false,
  swingPercent: 0,
  humanizePercent: 25,
  masterVolume: 0.85,
  reverbWet: 0.22,
  timbreOverride: "auto",
  liveSampleRateMode: "auto",
  liveManualSampleRate: 48000,
  fretted: {
    mode: "strum_pattern",
    patternAlignment: "measure",
    attackOnChordChange: true,
    singleStrumDirection: "down",
    strumSpreadMs: 24,
    singleStrumRepeatMode: "once",
    singleStrumRepeatDuration: "1/4",
    arpeggioDirection: "up",
    arpeggioSpeedMode: "ms",
    arpeggioStepMs: 85,
    arpeggioRhythm: "1/8",
    arpeggioRepeatMode: "once",
    arpeggioRepeatDuration: "1/4",
    activeStrumPatternId: "strum_44_six",
    activeFingerpickPatternId: "pick_44_eight",
    customStrumPatterns: [],
    customFingerpickPatterns: [],
  },
  piano: {
    mode: "block",
    repeatMode: "once",
    repeatDuration: "1/4",
    arpeggioDirection: "up",
    arpeggioSpeedMode: "ms",
    arpeggioStepMs: 55,
    arpeggioRhythm: "1/8",
    sustainPedal: true,
    addBassOctave: false,
    activeBrokenPatternId: "piano_44_alberti",
    customBrokenPatterns: [],
  },
  export: {
    format: "wav",
    sampleRate: 48000,
    wavBitDepth: 16,
    mp3Bitrate: 192,
    includeMetronome: false,
    repeatSongCount: 1,
  },
};

export function clampSampleRateForFormat(
  rate: SampleRateValue,
  format: AudioExportFormat
): SampleRateValue {
  if (format === "mp3" && rate > 48000) {
    return 48000;
  }
  return rate;
}

export function sanitizeTimeSignature(raw?: Partial<TimeSignature>): TimeSignature {
  const num = Number(raw?.numerator);
  const den = Number(raw?.denominator);
  const numerator = Number.isInteger(num) && num >= 1 && num <= 16 ? num : 4;
  const denominator: TimeSignatureDenominator =
    den === 2 || den === 4 || den === 8 || den === 16 ? den : 4;
  return { numerator, denominator };
}

export function sanitizeSampleRate(raw: unknown, fallback: SampleRateValue = 48000): SampleRateValue {
  const n = Number(raw);
  return (ALL_SAMPLE_RATES as readonly number[]).includes(n) ? (n as SampleRateValue) : fallback;
}

export function sanitizeAudioPlaybackSettings(
  raw?: Partial<AudioPlaybackSettings>
): AudioPlaybackSettings {
  if (!raw || typeof raw !== "object") {
    return structuredCloneSafe(DEFAULT_AUDIO_PLAYBACK_SETTINGS);
  }
  const def = DEFAULT_AUDIO_PLAYBACK_SETTINGS;
  const bpmNum = Number(raw.bpm);
  const bpm = Number.isFinite(bpmNum) ? Math.max(30, Math.min(240, Math.round(bpmNum))) : def.bpm;

  const liveMode: LiveSampleRateMode =
    raw.liveSampleRateMode === "system" || raw.liveSampleRateMode === "manual"
      ? raw.liveSampleRateMode
      : "auto";

  const exportFormat: AudioExportFormat =
    raw.export?.format === "mp3" || raw.export?.format === "midi" ? raw.export.format : "wav";

  const repeatCount = Number(raw.export?.repeatSongCount);

  return {
    scope: raw.scope === "sheet" ? "sheet" : "selection",
    bpm,
    tempoUnit: raw.tempoUnit === "dotted_quarter" ? "dotted_quarter" : "quarter",
    timeSignature: sanitizeTimeSignature(raw.timeSignature),
    respectFormMarks: raw.respectFormMarks !== false,
    loop: Boolean(raw.loop),
    metronome: Boolean(raw.metronome),
    countIn: Boolean(raw.countIn),
    swingPercent: clampNum(raw.swingPercent, 0, 50, def.swingPercent),
    humanizePercent: clampNum(raw.humanizePercent, 0, 100, def.humanizePercent),
    masterVolume: clampNum(raw.masterVolume, 0, 1, def.masterVolume),
    reverbWet: clampNum(raw.reverbWet, 0, 1, def.reverbWet),
    timbreOverride: typeof raw.timbreOverride === "string" ? (raw.timbreOverride as TimbreSelection) : "auto",
    liveSampleRateMode: liveMode,
    liveManualSampleRate: sanitizeSampleRate(raw.liveManualSampleRate, 48000),
    fretted: {
      ...def.fretted,
      ...(raw.fretted ?? {}),
      strumSpreadMs: clampNum(raw.fretted?.strumSpreadMs, 5, 80, def.fretted.strumSpreadMs),
      singleStrumRepeatMode: raw.fretted?.singleStrumRepeatMode === "repeat" ? "repeat" : "once",
      singleStrumRepeatDuration: sanitizeDurationId(
        raw.fretted?.singleStrumRepeatDuration,
        def.fretted.singleStrumRepeatDuration
      ),
      arpeggioStepMs: clampNum(raw.fretted?.arpeggioStepMs, 20, 300, def.fretted.arpeggioStepMs),
      arpeggioRepeatMode: raw.fretted?.arpeggioRepeatMode === "repeat" ? "repeat" : "once",
      arpeggioRepeatDuration: sanitizeDurationId(
        raw.fretted?.arpeggioRepeatDuration,
        def.fretted.arpeggioRepeatDuration
      ),
      customStrumPatterns: Array.isArray(raw.fretted?.customStrumPatterns)
        ? raw.fretted!.customStrumPatterns
        : [],
      customFingerpickPatterns: Array.isArray(raw.fretted?.customFingerpickPatterns)
        ? raw.fretted!.customFingerpickPatterns
        : [],
    },
    piano: {
      ...def.piano,
      ...(raw.piano ?? {}),
      repeatMode: raw.piano?.repeatMode === "repeat" ? "repeat" : "once",
      repeatDuration: sanitizeDurationId(raw.piano?.repeatDuration, def.piano.repeatDuration),
      arpeggioStepMs: clampNum(raw.piano?.arpeggioStepMs, 15, 250, def.piano.arpeggioStepMs),
      customBrokenPatterns: Array.isArray(raw.piano?.customBrokenPatterns)
        ? raw.piano!.customBrokenPatterns
        : [],
    },
    export: {
      format: exportFormat,
      sampleRate: sanitizeSampleRate(raw.export?.sampleRate, 48000),
      wavBitDepth: raw.export?.wavBitDepth === 24 ? 24 : 16,
      mp3Bitrate:
        raw.export?.mp3Bitrate === 128 || raw.export?.mp3Bitrate === 320
          ? raw.export.mp3Bitrate
          : 192,
      includeMetronome: Boolean(raw.export?.includeMetronome),
      repeatSongCount:
        Number.isInteger(repeatCount) && repeatCount >= 1 && repeatCount <= 8 ? repeatCount : 1,
    },
  };
}

const VALID_DURATION_IDS: ReadonlySet<string> = new Set([
  "1/1",
  "1/2.",
  "1/2",
  "1/4.",
  "1/4",
  "1/8.",
  "1/8",
  "1/8T",
  "1/16",
]);

export function sanitizeDurationId(
  raw: unknown,
  fallback: MusicalDurationId = "1/4"
): MusicalDurationId {
  return typeof raw === "string" && VALID_DURATION_IDS.has(raw)
    ? (raw as MusicalDurationId)
    : fallback;
}

export interface EffectiveMeasureSettings {
  bpm: number;
  tempoUnit: TempoUnit;
  timeSignature: TimeSignature;
  fretted: FrettedAudioConfig;
  piano: PianoAudioConfig;
}

function mergePatternsById<T extends { id: string }>(
  primary: readonly T[] | undefined,
  secondary: readonly T[] | undefined
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const list of [primary, secondary]) {
    if (!Array.isArray(list)) continue;
    for (const p of list) {
      if (!p || !p.id || seen.has(p.id)) continue;
      seen.add(p.id);
      out.push(p);
    }
  }
  return out;
}

/**
 * Resolves the effective tempo, meter, and playing technique for a single cell/measure
 * by layering granular per-cell overrides on top of base `AudioPlaybackSettings`.
 */
export function resolveEffectiveMeasureSettings(
  settings: AudioPlaybackSettings,
  override?: MeasurePlaybackOverride
): EffectiveMeasureSettings {
  const bpm =
    override?.bpm !== undefined && Number.isFinite(override.bpm)
      ? Math.max(30, Math.min(240, Math.round(override.bpm)))
      : settings.bpm;
  const tempoUnit: TempoUnit =
    override?.tempoUnit === "dotted_quarter" || override?.tempoUnit === "quarter"
      ? override.tempoUnit
      : settings.tempoUnit;
  const timeSignature = override?.timeSignature
    ? sanitizeTimeSignature(override.timeSignature)
    : settings.timeSignature;

  const ovFr = override?.fretted;
  const hasCellStrumChoice =
    ovFr !== undefined &&
    (ovFr.inlineStrumPattern !== undefined || ovFr.activeStrumPatternId !== undefined);
  const hasCellPickChoice =
    ovFr !== undefined &&
    (ovFr.inlineFingerpickPattern !== undefined || ovFr.activeFingerpickPatternId !== undefined);

  const fretted: FrettedAudioConfig = {
    ...settings.fretted,
    ...(ovFr ?? {}),
    customStrumPatterns: mergePatternsById(
      ovFr?.customStrumPatterns,
      settings.fretted.customStrumPatterns
    ),
    customFingerpickPatterns: mergePatternsById(
      ovFr?.customFingerpickPatterns,
      settings.fretted.customFingerpickPatterns
    ),
    inlineStrumPattern: hasCellStrumChoice
      ? ovFr?.inlineStrumPattern
      : settings.fretted.inlineStrumPattern,
    inlineFingerpickPattern: hasCellPickChoice
      ? ovFr?.inlineFingerpickPattern
      : settings.fretted.inlineFingerpickPattern,
  };

  const ovPn = override?.piano;
  const hasCellBrokenChoice =
    ovPn !== undefined &&
    (ovPn.inlineBrokenPattern !== undefined || ovPn.activeBrokenPatternId !== undefined);

  const piano: PianoAudioConfig = {
    ...settings.piano,
    ...(ovPn ?? {}),
    customBrokenPatterns: mergePatternsById(
      ovPn?.customBrokenPatterns,
      settings.piano.customBrokenPatterns
    ),
    inlineBrokenPattern: hasCellBrokenChoice
      ? ovPn?.inlineBrokenPattern
      : settings.piano.inlineBrokenPattern,
  };

  // Backwards compatibility with v1.3.0 `singleHitOnly` flag when no explicit mode override is set
  if (override?.singleHitOnly) {
    if (!ovFr?.mode) {
      fretted.mode = "single_strum";
      if (!ovFr?.singleStrumRepeatMode) fretted.singleStrumRepeatMode = "once";
    }
    if (!ovPn?.mode) {
      piano.mode = "block";
      if (!ovPn?.repeatMode) piano.repeatMode = "once";
    }
  }

  return { bpm, tempoUnit, timeSignature, fretted, piano };
}

/**
 * Returns true if a `MeasurePlaybackOverride` contains at least one active per-cell override.
 */
export function hasAnyMeasureOverride(ov: MeasurePlaybackOverride | undefined): boolean {
  if (!ov) return false;
  if (ov.bpm !== undefined) return true;
  if (ov.tempoUnit !== undefined) return true;
  if (ov.timeSignature !== undefined) return true;
  if (ov.durationMode === "custom") return true;
  if (ov.singleHitOnly) return true;
  if (ov.fretted && Object.keys(ov.fretted).length > 0) return true;
  if (ov.piano && Object.keys(ov.piano).length > 0) return true;
  return false;
}

export function sanitizeMeasureOverride(raw: unknown): MeasurePlaybackOverride | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out: MeasurePlaybackOverride = {};

  if (r.bpm !== undefined && Number.isFinite(Number(r.bpm))) {
    out.bpm = Math.max(30, Math.min(240, Math.round(Number(r.bpm))));
  }
  if (r.tempoUnit === "quarter" || r.tempoUnit === "dotted_quarter") {
    out.tempoUnit = r.tempoUnit;
  }
  if (r.timeSignature && typeof r.timeSignature === "object") {
    out.timeSignature = sanitizeTimeSignature(r.timeSignature as Partial<TimeSignature>);
  }
  if (r.durationMode === "custom" && Array.isArray(r.chordBeats)) {
    const beats = r.chordBeats
      .map((b) => Number(b))
      .filter((b) => Number.isFinite(b) && b > 0);
    if (beats.length > 0) {
      out.durationMode = "custom";
      out.chordBeats = beats;
    }
  }
  if (r.singleHitOnly === true) {
    out.singleHitOnly = true;
  }
  if (r.fretted && typeof r.fretted === "object") {
    const f = { ...(r.fretted as Partial<FrettedAudioConfig>) };
    if (Object.keys(f).length > 0) out.fretted = f;
  }
  if (r.piano && typeof r.piano === "object") {
    const p = { ...(r.piano as Partial<PianoAudioConfig>) };
    if (Object.keys(p).length > 0) out.piano = p;
  }

  return hasAnyMeasureOverride(out) ? out : null;
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function structuredCloneSafe<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}
