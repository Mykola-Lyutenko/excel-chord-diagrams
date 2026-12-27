import {
  BUILTIN_FINGERPICK_PATTERNS,
  BUILTIN_PIANO_BROKEN_PATTERNS,
  BUILTIN_STRUM_PATTERNS,
  buildDefaultAudioBaseName,
  clampSampleRateForFormat,
  compileAudioScore,
  encodeScoreToMidi,
  encodeStereoMp3,
  encodeStereoWav,
  extractScoreFromSnapshot,
  extractScoreFromTextGrid,
  extractWorkbookBaseName,
  findFingerpickPatternById,
  findPianoBrokenPatternById,
  findStrumPatternById,
  fitFingerpickStepsToMeasure,
  fitPianoBrokenStepsToMeasure,
  fitStrumStepsToMeasure,
  getAudioFormatExtension,
  getQuickSplitPresets,
  hasAnyMeasureOverride,
  isCompoundMeter,
  LiveAudioPlayer,
  pickBestFingerpickPresetForMeter,
  pickBestPianoBrokenPresetForMeter,
  pickBestStrumPresetForMeter,
  promptAudioSaveHandle,
  renderScoreToStereoPcm,
  resolveEffectiveMeasureSettings,
  SAMPLE_BANK_CATALOG,
  SampleBankLoader,
  writeAudioToHandleOrDownload,
  type ArpeggioDirection,
  type ArpeggioRhythm,
  type AudioExportFormat,
  type AudioPlaybackSettings,
  type CompiledAudioScore,
  type EffectiveMeasureSettings,
  type FingerpickPattern,
  type FrettedAudioConfig,
  type FrettedPlayMode,
  type LiveAudioContextInfo,
  type LiveSampleRateMode,
  type MeasurePlaybackOverride,
  type Mp3BitrateKbps,
  type Mp3SampleRateValue,
  type MusicalDurationId,
  type PianoAudioConfig,
  type PianoBrokenPattern,
  type PianoBrokenTarget,
  type PianoPlayMode,
  type PlaybackPositionUpdate,
  type RepeatPlayMode,
  type SampleRateValue,
  type ScoreMeasure,
  type StringRole,
  type StrumPattern,
  type StrumStroke,
  type TempoUnit,
  type TimeSignature,
  type TimeSignatureDenominator,
  type TimbreSelection,
} from "../audio";
import { getInstrumentProfile } from "../chords";
import {
  readRangeSnapshot,
  type ReadRangeSnapshot,
} from "../excel/rangeReader";
import {
  loadEffectiveAudioOverrides,
  persistAudioOverrides,
  type PluginSettings,
} from "../excel/settingsStore";
import { t } from "../i18n";
import { hydrateIcons, initRangeFills, svgIcon, syncRangeFill } from "../ui/icons";

export interface ExternalAudioScoreSource {
  snapshot: ReadRangeSnapshot;
  workbookBaseName: string;
  sheetCount: number;
}

export interface AudioPageBridge {
  getSettings: () => PluginSettings;
  updateAudioSettings: (next: AudioPlaybackSettings) => void;
  isExcelHost: () => boolean;
  /** Optional external grid provider (used by standalone Web/PWA Studio). */
  readExternalScoreSource?: (scope: "selection" | "sheet") => ExternalAudioScoreSource | null;
  /** Optional live playback highlight hook for syncing active cell in Web/PWA grid. */
  onActiveMeasureChanged?: (measureId: string | null, slotIndex: number) => void;
}

const STANDARD_TS_PRESETS = new Set([
  "4/4",
  "3/4",
  "2/4",
  "6/8",
  "12/8",
  "9/8",
  "5/4",
  "7/8",
  "2/2",
]);

const STRUM_CYCLE: readonly StrumStroke[] = [".", "D", "d", "U", "X", "B", "R"];

const STRUM_DISPLAY: Record<StrumStroke, string> = {
  ".": "—",
  D: "↓",
  d: "↓s",
  U: "↑",
  u: "↑s",
  X: "✕",
  B: "Б",
  R: "🔇",
};

const PICK_ROWS: ReadonlyArray<{ role: StringRole; label: string }> = [
  { role: "S1", label: "1" },
  { role: "S2", label: "2" },
  { role: "S3", label: "3" },
  { role: "B2", label: "Б2" },
  { role: "B", label: "Б" },
];

const PIANO_BROKEN_ROWS: ReadonlyArray<{
  target: PianoBrokenTarget;
  labelKey?: string;
  label?: string;
}> = [
  { target: "all", labelKey: "audio.piano.rowAll" },
  { target: "upper", labelKey: "audio.piano.rowUpper" },
  { target: 3, label: "4" },
  { target: 2, label: "3" },
  { target: 1, label: "2" },
  { target: 0, labelKey: "audio.piano.rowBass" },
];

const PROP_BAR_COLORS = ["#2563eb", "#0891b2", "#7c3aed", "#d97706", "#059669", "#dc2626"];

