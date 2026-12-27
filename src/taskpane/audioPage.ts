import {
  BUILTIN_FINGERPICK_PATTERNS,
  BUILTIN_PIANO_BROKEN_PATTERNS,
  BUILTIN_STRUM_PATTERNS,
  clampSampleRateForFormat,
  compileAudioScore,
  encodeScoreToMidi,
  encodeStereoMp3,
  encodeStereoWav,
  extractScoreFromSnapshot,
  extractScoreFromTextGrid,
  findFingerpickPatternById,
  findPianoBrokenPatternById,
  findStrumPatternById,
  fitFingerpickStepsToMeasure,
  fitPianoBrokenStepsToMeasure,
  fitStrumStepsToMeasure,
  getQuickSplitPresets,
  isCompoundMeter,
  LiveAudioPlayer,
  pickBestFingerpickPresetForMeter,
  pickBestPianoBrokenPresetForMeter,
  pickBestStrumPresetForMeter,
  renderScoreToStereoPcm,
  SAMPLE_BANK_CATALOG,
  SampleBankLoader,
  saveAudioBytesToDisk,
  ticksToSeconds,
  type ArpeggioDirection,
  type ArpeggioRhythm,
  type AudioExportFormat,
  type AudioPlaybackSettings,
  type CompiledAudioScore,
  type FingerpickPattern,
  type FrettedPlayMode,
  type LiveAudioContextInfo,
  type LiveSampleRateMode,
  type MeasurePlaybackOverride,
  type Mp3BitrateKbps,
  type Mp3SampleRateValue,
  type MusicalDurationId,
  type PianoBrokenPattern,
  type PianoBrokenTarget,
  type PianoPlayMode,
  type PianoRepeatMode,
  type PlaybackPositionUpdate,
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
import { readRangeSnapshot } from "../excel/rangeReader";
import {
  loadEffectiveAudioOverrides,
  persistAudioOverrides,
  type PluginSettings,
} from "../excel/settingsStore";
import { t } from "../i18n";

export interface AudioPageBridge {
  getSettings: () => PluginSettings;
  updateAudioSettings: (next: AudioPlaybackSettings) => void;
  isExcelHost: () => boolean;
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

const PIANO_BROKEN_ROWS: ReadonlyArray<{ target: PianoBrokenTarget; labelKey?: string; label?: string }> = [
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
  private selectedMeasureId: string | null = null;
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

  // DOM Elements
  private readonly scopeEl = el<HTMLSelectElement>("aud-scope");
  private readonly btnRefresh = el<HTMLButtonElement>("aud-btn-refresh");
  private readonly summaryEl = el<HTMLDivElement>("aud-summary");
  private readonly btnRestart = el<HTMLButtonElement>("aud-btn-restart");
  private readonly btnPlay = el<HTMLButtonElement>("aud-btn-play");
  private readonly playLabelEl = el<HTMLSpanElement>("aud-play-label");
  private readonly btnStop = el<HTMLButtonElement>("aud-btn-stop");
  private readonly btnLoop = el<HTMLButtonElement>("aud-btn-loop");
  private readonly btnMetro = el<HTMLButtonElement>("aud-btn-metro");
  private readonly btnCountIn = el<HTMLButtonElement>("aud-btn-countin");
  private readonly timeCurEl = el<HTMLSpanElement>("aud-time-cur");
  private readonly timeTotEl = el<HTMLSpanElement>("aud-time-tot");
  private readonly scrubberEl = el<HTMLInputElement>("aud-scrubber");
  private readonly statusEl = el<HTMLDivElement>("aud-status");
  private readonly timelineEl = el<HTMLDivElement>("aud-timeline");

  // Tempo & Meter
  private readonly bpmInput = el<HTMLInputElement>("aud-bpm");
  private readonly bpmSlider = el<HTMLInputElement>("aud-bpm-slider");
  private readonly btnTap = el<HTMLButtonElement>("aud-btn-tap");
  private readonly tsPresetEl = el<HTMLSelectElement>("aud-ts-preset");
  private readonly tsCustomRow = el<HTMLDivElement>("aud-ts-custom-row");
  private readonly tsNumEl = el<HTMLInputElement>("aud-ts-num");
  private readonly tsDenEl = el<HTMLSelectElement>("aud-ts-den");
  private readonly tempoUnitRow = el<HTMLLabelElement>("aud-tempo-unit-row");
  private readonly tempoUnitEl = el<HTMLSelectElement>("aud-tempo-unit");
  private readonly respectFormEl = el<HTMLInputElement>("aud-respect-form");

  // Technique family & Fretted controls
  private readonly familySwitchEl = el<HTMLDivElement>("aud-family-switch");
  private readonly btnFamFretted = el<HTMLButtonElement>("aud-fam-fretted");
  private readonly btnFamPiano = el<HTMLButtonElement>("aud-fam-piano");
  private readonly frettedPanelEl = el<HTMLDivElement>("aud-fretted-panel");
  private readonly pianoPanelEl = el<HTMLDivElement>("aud-piano-panel");
  private readonly frettedModesEl = el<HTMLDivElement>("aud-fretted-modes");
  private readonly frSingleOpts = el<HTMLDivElement>("aud-fr-single-opts");
  private readonly frSingleDir = el<HTMLSelectElement>("aud-fr-single-dir");
  private readonly frSpread = el<HTMLInputElement>("aud-fr-spread");
  private readonly frSpreadVal = el<HTMLSpanElement>("aud-fr-spread-val");
  private readonly frArpOpts = el<HTMLDivElement>("aud-fr-arp-opts");
  private readonly frArpDir = el<HTMLSelectElement>("aud-fr-arp-dir");
  private readonly frArpSpeedMode = el<HTMLSelectElement>("aud-fr-arp-speed-mode");
  private readonly frArpMsRow = el<HTMLLabelElement>("aud-fr-arp-ms-row");
  private readonly frArpMs = el<HTMLInputElement>("aud-fr-arp-ms");
  private readonly frArpMsVal = el<HTMLSpanElement>("aud-fr-arp-ms-val");
  private readonly frArpRhythmRow = el<HTMLLabelElement>("aud-fr-arp-rhythm-row");
  private readonly frArpRhythm = el<HTMLSelectElement>("aud-fr-arp-rhythm");
  private readonly frStrumOpts = el<HTMLDivElement>("aud-fr-strum-opts");
  private readonly strumPresetEl = el<HTMLSelectElement>("aud-strum-preset");
  private readonly strumSubdivEl = el<HTMLSelectElement>("aud-strum-subdiv");
  private readonly btnStrumReset = el<HTMLButtonElement>("aud-strum-reset");
  private readonly strumGridEl = el<HTMLDivElement>("aud-strum-grid");
  private readonly frPickOpts = el<HTMLDivElement>("aud-fr-pick-opts");
  private readonly pickPresetEl = el<HTMLSelectElement>("aud-pick-preset");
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
  private readonly pnBrokenSubdiv = el<HTMLSelectElement>("aud-pn-broken-subdiv");
  private readonly btnPnBrokenReset = el<HTMLButtonElement>("aud-pn-broken-reset");
  private readonly pnBrokenMatrix = el<HTMLDivElement>("aud-pn-broken-matrix");
  private readonly pnSustain = el<HTMLInputElement>("aud-pn-sustain");
  private readonly pnBassOct = el<HTMLInputElement>("aud-pn-bass-oct");

  // Per-Cell / Measure Override Editor
  private readonly measureCard = el<HTMLElement>("aud-measure-card");
  private readonly measAddrEl = el<HTMLSpanElement>("aud-meas-addr");
  private readonly measMultiWrap = el<HTMLDivElement>("aud-meas-multi-wrap");
  private readonly btnDurEqual = el<HTMLButtonElement>("aud-dur-equal");
  private readonly btnDurCustom = el<HTMLButtonElement>("aud-dur-custom");
  private readonly durCustomPanel = el<HTMLDivElement>("aud-dur-custom-panel");
  private readonly durPresetsEl = el<HTMLDivElement>("aud-dur-presets");
  private readonly durSlotsEl = el<HTMLDivElement>("aud-dur-slots");
  private readonly durBarEl = el<HTMLDivElement>("aud-dur-bar");
  private readonly durSumEl = el<HTMLDivElement>("aud-dur-sum");
  private readonly measTsOverrideEl = el<HTMLInputElement>("aud-meas-ts-override");
  private readonly measTsRow = el<HTMLDivElement>("aud-meas-ts-row");
  private readonly measTsNumEl = el<HTMLInputElement>("aud-meas-ts-num");
  private readonly measTsDenEl = el<HTMLSelectElement>("aud-meas-ts-den");
  private readonly measSingleHitEl = el<HTMLInputElement>("aud-meas-single-hit");
  private readonly btnMeasReset = el<HTMLButtonElement>("aud-meas-reset");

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
  private readonly btnExport = el<HTMLButtonElement>("aud-btn-export");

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
    this.overrides = await loadEffectiveAudioOverrides();
    this.populateStaticDropdowns();
    this.syncSettingsToUi();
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
      // In standalone browser preview, regenerate demo score with the new active instrument
      void this.refreshScoreFromSource();
    } else if (this.active) {
      this.recompileAndRender();
    }
  }

  onLanguageChanged(): void {
    this.populateStaticDropdowns();
    this.syncSettingsToUi();
    this.renderTimeline();
    this.renderSelectedMeasureEditor();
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

    // 2. Strum presets
    this.populatePatternSelect(
      this.strumPresetEl,
      BUILTIN_STRUM_PATTERNS,
      this.getAudio().fretted.customStrumPatterns,
      this.getAudio().fretted.activeStrumPatternId
    );

    // 3. Fingerpick presets
    this.populatePatternSelect(
      this.pickPresetEl,
      BUILTIN_FINGERPICK_PATTERNS,
      this.getAudio().fretted.customFingerpickPatterns,
      this.getAudio().fretted.activeFingerpickPatternId
    );

    // 4. Piano broken presets
    this.populatePatternSelect(
      this.pnBrokenPreset,
      BUILTIN_PIANO_BROKEN_PATTERNS,
      this.getAudio().piano.customBrokenPatterns,
      this.getAudio().piano.activeBrokenPatternId
    );
  }

  private populatePatternSelect(
    selectEl: HTMLSelectElement,
    builtins: Array<{ id: string; nameKey?: string; customName?: string; timeSignature: TimeSignature }>,
    customs: Array<{ id: string; nameKey?: string; customName?: string; timeSignature: TimeSignature }>,
    selectedId: string
  ): void {
    selectEl.innerHTML = "";
    for (const p of builtins) {
      const o = document.createElement("option");
      o.value = p.id;
      const baseName = p.nameKey ? t(p.nameKey) : p.customName || p.id;
      o.textContent = `${baseName} (${p.timeSignature.numerator}/${p.timeSignature.denominator})`;
      selectEl.appendChild(o);
    }
    for (const c of customs) {
      const o = document.createElement("option");
      o.value = c.id;
      o.textContent = `★ ${c.customName || t("audio.customPattern")} (${c.timeSignature.numerator}/${c.timeSignature.denominator})`;
      selectEl.appendChild(o);
    }
    selectEl.value = selectedId;
  }

  async refreshScoreFromSource(): Promise<void> {
    const pluginSettings = this.bridge.getSettings();
    const audio = pluginSettings.audio;

    try {
      if (this.bridge.isExcelHost() && typeof Excel !== "undefined" && Excel.run) {
        const snapshot = await Excel.run(async (context) => {
          const sheet = context.workbook.worksheets.getActiveWorksheet();
          const range =
            audio.scope === "sheet"
              ? sheet.getUsedRangeOrNullObject(true)
              : context.workbook.getSelectedRange();
          if (audio.scope === "sheet") {
            range.load("isNullObject");
            await context.sync();
            if (range.isNullObject) return null;
          }
          return await readRangeSnapshot(context, range);
        });

        this.sourceMeasures = snapshot
          ? extractScoreFromSnapshot(snapshot, pluginSettings)
          : [];
      } else {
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

    // Preserve selected measure if still present, else pick first multi-chord measure or bar 0
    if (
      !this.selectedMeasureId ||
      !this.sourceMeasures.some((m) => m.id === this.selectedMeasureId)
    ) {
      const firstMulti = this.sourceMeasures.find((m) => m.slots.length > 1);
      this.selectedMeasureId = firstMulti?.id ?? this.sourceMeasures[0]?.id ?? null;
    }

    this.updateActiveFamilyVisibility();
    this.recompileAndRender();
  }

  private updateActiveFamilyVisibility(): void {
    let hasFretted = false;
    let hasPiano = false;
    for (const m of this.sourceMeasures) {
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
    this.renderSelectedMeasureEditor();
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
    this.scopeEl.value = a.scope;
    this.btnLoop.classList.toggle("active", a.loop);
    this.btnMetro.classList.toggle("active", a.metronome);
    this.btnCountIn.classList.toggle("active", a.countIn);

    this.bpmInput.value = String(a.bpm);
    this.bpmSlider.value = String(a.bpm);

    const tsStr = `${a.timeSignature.numerator}/${a.timeSignature.denominator}`;
    if (STANDARD_TS_PRESETS.has(tsStr)) {
      this.tsPresetEl.value = tsStr;
      this.tsCustomRow.classList.add("hidden");
    } else {
      this.tsPresetEl.value = "custom";
      this.tsCustomRow.classList.remove("hidden");
    }
    this.tsNumEl.value = String(a.timeSignature.numerator);
    this.tsDenEl.value = String(a.timeSignature.denominator);

    const compound = isCompoundMeter(a.timeSignature);
    this.tempoUnitRow.classList.toggle("hidden", !compound);
    this.tempoUnitEl.value = compound ? a.tempoUnit : "quarter";
    this.respectFormEl.checked = a.respectFormMarks;

    // Fretted controls
    for (const btn of this.frettedModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.classList.toggle("active", btn.dataset.mode === a.fretted.mode);
    }
    this.frSingleOpts.classList.toggle("hidden", a.fretted.mode !== "single_strum");
    this.frArpOpts.classList.toggle("hidden", a.fretted.mode !== "opening_arpeggio");
    this.frStrumOpts.classList.toggle("hidden", a.fretted.mode !== "strum_pattern");
    this.frPickOpts.classList.toggle("hidden", a.fretted.mode !== "fingerpick_pattern");
    this.frPatternShared.classList.toggle(
      "hidden",
      a.fretted.mode !== "strum_pattern" && a.fretted.mode !== "fingerpick_pattern"
    );

    this.frSingleDir.value = a.fretted.singleStrumDirection;
    this.frSpread.value = String(a.fretted.strumSpreadMs);
    this.frSpreadVal.textContent = String(a.fretted.strumSpreadMs);

    this.frArpDir.value = a.fretted.arpeggioDirection;
    this.frArpSpeedMode.value = a.fretted.arpeggioSpeedMode;
    this.frArpMsRow.classList.toggle("hidden", a.fretted.arpeggioSpeedMode !== "ms");
    this.frArpRhythmRow.classList.toggle("hidden", a.fretted.arpeggioSpeedMode !== "rhythmic");
    this.frArpMs.value = String(a.fretted.arpeggioStepMs);
    this.frArpMsVal.textContent = String(a.fretted.arpeggioStepMs);
    this.frArpRhythm.value = a.fretted.arpeggioRhythm;

    const activeStrum = findStrumPatternById(
      a.fretted.activeStrumPatternId,
      a.fretted.customStrumPatterns
    );
    this.strumPresetEl.value = activeStrum.id;
    this.strumSubdivEl.value = String(activeStrum.subdivision);
    this.renderStrumStepGrid(activeStrum, a.timeSignature);

    const activePick = findFingerpickPatternById(
      a.fretted.activeFingerpickPatternId,
      a.fretted.customFingerpickPatterns
    );
    this.pickPresetEl.value = activePick.id;
    this.pickSubdivEl.value = String(activePick.subdivision);
    this.renderFingerpickMatrix(activePick, a.timeSignature);

    this.frAlignEl.value = a.fretted.patternAlignment;
    this.frAttackChangeEl.checked = a.fretted.attackOnChordChange;

    // Piano controls
    for (const btn of this.pianoModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.classList.toggle("active", btn.dataset.mode === a.piano.mode);
    }
    this.pnRepeatMode.value = a.piano.repeatMode;
    this.pnRepeatDurRow.classList.toggle("hidden", a.piano.repeatMode !== "repeat");
    this.pnRepeatDur.value = a.piano.repeatDuration;

    this.pnArpOpts.classList.toggle("hidden", a.piano.mode !== "arpeggio");
    this.pnBrokenOpts.classList.toggle("hidden", a.piano.mode !== "broken_pattern");
    this.pnArpDir.value = a.piano.arpeggioDirection;
    this.pnArpSpeedMode.value = a.piano.arpeggioSpeedMode;
    this.pnArpMsRow.classList.toggle("hidden", a.piano.arpeggioSpeedMode !== "ms");
    this.pnArpRhythmRow.classList.toggle("hidden", a.piano.arpeggioSpeedMode !== "rhythmic");
    this.pnArpMs.value = String(a.piano.arpeggioStepMs);
    this.pnArpMsVal.textContent = String(a.piano.arpeggioStepMs);
    this.pnArpRhythm.value = a.piano.arpeggioRhythm;

    const activeBroken = findPianoBrokenPatternById(
      a.piano.activeBrokenPatternId,
      a.piano.customBrokenPatterns
    );
    this.pnBrokenPreset.value = activeBroken.id;
    this.pnBrokenSubdiv.value = String(activeBroken.subdivision);
    this.renderPianoBrokenMatrix(activeBroken, a.timeSignature);

    this.pnSustain.checked = a.piano.sustainPedal;
    this.pnBassOct.checked = a.piano.addBassOctave;

    // Sound & Live Sample Rate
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

    // Export controls
    this.expFormatEl.value = a.export.format;
    const isMidi = a.export.format === "midi";
    const isMp3 = a.export.format === "mp3";
    this.expSrRow.classList.toggle("hidden", isMidi);
    this.expWavBitsRow.classList.toggle("hidden", a.export.format !== "wav");
    this.expMp3BrRow.classList.toggle("hidden", !isMp3);

    // Disable 88.2 / 96 kHz options when MP3 is selected (MPEG-1 max is 48 kHz)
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

    this.updateActiveFamilyVisibility();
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
      symSpan.textContent = STRUM_DISPLAY[stroke];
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

  private saveCustomStrumSteps(
    steps: StrumStroke[],
    subdivision: 8 | 16,
    ts: TimeSignature
  ): void {
    const customId = "custom_strum_user";
    const customPat: StrumPattern = {
      id: customId,
      customName: t("audio.customPattern"),
      timeSignature: { ...ts },
      subdivision,
      steps,
      accentSteps: [0],
    };
    this.mutateAudio((draft) => {
      draft.fretted.customStrumPatterns = [
        ...draft.fretted.customStrumPatterns.filter((p) => p.id !== customId),
        customPat,
      ];
      draft.fretted.activeStrumPatternId = customId;
    });
    this.populateStaticDropdowns();
    this.strumPresetEl.value = customId;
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

  private saveCustomFingerpickSteps(
    steps: FingerpickPattern["steps"],
    subdivision: 8 | 12 | 16,
    ts: TimeSignature
  ): void {
    const customId = "custom_pick_user";
    const customPat: FingerpickPattern = {
      id: customId,
      customName: t("audio.customPattern"),
      timeSignature: { ...ts },
      subdivision,
      steps,
    };
    this.mutateAudio((draft) => {
      draft.fretted.customFingerpickPatterns = [
        ...draft.fretted.customFingerpickPatterns.filter((p) => p.id !== customId),
        customPat,
      ];
      draft.fretted.activeFingerpickPatternId = customId;
    });
    this.populateStaticDropdowns();
    this.pickPresetEl.value = customId;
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

  private saveCustomPianoBrokenSteps(
    steps: PianoBrokenPattern["steps"],
    subdivision: 8 | 12 | 16,
    ts: TimeSignature
  ): void {
    const customId = "custom_piano_user";
    const customPat: PianoBrokenPattern = {
      id: customId,
      customName: t("audio.customPattern"),
      timeSignature: { ...ts },
      subdivision,
      steps,
    };
    this.mutateAudio((draft) => {
      draft.piano.customBrokenPatterns = [
        ...draft.piano.customBrokenPatterns.filter((p) => p.id !== customId),
        customPat,
      ];
      draft.piano.activeBrokenPatternId = customId;
    });
    this.populateStaticDropdowns();
    this.pnBrokenPreset.value = customId;
  }

  private renderTimeline(): void {
    this.timelineEl.innerHTML = "";
    if (!this.compiledScore || this.compiledScore.measures.length === 0) {
      this.timelineEl.classList.add("hidden");
      return;
    }
    this.timelineEl.classList.remove("hidden");

    const { measures } = this.compiledScore;
    let lastSection: string | undefined;

    for (const exp of measures) {
      if (exp.measure.sectionTitle && exp.measure.sectionTitle !== lastSection) {
        const secEl = document.createElement("div");
        secEl.className = "tl-section-badge";
        secEl.textContent = exp.measure.sectionTitle;
        this.timelineEl.appendChild(secEl);
        lastSection = exp.measure.sectionTitle;
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tl-bar";
      btn.dataset.playIndex = String(exp.playIndex);
      btn.dataset.measureId = exp.measure.id;
      if (exp.measure.id === this.selectedMeasureId) btn.classList.add("selected");
      if (exp.playIndex === this.lastPosition.activeMeasurePlayIndex) {
        btn.classList.add("playing");
      }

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

      if (this.hasActiveOverride(exp.measure.id)) {
        const dot = document.createElement("span");
        dot.className = "tl-bar-custom-dot";
        dot.title = t("audio.customMeasureDot");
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

      btn.addEventListener("click", () => {
        this.selectedMeasureId = exp.measure.id;
        this.renderTimeline();
        this.renderSelectedMeasureEditor();
        if (this.compiledScore && this.player.getState() === "playing") {
          const sec = ticksToSeconds(
            exp.startTick,
            this.compiledScore.bpm,
            this.compiledScore.tempoUnit
          );
          void this.player.seekToSec(sec, this.compiledScore, this.getAudio());
        }
      });

      btn.addEventListener("dblclick", () => {
        if (!this.compiledScore) return;
        const sec = ticksToSeconds(
          exp.startTick,
          this.compiledScore.bpm,
          this.compiledScore.tempoUnit
        );
        void this.player.play(this.compiledScore, this.getAudio(), sec);
      });

      this.timelineEl.appendChild(btn);
    }
  }

  private hasActiveOverride(measureId: string): boolean {
    const ov = this.overrides[measureId];
    if (!ov) return false;
    return Boolean(
      ov.durationMode === "custom" || ov.timeSignature || ov.singleHitOnly
    );
  }

  private renderSelectedMeasureEditor(): void {
    const measure = this.sourceMeasures.find((m) => m.id === this.selectedMeasureId);
    if (!measure) {
      this.measureCard.classList.add("hidden");
      return;
    }
    this.measureCard.classList.remove("hidden");

    const audio = this.getAudio();
    const ov = this.overrides[measure.id] ?? {};
    const effTs = ov.timeSignature ?? audio.timeSignature;
    const labels = measure.slots.map((s) => s.label).join(" · ");
    this.measAddrEl.textContent = `${measure.cellAddress}: ${labels}`;

    const isMulti = measure.slots.length > 1;
    this.measMultiWrap.classList.toggle("hidden", !isMulti);

    if (isMulti) {
      const isCustom = ov.durationMode === "custom";
      this.btnDurEqual.classList.toggle("active", !isCustom);
      this.btnDurCustom.classList.toggle("active", isCustom);
      this.durCustomPanel.classList.toggle("hidden", !isCustom);

      if (isCustom) {
        const defaultBeats = measure.slots.map(() =>
          Number((effTs.numerator / measure.slots.length).toFixed(2))
        );
        const currentBeats =
          ov.chordBeats && ov.chordBeats.length === measure.slots.length
            ? [...ov.chordBeats]
            : defaultBeats;

        // Quick split presets
        this.durPresetsEl.innerHTML = "";
        for (const preset of getQuickSplitPresets(effTs, measure.slots.length)) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "split-chip";
          chip.textContent = preset.label;
          chip.addEventListener("click", () => {
            this.updateMeasureOverride(measure.id, {
              ...ov,
              durationMode: "custom",
              chordBeats: [...preset.beats],
            });
          });
          this.durPresetsEl.appendChild(chip);
        }

        // Per-slot numeric steppers
        this.durSlotsEl.innerHTML = "";
        this.durBarEl.innerHTML = "";
        const sum = currentBeats.reduce((a, b) => a + b, 0);

        measure.slots.forEach((slot, idx) => {
          const row = document.createElement("div");
          row.className = "dur-slot-row";

          const nameSpan = document.createElement("span");
          nameSpan.className = "dur-slot-name";
          nameSpan.textContent = slot.label;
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
            this.updateMeasureOverride(measure.id, {
              ...ov,
              durationMode: "custom",
              chordBeats: nextBeats,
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
    }

    const hasTsOv = Boolean(ov.timeSignature);
    this.measTsOverrideEl.checked = hasTsOv;
    this.measTsRow.classList.toggle("hidden", !hasTsOv);
    this.measTsNumEl.value = String(effTs.numerator);
    this.measTsDenEl.value = String(effTs.denominator);
    this.measSingleHitEl.checked = Boolean(ov.singleHitOnly);
  }

  private updateMeasureOverride(
    measureId: string,
    next: MeasurePlaybackOverride | null
  ): void {
    if (!next || (!next.durationMode && !next.timeSignature && !next.singleHitOnly)) {
      delete this.overrides[measureId];
    } else {
      this.overrides[measureId] = next;
    }
    void persistAudioOverrides(this.overrides);
    this.recompileAndRender();
  }

  private handlePositionUpdate(pos: PlaybackPositionUpdate): void {
    const prevMeasure = this.lastPosition.activeMeasurePlayIndex;
    const prevSlot = this.lastPosition.activeSlotIndex;
    this.lastPosition = pos;

    if (pos.state === "loading") {
      this.playLabelEl.textContent = t("audio.loading");
    } else if (pos.state === "playing") {
      this.playLabelEl.textContent = t("audio.pause");
      this.btnPlay.firstChild && (this.btnPlay.firstChild.textContent = "⏸ ");
      this.clearAudioStatus();
    } else {
      this.playLabelEl.textContent = t("audio.play");
      this.btnPlay.firstChild && (this.btnPlay.firstChild.textContent = "▶ ");
    }

    this.timeCurEl.textContent = formatTime(pos.currentSec);
    this.timeTotEl.textContent = formatTime(pos.totalSec);

    if (!this.scrubbing && pos.totalSec > 0) {
      this.scrubberEl.value = String(Math.round((pos.currentSec / pos.totalSec) * 1000));
    } else if (pos.state === "stopped") {
      this.scrubberEl.value = "0";
    }

    if (pos.activeMeasurePlayIndex !== prevMeasure || pos.activeSlotIndex !== prevSlot) {
      this.highlightPlayingBarInDom(pos.activeMeasurePlayIndex, pos.activeSlotIndex);
    }
  }

  private highlightPlayingBarInDom(playIndex: number, slotIndex: number): void {
    for (const bar of this.timelineEl.querySelectorAll<HTMLButtonElement>(".tl-bar")) {
      const idx = Number(bar.dataset.playIndex);
      const isActive = idx === playIndex;
      bar.classList.toggle("playing", isActive);
      const spans = bar.querySelectorAll<HTMLSpanElement>(".tl-bar-chords span");
      spans.forEach((sp, sIdx) => {
        sp.classList.toggle("tl-bar-slot-active", isActive && sIdx === slotIndex);
      });
      if (isActive) {
        bar.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }

  private async handleExportAudio(): Promise<void> {
    if (this.sourceMeasures.length === 0 || this.busyExport) return;
    this.busyExport = true;
    this.btnExport.disabled = true;

    const a = this.getAudio();
    const fmt = a.export.format;
    const exportScore = compileAudioScore(this.sourceMeasures, a, this.overrides, {
      includeMetronome: a.export.includeMetronome,
      includeCountIn: false,
      repeatSongCount: a.export.repeatSongCount,
    });

    const baseName = this.sourceMeasures[0]?.sheetName || "chords";

    try {
      let bytes: Uint8Array;
      const t0 = performance.now();

      if (fmt === "midi") {
        this.showAudioStatus(t("audio.status.exportingMidi"), "warn");
        bytes = encodeScoreToMidi(exportScore);
      } else {
        this.showAudioStatus(t("audio.status.rendering"), "warn");
        const pcm = await renderScoreToStereoPcm(
          exportScore,
          a,
          this.sampleLoader,
          (prog) => {
            this.showAudioStatus(
              t("audio.status.loadingSamples", {
                loaded: prog.loadedFiles,
                total: prog.totalFiles,
              }),
              "warn"
            );
          }
        );

        if (fmt === "wav") {
          this.showAudioStatus(t("audio.status.encodingWav"), "warn");
          bytes = encodeStereoWav(pcm.left, pcm.right, pcm.sampleRate, a.export.wavBitDepth);
        } else {
          this.showAudioStatus(t("audio.status.encodingMp3"), "warn");
          bytes = await encodeStereoMp3(
            pcm.left,
            pcm.right,
            pcm.sampleRate as Mp3SampleRateValue,
            a.export.mp3Bitrate
          );
        }
      }

      const saved = await saveAudioBytesToDisk(bytes, baseName, fmt);
      const ms = Math.round(performance.now() - t0);
      if (saved.outcome === "cancelled") {
        this.showAudioStatus(t("audio.status.exportCancelled"), "warn");
      } else {
        const kb = Math.max(1, Math.round(bytes.byteLength / 1024));
        this.showAudioStatus(
          t("audio.status.exportDone", {
            file: saved.fileName,
            kb,
            ms,
          }),
          "ok"
        );
      }
    } catch (err) {
      this.showAudioStatus(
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
      this.mutateAudio((d) => {
        d.bpm = bpm;
      });
    }
  }

  private applyGlobalTimeSignature(nextTs: TimeSignature): void {
    this.mutateAudio((d) => {
      d.timeSignature = nextTs;
      if (!isCompoundMeter(nextTs)) {
        d.tempoUnit = "quarter";
      }
      // Auto-select a matching built-in preset if the user wasn't using a custom edited pattern
      if (!d.fretted.activeStrumPatternId.startsWith("custom_")) {
        d.fretted.activeStrumPatternId = pickBestStrumPresetForMeter(nextTs).id;
      }
      if (!d.fretted.activeFingerpickPatternId.startsWith("custom_")) {
        d.fretted.activeFingerpickPatternId = pickBestFingerpickPresetForMeter(nextTs).id;
      }
      if (!d.piano.activeBrokenPatternId.startsWith("custom_")) {
        d.piano.activeBrokenPatternId = pickBestPianoBrokenPresetForMeter(nextTs).id;
      }
    });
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

    // Tempo & Meter
    this.bpmInput.addEventListener("change", () => {
      const v = Math.max(30, Math.min(240, Math.round(Number(this.bpmInput.value) || 100)));
      this.mutateAudio((d) => {
        d.bpm = v;
      });
    });
    this.bpmSlider.addEventListener("input", () => {
      const v = Number(this.bpmSlider.value);
      this.bpmInput.value = String(v);
    });
    this.bpmSlider.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.bpm = Number(this.bpmSlider.value);
      });
    });
    this.btnTap.addEventListener("click", () => this.handleTapTempo());

    this.tsPresetEl.addEventListener("change", () => {
      const val = this.tsPresetEl.value;
      if (val === "custom") {
        this.tsCustomRow.classList.remove("hidden");
        return;
      }
      const [nStr, dStr] = val.split("/");
      this.applyGlobalTimeSignature({
        numerator: Number(nStr),
        denominator: Number(dStr) as TimeSignatureDenominator,
      });
    });

    const onCustomTsChange = () => {
      const num = Math.max(1, Math.min(16, Math.round(Number(this.tsNumEl.value) || 4)));
      const den = Number(this.tsDenEl.value) as TimeSignatureDenominator;
      this.applyGlobalTimeSignature({ numerator: num, denominator: den });
    };
    this.tsNumEl.addEventListener("change", onCustomTsChange);
    this.tsDenEl.addEventListener("change", onCustomTsChange);

    this.tempoUnitEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.tempoUnit = this.tempoUnitEl.value as TempoUnit;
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
      this.updateActiveFamilyVisibility();
    });
    this.btnFamPiano.addEventListener("click", () => {
      this.activeFamilyTab = "piano";
      this.updateActiveFamilyVisibility();
    });

    // Fretted mode buttons & options
    for (const btn of this.frettedModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode as FrettedPlayMode;
        this.mutateAudio((d) => {
          d.fretted.mode = mode;
        });
      });
    }

    this.frSingleDir.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.singleStrumDirection = this.frSingleDir.value === "up" ? "up" : "down";
      });
    });
    this.frSpread.addEventListener("input", () => {
      this.frSpreadVal.textContent = this.frSpread.value;
    });
    this.frSpread.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.strumSpreadMs = Number(this.frSpread.value);
      });
    });

    this.frArpDir.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.arpeggioDirection = this.frArpDir.value as "up" | "down" | "up_down";
      });
    });
    this.frArpSpeedMode.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.arpeggioSpeedMode =
          this.frArpSpeedMode.value === "rhythmic" ? "rhythmic" : "ms";
      });
    });
    this.frArpMs.addEventListener("input", () => {
      this.frArpMsVal.textContent = this.frArpMs.value;
    });
    this.frArpMs.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.arpeggioStepMs = Number(this.frArpMs.value);
      });
    });
    this.frArpRhythm.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.arpeggioRhythm = this.frArpRhythm.value as ArpeggioRhythm;
      });
    });

    this.strumPresetEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.activeStrumPatternId = this.strumPresetEl.value;
      });
    });
    this.strumSubdivEl.addEventListener("change", () => {
      const subdiv = Number(this.strumSubdivEl.value) === 16 ? 16 : 8;
      const cur = findStrumPatternById(
        this.getAudio().fretted.activeStrumPatternId,
        this.getAudio().fretted.customStrumPatterns
      );
      const nextSteps = fitStrumStepsToMeasure(
        { ...cur, subdivision: subdiv },
        this.getAudio().timeSignature
      );
      this.saveCustomStrumSteps(nextSteps, subdiv, this.getAudio().timeSignature);
    });
    this.btnStrumReset.addEventListener("click", () => {
      const best = pickBestStrumPresetForMeter(this.getAudio().timeSignature);
      this.mutateAudio((d) => {
        d.fretted.activeStrumPatternId = best.id;
      });
    });

    this.pickPresetEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.activeFingerpickPatternId = this.pickPresetEl.value;
      });
    });
    this.pickSubdivEl.addEventListener("change", () => {
      const subRaw = Number(this.pickSubdivEl.value);
      const subdiv: 8 | 12 | 16 = subRaw === 16 ? 16 : subRaw === 12 ? 12 : 8;
      const cur = findFingerpickPatternById(
        this.getAudio().fretted.activeFingerpickPatternId,
        this.getAudio().fretted.customFingerpickPatterns
      );
      const nextSteps = fitFingerpickStepsToMeasure(
        { ...cur, subdivision: subdiv },
        this.getAudio().timeSignature
      );
      this.saveCustomFingerpickSteps(nextSteps, subdiv, this.getAudio().timeSignature);
    });
    this.btnPickReset.addEventListener("click", () => {
      const best = pickBestFingerpickPresetForMeter(this.getAudio().timeSignature);
      this.mutateAudio((d) => {
        d.fretted.activeFingerpickPatternId = best.id;
      });
    });

    this.frAlignEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.patternAlignment = this.frAlignEl.value === "chord" ? "chord" : "measure";
      });
    });
    this.frAttackChangeEl.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.fretted.attackOnChordChange = this.frAttackChangeEl.checked;
      });
    });

    // Piano mode buttons & options
    for (const btn of this.pianoModesEl.querySelectorAll<HTMLButtonElement>(".mode-pill")) {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode as PianoPlayMode;
        this.mutateAudio((d) => {
          d.piano.mode = mode;
        });
      });
    }
    this.pnRepeatMode.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.repeatMode = this.pnRepeatMode.value as PianoRepeatMode;
      });
    });
    this.pnRepeatDur.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.repeatDuration = this.pnRepeatDur.value as MusicalDurationId;
      });
    });
    this.pnArpDir.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.arpeggioDirection = this.pnArpDir.value as ArpeggioDirection;
      });
    });
    this.pnArpSpeedMode.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.arpeggioSpeedMode =
          this.pnArpSpeedMode.value === "rhythmic" ? "rhythmic" : "ms";
      });
    });
    this.pnArpMs.addEventListener("input", () => {
      this.pnArpMsVal.textContent = this.pnArpMs.value;
    });
    this.pnArpMs.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.arpeggioStepMs = Number(this.pnArpMs.value);
      });
    });
    this.pnArpRhythm.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.arpeggioRhythm = this.pnArpRhythm.value as ArpeggioRhythm;
      });
    });
    this.pnBrokenPreset.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.activeBrokenPatternId = this.pnBrokenPreset.value;
      });
    });
    this.pnBrokenSubdiv.addEventListener("change", () => {
      const subRaw = Number(this.pnBrokenSubdiv.value);
      const subdiv: 8 | 12 | 16 = subRaw === 16 ? 16 : subRaw === 12 ? 12 : 8;
      const cur = findPianoBrokenPatternById(
        this.getAudio().piano.activeBrokenPatternId,
        this.getAudio().piano.customBrokenPatterns
      );
      const nextSteps = fitPianoBrokenStepsToMeasure(
        { ...cur, subdivision: subdiv },
        this.getAudio().timeSignature
      );
      this.saveCustomPianoBrokenSteps(nextSteps, subdiv, this.getAudio().timeSignature);
    });
    this.btnPnBrokenReset.addEventListener("click", () => {
      const best = pickBestPianoBrokenPresetForMeter(this.getAudio().timeSignature);
      this.mutateAudio((d) => {
        d.piano.activeBrokenPatternId = best.id;
      });
    });
    this.pnSustain.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.sustainPedal = this.pnSustain.checked;
      });
    });
    this.pnBassOct.addEventListener("change", () => {
      this.mutateAudio((d) => {
        d.piano.addBassOctave = this.pnBassOct.checked;
      });
    });

    // Selected Measure Override controls
    this.btnDurEqual.addEventListener("click", () => {
      if (!this.selectedMeasureId) return;
      const ov = { ...(this.overrides[this.selectedMeasureId] ?? {}) };
      delete ov.durationMode;
      delete ov.chordBeats;
      this.updateMeasureOverride(this.selectedMeasureId, ov);
    });
    this.btnDurCustom.addEventListener("click", () => {
      if (!this.selectedMeasureId) return;
      const m = this.sourceMeasures.find((x) => x.id === this.selectedMeasureId);
      if (!m || m.slots.length < 2) return;
      const ov = { ...(this.overrides[this.selectedMeasureId] ?? {}) };
      const ts = ov.timeSignature ?? this.getAudio().timeSignature;
      ov.durationMode = "custom";
      if (!ov.chordBeats || ov.chordBeats.length !== m.slots.length) {
        ov.chordBeats = m.slots.map(() => Number((ts.numerator / m.slots.length).toFixed(2)));
      }
      this.updateMeasureOverride(this.selectedMeasureId, ov);
    });

    const onMeasTsChange = () => {
      if (!this.selectedMeasureId) return;
      const ov = { ...(this.overrides[this.selectedMeasureId] ?? {}) };
      if (!this.measTsOverrideEl.checked) {
        delete ov.timeSignature;
      } else {
        ov.timeSignature = {
          numerator: Math.max(1, Math.min(16, Math.round(Number(this.measTsNumEl.value) || 4))),
          denominator: Number(this.measTsDenEl.value) as TimeSignatureDenominator,
        };
      }
      this.updateMeasureOverride(this.selectedMeasureId, ov);
    };
    this.measTsOverrideEl.addEventListener("change", onMeasTsChange);
    this.measTsNumEl.addEventListener("change", onMeasTsChange);
    this.measTsDenEl.addEventListener("change", onMeasTsChange);

    this.measSingleHitEl.addEventListener("change", () => {
      if (!this.selectedMeasureId) return;
      const ov = { ...(this.overrides[this.selectedMeasureId] ?? {}) };
      ov.singleHitOnly = this.measSingleHitEl.checked ? true : undefined;
      this.updateMeasureOverride(this.selectedMeasureId, ov);
    });

    this.btnMeasReset.addEventListener("click", () => {
      if (!this.selectedMeasureId) return;
      this.updateMeasureOverride(this.selectedMeasureId, null);
    });

    // Sound & Live Sample Rate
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
      // Recreate AudioContext cleanly on next play or immediately if playing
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

    this.btnExport.addEventListener("click", () => {
      void this.handleExportAudio();
    });
  }
}