const DEMO_PREVIEW_GRID: string[][] = [
  ["ВСТУП", "", "", ""],
  ["G", "D/F#", "Cadd9/E", "Dsus4 D"],
  ["КУПЛЕТИ", "", "", ""],
  ["Segno |: Cmaj9 C", "Dsus4 D", "G", "G/B (To Coda)"],
  ["[1.] Am7", "C/G", "D/F#", "G/B :| x2"],
  ["[2.] Am7", "C/G", "N.C.", "B7 D.S. al Coda"],
  ["Coda", "Em7", "%", "G Fine"],
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? "0" : ""}${r}`;
}

function formatKhz(rate: number): string {
  const khz = rate / 1000;
  return Number.isInteger(khz) ? `${khz}` : khz.toFixed(2).replace(/0$/, "");
}

type PatternKind = "strum" | "pick" | "piano_broken";
type PresetInlineAction = "save" | "rename" | "delete";

const DRAFT_OPTION_VALUE = "__draft__";

function makeUserPresetId(kind: PatternKind): string {
  const rand = Math.random().toString(36).slice(2, 6);
  return `user_${kind}_${Date.now().toString(36)}_${rand}`;
}

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export class AudioPageController {
  private readonly sampleLoader = new SampleBankLoader();
  private readonly player: LiveAudioPlayer;

  private active = false;
  private sourceMeasures: ScoreMeasure[] = [];
  private compiledScore: CompiledAudioScore | null = null;
  private overrides: Record<string, MeasurePlaybackOverride> = {};
  /** Empty set = all measures in `sourceMeasures` are targeted for edits. */
  private selectedMeasureIds = new Set<string>();
  private multiSelectMode = false;
  private lastClickedMeasureId: string | null = null;
  private lastSourceKey = "";
  private activeFamilyTab: "fretted" | "piano" = "fretted";
  private lastPosition: PlaybackPositionUpdate = {
    state: "stopped",
    currentSec: 0,
    totalSec: 0,
    activeMeasurePlayIndex: -1,
    activeSlotIndex: -1,
  };
  private tapTimes: number[] = [];
  private scrubbing = false;
  private busyExport = false;
  private workbookBaseName = "";
  private workbookSheetCount = 1;
  private customExportFileName: string | null = null;
  private openInlineEditor: { kind: PatternKind; action: PresetInlineAction } | null = null;

  // DOM Elements — Source, Transport & Timeline
  private readonly scopeEl = el<HTMLSelectElement>("aud-scope");
  private readonly btnRefresh = el<HTMLButtonElement>("aud-btn-refresh");
  private readonly summaryEl = el<HTMLDivElement>("aud-summary");
  private readonly btnRestart = el<HTMLButtonElement>("aud-btn-restart");
  private readonly btnPlay = el<HTMLButtonElement>("aud-btn-play");
  private readonly playIconEl = document.getElementById("aud-play-icon") as HTMLSpanElement | null;
  private readonly playLabelEl = el<HTMLSpanElement>("aud-play-label");
  private readonly btnStop = el<HTMLButtonElement>("aud-btn-stop");
  private readonly btnLoop = el<HTMLButtonElement>("aud-btn-loop");
  private readonly btnMetro = el<HTMLButtonElement>("aud-btn-metro");
  private readonly btnCountIn = el<HTMLButtonElement>("aud-btn-countin");
  private readonly timeCurEl = el<HTMLSpanElement>("aud-time-cur");
  private readonly timeTotEl = el<HTMLSpanElement>("aud-time-tot");
  private readonly scrubberEl = el<HTMLInputElement>("aud-scrubber");
  private readonly statusEl = el<HTMLDivElement>("aud-status");
  private readonly tlToolbarEl = el<HTMLDivElement>("aud-tl-toolbar");
  private readonly tlTargetEl = el<HTMLSpanElement>("aud-tl-target");
  private readonly btnTlMulti = document.getElementById("aud-tl-multi") as HTMLButtonElement | null;
  private readonly btnTlSelectAll = el<HTMLButtonElement>("aud-tl-select-all");
  private readonly btnTlResetSel = el<HTMLButtonElement>("aud-tl-reset-sel");
  private readonly timelineEl = el<HTMLDivElement>("aud-timeline");
  private readonly tlHintEl = el<HTMLDivElement>("aud-tl-hint");

  // Tempo, Meter & Integrated Multi-Chord Duration Split
  private readonly tempoMixedEl = el<HTMLSpanElement>("aud-tempo-mixed");
  private readonly tempoScopeBadgeEl = el<HTMLSpanElement>("aud-tempo-scope-badge");
  private readonly bpmInput = el<HTMLInputElement>("aud-bpm");
  private readonly bpmSlider = el<HTMLInputElement>("aud-bpm-slider");
  private readonly btnTap = el<HTMLButtonElement>("aud-btn-tap");
  private readonly tsPresetEl = el<HTMLSelectElement>("aud-ts-preset");
  private readonly tsCustomRow = el<HTMLDivElement>("aud-ts-custom-row");
  private readonly tsNumEl = el<HTMLInputElement>("aud-ts-num");
  private readonly tsDenEl = el<HTMLSelectElement>("aud-ts-den");
  private readonly tempoUnitRow = el<HTMLLabelElement>("aud-tempo-unit-row");
  private readonly tempoUnitEl = el<HTMLSelectElement>("aud-tempo-unit");
  private readonly measMultiWrap = el<HTMLDivElement>("aud-meas-multi-wrap");
  private readonly btnDurEqual = el<HTMLButtonElement>("aud-dur-equal");
  private readonly btnDurCustom = el<HTMLButtonElement>("aud-dur-custom");
  private readonly durCustomPanel = el<HTMLDivElement>("aud-dur-custom-panel");
  private readonly durPresetsEl = el<HTMLDivElement>("aud-dur-presets");
  private readonly durSlotsEl = el<HTMLDivElement>("aud-dur-slots");
  private readonly durBarEl = el<HTMLDivElement>("aud-dur-bar");
  private readonly durSumEl = el<HTMLDivElement>("aud-dur-sum");
  private readonly respectFormEl = el<HTMLInputElement>("aud-respect-form");

  // Technique family & Fretted controls
  private readonly techMixedEl = el<HTMLSpanElement>("aud-tech-mixed");
  private readonly techScopeBadgeEl = el<HTMLSpanElement>("aud-tech-scope-badge");
  private readonly familySwitchEl = el<HTMLDivElement>("aud-family-switch");
  private readonly btnFamFretted = el<HTMLButtonElement>("aud-fam-fretted");
  private readonly btnFamPiano = el<HTMLButtonElement>("aud-fam-piano");
  private readonly frettedPanelEl = el<HTMLDivElement>("aud-fretted-panel");
  private readonly pianoPanelEl = el<HTMLDivElement>("aud-piano-panel");
  private readonly frettedModesEl = el<HTMLDivElement>("aud-fretted-modes");
  private readonly frSingleOpts = el<HTMLDivElement>("aud-fr-single-opts");
  private readonly frSingleRepMode = el<HTMLSelectElement>("aud-fr-single-rep-mode");
  private readonly frSingleRepDurRow = el<HTMLLabelElement>("aud-fr-single-rep-dur-row");
  private readonly frSingleRepDur = el<HTMLSelectElement>("aud-fr-single-rep-dur");
  private readonly frSingleDir = el<HTMLSelectElement>("aud-fr-single-dir");
  private readonly frSpread = el<HTMLInputElement>("aud-fr-spread");
  private readonly frSpreadVal = el<HTMLSpanElement>("aud-fr-spread-val");
  private readonly frArpOpts = el<HTMLDivElement>("aud-fr-arp-opts");
  private readonly frArpRepMode = el<HTMLSelectElement>("aud-fr-arp-rep-mode");
  private readonly frArpRepDurRow = el<HTMLLabelElement>("aud-fr-arp-rep-dur-row");
  private readonly frArpRepDur = el<HTMLSelectElement>("aud-fr-arp-rep-dur");
  private readonly frArpDir = el<HTMLSelectElement>("aud-fr-arp-dir");
  private readonly frArpSpeedMode = el<HTMLSelectElement>("aud-fr-arp-speed-mode");
  private readonly frArpMsRow = el<HTMLLabelElement>("aud-fr-arp-ms-row");
  private readonly frArpMs = el<HTMLInputElement>("aud-fr-arp-ms");
  private readonly frArpMsVal = el<HTMLSpanElement>("aud-fr-arp-ms-val");
  private readonly frArpRhythmRow = el<HTMLLabelElement>("aud-fr-arp-rhythm-row");
  private readonly frArpRhythm = el<HTMLSelectElement>("aud-fr-arp-rhythm");
  private readonly frStrumOpts = el<HTMLDivElement>("aud-fr-strum-opts");
  private readonly strumPresetEl = el<HTMLSelectElement>("aud-strum-preset");
  private readonly btnStrumSave = el<HTMLButtonElement>("aud-strum-save");
  private readonly btnStrumRename = el<HTMLButtonElement>("aud-strum-rename");
  private readonly btnStrumDelete = el<HTMLButtonElement>("aud-strum-delete");
  private readonly strumInlineEl = el<HTMLDivElement>("aud-strum-inline");
  private readonly strumSubdivEl = el<HTMLSelectElement>("aud-strum-subdiv");
  private readonly btnStrumReset = el<HTMLButtonElement>("aud-strum-reset");
  private readonly strumGridEl = el<HTMLDivElement>("aud-strum-grid");
  private readonly frPickOpts = el<HTMLDivElement>("aud-fr-pick-opts");
  private readonly pickPresetEl = el<HTMLSelectElement>("aud-pick-preset");
  private readonly btnPickSave = el<HTMLButtonElement>("aud-pick-save");
  private readonly btnPickRename = el<HTMLButtonElement>("aud-pick-rename");
  private readonly btnPickDelete = el<HTMLButtonElement>("aud-pick-delete");
  private readonly pickInlineEl = el<HTMLDivElement>("aud-pick-inline");
  private readonly pickSubdivEl = el<HTMLSelectElement>("aud-pick-subdiv");
  private readonly btnPickReset = el<HTMLButtonElement>("aud-pick-reset");
  private readonly pickMatrixEl = el<HTMLDivElement>("aud-pick-matrix");
  private readonly frPatternShared = el<HTMLDivElement>("aud-fr-pattern-shared");
  private readonly frAlignEl = el<HTMLSelectElement>("aud-fr-align");
  private readonly frAttackChangeEl = el<HTMLInputElement>("aud-fr-attack-change");

  // Piano controls
  private readonly pianoModesEl = el<HTMLDivElement>("aud-piano-modes");
  private readonly pnRepeatMode = el<HTMLSelectElement>("aud-pn-repeat-mode");
  private readonly pnRepeatDurRow = el<HTMLLabelElement>("aud-pn-repeat-dur-row");
  private readonly pnRepeatDur = el<HTMLSelectElement>("aud-pn-repeat-dur");
  private readonly pnArpOpts = el<HTMLDivElement>("aud-pn-arp-opts");
  private readonly pnArpDir = el<HTMLSelectElement>("aud-pn-arp-dir");
  private readonly pnArpSpeedMode = el<HTMLSelectElement>("aud-pn-arp-speed-mode");
  private readonly pnArpMsRow = el<HTMLLabelElement>("aud-pn-arp-ms-row");
  private readonly pnArpMs = el<HTMLInputElement>("aud-pn-arp-ms");
  private readonly pnArpMsVal = el<HTMLSpanElement>("aud-pn-arp-ms-val");
  private readonly pnArpRhythmRow = el<HTMLLabelElement>("aud-pn-arp-rhythm-row");
  private readonly pnArpRhythm = el<HTMLSelectElement>("aud-pn-arp-rhythm");
  private readonly pnBrokenOpts = el<HTMLDivElement>("aud-pn-broken-opts");
  private readonly pnBrokenPreset = el<HTMLSelectElement>("aud-pn-broken-preset");
  private readonly btnPnBrokenSave = el<HTMLButtonElement>("aud-pn-broken-save");
  private readonly btnPnBrokenRename = el<HTMLButtonElement>("aud-pn-broken-rename");
  private readonly btnPnBrokenDelete = el<HTMLButtonElement>("aud-pn-broken-delete");
  private readonly pnBrokenInlineEl = el<HTMLDivElement>("aud-pn-broken-inline");
  private readonly pnBrokenSubdiv = el<HTMLSelectElement>("aud-pn-broken-subdiv");
  private readonly btnPnBrokenReset = el<HTMLButtonElement>("aud-pn-broken-reset");
  private readonly pnBrokenMatrix = el<HTMLDivElement>("aud-pn-broken-matrix");
  private readonly pnSustain = el<HTMLInputElement>("aud-pn-sustain");
  private readonly pnBassOct = el<HTMLInputElement>("aud-pn-bass-oct");

  // Sound & Live Sample Rate
  private readonly timbreEl = el<HTMLSelectElement>("aud-timbre");
  private readonly volEl = el<HTMLInputElement>("aud-vol");
  private readonly volValEl = el<HTMLSpanElement>("aud-vol-val");
  private readonly reverbEl = el<HTMLInputElement>("aud-reverb");
  private readonly reverbValEl = el<HTMLSpanElement>("aud-reverb-val");
  private readonly swingEl = el<HTMLInputElement>("aud-swing");
  private readonly swingValEl = el<HTMLSpanElement>("aud-swing-val");
  private readonly humanEl = el<HTMLInputElement>("aud-human");
  private readonly humanValEl = el<HTMLSpanElement>("aud-human-val");
  private readonly liveSrModeEl = el<HTMLSelectElement>("aud-live-sr-mode");
  private readonly liveSrManualRow = el<HTMLLabelElement>("aud-live-sr-manual-row");
  private readonly liveSrManualEl = el<HTMLSelectElement>("aud-live-sr-manual");
  private readonly liveSrActualEl = el<HTMLDivElement>("aud-live-sr-actual");

  // Export
  private readonly expFormatEl = el<HTMLSelectElement>("aud-exp-format");
  private readonly expSrRow = el<HTMLLabelElement>("aud-exp-sr-row");
  private readonly expSrEl = el<HTMLSelectElement>("aud-exp-sr");
  private readonly expWavBitsRow = el<HTMLLabelElement>("aud-exp-wav-bits-row");
  private readonly expWavBitsEl = el<HTMLSelectElement>("aud-exp-wav-bits");
  private readonly expMp3BrRow = el<HTMLLabelElement>("aud-exp-mp3-br-row");
  private readonly expMp3BrEl = el<HTMLSelectElement>("aud-exp-mp3-br");
  private readonly expRepeatsEl = el<HTMLSelectElement>("aud-exp-repeats");
  private readonly expMetroEl = el<HTMLInputElement>("aud-exp-metro");
  private readonly expCountInEl = el<HTMLInputElement>("aud-exp-countin");
  private readonly expFilenameEl = el<HTMLInputElement>("aud-exp-filename");
  private readonly expExtEl = el<HTMLSpanElement>("aud-exp-ext");
  private readonly btnExpFilenameReset = el<HTMLButtonElement>("aud-exp-filename-reset");
  private readonly btnExport = el<HTMLButtonElement>("aud-btn-export");
  private readonly expProgressWrap = el<HTMLDivElement>("aud-exp-progress-wrap");
  private readonly expProgressFill = el<HTMLDivElement>("aud-exp-progress-fill");
  private readonly expProgressPct = el<HTMLSpanElement>("aud-exp-progress-pct");
  private readonly expStatusEl = el<HTMLDivElement>("aud-exp-status");

  constructor(private readonly bridge: AudioPageBridge) {
    this.player = new LiveAudioPlayer(
      this.sampleLoader,
      (pos) => this.handlePositionUpdate(pos),
      (prog) => {
        this.showAudioStatus(
          t("audio.status.loadingSamples", {
            loaded: prog.loadedFiles,
            total: prog.totalFiles,
          }),
          "warn"
        );
      },
      (info) => this.renderLiveContextInfo(info)
    );

    this.bindEvents();
  }

  isActive(): boolean {
    return this.active;
  }

  async initialize(): Promise<void> {
    hydrateIcons(document);
    this.overrides = await loadEffectiveAudioOverrides();
    this.migrateLegacyOverrideCustomPatterns();
    this.populateStaticDropdowns();
    this.syncSettingsToUi();
    initRangeFills(document);
  }

  /**
   * Migrates any v1.4.0 cell-embedded `custom*Patterns` arrays cleanly into `inline*Pattern` drafts
   * if the pattern isn't in the user's saved preset library, or strips redundant copies if it is.
   */
  private migrateLegacyOverrideCustomPatterns(): void {
    const a = this.getAudio();
    const savedStrumIds = new Set(a.fretted.customStrumPatterns.map((p) => p.id));
    const savedPickIds = new Set(a.fretted.customFingerpickPatterns.map((p) => p.id));
    const savedBrokenIds = new Set(a.piano.customBrokenPatterns.map((p) => p.id));
    let changed = false;

    for (const ov of Object.values(this.overrides)) {
      if (ov.fretted?.customStrumPatterns?.length) {
        const legacy = ov.fretted.customStrumPatterns.find(
          (p) => p.id === ov.fretted?.activeStrumPatternId
        );
        if (legacy && !savedStrumIds.has(legacy.id) && !ov.fretted.inlineStrumPattern) {
          ov.fretted.inlineStrumPattern = { ...legacy, id: DRAFT_OPTION_VALUE };
          ov.fretted.activeStrumPatternId = "";
        }
        delete ov.fretted.customStrumPatterns;
        changed = true;
      }
      if (ov.fretted?.customFingerpickPatterns?.length) {
        const legacy = ov.fretted.customFingerpickPatterns.find(
          (p) => p.id === ov.fretted?.activeFingerpickPatternId
        );
        if (legacy && !savedPickIds.has(legacy.id) && !ov.fretted.inlineFingerpickPattern) {
          ov.fretted.inlineFingerpickPattern = { ...legacy, id: DRAFT_OPTION_VALUE };
          ov.fretted.activeFingerpickPatternId = "";
        }
        delete ov.fretted.customFingerpickPatterns;
        changed = true;
      }
      if (ov.piano?.customBrokenPatterns?.length) {
        const legacy = ov.piano.customBrokenPatterns.find(
          (p) => p.id === ov.piano?.activeBrokenPatternId
        );
        if (legacy && !savedBrokenIds.has(legacy.id) && !ov.piano.inlineBrokenPattern) {
          ov.piano.inlineBrokenPattern = { ...legacy, id: DRAFT_OPTION_VALUE };
          ov.piano.activeBrokenPatternId = "";
        }
        delete ov.piano.customBrokenPatterns;
        changed = true;
      }
    }

    if (changed) {
      void persistAudioOverrides(this.overrides);
    }
  }

  async onTabActivated(): Promise<void> {
    this.active = true;
    this.syncSettingsToUi();
    await this.refreshScoreFromSource();
  }

  onTabDeactivated(): void {
    this.active = false;
  }

  onExcelSelectionChanged(): void {
    if (!this.active) return;
    if (this.getAudio().scope !== "selection") return;
    if (this.player.getState() === "playing") return;
    void this.refreshScoreFromSource();
  }

  onGlobalSettingsChanged(): void {
    this.syncSettingsToUi();
    if (!this.bridge.isExcelHost() && this.active) {
      void this.refreshScoreFromSource();
    } else if (this.active) {
      this.recompileAndRender();
    }
  }

  onLanguageChanged(): void {
    hydrateIcons(document);
    this.populateStaticDropdowns();
    this.syncSettingsToUi();
    this.renderTimeline();
    this.renderLiveContextInfo(this.player.getContextInfo());
  }

  private getAudio(): AudioPlaybackSettings {
    return this.bridge.getSettings().audio;
  }

  private mutateAudio(mutator: (draft: AudioPlaybackSettings) => void, recompile = true): void {
    const draft = JSON.parse(JSON.stringify(this.getAudio())) as AudioPlaybackSettings;
    mutator(draft);
    this.bridge.updateAudioSettings(draft);
    this.syncSettingsToUi();
    if (recompile) {
      this.recompileAndRender();
    }
  }

  /** Returns the currently targeted cell measures (all loaded cells, or the timeline sub-selection). */
  private getTargetMeasures(): ScoreMeasure[] {
    if (this.selectedMeasureIds.size === 0) {
      return this.sourceMeasures;
    }
    return this.sourceMeasures.filter((m) => this.selectedMeasureIds.has(m.id));
  }

  /** Resolves effective settings for each targeted cell, falling back to global settings if empty. */
  private getTargetEffectiveList(): EffectiveMeasureSettings[] {
    const a = this.getAudio();
    const targets = this.getTargetMeasures();
    if (targets.length === 0) {
      return [resolveEffectiveMeasureSettings(a)];
    }
    return targets.map((m) => resolveEffectiveMeasureSettings(a, this.overrides[m.id]));
  }

  private getLeadEffective(): EffectiveMeasureSettings {
    return this.getTargetEffectiveList()[0];
  }

  /** Compact human-readable scope badge (e.g. `D11`, `A2–D3 (8)`, `Усі (68)`). */
  private getTargetBadgeText(targets: ScoreMeasure[]): string {
    if (targets.length === 0) return "";
    if (targets.length === 1) return targets[0].cellAddress;
    if (this.selectedMeasureIds.size === 0 && targets.length === this.sourceMeasures.length) {
      return t("audio.targetAll", { count: targets.length });
    }
    // Check if targets form a contiguous range in sourceMeasures
    const indices = targets.map((m) => this.sourceMeasures.indexOf(m)).filter((i) => i >= 0);
    const isContiguous =
      indices.length >= 2 &&
      indices[indices.length - 1] - indices[0] + 1 === indices.length;
    if (isContiguous) {
      return `${targets[0].cellAddress}–${targets[targets.length - 1].cellAddress} (${targets.length})`;
    }
    return t("audio.targetCells", { count: targets.length });
  }

  /**
   * Applies a granular per-cell edit to every measure in the current target selection.
   * Only the touched field is written into each cell's `MeasurePlaybackOverride`, preserving
   * unrelated per-cell edits (e.g., changing BPM never erases a cell's custom picking pattern or chord split).
   * In `selection` scope, global defaults are intentionally NOT overwritten so untouched cells
   * outside the selection keep their own settings.
   */
  private applyToTargetMeasures(
    patchCell: (ov: MeasurePlaybackOverride, measure: ScoreMeasure) => void,
    patchGlobalWhenFullSheet?: (draft: AudioPlaybackSettings) => void
  ): void {
    const targets = this.getTargetMeasures();
    const a = this.getAudio();

    if (targets.length === 0) {
      if (patchGlobalWhenFullSheet) {
        this.mutateAudio(patchGlobalWhenFullSheet);
      }
      return;
    }

    for (const m of targets) {
      const prev = this.overrides[m.id];
      const next: MeasurePlaybackOverride = prev
        ? (JSON.parse(JSON.stringify(prev)) as MeasurePlaybackOverride)
        : {};
      patchCell(next, m);
      if (next.fretted?.mode || next.piano?.mode) {
        delete next.singleHitOnly;
      }
      if (hasAnyMeasureOverride(next)) {
        this.overrides[m.id] = next;
      } else {
        delete this.overrides[m.id];
      }
    }

    void persistAudioOverrides(this.overrides);

    if (a.scope === "sheet" && this.selectedMeasureIds.size === 0 && patchGlobalWhenFullSheet) {
      this.mutateAudio(patchGlobalWhenFullSheet, true);
    } else {
      this.syncSettingsToUi();
      this.recompileAndRender();
    }
  }

  private applyFrettedToTargets(
    patchFretted: (fr: Partial<FrettedAudioConfig>, measure: ScoreMeasure) => void,
    patchGlobal?: (fr: FrettedAudioConfig) => void
  ): void {
    this.applyToTargetMeasures(
      (ov, m) => {
        if (!ov.fretted) ov.fretted = {};
        patchFretted(ov.fretted, m);
      },
      patchGlobal
        ? (draft) => {
            patchGlobal(draft.fretted);
          }
        : undefined
    );
  }

  private applyPianoToTargets(
    patchPiano: (pn: Partial<PianoAudioConfig>, measure: ScoreMeasure) => void,
    patchGlobal?: (pn: PianoAudioConfig) => void
  ): void {
    this.applyToTargetMeasures(
      (ov, m) => {
        if (!ov.piano) ov.piano = {};
        patchPiano(ov.piano, m);
      },
      patchGlobal
        ? (draft) => {
            patchGlobal(draft.piano);
          }
        : undefined
    );
  }

  private applyTimeSignatureToTargets(nextTs: TimeSignature): void {
    const bestStrum = pickBestStrumPresetForMeter(nextTs).id;
    const bestPick = pickBestFingerpickPresetForMeter(nextTs).id;
    const bestBroken = pickBestPianoBrokenPresetForMeter(nextTs).id;
    const base = this.getAudio();
    const isCustomId = (id: string) => id.startsWith("custom_") || id.startsWith("user_");

    this.applyToTargetMeasures(
      (ov) => {
        const effBefore = resolveEffectiveMeasureSettings(base, ov);
        ov.timeSignature = { ...nextTs };
        if (!isCompoundMeter(nextTs)) {
          ov.tempoUnit = "quarter";
        }
        if (!effBefore.fretted.inlineStrumPattern && !isCustomId(effBefore.fretted.activeStrumPatternId)) {
          if (!ov.fretted) ov.fretted = {};
          ov.fretted.activeStrumPatternId = bestStrum;
          delete ov.fretted.inlineStrumPattern;
        }
        if (
          !effBefore.fretted.inlineFingerpickPattern &&
          !isCustomId(effBefore.fretted.activeFingerpickPatternId)
        ) {
          if (!ov.fretted) ov.fretted = {};
          ov.fretted.activeFingerpickPatternId = bestPick;
          delete ov.fretted.inlineFingerpickPattern;
        }
        if (!effBefore.piano.inlineBrokenPattern && !isCustomId(effBefore.piano.activeBrokenPatternId)) {
          if (!ov.piano) ov.piano = {};
          ov.piano.activeBrokenPatternId = bestBroken;
          delete ov.piano.inlineBrokenPattern;
        }
      },
      (d) => {
        d.timeSignature = { ...nextTs };
        if (!isCompoundMeter(nextTs)) {
          d.tempoUnit = "quarter";
        }
        if (!d.fretted.inlineStrumPattern && !isCustomId(d.fretted.activeStrumPatternId)) {
          d.fretted.activeStrumPatternId = bestStrum;
        }
        if (!d.fretted.inlineFingerpickPattern && !isCustomId(d.fretted.activeFingerpickPatternId)) {
          d.fretted.activeFingerpickPatternId = bestPick;
        }
        if (!d.piano.inlineBrokenPattern && !isCustomId(d.piano.activeBrokenPatternId)) {
          d.piano.activeBrokenPatternId = bestBroken;
        }
      }
    );
  }

  private getSavedPatternsForKind(
    kind: PatternKind
  ): Array<StrumPattern | FingerpickPattern | PianoBrokenPattern> {
    const a = this.getAudio();
    if (kind === "strum") return a.fretted.customStrumPatterns;
    if (kind === "pick") return a.fretted.customFingerpickPatterns;
    return a.piano.customBrokenPatterns;
  }

  private getPresetControlElements(kind: PatternKind): {
    selectEl: HTMLSelectElement;
    btnSave: HTMLButtonElement;
    btnRename: HTMLButtonElement;
    btnDelete: HTMLButtonElement;
    inlineEl: HTMLDivElement;
  } {
    if (kind === "strum") {
      return {
        selectEl: this.strumPresetEl,
        btnSave: this.btnStrumSave,
        btnRename: this.btnStrumRename,
        btnDelete: this.btnStrumDelete,
        inlineEl: this.strumInlineEl,
      };
    }
    if (kind === "pick") {
      return {
        selectEl: this.pickPresetEl,
        btnSave: this.btnPickSave,
        btnRename: this.btnPickRename,
        btnDelete: this.btnPickDelete,
        inlineEl: this.pickInlineEl,
      };
    }
    return {
      selectEl: this.pnBrokenPreset,
      btnSave: this.btnPnBrokenSave,
      btnRename: this.btnPnBrokenRename,
      btnDelete: this.btnPnBrokenDelete,
      inlineEl: this.pnBrokenInlineEl,
    };
  }

  private getLeadPatternState(kind: PatternKind): {
    activeId: string;
    isDraft: boolean;
    activeCustom: StrumPattern | FingerpickPattern | PianoBrokenPattern | null;
    workingPattern: StrumPattern | FingerpickPattern | PianoBrokenPattern;
    timeSignature: TimeSignature;
  } {
    const lead = this.getLeadEffective();
    const saved = this.getSavedPatternsForKind(kind);

    if (kind === "strum") {
      const activeId = lead.fretted.activeStrumPatternId;
      const activeCustom = (saved as StrumPattern[]).find((p) => p.id === activeId) ?? null;
      const isDraft = Boolean(lead.fretted.inlineStrumPattern);
      const workingPattern =
        lead.fretted.inlineStrumPattern ??
        findStrumPatternById(activeId, saved as StrumPattern[]);
      return {
        activeId,
        isDraft,
        activeCustom,
        workingPattern,
        timeSignature: lead.timeSignature,
      };
    }
    if (kind === "pick") {
      const activeId = lead.fretted.activeFingerpickPatternId;
      const activeCustom = (saved as FingerpickPattern[]).find((p) => p.id === activeId) ?? null;
      const isDraft = Boolean(lead.fretted.inlineFingerpickPattern);
      const workingPattern =
        lead.fretted.inlineFingerpickPattern ??
        findFingerpickPatternById(activeId, saved as FingerpickPattern[]);
      return {
        activeId,
        isDraft,
        activeCustom,
        workingPattern,
        timeSignature: lead.timeSignature,
      };
    }
    const activeId = lead.piano.activeBrokenPatternId;
    const activeCustom = (saved as PianoBrokenPattern[]).find((p) => p.id === activeId) ?? null;
    const isDraft = Boolean(lead.piano.inlineBrokenPattern);
    const workingPattern =
      lead.piano.inlineBrokenPattern ??
      findPianoBrokenPatternById(activeId, saved as PianoBrokenPattern[]);
    return {
      activeId,
      isDraft,
      activeCustom,
      workingPattern,
      timeSignature: lead.timeSignature,
    };
  }

  private closePresetInline(): void {
    this.openInlineEditor = null;
    this.strumInlineEl.classList.add("hidden");
    this.strumInlineEl.innerHTML = "";
    this.pickInlineEl.classList.add("hidden");
    this.pickInlineEl.innerHTML = "";
    this.pnBrokenInlineEl.classList.add("hidden");
    this.pnBrokenInlineEl.innerHTML = "";
  }

  private openPresetInline(kind: PatternKind, action: PresetInlineAction): void {
    if (
      this.openInlineEditor &&
      this.openInlineEditor.kind === kind &&
      this.openInlineEditor.action === action
    ) {
      this.closePresetInline();
      return;
    }

    const state = this.getLeadPatternState(kind);
    if ((action === "rename" || action === "delete") && !state.activeCustom) {
      return;
    }

    this.closePresetInline();
    this.openInlineEditor = { kind, action };
    const { inlineEl } = this.getPresetControlElements(kind);
    inlineEl.classList.remove("hidden");
    inlineEl.innerHTML = "";

    if (action === "delete" && state.activeCustom) {
      const name = state.activeCustom.customName || t("audio.customPattern");
      const msg = document.createElement("span");
      msg.className = "preset-inline-msg";
      msg.textContent = t("audio.preset.deleteConfirm", { name });

      const actions = document.createElement("div");
      actions.className = "preset-inline-actions";

      const btnYes = document.createElement("button");
      btnYes.type = "button";
      btnYes.className = "btn btn-mini btn-danger";
      btnYes.textContent = t("audio.preset.deleteBtn");
      btnYes.addEventListener("click", () => {
        this.deleteSavedPreset(kind, state.activeCustom!.id);
      });

      const btnNo = document.createElement("button");
      btnNo.type = "button";
      btnNo.className = "btn btn-mini";
      btnNo.textContent = t("audio.preset.cancelBtn");
      btnNo.addEventListener("click", () => this.closePresetInline());

      actions.append(btnYes, btnNo);
      inlineEl.append(msg, actions);
      btnNo.focus();
      return;
    }

    // Save or Rename inline form
    const input = document.createElement("input");
    input.type = "text";
    input.className = "preset-inline-input";
    input.maxLength = 40;
    input.placeholder = t("audio.preset.namePlaceholder");

    const savedList = this.getSavedPatternsForKind(kind);
    if (action === "rename" && state.activeCustom) {
      input.value = state.activeCustom.customName || t("audio.customPattern");
    } else if (state.activeCustom) {
      input.value = state.activeCustom.customName || t("audio.customPattern");
    } else {
      input.value = `${t("audio.customPattern")} ${savedList.length + 1}`;
    }

    const actions = document.createElement("div");
    actions.className = "preset-inline-actions";

    const commitPrimary = () => {
      const trimmed = input.value.trim();
      if (!trimmed) {
        input.focus();
        return;
      }
      if (action === "rename" && state.activeCustom) {
        this.renameSavedPreset(kind, state.activeCustom.id, trimmed);
      } else if (action === "save" && state.activeCustom) {
        this.updateSavedPreset(kind, state.activeCustom.id, trimmed);
      } else {
        this.createSavedPreset(kind, trimmed);
      }
    };

    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        commitPrimary();
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        this.closePresetInline();
      }
    });

    if (action === "save" && state.activeCustom) {
      const btnUpdate = document.createElement("button");
      btnUpdate.type = "button";
      btnUpdate.className = "btn btn-mini btn-primary";
      btnUpdate.textContent = t("audio.preset.updateBtn");
      btnUpdate.addEventListener("click", () => {
        const trimmed = input.value.trim() || state.activeCustom!.customName || t("audio.customPattern");
        this.updateSavedPreset(kind, state.activeCustom!.id, trimmed);
      });

      const btnNew = document.createElement("button");
      btnNew.type = "button";
      btnNew.className = "btn btn-mini";
      btnNew.textContent = t("audio.preset.saveAsNewBtn");
      btnNew.addEventListener("click", () => {
        const trimmed = input.value.trim() || `${t("audio.customPattern")} ${savedList.length + 1}`;
        this.createSavedPreset(kind, trimmed);
      });

      actions.append(btnUpdate, btnNew);
    } else {
      const btnSave = document.createElement("button");
      btnSave.type = "button";
      btnSave.className = "btn btn-mini btn-primary";
      btnSave.textContent = t("audio.preset.saveBtn");
      btnSave.addEventListener("click", commitPrimary);
      actions.append(btnSave);
    }

    const btnCancel = document.createElement("button");
    btnCancel.type = "button";
    btnCancel.className = "btn btn-mini";
    btnCancel.textContent = "✕";
    btnCancel.title = t("audio.preset.cancelBtn");
    btnCancel.addEventListener("click", () => this.closePresetInline());
    actions.append(btnCancel);

    inlineEl.append(input, actions);
    input.focus();
    input.select();
  }

  private buildSnapshotPatternForSave(
    kind: PatternKind,
    id: string,
    customName: string
  ): StrumPattern | FingerpickPattern | PianoBrokenPattern {
    const state = this.getLeadPatternState(kind);
    const ts = { ...state.timeSignature };

    if (kind === "strum") {
      const src = state.workingPattern as StrumPattern;
      return {
        id,
        customName,
        timeSignature: ts,
        subdivision: src.subdivision,
        steps: fitStrumStepsToMeasure(src, ts),
        accentSteps: src.accentSteps ? [...src.accentSteps] : [0],
      };
    }
    if (kind === "pick") {
      const src = state.workingPattern as FingerpickPattern;
      return {
        id,
        customName,
        timeSignature: ts,
        subdivision: src.subdivision,
        steps: fitFingerpickStepsToMeasure(src, ts).map((s) => ({
          roles: [...s.roles],
          mute: s.mute,
          accent: s.accent,
        })),
      };
    }
    const src = state.workingPattern as PianoBrokenPattern;
    return {
      id,
      customName,
      timeSignature: ts,
      subdivision: src.subdivision,
      steps: fitPianoBrokenStepsToMeasure(src, ts).map((s) => ({
        targets: [...s.targets],
        mute: s.mute,
        accent: s.accent,
      })),
    };
  }

  private createSavedPreset(kind: PatternKind, name: string): void {
    const newId = makeUserPresetId(kind);
    const savedPat = this.buildSnapshotPatternForSave(kind, newId, name);
    this.closePresetInline();

    this.mutateAudio(
      (draft) => {
        if (kind === "strum") {
          draft.fretted.customStrumPatterns = [
            ...draft.fretted.customStrumPatterns,
            savedPat as StrumPattern,
          ];
        } else if (kind === "pick") {
          draft.fretted.customFingerpickPatterns = [
            ...draft.fretted.customFingerpickPatterns,
            savedPat as FingerpickPattern,
          ];
        } else {
          draft.piano.customBrokenPatterns = [
            ...draft.piano.customBrokenPatterns,
            savedPat as PianoBrokenPattern,
          ];
        }
      },
      false
    );

    if (kind === "strum") {
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "strum_pattern";
          fr.activeStrumPatternId = newId;
          delete fr.inlineStrumPattern;
        },
        (fr) => {
          fr.mode = "strum_pattern";
          fr.activeStrumPatternId = newId;
          delete fr.inlineStrumPattern;
        }
      );
    } else if (kind === "pick") {
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "fingerpick_pattern";
          fr.activeFingerpickPatternId = newId;
          delete fr.inlineFingerpickPattern;
        },
        (fr) => {
          fr.mode = "fingerpick_pattern";
          fr.activeFingerpickPatternId = newId;
          delete fr.inlineFingerpickPattern;
        }
      );
    } else {
      this.applyPianoToTargets(
        (pn) => {
          pn.mode = "broken_pattern";
          pn.activeBrokenPatternId = newId;
          delete pn.inlineBrokenPattern;
        },
        (pn) => {
          pn.mode = "broken_pattern";
          pn.activeBrokenPatternId = newId;
          delete pn.inlineBrokenPattern;
        }
      );
    }
  }

  private updateSavedPreset(kind: PatternKind, presetId: string, name: string): void {
    const updatedPat = this.buildSnapshotPatternForSave(kind, presetId, name);
    this.closePresetInline();

    // Clear inline drafts on any cell referencing this preset so they all reflect the updated preset
    for (const ov of Object.values(this.overrides)) {
      if (kind === "strum" && ov.fretted?.activeStrumPatternId === presetId) {
        delete ov.fretted.inlineStrumPattern;
      } else if (kind === "pick" && ov.fretted?.activeFingerpickPatternId === presetId) {
        delete ov.fretted.inlineFingerpickPattern;
      } else if (kind === "piano_broken" && ov.piano?.activeBrokenPatternId === presetId) {
        delete ov.piano.inlineBrokenPattern;
      }
    }

    this.mutateAudio(
      (draft) => {
        if (kind === "strum") {
          draft.fretted.customStrumPatterns = draft.fretted.customStrumPatterns.map((p) =>
            p.id === presetId ? (updatedPat as StrumPattern) : p
          );
          if (draft.fretted.activeStrumPatternId === presetId) {
            delete draft.fretted.inlineStrumPattern;
          }
        } else if (kind === "pick") {
          draft.fretted.customFingerpickPatterns = draft.fretted.customFingerpickPatterns.map((p) =>
            p.id === presetId ? (updatedPat as FingerpickPattern) : p
          );
          if (draft.fretted.activeFingerpickPatternId === presetId) {
            delete draft.fretted.inlineFingerpickPattern;
          }
        } else {
          draft.piano.customBrokenPatterns = draft.piano.customBrokenPatterns.map((p) =>
            p.id === presetId ? (updatedPat as PianoBrokenPattern) : p
          );
          if (draft.piano.activeBrokenPatternId === presetId) {
            delete draft.piano.inlineBrokenPattern;
          }
        }
      },
      false
    );

    // Ensure current targets are cleanly bound to the updated preset without stale inline draft
    if (kind === "strum") {
      this.applyFrettedToTargets((fr) => {
        fr.mode = "strum_pattern";
        fr.activeStrumPatternId = presetId;
        delete fr.inlineStrumPattern;
      });
    } else if (kind === "pick") {
      this.applyFrettedToTargets((fr) => {
        fr.mode = "fingerpick_pattern";
        fr.activeFingerpickPatternId = presetId;
        delete fr.inlineFingerpickPattern;
      });
    } else {
      this.applyPianoToTargets((pn) => {
        pn.mode = "broken_pattern";
        pn.activeBrokenPatternId = presetId;
        delete pn.inlineBrokenPattern;
      });
    }
  }

  private renameSavedPreset(kind: PatternKind, presetId: string, newName: string): void {
    this.closePresetInline();
    this.mutateAudio(
      (draft) => {
        if (kind === "strum") {
          draft.fretted.customStrumPatterns = draft.fretted.customStrumPatterns.map((p) =>
            p.id === presetId ? { ...p, customName: newName } : p
          );
        } else if (kind === "pick") {
          draft.fretted.customFingerpickPatterns = draft.fretted.customFingerpickPatterns.map((p) =>
            p.id === presetId ? { ...p, customName: newName } : p
          );
        } else {
          draft.piano.customBrokenPatterns = draft.piano.customBrokenPatterns.map((p) =>
            p.id === presetId ? { ...p, customName: newName } : p
          );
        }
      },
      false
    );
  }

  /**
   * Deletes a saved custom preset while preserving its pattern steps as a local inline draft
   * on every cell (and global config if active) that was using it — so the song continues to play identically.
   */
  private deleteSavedPreset(kind: PatternKind, presetId: string): void {
    const savedList = this.getSavedPatternsForKind(kind);
    const target = savedList.find((p) => p.id === presetId);
    this.closePresetInline();
    if (!target) return;

    const draftCopy = JSON.parse(JSON.stringify(target)) as
      | StrumPattern
      | FingerpickPattern
      | PianoBrokenPattern;
    draftCopy.id = DRAFT_OPTION_VALUE;
    delete draftCopy.customName;

    // Preserve local draft on every cell override that referenced this preset
    for (const [cellId, ov] of Object.entries(this.overrides)) {
      if (kind === "strum" && ov.fretted?.activeStrumPatternId === presetId) {
        if (!ov.fretted.inlineStrumPattern) {
          ov.fretted.inlineStrumPattern = JSON.parse(JSON.stringify(draftCopy)) as StrumPattern;
        }
        ov.fretted.activeStrumPatternId = "";
        delete ov.fretted.customStrumPatterns;
        this.overrides[cellId] = ov;
      } else if (kind === "pick" && ov.fretted?.activeFingerpickPatternId === presetId) {
        if (!ov.fretted.inlineFingerpickPattern) {
          ov.fretted.inlineFingerpickPattern = JSON.parse(
            JSON.stringify(draftCopy)
          ) as FingerpickPattern;
        }
        ov.fretted.activeFingerpickPatternId = "";
        delete ov.fretted.customFingerpickPatterns;
        this.overrides[cellId] = ov;
      } else if (kind === "piano_broken" && ov.piano?.activeBrokenPatternId === presetId) {
        if (!ov.piano.inlineBrokenPattern) {
          ov.piano.inlineBrokenPattern = JSON.parse(
            JSON.stringify(draftCopy)
          ) as PianoBrokenPattern;
        }
        ov.piano.activeBrokenPatternId = "";
        delete ov.piano.customBrokenPatterns;
        this.overrides[cellId] = ov;
      }
    }

    void persistAudioOverrides(this.overrides);

    this.mutateAudio((draft) => {
      if (kind === "strum") {
        draft.fretted.customStrumPatterns = draft.fretted.customStrumPatterns.filter(
          (p) => p.id !== presetId
        );
        if (draft.fretted.activeStrumPatternId === presetId) {
          if (!draft.fretted.inlineStrumPattern) {
            draft.fretted.inlineStrumPattern = JSON.parse(
              JSON.stringify(draftCopy)
            ) as StrumPattern;
          }
          draft.fretted.activeStrumPatternId = pickBestStrumPresetForMeter(draft.timeSignature).id;
        }
      } else if (kind === "pick") {
        draft.fretted.customFingerpickPatterns = draft.fretted.customFingerpickPatterns.filter(
          (p) => p.id !== presetId
        );
        if (draft.fretted.activeFingerpickPatternId === presetId) {
          if (!draft.fretted.inlineFingerpickPattern) {
            draft.fretted.inlineFingerpickPattern = JSON.parse(
              JSON.stringify(draftCopy)
            ) as FingerpickPattern;
          }
          draft.fretted.activeFingerpickPatternId = pickBestFingerpickPresetForMeter(
            draft.timeSignature
          ).id;
        }
      } else {
        draft.piano.customBrokenPatterns = draft.piano.customBrokenPatterns.filter(
          (p) => p.id !== presetId
        );
        if (draft.piano.activeBrokenPatternId === presetId) {
          if (!draft.piano.inlineBrokenPattern) {
            draft.piano.inlineBrokenPattern = JSON.parse(
              JSON.stringify(draftCopy)
            ) as PianoBrokenPattern;
          }
          draft.piano.activeBrokenPatternId = pickBestPianoBrokenPresetForMeter(
            draft.timeSignature
          ).id;
        }
      }
    });
  }

  private showAudioStatus(msg: string, kind: "ok" | "warn" | "err"): void {
    this.statusEl.textContent = msg;
    this.statusEl.className = `status-banner ${kind}`;
  }

  private clearAudioStatus(): void {
    this.statusEl.classList.add("hidden");
  }

  private populateStaticDropdowns(): void {
    // 1. Timbre select
    const prevTimbre = this.getAudio().timbreOverride;
    this.timbreEl.innerHTML = "";
    const autoOpt = document.createElement("option");
    autoOpt.value = "auto";
    autoOpt.textContent = t("audio.timbre.auto");
    this.timbreEl.appendChild(autoOpt);
    for (const item of SAMPLE_BANK_CATALOG) {
      const o = document.createElement("option");
      o.value = item.id;
      o.textContent = t(item.nameKey);
      this.timbreEl.appendChild(o);
    }
    this.timbreEl.value = prevTimbre;

    // 2. Pattern preset selects (grouped: Built-in + My Presets + optional unsaved draft)
    this.syncPresetDropdown("strum");
    this.syncPresetDropdown("pick");
    this.syncPresetDropdown("piano_broken");
  }

  private syncPresetDropdown(kind: PatternKind): void {
    const { selectEl, btnSave, btnRename, btnDelete } = this.getPresetControlElements(kind);
    const state = this.getLeadPatternState(kind);
    const builtins =
      kind === "strum"
        ? BUILTIN_STRUM_PATTERNS
        : kind === "pick"
          ? BUILTIN_FINGERPICK_PATTERNS
          : BUILTIN_PIANO_BROKEN_PATTERNS;
    const customs = this.getSavedPatternsForKind(kind);

    selectEl.innerHTML = "";

    // Optional single temporary option when current cells have an unsaved working grid
    if (state.isDraft) {
      const draftOpt = document.createElement("option");
      draftOpt.value = DRAFT_OPTION_VALUE;
      draftOpt.textContent = state.activeCustom
        ? `✎ ${state.activeCustom.customName || t("audio.customPattern")} *`
        : t("audio.preset.unsaved");
      selectEl.appendChild(draftOpt);
    }

    const builtinGroup = document.createElement("optgroup");
    builtinGroup.label = t("audio.preset.groupBuiltin");
    for (const p of builtins) {
      const o = document.createElement("option");
      o.value = p.id;
      const baseName = p.nameKey ? t(p.nameKey) : p.customName || p.id;
      o.textContent = `${baseName} (${p.timeSignature.numerator}/${p.timeSignature.denominator})`;
      builtinGroup.appendChild(o);
    }
    selectEl.appendChild(builtinGroup);

    if (customs.length > 0) {
      const customGroup = document.createElement("optgroup");
      customGroup.label = t("audio.preset.groupCustom");
      for (const c of customs) {
        const o = document.createElement("option");
        o.value = c.id;
        o.textContent = `★ ${c.customName || t("audio.customPattern")} (${c.timeSignature.numerator}/${c.timeSignature.denominator})`;
        customGroup.appendChild(o);
      }
      selectEl.appendChild(customGroup);
    }

    if (state.isDraft) {
      selectEl.value = DRAFT_OPTION_VALUE;
    } else if (state.activeCustom) {
      selectEl.value = state.activeCustom.id;
    } else {
      selectEl.value = state.workingPattern.id;
    }

    btnSave.classList.toggle("btn-save-dirty", state.isDraft);
    const isSavedCustom = state.activeCustom !== null;
    btnRename.classList.toggle("hidden", !isSavedCustom);
    btnDelete.classList.toggle("hidden", !isSavedCustom);
  }

  async refreshScoreFromSource(): Promise<void> {
    const pluginSettings = this.bridge.getSettings();
    const audio = pluginSettings.audio;

    try {
      if (this.bridge.isExcelHost() && typeof Excel !== "undefined" && Excel.run) {
        let excelWorkbookName = "";
        let excelSheetCount = 1;
        const snapshot = await Excel.run(async (context) => {
          const wb = context.workbook;
          const sheet = wb.worksheets.getActiveWorksheet();
          try {
            wb.load("name");
            const countRes = wb.worksheets.getCount();
            await context.sync();
            excelWorkbookName = wb.name || "";
            excelSheetCount = countRes.value || 1;
          } catch {
            // Older ExcelApi fallback — we'll use Office.context.document.url below
          }
          const range =
            audio.scope === "sheet"
              ? sheet.getUsedRangeOrNullObject(true)
              : wb.getSelectedRange();
          if (audio.scope === "sheet") {
            range.load("isNullObject");
            await context.sync();
            if (range.isNullObject) return null;
          }
          return await readRangeSnapshot(context, range);
        });

        const docUrl =
          typeof Office !== "undefined" ? Office.context?.document?.url : undefined;
        this.workbookBaseName = extractWorkbookBaseName(excelWorkbookName, docUrl);
        this.workbookSheetCount = excelSheetCount;

        this.sourceMeasures = snapshot
          ? extractScoreFromSnapshot(snapshot, pluginSettings)
          : [];
      } else if (this.bridge.readExternalScoreSource) {
        const ext = this.bridge.readExternalScoreSource(audio.scope);
        if (ext) {
          this.workbookBaseName = ext.workbookBaseName;
          this.workbookSheetCount = ext.sheetCount;
          this.sourceMeasures = extractScoreFromSnapshot(ext.snapshot, pluginSettings);
        } else {
          this.workbookBaseName = "";
          this.workbookSheetCount = 1;
          this.sourceMeasures = [];
        }
      } else {
        this.workbookBaseName = "";
        this.workbookSheetCount = 1;
        this.sourceMeasures = extractScoreFromTextGrid(DEMO_PREVIEW_GRID, pluginSettings);
      }
    } catch (err) {
      this.showAudioStatus(
        t("audio.status.readErr", {
          err: err instanceof Error ? err.message : String(err),
        }),
        "err"
      );
      this.sourceMeasures = [];
    }

    // If the Excel selection/range changed, reset timeline sub-selection so all newly loaded cells are targeted
    const newSourceKey = this.sourceMeasures.map((m) => m.id).join("|");
    if (newSourceKey !== this.lastSourceKey) {
      this.selectedMeasureIds.clear();
      this.lastClickedMeasureId = null;
      this.lastSourceKey = newSourceKey;
      this.closePresetInline();
    } else {
      // Prune any disappeared IDs
      const validIds = new Set(this.sourceMeasures.map((m) => m.id));
      for (const id of Array.from(this.selectedMeasureIds)) {
        if (!validIds.has(id)) this.selectedMeasureIds.delete(id);
      }
    }

    this.populateStaticDropdowns();
    this.updateActiveFamilyVisibility();
    this.syncSettingsToUi();
    this.recompileAndRender();
  }

  private updateActiveFamilyVisibility(): void {
    const targets = this.getTargetMeasures();
    const pool = targets.length > 0 ? targets : this.sourceMeasures;
    let hasFretted = false;
    let hasPiano = false;
    for (const m of pool) {
      const kind = getInstrumentProfile(m.instrument.instrumentId).kind;
      if (kind === "piano") hasPiano = true;
      else hasFretted = true;
    }
    if (!hasFretted && !hasPiano) {
      const activeKind = getInstrumentProfile(this.bridge.getSettings().instrument.instrumentId).kind;
      hasPiano = activeKind === "piano";
      hasFretted = !hasPiano;
    }

    if (hasFretted && hasPiano) {
      this.familySwitchEl.classList.remove("hidden");
    } else {
      this.familySwitchEl.classList.add("hidden");
      this.activeFamilyTab = hasPiano ? "piano" : "fretted";
    }

    this.btnFamFretted.classList.toggle("active", this.activeFamilyTab === "fretted");
    this.btnFamPiano.classList.toggle("active", this.activeFamilyTab === "piano");
    this.frettedPanelEl.classList.toggle("hidden", this.activeFamilyTab !== "fretted");
    this.pianoPanelEl.classList.toggle("hidden", this.activeFamilyTab !== "piano");
  }

  private recompileAndRender(): void {
    const audio = this.getAudio();
    const wasPlaying = this.player.getState() === "playing";
    const prevSec = this.player.getCurrentTimeSec();

    this.compiledScore = compileAudioScore(this.sourceMeasures, audio, this.overrides);

    this.updateSummaryUi();
    this.renderTimeline();
    this.timeTotEl.textContent = formatTime(this.compiledScore.totalDurationSec);

    const hasMusic = this.compiledScore.measures.length > 0;
    this.btnPlay.disabled = !hasMusic;
    this.btnRestart.disabled = !hasMusic;
    this.btnStop.disabled = !hasMusic;
    this.btnExport.disabled = !hasMusic || this.busyExport;

    if (wasPlaying) {
      if (hasMusic) {
        const resumeAt = Math.min(prevSec, Math.max(0, this.compiledScore.totalDurationSec - 0.1));
        void this.player.play(this.compiledScore, audio, resumeAt);
      } else {
        this.player.stop();
      }
    }
  }

  private updateSummaryUi(): void {
    if (!this.compiledScore || this.sourceMeasures.length === 0) {
      this.summaryEl.textContent = t("audio.empty");
      return;
    }
    const rawCount = this.sourceMeasures.length;
    const expandedCount = this.compiledScore.measures.length;
    const durStr = formatTime(this.compiledScore.totalDurationSec);
    if (expandedCount !== rawCount) {
      this.summaryEl.textContent = t("audio.summaryExpanded", {
        bars: rawCount,
        expanded: expandedCount,
        dur: durStr,
      });
    } else {
      this.summaryEl.textContent = t("audio.summary", {
        bars: rawCount,
        dur: durStr,
      });
    }
  }

  private syncSettingsToUi(): void {
    const a = this.getAudio();
    const targets = this.getTargetMeasures();
    const effList = this.getTargetEffectiveList();
    const lead = effList[0];

    this.scopeEl.value = a.scope;
    this.btnLoop.classList.toggle("active", a.loop);
    this.btnMetro.classList.toggle("active", a.metronome);
    this.btnCountIn.classList.toggle("active", a.countIn);

    // Scope badges & timeline toolbar
    const badgeText = this.getTargetBadgeText(targets);
    const hasTargets = targets.length > 0;
    const anyOverrideInTargets = targets.some((m) => hasAnyMeasureOverride(this.overrides[m.id]));

    this.tlToolbarEl.classList.toggle("hidden", !hasTargets);
    this.tlTargetEl.textContent = badgeText || "—";
    this.btnTlSelectAll.classList.toggle("hidden", this.selectedMeasureIds.size === 0);
    this.btnTlResetSel.classList.toggle("hidden", !anyOverrideInTargets);
    this.tlHintEl.classList.toggle("hidden", this.sourceMeasures.length <= 1);

    this.tempoScopeBadgeEl.textContent = badgeText;
    this.tempoScopeBadgeEl.classList.toggle("hidden", !badgeText);
    this.techScopeBadgeEl.textContent = badgeText;
    this.techScopeBadgeEl.classList.toggle("hidden", !badgeText);

    // Detect mixed values across targeted measures
    const bpmSet = new Set(effList.map((e) => e.bpm));
    const tsSet = new Set(
      effList.map((e) => `${e.timeSignature.numerator}/${e.timeSignature.denominator}`)
    );
    const tempoUnitSet = new Set(effList.map((e) => e.tempoUnit));
    const tempoMixed = bpmSet.size > 1 || tsSet.size > 1 || tempoUnitSet.size > 1;
    this.tempoMixedEl.classList.toggle("hidden", !tempoMixed);

    const strumSig = (e: EffectiveMeasureSettings) =>
      e.fretted.inlineStrumPattern
        ? `draft:${e.fretted.inlineStrumPattern.subdivision}:${e.fretted.inlineStrumPattern.steps.join("")}`
        : `id:${e.fretted.activeStrumPatternId}`;
    const pickSig = (e: EffectiveMeasureSettings) =>
      e.fretted.inlineFingerpickPattern
        ? `draft:${e.fretted.inlineFingerpickPattern.subdivision}:${e.fretted.inlineFingerpickPattern.steps.map((s) => s.roles.join(",")).join("|")}`
        : `id:${e.fretted.activeFingerpickPatternId}`;
    const brokenSig = (e: EffectiveMeasureSettings) =>
      e.piano.inlineBrokenPattern
        ? `draft:${e.piano.inlineBrokenPattern.subdivision}:${e.piano.inlineBrokenPattern.steps.map((s) => s.targets.join(",")).join("|")}`
        : `id:${e.piano.activeBrokenPatternId}`;

    const frettedModesSet = new Set(effList.map((e) => e.fretted.mode));
    const pianoModesSet = new Set(effList.map((e) => e.piano.mode));
    const frettedDetailMixed =
      frettedModesSet.size > 1 ||
      new Set(effList.map(strumSig)).size > 1 ||
      new Set(effList.map(pickSig)).size > 1 ||
      new Set(effList.map((e) => e.fretted.singleStrumRepeatMode)).size > 1 ||
      new Set(effList.map((e) => e.fretted.singleStrumRepeatDuration)).size > 1 ||
      new Set(effList.map((e) => e.fretted.arpeggioRepeatMode)).size > 1 ||
      new Set(effList.map((e) => e.fretted.arpeggioRepeatDuration)).size > 1;
    const pianoDetailMixed =
      pianoModesSet.size > 1 ||
      new Set(effList.map((e) => e.piano.repeatMode)).size > 1 ||
      new Set(effList.map((e) => e.piano.repeatDuration)).size > 1 ||
      new Set(effList.map(brokenSig)).size > 1;

    this.updateActiveFamilyVisibility();
    const techMixed =
      this.activeFamilyTab === "piano" ? pianoDetailMixed : frettedDetailMixed;
    this.techMixedEl.classList.toggle("hidden", !techMixed);

    // Tempo & Time Signature inputs (showing lead cell's effective values)
    this.bpmInput.value = String(lead.bpm);
    this.bpmSlider.value = String(lead.bpm);

    const tsStr = `${lead.timeSignature.numerator}/${lead.timeSignature.denominator}`;
    if (STANDARD_TS_PRESETS.has(tsStr)) {
      this.tsPresetEl.value = tsStr;
      this.tsCustomRow.classList.add("hidden");
    } else {
      this.tsPresetEl.value = "custom";
      this.tsCustomRow.classList.remove("hidden");
    }
    this.tsNumEl.value = String(lead.timeSignature.numerator);
    this.tsDenEl.value = String(lead.timeSignature.denominator);

    const compound = isCompoundMeter(lead.timeSignature);
    this.tempoUnitRow.classList.toggle("hidden", !compound);
    this.tempoUnitEl.value = compound ? lead.tempoUnit : "quarter";
    this.respectFormEl.checked = a.respectFormMarks;

    // Integrated Per-Cell Multi-Chord Duration Split inside Tempo & Meter card
    this.renderChordSplitEditor(targets, lead.timeSignature);

    // Fretted controls (showing lead cell's effective fretted config)
    const fr = lead.fretted;
    for (const btn of this.frettedModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      const m = btn.dataset.mode as FrettedPlayMode;
      const isExact = frettedModesSet.size === 1 && m === fr.mode;
      const isMixed = frettedModesSet.size > 1 && frettedModesSet.has(m);
      btn.classList.toggle("active", isExact);
      btn.classList.toggle("mixed", isMixed);
    }

    this.frSingleOpts.classList.toggle("hidden", fr.mode !== "single_strum");
    this.frArpOpts.classList.toggle("hidden", fr.mode !== "opening_arpeggio");
    this.frStrumOpts.classList.toggle("hidden", fr.mode !== "strum_pattern");
    this.frPickOpts.classList.toggle("hidden", fr.mode !== "fingerpick_pattern");
    this.frPatternShared.classList.toggle(
      "hidden",
      fr.mode !== "strum_pattern" && fr.mode !== "fingerpick_pattern"
    );

    this.frSingleRepMode.value = fr.singleStrumRepeatMode;
    this.frSingleRepDurRow.classList.toggle("hidden", fr.singleStrumRepeatMode !== "repeat");
    this.frSingleRepDur.value = fr.singleStrumRepeatDuration;
    this.frSingleDir.value = fr.singleStrumDirection;
    this.frSpread.value = String(fr.strumSpreadMs);
    this.frSpreadVal.textContent = String(fr.strumSpreadMs);

    this.frArpRepMode.value = fr.arpeggioRepeatMode;
    this.frArpRepDurRow.classList.toggle("hidden", fr.arpeggioRepeatMode !== "repeat");
    this.frArpRepDur.value = fr.arpeggioRepeatDuration;
    this.frArpDir.value = fr.arpeggioDirection;
    this.frArpSpeedMode.value = fr.arpeggioSpeedMode;
    this.frArpMsRow.classList.toggle("hidden", fr.arpeggioSpeedMode !== "ms");
    this.frArpRhythmRow.classList.toggle("hidden", fr.arpeggioSpeedMode !== "rhythmic");
    this.frArpMs.value = String(fr.arpeggioStepMs);
    this.frArpMsVal.textContent = String(fr.arpeggioStepMs);
    this.frArpRhythm.value = fr.arpeggioRhythm;

    const strumState = this.getLeadPatternState("strum");
    this.syncPresetDropdown("strum");
    const activeStrum = strumState.workingPattern as StrumPattern;
    this.strumSubdivEl.value = String(activeStrum.subdivision);
    this.renderStrumStepGrid(activeStrum, lead.timeSignature);

    const pickState = this.getLeadPatternState("pick");
    this.syncPresetDropdown("pick");
    const activePick = pickState.workingPattern as FingerpickPattern;
    this.pickSubdivEl.value = String(activePick.subdivision);
    this.renderFingerpickMatrix(activePick, lead.timeSignature);

    this.frAlignEl.value = fr.patternAlignment;
    this.frAttackChangeEl.checked = fr.attackOnChordChange;

    // Piano controls (showing lead cell's effective piano config)
    const pn = lead.piano;
    for (const btn of this.pianoModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      const m = btn.dataset.mode as PianoPlayMode;
      const isExact = pianoModesSet.size === 1 && m === pn.mode;
      const isMixed = pianoModesSet.size > 1 && pianoModesSet.has(m);
      btn.classList.toggle("active", isExact);
      btn.classList.toggle("mixed", isMixed);
    }

    this.pnRepeatMode.value = pn.repeatMode;
    this.pnRepeatDurRow.classList.toggle("hidden", pn.repeatMode !== "repeat");
    this.pnRepeatDur.value = pn.repeatDuration;

    this.pnArpOpts.classList.toggle("hidden", pn.mode !== "arpeggio");
    this.pnBrokenOpts.classList.toggle("hidden", pn.mode !== "broken_pattern");
    this.pnArpDir.value = pn.arpeggioDirection;
    this.pnArpSpeedMode.value = pn.arpeggioSpeedMode;
    this.pnArpMsRow.classList.toggle("hidden", pn.arpeggioSpeedMode !== "ms");
    this.pnArpRhythmRow.classList.toggle("hidden", pn.arpeggioSpeedMode !== "rhythmic");
    this.pnArpMs.value = String(pn.arpeggioStepMs);
    this.pnArpMsVal.textContent = String(pn.arpeggioStepMs);
    this.pnArpRhythm.value = pn.arpeggioRhythm;

    const brokenState = this.getLeadPatternState("piano_broken");
    this.syncPresetDropdown("piano_broken");
    const activeBroken = brokenState.workingPattern as PianoBrokenPattern;
    this.pnBrokenSubdiv.value = String(activeBroken.subdivision);
    this.renderPianoBrokenMatrix(activeBroken, lead.timeSignature);

    this.pnSustain.checked = pn.sustainPedal;
    this.pnBassOct.checked = pn.addBassOctave;

    // Sound & Live Sample Rate (global)
    this.timbreEl.value = a.timbreOverride;
    const volPct = Math.round(a.masterVolume * 100);
    this.volEl.value = String(volPct);
    this.volValEl.textContent = String(volPct);
    const revPct = Math.round(a.reverbWet * 100);
    this.reverbEl.value = String(revPct);
    this.reverbValEl.textContent = String(revPct);
    this.swingEl.value = String(a.swingPercent);
    this.swingValEl.textContent = String(a.swingPercent);
    this.humanEl.value = String(a.humanizePercent);
    this.humanValEl.textContent = String(a.humanizePercent);

    this.liveSrModeEl.value = a.liveSampleRateMode;
    this.liveSrManualRow.classList.toggle("hidden", a.liveSampleRateMode !== "manual");
    this.liveSrManualEl.value = String(a.liveManualSampleRate);
    this.renderLiveContextInfo(this.player.getContextInfo());

    // Export controls (global)
    this.expFormatEl.value = a.export.format;
    const isMidi = a.export.format === "midi";
    const isMp3 = a.export.format === "mp3";
    this.expSrRow.classList.toggle("hidden", isMidi);
    this.expWavBitsRow.classList.toggle("hidden", a.export.format !== "wav");
    this.expMp3BrRow.classList.toggle("hidden", !isMp3);

    for (const opt of Array.from(this.expSrEl.options)) {
      const rate = Number(opt.value);
      opt.disabled = isMp3 && rate > 48000;
    }
    const effectiveExpSr = clampSampleRateForFormat(a.export.sampleRate, a.export.format);
    this.expSrEl.value = String(effectiveExpSr);
    this.expWavBitsEl.value = String(a.export.wavBitDepth);
    this.expMp3BrEl.value = String(a.export.mp3Bitrate);
    this.expRepeatsEl.value = String(a.export.repeatSongCount);
    this.expMetroEl.checked = a.export.includeMetronome;
    this.expCountInEl.checked = a.countIn;
    this.syncExportFilenameUi();
    initRangeFills(document);
  }

  private getAutoExportBaseName(): string {
    return buildDefaultAudioBaseName(
      this.workbookBaseName,
      this.sourceMeasures[0]?.sheetName,
      this.workbookSheetCount
    );
  }

  private getEffectiveExportBaseName(): string {
    const custom = this.customExportFileName?.trim();
    return custom || this.getAutoExportBaseName();
  }

  private syncExportFilenameUi(): void {
    const fmt = this.getAudio().export.format;
    const autoName = this.getAutoExportBaseName();
    this.expExtEl.textContent = getAudioFormatExtension(fmt);
    if (document.activeElement !== this.expFilenameEl) {
      this.expFilenameEl.value = this.customExportFileName ?? autoName;
    }
    this.expFilenameEl.placeholder = autoName;
    const hasCustom =
      this.customExportFileName !== null &&
      this.customExportFileName.trim() !== "" &&
      this.customExportFileName.trim() !== autoName;
    this.btnExpFilenameReset.classList.toggle("hidden", !hasCustom);
  }

  private renderChordSplitEditor(targets: ScoreMeasure[], effTs: TimeSignature): void {
    const slotCount = targets.length > 0 ? targets[0].slots.length : 0;
    const uniformMulti =
      targets.length >= 1 &&
      slotCount >= 2 &&
      targets.every((m) => m.slots.length === slotCount);

    this.measMultiWrap.classList.toggle("hidden", !uniformMulti);
    if (!uniformMulti) return;

    const lead = targets[0];
    const leadOv = this.overrides[lead.id] ?? {};
    const isCustom = leadOv.durationMode === "custom";
    this.btnDurEqual.classList.toggle("active", !isCustom);
    this.btnDurCustom.classList.toggle("active", isCustom);
    this.durCustomPanel.classList.toggle("hidden", !isCustom);

    if (!isCustom) return;

    const defaultBeats = lead.slots.map(() =>
      Number((effTs.numerator / slotCount).toFixed(2))
    );
    const currentBeats =
      leadOv.chordBeats && leadOv.chordBeats.length === slotCount
        ? [...leadOv.chordBeats]
        : defaultBeats;

    this.durPresetsEl.innerHTML = "";
    for (const preset of getQuickSplitPresets(effTs, slotCount)) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "split-chip";
      chip.textContent = preset.label;
      chip.addEventListener("click", () => {
        this.applyToTargetMeasures((ov) => {
          ov.durationMode = "custom";
          ov.chordBeats = [...preset.beats];
        });
      });
      this.durPresetsEl.appendChild(chip);
    }

    this.durSlotsEl.innerHTML = "";
    this.durBarEl.innerHTML = "";
    const sum = currentBeats.reduce((acc, b) => acc + b, 0);

    lead.slots.forEach((slot, idx) => {
      const row = document.createElement("div");
      row.className = "dur-slot-row";

      const allSameLabel = targets.every((m) => m.slots[idx]?.label === slot.label);
      const nameSpan = document.createElement("span");
      nameSpan.className = "dur-slot-name";
      nameSpan.textContent = allSameLabel ? slot.label : `#${idx + 1}`;
      nameSpan.style.color = PROP_BAR_COLORS[idx % PROP_BAR_COLORS.length];

      const input = document.createElement("input");
      input.type = "number";
      input.className = "num-compact";
      input.min = "0.25";
      input.max = String(effTs.numerator * 2);
      input.step = "0.25";
      input.value = String(Number(currentBeats[idx].toFixed(2)));
      input.addEventListener("change", () => {
        const val = Math.max(0.25, Number(input.value) || 0.25);
        const nextBeats = [...currentBeats];
        nextBeats[idx] = val;
        this.applyToTargetMeasures((ov) => {
          ov.durationMode = "custom";
          ov.chordBeats = [...nextBeats];
        });
      });

      row.append(nameSpan, input);
      this.durSlotsEl.appendChild(row);

      const seg = document.createElement("div");
      seg.className = "dur-prop-seg";
      seg.style.flexGrow = String(Math.max(0.05, currentBeats[idx]));
      seg.style.background = PROP_BAR_COLORS[idx % PROP_BAR_COLORS.length];
      this.durBarEl.appendChild(seg);
    });

    const sumFormatted = Number(sum.toFixed(2));
    this.durSumEl.textContent = t("audio.durSum", {
      sum: sumFormatted,
      total: effTs.numerator,
      den: effTs.denominator,
    });
  }

  private renderLiveContextInfo(info: LiveAudioContextInfo | null): void {
    const a = this.getAudio();
    if (!info) {
      if (a.liveSampleRateMode === "auto") {
        this.liveSrActualEl.textContent = t("audio.srHintAuto");
      } else if (a.liveSampleRateMode === "system") {
        this.liveSrActualEl.textContent = t("audio.srHintSystem");
      } else {
        this.liveSrActualEl.textContent = t("audio.srHintManual", {
          rate: formatKhz(a.liveManualSampleRate),
        });
      }
      return;
    }

    const rateStr = formatKhz(info.actualSampleRate);
    if (info.fellBackToSystem) {
      this.liveSrActualEl.textContent = t("audio.srActiveFallback", { rate: rateStr });
    } else {
      this.liveSrActualEl.textContent = t("audio.srActive", { rate: rateStr });
    }
  }

  private renderStrumStepGrid(pattern: StrumPattern, ts: TimeSignature): void {
    const steps = fitStrumStepsToMeasure(pattern, ts);
    this.strumGridEl.innerHTML = "";
    const cols = Math.min(8, steps.length);
    this.strumGridEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    steps.forEach((stroke, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `strum-step-btn st-${stroke}`;
      const idxSpan = document.createElement("span");
      idxSpan.className = "step-idx";
      idxSpan.textContent = String(idx + 1);
      const symSpan = document.createElement("span");
      symSpan.className = "step-sym";
      if (stroke === "R") {
        symSpan.innerHTML = svgIcon("mute");
      } else {
        symSpan.textContent = STRUM_DISPLAY[stroke];
      }
      btn.append(idxSpan, symSpan);

      btn.addEventListener("click", () => {
        const curIdx = STRUM_CYCLE.indexOf(stroke);
        const nextStroke = STRUM_CYCLE[(curIdx + 1) % STRUM_CYCLE.length];
        const nextSteps = [...steps];
        nextSteps[idx] = nextStroke;
        this.saveCustomStrumSteps(nextSteps, pattern.subdivision, ts);
      });
      this.strumGridEl.appendChild(btn);
    });
  }

  /** Updates the working strum grid as an unsaved local draft on targeted cells (never auto-creates presets). */
  private saveCustomStrumSteps(
    steps: StrumStroke[],
    subdivision: 8 | 16,
    ts: TimeSignature
  ): void {
    const draftPat: StrumPattern = {
      id: DRAFT_OPTION_VALUE,
      timeSignature: { ...ts },
      subdivision,
      steps: [...steps],
      accentSteps: [0],
    };

    this.applyFrettedToTargets(
      (fr) => {
        fr.mode = "strum_pattern";
        fr.inlineStrumPattern = draftPat;
      },
      (fr) => {
        fr.mode = "strum_pattern";
        fr.inlineStrumPattern = draftPat;
      }
    );
  }

  private renderFingerpickMatrix(pattern: FingerpickPattern, ts: TimeSignature): void {
    const steps = fitFingerpickStepsToMeasure(pattern, ts);
    this.pickMatrixEl.innerHTML = "";

    const table = document.createElement("table");
    table.className = "pm-table";

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    hr.appendChild(document.createElement("th"));
    for (let i = 0; i < steps.length; i++) {
      const th = document.createElement("th");
      th.textContent = String(i + 1);
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (const row of PICK_ROWS) {
      const tr = document.createElement("tr");
      const labelTd = document.createElement("td");
      labelTd.className = "pm-row-label";
      labelTd.textContent = row.label;
      tr.appendChild(labelTd);

      steps.forEach((step, stepIdx) => {
        const td = document.createElement("td");
        const isOn = step.roles.includes(row.role);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = isOn ? "pm-cell-btn on" : "pm-cell-btn";
        btn.textContent = isOn ? "●" : "·";
        btn.addEventListener("click", () => {
          const nextSteps = steps.map((s) => ({
            roles: [...s.roles],
            mute: s.mute,
            accent: s.accent,
          }));
          const roles = nextSteps[stepIdx].roles;
          const pos = roles.indexOf(row.role);
          if (pos >= 0) roles.splice(pos, 1);
          else roles.push(row.role);
          this.saveCustomFingerpickSteps(nextSteps, pattern.subdivision, ts);
        });
        td.appendChild(btn);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    this.pickMatrixEl.appendChild(table);
  }

  /** Updates the working fingerpicking grid as an unsaved local draft on targeted cells (never auto-creates presets). */
  private saveCustomFingerpickSteps(
    steps: FingerpickPattern["steps"],
    subdivision: 8 | 12 | 16,
    ts: TimeSignature
  ): void {
    const draftPat: FingerpickPattern = {
      id: DRAFT_OPTION_VALUE,
      timeSignature: { ...ts },
      subdivision,
      steps: steps.map((s) => ({ roles: [...s.roles], mute: s.mute, accent: s.accent })),
    };

    this.applyFrettedToTargets(
      (fr) => {
        fr.mode = "fingerpick_pattern";
        fr.inlineFingerpickPattern = draftPat;
      },
      (fr) => {
        fr.mode = "fingerpick_pattern";
        fr.inlineFingerpickPattern = draftPat;
      }
    );
  }

  private renderPianoBrokenMatrix(pattern: PianoBrokenPattern, ts: TimeSignature): void {
    const steps = fitPianoBrokenStepsToMeasure(pattern, ts);
    this.pnBrokenMatrix.innerHTML = "";

    const table = document.createElement("table");
    table.className = "pm-table";

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    hr.appendChild(document.createElement("th"));
    for (let i = 0; i < steps.length; i++) {
      const th = document.createElement("th");
      th.textContent = String(i + 1);
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (const row of PIANO_BROKEN_ROWS) {
      const tr = document.createElement("tr");
      const labelTd = document.createElement("td");
      labelTd.className = "pm-row-label";
      labelTd.textContent = row.labelKey ? t(row.labelKey) : row.label ?? "";
      tr.appendChild(labelTd);

      steps.forEach((step, stepIdx) => {
        const td = document.createElement("td");
        const isOn = step.targets.includes(row.target);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = isOn ? "pm-cell-btn on" : "pm-cell-btn";
        btn.textContent = isOn ? "●" : "·";
        btn.addEventListener("click", () => {
          const nextSteps = steps.map((s) => ({
            targets: [...s.targets],
            mute: s.mute,
            accent: s.accent,
          }));
          const targets = nextSteps[stepIdx].targets;
          const pos = targets.indexOf(row.target);
          if (pos >= 0) targets.splice(pos, 1);
          else targets.push(row.target);
          this.saveCustomPianoBrokenSteps(nextSteps, pattern.subdivision, ts);
        });
        td.appendChild(btn);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    this.pnBrokenMatrix.appendChild(table);
  }

  /** Updates the working piano broken-chord grid as an unsaved local draft on targeted cells (never auto-creates presets). */
  private saveCustomPianoBrokenSteps(
    steps: PianoBrokenPattern["steps"],
    subdivision: 8 | 12 | 16,
    ts: TimeSignature
  ): void {
    const draftPat: PianoBrokenPattern = {
      id: DRAFT_OPTION_VALUE,
      timeSignature: { ...ts },
      subdivision,
      steps: steps.map((s) => ({ targets: [...s.targets], mute: s.mute, accent: s.accent })),
    };

    this.applyPianoToTargets(
      (pn) => {
        pn.mode = "broken_pattern";
        pn.inlineBrokenPattern = draftPat;
      },
      (pn) => {
        pn.mode = "broken_pattern";
        pn.inlineBrokenPattern = draftPat;
      }
    );
  }

  /** Groups `sourceMeasures` by their section heading so clicking a section selects all its bars. */
  private buildSectionMap(): Map<string, string[]> {
    const map = new Map<string, string[]>();
    let currentSection = "";
    for (const m of this.sourceMeasures) {
      if (m.sectionTitle) {
        currentSection = m.sectionTitle;
      }
      if (currentSection) {
        const list = map.get(currentSection) ?? [];
        list.push(m.id);
        map.set(currentSection, list);
      }
    }
    return map;
  }

  private describeCellOverrideTooltip(m: ScoreMeasure): string {
    const ov = this.overrides[m.id];
    if (!hasAnyMeasureOverride(ov)) return "";
    const eff = resolveEffectiveMeasureSettings(this.getAudio(), ov);
    const kind = getInstrumentProfile(m.instrument.instrumentId).kind;
    const parts: string[] = [
      `${eff.bpm} BPM`,
      `${eff.timeSignature.numerator}/${eff.timeSignature.denominator}`,
    ];
    if (kind === "piano") {
      const modeMap: Record<PianoPlayMode, string> = {
        block: t("audio.piano.block"),
        arpeggio: t("audio.piano.arp"),
        broken_pattern: t("audio.piano.broken"),
      };
      parts.push(
        eff.piano.repeatMode === "repeat"
          ? `${modeMap[eff.piano.mode]} (${eff.piano.repeatDuration})`
          : modeMap[eff.piano.mode]
      );
    } else {
      const modeMap: Record<FrettedPlayMode, string> = {
        strum_pattern: t("audio.fretted.strum"),
        fingerpick_pattern: t("audio.fretted.pick"),
        single_strum: t("audio.fretted.single"),
        opening_arpeggio: t("audio.fretted.arp"),
      };
      let label = modeMap[eff.fretted.mode];
      if (
        eff.fretted.mode === "single_strum" &&
        eff.fretted.singleStrumRepeatMode === "repeat"
      ) {
        label += ` (${eff.fretted.singleStrumRepeatDuration})`;
      } else if (
        eff.fretted.mode === "opening_arpeggio" &&
        eff.fretted.arpeggioRepeatMode === "repeat"
      ) {
        label += ` (${eff.fretted.arpeggioRepeatDuration})`;
      }
      parts.push(label);
    }
    if (ov?.durationMode === "custom" && ov.chordBeats?.length) {
      parts.push(ov.chordBeats.join("+"));
    }
    return `${m.cellAddress}: ${parts.join(" · ")}`;
  }

  private renderTimeline(): void {
    this.timelineEl.innerHTML = "";
    if (!this.compiledScore || this.compiledScore.measures.length === 0) {
      this.timelineEl.classList.add("hidden");
      return;
    }
    this.timelineEl.classList.remove("hidden");

    const sectionMap = this.buildSectionMap();
    const { measures } = this.compiledScore;
    let lastSection: string | undefined;

    for (const exp of measures) {
      if (exp.measure.sectionTitle && exp.measure.sectionTitle !== lastSection) {
        const secName = exp.measure.sectionTitle;
        const secIds = sectionMap.get(secName) ?? [];
        const secSelected =
          secIds.length > 0 &&
          this.selectedMeasureIds.size === secIds.length &&
          secIds.every((id) => this.selectedMeasureIds.has(id));

        const secBtn = document.createElement("button");
        secBtn.type = "button";
        secBtn.className = secSelected
          ? "tl-section-badge section-selected"
          : "tl-section-badge";
        secBtn.textContent = secName;
        secBtn.addEventListener("click", () => {
          this.closePresetInline();
          if (secSelected) {
            this.selectedMeasureIds.clear();
          } else {
            this.selectedMeasureIds = new Set(secIds);
            this.lastClickedMeasureId = secIds[0] ?? null;
          }
          this.populateStaticDropdowns();
          this.syncSettingsToUi();
          this.renderTimeline();
        });
        this.timelineEl.appendChild(secBtn);
        lastSection = secName;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tl-bar";
      btn.dataset.playIndex = String(exp.playIndex);
      btn.dataset.measureId = exp.measure.id;
      if (this.selectedMeasureIds.has(exp.measure.id)) {
        btn.classList.add("selected");
      }
      if (exp.playIndex === this.lastPosition.activeMeasurePlayIndex) {
        btn.classList.add("playing");
      }

      const tooltip = this.describeCellOverrideTooltip(exp.measure);
      if (tooltip) btn.title = tooltip;

      const meta = document.createElement("div");
      meta.className = "tl-bar-meta";

      const addrSpan = document.createElement("span");
      const markPrefix = exp.measure.marks?.volta
        ? `[${exp.measure.marks.volta}] `
        : exp.measure.marks?.repeatStart
          ? "|: "
          : "";
      const markSuffix = exp.measure.marks?.repeatEnd
        ? exp.measure.marks.repeatCount
          ? ` :|×${exp.measure.marks.repeatCount}`
          : " :|"
        : "";
      addrSpan.textContent = `${markPrefix}${exp.measure.cellAddress}${markSuffix}`;
      meta.appendChild(addrSpan);

      if (hasAnyMeasureOverride(this.overrides[exp.measure.id])) {
        const dot = document.createElement("span");
        dot.className = "tl-bar-custom-dot";
        dot.title = tooltip || t("audio.customMeasureDot");
        meta.appendChild(dot);
      }

      const chordsDiv = document.createElement("div");
      chordsDiv.className = "tl-bar-chords";
      exp.measure.slots.forEach((slot, idx) => {
        if (idx > 0) chordsDiv.appendChild(document.createTextNode(" · "));
        const sp = document.createElement("span");
        sp.textContent = slot.label;
        if (
          exp.playIndex === this.lastPosition.activeMeasurePlayIndex &&
          idx === this.lastPosition.activeSlotIndex
        ) {
          sp.className = "tl-bar-slot-active";
        }
        chordsDiv.appendChild(sp);
      });

      btn.append(meta, chordsDiv);

      btn.addEventListener("click", (ev: MouseEvent) => {
        this.closePresetInline();
        const clickedId = exp.measure.id;
        if (ev.shiftKey && this.lastClickedMeasureId) {
          const idxA = this.sourceMeasures.findIndex((m) => m.id === this.lastClickedMeasureId);
          const idxB = this.sourceMeasures.findIndex((m) => m.id === clickedId);
          if (idxA >= 0 && idxB >= 0) {
            const lo = Math.min(idxA, idxB);
            const hi = Math.max(idxA, idxB);
            this.selectedMeasureIds = new Set(
              this.sourceMeasures.slice(lo, hi + 1).map((m) => m.id)
            );
          } else {
            this.selectedMeasureIds = new Set([clickedId]);
          }
        } else if (ev.ctrlKey || ev.metaKey || this.multiSelectMode) {
          if (this.selectedMeasureIds.has(clickedId)) {
            this.selectedMeasureIds.delete(clickedId);
          } else {
            this.selectedMeasureIds.add(clickedId);
          }
          this.lastClickedMeasureId = clickedId;
        } else {
          if (this.selectedMeasureIds.size === 1 && this.selectedMeasureIds.has(clickedId)) {
            this.selectedMeasureIds.clear();
          } else {
            this.selectedMeasureIds = new Set([clickedId]);
            this.lastClickedMeasureId = clickedId;
          }
        }

        this.populateStaticDropdowns();
        this.syncSettingsToUi();
        this.renderTimeline();

        if (this.compiledScore && this.player.getState() === "playing") {
          void this.player.seekToSec(exp.startSec, this.compiledScore, this.getAudio());
        }
      });

      btn.addEventListener("dblclick", () => {
        if (!this.compiledScore) return;
        void this.player.play(this.compiledScore, this.getAudio(), exp.startSec);
      });

      this.timelineEl.appendChild(btn);
    }
  }

  private handlePositionUpdate(pos: PlaybackPositionUpdate): void {
    const prevMeasure = this.lastPosition.activeMeasurePlayIndex;
    const prevSlot = this.lastPosition.activeSlotIndex;
    this.lastPosition = pos;

    if (pos.state === "loading") {
      this.playLabelEl.textContent = t("audio.loading");
    } else if (pos.state === "playing") {
      this.playLabelEl.textContent = t("audio.pause");
      if (this.playIconEl) this.playIconEl.innerHTML = svgIcon("pause");
      this.clearAudioStatus();
    } else {
      this.playLabelEl.textContent = t("audio.play");
      if (this.playIconEl) this.playIconEl.innerHTML = svgIcon("play");
    }

    this.timeCurEl.textContent = formatTime(pos.currentSec);
    this.timeTotEl.textContent = formatTime(pos.totalSec);

    if (!this.scrubbing && pos.totalSec > 0) {
      this.scrubberEl.value = String(Math.round((pos.currentSec / pos.totalSec) * 1000));
      syncRangeFill(this.scrubberEl);
    } else if (pos.state === "stopped") {
      this.scrubberEl.value = "0";
      syncRangeFill(this.scrubberEl);
    }

    if (pos.activeMeasurePlayIndex !== prevMeasure || pos.activeSlotIndex !== prevSlot) {
      this.highlightPlayingBarInDom(pos.activeMeasurePlayIndex, pos.activeSlotIndex);
    }
  }

  private highlightPlayingBarInDom(playIndex: number, slotIndex: number): void {
    let activeMeasureId: string | null = null;
    for (const bar of this.timelineEl.querySelectorAll<HTMLButtonElement>(".tl-bar")) {
      const idx = Number(bar.dataset.playIndex);
      const isActive = idx === playIndex;
      bar.classList.toggle("playing", isActive);
      const spans = bar.querySelectorAll<HTMLSpanElement>(".tl-bar-chords span");
      spans.forEach((sp, sIdx) => {
        sp.classList.toggle("tl-bar-slot-active", isActive && sIdx === slotIndex);
      });
      if (isActive) {
        activeMeasureId = bar.dataset.measureId ?? null;
        bar.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    this.bridge.onActiveMeasureChanged?.(activeMeasureId, slotIndex);
  }

  private showExportStatus(msg: string, kind: "ok" | "warn" | "err"): void {
    this.expStatusEl.textContent = msg;
    this.expStatusEl.className = `status-banner ${kind}`;
  }

  private setExportProgress(percent: number | null, indeterminate = false): void {
    if (percent === null) {
      this.expProgressWrap.classList.add("hidden");
      this.expProgressFill.classList.remove("indeterminate");
      this.expProgressFill.style.width = "0%";
      return;
    }
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    this.expProgressWrap.classList.remove("hidden");
    this.expProgressFill.classList.toggle("indeterminate", indeterminate);
    this.expProgressFill.style.width = `${clamped}%`;
    this.expProgressPct.textContent = `${clamped}%`;
  }

  private async handleExportAudio(): Promise<void> {
    if (this.sourceMeasures.length === 0 || this.busyExport) return;
    this.busyExport = true;
    this.btnExport.disabled = true;

    const a = this.getAudio();
    const fmt = a.export.format;
    const baseName = this.getEffectiveExportBaseName();

    // Open the native OS "Save As" dialog IMMEDIATELY on click while user gesture activation is active
    // (before rendering/encoding starts), so users always pick filename & path and can cancel instantly.
    const pick = await promptAudioSaveHandle(baseName, fmt);
    if (pick.status === "cancelled") {
      this.setExportProgress(null);
      this.showExportStatus(t("audio.status.exportCancelled"), "warn");
      this.busyExport = false;
      this.btnExport.disabled = this.sourceMeasures.length === 0;
      return;
    }

    const exportScore = compileAudioScore(this.sourceMeasures, a, this.overrides, {
      includeMetronome: a.export.includeMetronome,
      includeCountIn: a.countIn,
      repeatSongCount: a.export.repeatSongCount,
    });

    const paintFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 16));

    try {
      let bytes: Uint8Array;
      const t0 = performance.now();

      if (fmt === "midi") {
        this.setExportProgress(50, true);
        this.showExportStatus(t("audio.status.exportingMidi"), "warn");
        await paintFrame();
        bytes = encodeScoreToMidi(exportScore);
        this.setExportProgress(100, false);
      } else {
        this.setExportProgress(4, true);
        this.showExportStatus(t("audio.status.rendering"), "warn");
        await paintFrame();

        const renderStartPct = 15;
        const renderSpanPct = fmt === "mp3" ? 40 : 72;

        const pcm = await renderScoreToStereoPcm(
          exportScore,
          a,
          this.sampleLoader,
          (prog) => {
            const pct =
              prog.totalFiles > 0 ? 4 + Math.round((prog.loadedFiles / prog.totalFiles) * 11) : 10;
            this.setExportProgress(pct, false);
            this.showExportStatus(
              t("audio.status.loadingSamples", {
                loaded: prog.loadedFiles,
                total: prog.totalFiles,
              }),
              "warn"
            );
          },
          (renderFrac) => {
            const pct = renderStartPct + Math.round(renderFrac * renderSpanPct);
            const rPct = Math.round(renderFrac * 100);
            this.setExportProgress(pct, false);
            this.showExportStatus(`${t("audio.status.rendering")} ${rPct}%`, "warn");
          }
        );

        if (fmt === "wav") {
          this.setExportProgress(90, true);
          this.showExportStatus(t("audio.status.encodingWav"), "warn");
          await paintFrame();
          bytes = encodeStereoWav(pcm.left, pcm.right, pcm.sampleRate, a.export.wavBitDepth);
          this.setExportProgress(100, false);
        } else {
          this.setExportProgress(55, false);
          this.showExportStatus(`${t("audio.status.encodingMp3")} 0%`, "warn");
          await paintFrame();
          bytes = await encodeStereoMp3(
            pcm.left,
            pcm.right,
            pcm.sampleRate as Mp3SampleRateValue,
            a.export.mp3Bitrate,
            (frac) => {
              const mp3Pct = Math.round(frac * 100);
              this.setExportProgress(55 + Math.round(frac * 43), false);
              this.showExportStatus(`${t("audio.status.encodingMp3")} ${mp3Pct}%`, "warn");
            }
          );
          this.setExportProgress(100, false);
        }
      }

      const saved = await writeAudioToHandleOrDownload(
        bytes,
        pick.status === "picked" ? pick.handle : null,
        baseName,
        fmt
      );
      const ms = Math.round(performance.now() - t0);
      this.setExportProgress(null);
      if (saved.outcome === "cancelled") {
        this.showExportStatus(t("audio.status.exportCancelled"), "warn");
      } else {
        const kb = Math.max(1, Math.round(bytes.byteLength / 1024));
        this.showExportStatus(
          t("audio.status.exportDone", {
            file: saved.fileName,
            kb,
            ms,
          }),
          "ok"
        );
      }
    } catch (err) {
      this.setExportProgress(null);
      this.showExportStatus(
        t("audio.status.exportErr", {
          err: err instanceof Error ? err.message : String(err),
        }),
        "err"
      );
    } finally {
      this.busyExport = false;
      this.btnExport.disabled = this.sourceMeasures.length === 0;
    }
  }

  private handleTapTempo(): void {
    const now = performance.now();
    if (this.tapTimes.length > 0 && now - this.tapTimes[this.tapTimes.length - 1] > 2000) {
      this.tapTimes = [];
    }
    this.tapTimes.push(now);
    if (this.tapTimes.length > 6) this.tapTimes.shift();

    if (this.tapTimes.length >= 2) {
      let totalInterval = 0;
      for (let i = 1; i < this.tapTimes.length; i++) {
        totalInterval += this.tapTimes[i] - this.tapTimes[i - 1];
      }
      const avgMs = totalInterval / (this.tapTimes.length - 1);
      const bpm = Math.max(30, Math.min(240, Math.round(60000 / avgMs)));
      this.applyToTargetMeasures(
        (ov) => {
          ov.bpm = bpm;
        },
        (d) => {
          d.bpm = bpm;
        }
      );
    }
  }

  private bindEvents(): void {
    this.scopeEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.scope = this.scopeEl.value === "sheet" ? "sheet" : "selection";
      }, false);
      void this.refreshScoreFromSource();
    });

    this.btnRefresh.addEventListener("click", () => {
      void this.refreshScoreFromSource();
    });

    // Timeline selection toolbar
    this.btnTlMulti?.addEventListener("click", () => {
      this.multiSelectMode = !this.multiSelectMode;
      this.btnTlMulti?.classList.toggle("active", this.multiSelectMode);
      this.btnTlMulti?.setAttribute("aria-pressed", String(this.multiSelectMode));
    });

    this.btnTlSelectAll.addEventListener("click", () => {
      this.selectedMeasureIds.clear();
      this.populateStaticDropdowns();
      this.syncSettingsToUi();
      this.renderTimeline();
    });

    this.btnTlResetSel.addEventListener("click", () => {
      const targets = this.getTargetMeasures();
      for (const m of targets) {
        delete this.overrides[m.id];
      }
      void persistAudioOverrides(this.overrides);
      this.populateStaticDropdowns();
      this.syncSettingsToUi();
      this.recompileAndRender();
    });

    // Transport buttons
    this.btnPlay.addEventListener("click", () => {
      if (!this.compiledScore || this.compiledScore.measures.length === 0) return;
      if (this.player.getState() === "playing") {
        this.player.pause();
      } else {
        void this.player.play(this.compiledScore, this.getAudio());
      }
    });

    this.btnStop.addEventListener("click", () => this.player.stop());

    this.btnRestart.addEventListener("click", () => {
      if (!this.compiledScore) return;
      void this.player.play(this.compiledScore, this.getAudio(), 0);
    });

    this.btnLoop.addEventListener("click", () => {
      this.mutateAudio((d) => {
        d.loop = !d.loop;
      }, false);
      this.player.setLoop(this.getAudio().loop);
    });

    this.btnMetro.addEventListener("click", () => {
      this.mutateAudio((d) => {
        d.metronome = !d.metronome;
      });
    });

    this.btnCountIn.addEventListener("click", () => {
      this.mutateAudio((d) => {
        d.countIn = !d.countIn;
      });
    });

    this.scrubberEl.addEventListener("input", () => {
      this.scrubbing = true;
      if (this.compiledScore) {
        const target = (Number(this.scrubberEl.value) / 1000) * this.compiledScore.totalDurationSec;
        this.timeCurEl.textContent = formatTime(target);
      }
    });

    this.scrubberEl.addEventListener("change", () => {
      this.scrubbing = false;
      if (!this.compiledScore) return;
      const target = (Number(this.scrubberEl.value) / 1000) * this.compiledScore.totalDurationSec;
      void this.player.seekToSec(target, this.compiledScore, this.getAudio());
    });

    // Tempo & Meter — Applied per-cell to the current target selection
    this.bpmInput.addEventListener("change", () => {
      const v = Math.max(30, Math.min(240, Math.round(Number(this.bpmInput.value) || 100)));
      this.applyToTargetMeasures(
        (ov) => {
          ov.bpm = v;
        },
        (d) => {
          d.bpm = v;
        }
      );
    });
    this.bpmSlider.addEventListener("input", () => {
      const v = Number(this.bpmSlider.value);
      this.bpmInput.value = String(v);
    });
    this.bpmSlider.addEventListener("change", () => {
      const v = Number(this.bpmSlider.value);
      this.applyToTargetMeasures(
        (ov) => {
          ov.bpm = v;
        },
        (d) => {
          d.bpm = v;
        }
      );
    });
    this.btnTap.addEventListener("click", () => this.handleTapTempo());

    this.tsPresetEl.addEventListener("change", () => {
      const val = this.tsPresetEl.value;
      if (val === "custom") {
        this.tsCustomRow.classList.remove("hidden");
        return;
      }
      const [nStr, dStr] = val.split("/");
      this.applyTimeSignatureToTargets({
        numerator: Number(nStr),
        denominator: Number(dStr) as TimeSignatureDenominator,
      });
    });

    const onCustomTsChange = () => {
      const num = Math.max(1, Math.min(16, Math.round(Number(this.tsNumEl.value) || 4)));
      const den = Number(this.tsDenEl.value) as TimeSignatureDenominator;
      this.applyTimeSignatureToTargets({ numerator: num, denominator: den });
    };
    this.tsNumEl.addEventListener("change", onCustomTsChange);
    this.tsDenEl.addEventListener("change", onCustomTsChange);

    this.tempoUnitEl.addEventListener("change", () => {
      const unit = this.tempoUnitEl.value as TempoUnit;
      this.applyToTargetMeasures(
        (ov) => {
          ov.tempoUnit = unit;
        },
        (d) => {
          d.tempoUnit = unit;
        }
      );
    });

    // Integrated Multi-Chord Duration Split inside Tempo & Meter card
    this.btnDurEqual.addEventListener("click", () => {
      this.applyToTargetMeasures((ov) => {
        delete ov.durationMode;
        delete ov.chordBeats;
      });
    });

    this.btnDurCustom.addEventListener("click", () => {
      const base = this.getAudio();
      this.applyToTargetMeasures((ov, m) => {
        if (m.slots.length < 2) return;
        const ts = resolveEffectiveMeasureSettings(base, ov).timeSignature;
        ov.durationMode = "custom";
        if (!ov.chordBeats || ov.chordBeats.length !== m.slots.length) {
          ov.chordBeats = m.slots.map(() => Number((ts.numerator / m.slots.length).toFixed(2)));
        }
      });
    });

    this.respectFormEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.respectFormMarks = this.respectFormEl.checked;
      });
    });

    // Family switcher (for mixed guitar + piano sheets)
    this.btnFamFretted.addEventListener("click", () => {
      this.activeFamilyTab = "fretted";
      this.syncSettingsToUi();
    });
    this.btnFamPiano.addEventListener("click", () => {
      this.activeFamilyTab = "piano";
      this.syncSettingsToUi();
    });

    // Fretted mode buttons & options — Applied per-cell to the current target selection
    for (const btn of this.frettedModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.addEventListener("click", () => {
        this.closePresetInline();
        const mode = btn.dataset.mode as FrettedPlayMode;
        this.applyFrettedToTargets(
          (fr) => {
            fr.mode = mode;
          },
          (fr) => {
            fr.mode = mode;
          }
        );
      });
    }

    this.frSingleRepMode.addEventListener("change", () => {
      const rm = this.frSingleRepMode.value as RepeatPlayMode;
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "single_strum";
          fr.singleStrumRepeatMode = rm;
        },
        (fr) => {
          fr.singleStrumRepeatMode = rm;
        }
      );
    });
    this.frSingleRepDur.addEventListener("change", () => {
      const dur = this.frSingleRepDur.value as MusicalDurationId;
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "single_strum";
          fr.singleStrumRepeatMode = "repeat";
          fr.singleStrumRepeatDuration = dur;
        },
        (fr) => {
          fr.singleStrumRepeatDuration = dur;
        }
      );
    });
    this.frSingleDir.addEventListener("change", () => {
      const dir = this.frSingleDir.value === "up" ? "up" : "down";
      this.applyFrettedToTargets(
        (fr) => {
          fr.singleStrumDirection = dir;
        },
        (fr) => {
          fr.singleStrumDirection = dir;
        }
      );
    });
    this.frSpread.addEventListener("input", () => {
      this.frSpreadVal.textContent = this.frSpread.value;
    });
    this.frSpread.addEventListener("change", () => {
      const ms = Number(this.frSpread.value);
      this.applyFrettedToTargets(
        (fr) => {
          fr.strumSpreadMs = ms;
        },
        (fr) => {
          fr.strumSpreadMs = ms;
        }
      );
    });

    this.frArpRepMode.addEventListener("change", () => {
      const rm = this.frArpRepMode.value as RepeatPlayMode;
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "opening_arpeggio";
          fr.arpeggioRepeatMode = rm;
        },
        (fr) => {
          fr.arpeggioRepeatMode = rm;
        }
      );
    });
    this.frArpRepDur.addEventListener("change", () => {
      const dur = this.frArpRepDur.value as MusicalDurationId;
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "opening_arpeggio";
          fr.arpeggioRepeatMode = "repeat";
          fr.arpeggioRepeatDuration = dur;
        },
        (fr) => {
          fr.arpeggioRepeatDuration = dur;
        }
      );
    });
    this.frArpDir.addEventListener("change", () => {
      const dir = this.frArpDir.value as "up" | "down" | "up_down";
      this.applyFrettedToTargets(
        (fr) => {
          fr.arpeggioDirection = dir;
        },
        (fr) => {
          fr.arpeggioDirection = dir;
        }
      );
    });
    this.frArpSpeedMode.addEventListener("change", () => {
      const sm = this.frArpSpeedMode.value === "rhythmic" ? "rhythmic" : "ms";
      this.applyFrettedToTargets(
        (fr) => {
          fr.arpeggioSpeedMode = sm;
        },
        (fr) => {
          fr.arpeggioSpeedMode = sm;
        }
      );
    });
    this.frArpMs.addEventListener("input", () => {
      this.frArpMsVal.textContent = this.frArpMs.value;
    });
    this.frArpMs.addEventListener("change", () => {
      const ms = Number(this.frArpMs.value);
      this.applyFrettedToTargets(
        (fr) => {
          fr.arpeggioStepMs = ms;
        },
        (fr) => {
          fr.arpeggioStepMs = ms;
        }
      );
    });
    this.frArpRhythm.addEventListener("change", () => {
      const r = this.frArpRhythm.value as ArpeggioRhythm;
      this.applyFrettedToTargets(
        (fr) => {
          fr.arpeggioRhythm = r;
        },
        (fr) => {
          fr.arpeggioRhythm = r;
        }
      );
    });

    this.strumPresetEl.addEventListener("change", () => {
      const id = this.strumPresetEl.value;
      if (id === DRAFT_OPTION_VALUE) return;
      this.closePresetInline();
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "strum_pattern";
          fr.activeStrumPatternId = id;
          delete fr.inlineStrumPattern;
        },
        (fr) => {
          fr.activeStrumPatternId = id;
          delete fr.inlineStrumPattern;
        }
      );
    });
    this.btnStrumSave.addEventListener("click", () => this.openPresetInline("strum", "save"));
    this.btnStrumRename.addEventListener("click", () => this.openPresetInline("strum", "rename"));
    this.btnStrumDelete.addEventListener("click", () => this.openPresetInline("strum", "delete"));
    this.strumSubdivEl.addEventListener("change", () => {
      const state = this.getLeadPatternState("strum");
      const subdiv = Number(this.strumSubdivEl.value) === 16 ? 16 : 8;
      const cur = state.workingPattern as StrumPattern;
      const nextSteps = fitStrumStepsToMeasure(
        { ...cur, subdivision: subdiv },
        state.timeSignature
      );
      this.saveCustomStrumSteps(nextSteps, subdiv, state.timeSignature);
    });
    this.btnStrumReset.addEventListener("click", () => {
      this.closePresetInline();
      const lead = this.getLeadEffective();
      const best = pickBestStrumPresetForMeter(lead.timeSignature);
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "strum_pattern";
          fr.activeStrumPatternId = best.id;
          delete fr.inlineStrumPattern;
          delete fr.customStrumPatterns;
        },
        (fr) => {
          fr.activeStrumPatternId = best.id;
          delete fr.inlineStrumPattern;
        }
      );
    });

    this.pickPresetEl.addEventListener("change", () => {
      const id = this.pickPresetEl.value;
      if (id === DRAFT_OPTION_VALUE) return;
      this.closePresetInline();
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "fingerpick_pattern";
          fr.activeFingerpickPatternId = id;
          delete fr.inlineFingerpickPattern;
        },
        (fr) => {
          fr.activeFingerpickPatternId = id;
          delete fr.inlineFingerpickPattern;
        }
      );
    });
    this.btnPickSave.addEventListener("click", () => this.openPresetInline("pick", "save"));
    this.btnPickRename.addEventListener("click", () => this.openPresetInline("pick", "rename"));
    this.btnPickDelete.addEventListener("click", () => this.openPresetInline("pick", "delete"));
    this.pickSubdivEl.addEventListener("change", () => {
      const state = this.getLeadPatternState("pick");
      const subRaw = Number(this.pickSubdivEl.value);
      const subdiv: 8 | 12 | 16 = subRaw === 16 ? 16 : subRaw === 12 ? 12 : 8;
      const cur = state.workingPattern as FingerpickPattern;
      const nextSteps = fitFingerpickStepsToMeasure(
        { ...cur, subdivision: subdiv },
        state.timeSignature
      );
      this.saveCustomFingerpickSteps(nextSteps, subdiv, state.timeSignature);
    });
    this.btnPickReset.addEventListener("click", () => {
      this.closePresetInline();
      const lead = this.getLeadEffective();
      const best = pickBestFingerpickPresetForMeter(lead.timeSignature);
      this.applyFrettedToTargets(
        (fr) => {
          fr.mode = "fingerpick_pattern";
          fr.activeFingerpickPatternId = best.id;
          delete fr.inlineFingerpickPattern;
          delete fr.customFingerpickPatterns;
        },
        (fr) => {
          fr.activeFingerpickPatternId = best.id;
          delete fr.inlineFingerpickPattern;
        }
      );
    });

    this.frAlignEl.addEventListener("change", () => {
      const align = this.frAlignEl.value === "chord" ? "chord" : "measure";
      this.applyFrettedToTargets(
        (fr) => {
          fr.patternAlignment = align;
        },
        (fr) => {
          fr.patternAlignment = align;
        }
      );
    });
    this.frAttackChangeEl.addEventListener("change", () => {
      const checked = this.frAttackChangeEl.checked;
      this.applyFrettedToTargets(
        (fr) => {
          fr.attackOnChordChange = checked;
        },
        (fr) => {
          fr.attackOnChordChange = checked;
        }
      );
    });

    // Piano mode buttons & options — Applied per-cell to the current target selection
    for (const btn of this.pianoModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.addEventListener("click", () => {
        this.closePresetInline();
        const mode = btn.dataset.mode as PianoPlayMode;
        this.applyPianoToTargets(
          (pn) => {
            pn.mode = mode;
          },
          (pn) => {
            pn.mode = mode;
          }
        );
      });
    }
    this.pnRepeatMode.addEventListener("change", () => {
      const rm = this.pnRepeatMode.value as RepeatPlayMode;
      this.applyPianoToTargets(
        (pn) => {
          pn.repeatMode = rm;
        },
        (pn) => {
          pn.repeatMode = rm;
        }
      );
    });
    this.pnRepeatDur.addEventListener("change", () => {
      const dur = this.pnRepeatDur.value as MusicalDurationId;
      this.applyPianoToTargets(
        (pn) => {
          pn.repeatMode = "repeat";
          pn.repeatDuration = dur;
        },
        (pn) => {
          pn.repeatDuration = dur;
        }
      );
    });
    this.pnArpDir.addEventListener("change", () => {
      const dir = this.pnArpDir.value as ArpeggioDirection;
      this.applyPianoToTargets(
        (pn) => {
          pn.arpeggioDirection = dir;
        },
        (pn) => {
          pn.arpeggioDirection = dir;
        }
      );
    });
    this.pnArpSpeedMode.addEventListener("change", () => {
      const sm = this.pnArpSpeedMode.value === "rhythmic" ? "rhythmic" : "ms";
      this.applyPianoToTargets(
        (pn) => {
          pn.arpeggioSpeedMode = sm;
        },
        (pn) => {
          pn.arpeggioSpeedMode = sm;
        }
      );
    });
    this.pnArpMs.addEventListener("input", () => {
      this.pnArpMsVal.textContent = this.pnArpMs.value;
    });
    this.pnArpMs.addEventListener("change", () => {
      const ms = Number(this.pnArpMs.value);
      this.applyPianoToTargets(
        (pn) => {
          pn.arpeggioStepMs = ms;
        },
        (pn) => {
          pn.arpeggioStepMs = ms;
        }
      );
    });
    this.pnArpRhythm.addEventListener("change", () => {
      const r = this.pnArpRhythm.value as ArpeggioRhythm;
      this.applyPianoToTargets(
        (pn) => {
          pn.arpeggioRhythm = r;
        },
        (pn) => {
          pn.arpeggioRhythm = r;
        }
      );
    });
    this.pnBrokenPreset.addEventListener("change", () => {
      const id = this.pnBrokenPreset.value;
      if (id === DRAFT_OPTION_VALUE) return;
      this.closePresetInline();
      this.applyPianoToTargets(
        (pn) => {
          pn.mode = "broken_pattern";
          pn.activeBrokenPatternId = id;
          delete pn.inlineBrokenPattern;
        },
        (pn) => {
          pn.activeBrokenPatternId = id;
          delete pn.inlineBrokenPattern;
        }
      );
    });
    this.btnPnBrokenSave.addEventListener("click", () =>
      this.openPresetInline("piano_broken", "save")
    );
    this.btnPnBrokenRename.addEventListener("click", () =>
      this.openPresetInline("piano_broken", "rename")
    );
    this.btnPnBrokenDelete.addEventListener("click", () =>
      this.openPresetInline("piano_broken", "delete")
    );
    this.pnBrokenSubdiv.addEventListener("change", () => {
      const state = this.getLeadPatternState("piano_broken");
      const subRaw = Number(this.pnBrokenSubdiv.value);
      const subdiv: 8 | 12 | 16 = subRaw === 16 ? 16 : subRaw === 12 ? 12 : 8;
      const cur = state.workingPattern as PianoBrokenPattern;
      const nextSteps = fitPianoBrokenStepsToMeasure(
        { ...cur, subdivision: subdiv },
        state.timeSignature
      );
      this.saveCustomPianoBrokenSteps(nextSteps, subdiv, state.timeSignature);
    });
    this.btnPnBrokenReset.addEventListener("click", () => {
      this.closePresetInline();
      const lead = this.getLeadEffective();
      const best = pickBestPianoBrokenPresetForMeter(lead.timeSignature);
      this.applyPianoToTargets(
        (pn) => {
          pn.mode = "broken_pattern";
          pn.activeBrokenPatternId = best.id;
          delete pn.inlineBrokenPattern;
          delete pn.customBrokenPatterns;
        },
        (pn) => {
          pn.activeBrokenPatternId = best.id;
          delete pn.inlineBrokenPattern;
        }
      );
    });
    this.pnSustain.addEventListener("change", () => {
      const checked = this.pnSustain.checked;
      this.applyPianoToTargets(
        (pn) => {
          pn.sustainPedal = checked;
        },
        (pn) => {
          pn.sustainPedal = checked;
        }
      );
    });
    this.pnBassOct.addEventListener("change", () => {
      const checked = this.pnBassOct.checked;
      this.applyPianoToTargets(
        (pn) => {
          pn.addBassOctave = checked;
        },
        (pn) => {
          pn.addBassOctave = checked;
        }
      );
    });

    // Sound & Live Sample Rate (global)
    this.timbreEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.timbreOverride = this.timbreEl.value as TimbreSelection;
      });
    });
    this.volEl.addEventListener("input", () => {
      const v = Number(this.volEl.value) / 100;
      this.volValEl.textContent = this.volEl.value;
      this.player.setVolume(v);
    });
    this.volEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.masterVolume = Number(this.volEl.value) / 100;
      }, false);
    });
    this.reverbEl.addEventListener("input", () => {
      const w = Number(this.reverbEl.value) / 100;
      this.reverbValEl.textContent = this.reverbEl.value;
      this.player.setReverb(w);
    });
    this.reverbEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.reverbWet = Number(this.reverbEl.value) / 100;
      }, false);
    });
    this.swingEl.addEventListener("input", () => {
      this.swingValEl.textContent = this.swingEl.value;
    });
    this.swingEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.swingPercent = Number(this.swingEl.value);
      });
    });
    this.humanEl.addEventListener("input", () => {
      this.humanValEl.textContent = this.humanEl.value;
    });
    this.humanEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.humanizePercent = Number(this.humanEl.value);
      });
    });

    this.liveSrModeEl.addEventListener("change", () => {
      const mode = this.liveSrModeEl.value as LiveSampleRateMode;
      this.mutateAudio((d) => {
        d.liveSampleRateMode = mode;
      }, false);
      const wasPlaying = this.player.getState() === "playing";
      const curSec = this.player.getCurrentTimeSec();
      void this.player.disposeContext().then(() => {
        if (wasPlaying && this.compiledScore) {
          void this.player.play(this.compiledScore, this.getAudio(), curSec);
        } else {
          this.renderLiveContextInfo(null);
        }
      });
    });

    this.liveSrManualEl.addEventListener("change", () => {
      const rate = Number(this.liveSrManualEl.value) as SampleRateValue;
      this.mutateAudio((d) => {
        d.liveManualSampleRate = rate;
      }, false);
      const wasPlaying = this.player.getState() === "playing";
      const curSec = this.player.getCurrentTimeSec();
      void this.player.disposeContext().then(() => {
        if (wasPlaying && this.compiledScore) {
          void this.player.play(this.compiledScore, this.getAudio(), curSec);
        } else {
          this.renderLiveContextInfo(null);
        }
      });
    });

    // Export controls
    this.expFormatEl.addEventListener("change", () => {
      const fmt = this.expFormatEl.value as AudioExportFormat;
      this.mutateAudio((d) => {
        d.export.format = fmt;
        d.export.sampleRate = clampSampleRateForFormat(d.export.sampleRate, fmt);
      }, false);
    });
    this.expSrEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.export.sampleRate = Number(this.expSrEl.value) as SampleRateValue;
      }, false);
    });
    this.expWavBitsEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.export.wavBitDepth = Number(this.expWavBitsEl.value) === 24 ? 24 : 16;
      }, false);
    });
    this.expMp3BrEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.export.mp3Bitrate = Number(this.expMp3BrEl.value) as Mp3BitrateKbps;
      }, false);
    });
    this.expRepeatsEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.export.repeatSongCount = Number(this.expRepeatsEl.value);
      }, false);
    });
    this.expMetroEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.export.includeMetronome = this.expMetroEl.checked;
      }, false);
    });
    this.expCountInEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.countIn = this.expCountInEl.checked;
      });
    });
    this.expFilenameEl.addEventListener("input", () => {
      const val = this.expFilenameEl.value;
      const autoName = this.getAutoExportBaseName();
      this.customExportFileName = val.trim() === "" || val.trim() === autoName ? null : val;
      const hasCustom = this.customExportFileName !== null;
      this.btnExpFilenameReset.classList.toggle("hidden", !hasCustom);
    });
    this.btnExpFilenameReset.addEventListener("click", () => {
      this.customExportFileName = null;
      this.expFilenameEl.value = this.getAutoExportBaseName();
      this.btnExpFilenameReset.classList.add("hidden");
    });

    this.btnExport.addEventListener("click", () => {
      void this.handleExportAudio();
    });
  }
}
