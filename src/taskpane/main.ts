import { hydrateIcons, svgIcon } from "../ui/icons";
import { AudioPageController } from "./audioPage";
import {
  checkForPluginUpdate,
  consumeJustUpdatedNotice,
  getAppVersion,
  triggerSafeAutoReload,
} from "../app/autoUpdater";
import {
  ConversionOrchestrator,
  type ActiveCellInspection,
  type DiagnosticEntry,
} from "../app/conversionOrchestrator";
import {
  ALL_INSTRUMENTS,
  detectTuningId,
  findTuningPreset,
  getDefaultInstrumentConfig,
  getInstrumentProfile,
  midiToScientificName,
  optimizeProgression,
  parseCellText,
  renderCellDiagramsSvg,
  resolveChordVoicings,
  type ActiveInstrumentConfig,
  type ChordDiagramItem,
  type InstrumentId,
  type NotationSystem,
  type RenderConfig,
  type RenderThemeId,
} from "../chords";
import {
  DEFAULT_PLUGIN_SETTINGS,
  loadEffectiveSettings,
  persistSettings,
  type OutputModePreference,
  type PluginSettings,
} from "../excel/settingsStore";
import {
  applyDomTranslations,
  getActiveLanguageCode,
  getLanguageSpec,
  populateLanguageSelect,
  resolveLanguagePreference,
  setActiveLanguage,
  t,
  type LanguageSourceMode,
} from "../i18n";
import {
  generateVectorPdf,
  readPdfSheetSnapshot,
  readPdfStudioSnapshots,
  savePdfBlobToDisk,
  type PdfBorderMode,
  type PdfExportOptions,
  type PdfExportScope,
  type PdfThemeOption,
} from "../pdf";

const PDF_STUDIO_PAYLOAD_KEY = "excel-chord-diagrams:pdf-studio-payload:v1";
const PDF_STUDIO_CAPTURE_KEY = "excel-chord-diagrams:pdf-studio-capture:v1";

const orchestrator = new ConversionOrchestrator();
let settings: PluginSettings = {
  ...DEFAULT_PLUGIN_SETTINGS,
  instrument: {
    ...DEFAULT_PLUGIN_SETTINGS.instrument,
    tuningMidi: [...DEFAULT_PLUGIN_SETTINGS.instrument.tuningMidi],
  },
  renderConfig: { ...DEFAULT_PLUGIN_SETTINGS.renderConfig },
  pdfOptions: {
    ...DEFAULT_PLUGIN_SETTINGS.pdfOptions,
    paper: {
      ...DEFAULT_PLUGIN_SETTINGS.pdfOptions.paper,
      combined: { ...DEFAULT_PLUGIN_SETTINGS.pdfOptions.paper.combined },
    },
    margins: { ...DEFAULT_PLUGIN_SETTINGS.pdfOptions.margins },
  },
  language: { ...DEFAULT_PLUGIN_SETTINGS.language },
};

let isExcelHost = false;
let currentInspection: ActiveCellInspection | null = null;
let inspectorChordIdx = 0;
let inspectorDraftIndices: number[] = [];
let inspectorDraftPins: Record<number, number> = {};
let selectionDebounceTimer: number | undefined;
let activeSheetHandlerRegistered: string | null = null;
let pendingUpdateVersion: string | null = null;

const tabDiagramsBtn = document.getElementById("tab-diagrams") as HTMLButtonElement;
const tabAudioBtn = document.getElementById("tab-audio") as HTMLButtonElement;
const pageDiagramsEl = document.getElementById("page-diagrams")!;
const pageAudioEl = document.getElementById("page-audio")!;

const audioPage = new AudioPageController({
  getSettings: () => settings,
  updateAudioSettings: (nextAudio) => {
    settings = { ...settings, audio: nextAudio };
    void persistSettings(settings);
  },
  isExcelHost: () => isExcelHost,
});

function switchActivePage(target: "diagrams" | "audio"): void {
  const isAudio = target === "audio";
  tabDiagramsBtn.classList.toggle("active", !isAudio);
  tabDiagramsBtn.setAttribute("aria-selected", String(!isAudio));
  tabAudioBtn.classList.toggle("active", isAudio);
  tabAudioBtn.setAttribute("aria-selected", String(isAudio));
  pageDiagramsEl.classList.toggle("hidden", isAudio);
  pageAudioEl.classList.toggle("hidden", !isAudio);

  if (isAudio) {
    void audioPage.onTabActivated();
  } else {
    audioPage.onTabDeactivated();
  }
}

tabDiagramsBtn.addEventListener("click", () => switchActivePage("diagrams"));
tabAudioBtn.addEventListener("click", () => switchActivePage("audio"));

// DOM references
const hostBadgeEl = document.getElementById("host-badge")!;
const versionPillEl = document.getElementById("version-pill")!;
const settingsVersionEl = document.getElementById("settings-version")!;
const updateBannerEl = document.getElementById("update-banner")!;
const updateBannerTextEl = document.getElementById("update-banner-text")!;
const btnApplyUpdate = document.getElementById("btn-apply-update") as HTMLButtonElement;
const linkDownloadInstaller = document.getElementById("link-download-installer") as HTMLAnchorElement;

const langPromptCardEl = document.getElementById("lang-prompt-card")!;
const langPromptButtonsEl = document.getElementById("lang-prompt-buttons")!;

const btnConvert = document.getElementById("btn-convert") as HTMLButtonElement;
const btnRevert = document.getElementById("btn-revert") as HTMLButtonElement;
const btnUndo = document.getElementById("btn-undo") as HTMLButtonElement;
const btnPdfStudio = document.getElementById("btn-pdf-studio") as HTMLButtonElement;
const btnExportPdf = document.getElementById("btn-export-pdf") as HTMLButtonElement;
const undoCountEl = document.getElementById("undo-count")!;
const statusBannerEl = document.getElementById("status-banner")!;
const diagCardEl = document.getElementById("diagnostics-card")!;
const diagCountEl = document.getElementById("diag-count")!;
const diagListEl = document.getElementById("diag-list")!;

// Instrument & Tuning controls
const optInstrument = document.getElementById("opt-instrument") as HTMLSelectElement;
const tuningPresetRowEl = document.getElementById("tuning-preset-row")!;
const optTuningPreset = document.getElementById("opt-tuning-preset") as HTMLSelectElement;
const customTuningWrapEl = document.getElementById("custom-tuning-wrap")!;
const stringTunersEl = document.getElementById("string-tuners")!;
const btnTuneDown = document.getElementById("btn-tune-down") as HTMLButtonElement;
const btnTuneUp = document.getElementById("btn-tune-up") as HTMLButtonElement;
const btnTuneReset = document.getElementById("btn-tune-reset") as HTMLButtonElement;

// Inspector controls
const inspectorAddrEl = document.getElementById("inspector-addr")!;
const inspectorEmptyEl = document.getElementById("inspector-empty")!;
const inspectorBodyEl = document.getElementById("inspector-body")!;
const inspectorSvgEl = document.getElementById("inspector-svg")!;
const chordChipsEl = document.getElementById("chord-chips")!;
const voicingLabelEl = document.getElementById("voicing-label")!;
const btnVoicingPrev = document.getElementById("btn-voicing-prev") as HTMLButtonElement;
const btnVoicingNext = document.getElementById("btn-voicing-next") as HTMLButtonElement;
const btnApplyVoicing = document.getElementById("btn-apply-voicing") as HTMLButtonElement;

// Language & Auto-Update controls
const optLangSource = document.getElementById("opt-lang-source") as HTMLSelectElement;
const langManualRowEl = document.getElementById("lang-manual-row")!;
const optLangManual = document.getElementById("opt-lang-manual") as HTMLSelectElement;
const optAutoUpdate = document.getElementById("opt-auto-update") as HTMLInputElement;
const btnCheckUpdates = document.getElementById("btn-check-updates") as HTMLButtonElement;

// Setting controls
const optOptimize = document.getElementById("opt-optimize") as HTMLInputElement;
const optAcrossCells = document.getElementById("opt-across-cells") as HTMLInputElement;
const optNotation = document.getElementById("opt-notation") as HTMLSelectElement;
const optThumbSixth = document.getElementById("opt-thumb-sixth") as HTMLInputElement;
const optLefthand = document.getElementById("opt-lefthand") as HTMLInputElement;
const optFlats = document.getElementById("opt-flats") as HTMLInputElement;
const optTheme = document.getElementById("opt-theme") as HTMLSelectElement;
const optTuningLabels = document.getElementById("opt-tuning-labels") as HTMLSelectElement;
const optDpr = document.getElementById("opt-dpr") as HTMLSelectElement;
const optFingers = document.getElementById("opt-fingers") as HTMLInputElement;
const optNotes = document.getElementById("opt-notes") as HTMLInputElement;
const optRoot = document.getElementById("opt-root") as HTMLInputElement;
const optAutoResize = document.getElementById("opt-autoresize") as HTMLInputElement;
const optRowHeight = document.getElementById("opt-rowheight") as HTMLInputElement;
const optOutputMode = document.getElementById("opt-output-mode") as HTMLSelectElement;
const optPdfScope = document.getElementById("opt-pdf-scope") as HTMLSelectElement;
const optPdfPage = document.getElementById("opt-pdf-page") as HTMLSelectElement;
const optPdfBorders = document.getElementById("opt-pdf-borders") as HTMLSelectElement;
const optPdfTheme = document.getElementById("opt-pdf-theme") as HTMLSelectElement;

function getLocaleEnv() {
  const osLocale =
    (typeof navigator !== "undefined" && (navigator.languages?.[0] || navigator.language)) ||
    undefined;
  const excelLocale =
    typeof Office !== "undefined" ? Office.context?.displayLanguage : undefined;
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  return { osLocale, excelLocale, timeZone };
}

function renderRussianChoicePrompt(offeredCodes: string[]): void {
  langPromptButtonsEl.innerHTML = "";
  for (const code of offeredCodes) {
    const spec = getLanguageSpec(code);
    if (!spec) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = code === "uk" ? "btn btn-primary-inline" : "btn";
    btn.textContent = spec.nativeName;
    btn.addEventListener("click", async () => {
      settings = {
        ...settings,
        language: {
          ...settings.language,
          russianChoice: spec.code,
        },
      };
      langPromptCardEl.classList.add("hidden");
      await persistSettings(settings);
      await applyResolvedLanguage();
    });
    langPromptButtonsEl.appendChild(btn);
  }
  langPromptCardEl.classList.remove("hidden");
}

async function applyResolvedLanguage(): Promise<void> {
  const res = resolveLanguagePreference(settings.language, getLocaleEnv());
  await setActiveLanguage(res.language);
  applyDomTranslations(document);
  populateInstrumentSelect();
  renderTuningControls();
  updateUndoUi();
  renderInspectorView();
  audioPage.onLanguageChanged();

  if (res.promptRussianChoice) {
    renderRussianChoicePrompt(res.offeredLanguages);
  } else {
    langPromptCardEl.classList.add("hidden");
  }
}

async function runUpdateCheck(isManual: boolean): Promise<void> {
  const info = await checkForPluginUpdate();
  if (!info.checked) {
    if (isManual) showStatus(t("update.checkFailed"), "warn");
    return;
  }

  if (!info.hasUpdate) {
    updateBannerEl.classList.add("hidden");
    if (isManual) {
      showStatus(t("update.upToDate", { version: info.currentVersion }), "ok");
    }
    return;
  }

  // If autoUpdate is enabled and no manifest reinstall is required, reload seamlessly once!
  if (!isManual && settings.autoUpdate && !info.manifestUpdateRequired) {
    if (triggerSafeAutoReload(info.latestVersion)) {
      return;
    }
  }

  pendingUpdateVersion = info.latestVersion;
  updateBannerTextEl.textContent = t("update.available", { version: info.latestVersion });
  linkDownloadInstaller.href = info.installerUrl;
  linkDownloadInstaller.classList.toggle("hidden", !info.manifestUpdateRequired);
  updateBannerEl.classList.remove("hidden");
}

function populateInstrumentSelect(): void {
  const prevVal = optInstrument.value || settings.instrument.instrumentId;
  optInstrument.innerHTML = "";
  const groups = new Map<string, HTMLOptGroupElement>();

  for (const inst of ALL_INSTRUMENTS) {
    let grp = groups.get(inst.category);
    if (!grp) {
      grp = document.createElement("optgroup");
      grp.label = t(`cat.${inst.category}`);
      groups.set(inst.category, grp);
      optInstrument.appendChild(grp);
    }
    const opt = document.createElement("option");
    opt.value = inst.id;
    opt.textContent = inst.name;
    grp.appendChild(opt);
  }
  optInstrument.value = prevVal;
}

function renderTuningControls(): void {
  const profile = getInstrumentProfile(settings.instrument.instrumentId);
  optInstrument.value = profile.id;

  if (profile.kind === "piano") {
    tuningPresetRowEl.classList.add("hidden");
    customTuningWrapEl.classList.add("hidden");
    return;
  }

  tuningPresetRowEl.classList.remove("hidden");
  customTuningWrapEl.classList.remove("hidden");

  optTuningPreset.innerHTML = "";
  for (const preset of profile.tunings) {
    const opt = document.createElement("option");
    opt.value = preset.id;
    opt.textContent = preset.name;
    optTuningPreset.appendChild(opt);
  }
  const customOpt = document.createElement("option");
  customOpt.value = "custom";
  customOpt.textContent = t("label.customTuning");
  optTuningPreset.appendChild(customOpt);

  const matchedId = detectTuningId(profile.id, settings.instrument.tuningMidi);
  settings.instrument.tuningId = matchedId;
  optTuningPreset.value = matchedId;

  const defaultMidi = profile.tunings[0].midi;
  stringTunersEl.innerHTML = "";

  settings.instrument.tuningMidi.forEach((currentMidi, strIdx) => {
    const col = document.createElement("div");
    col.className = "string-tuner-col";

    const lbl = document.createElement("small");
    lbl.textContent = `${profile.stringCount - strIdx}`;

    const sel = document.createElement("select");
    sel.title = t("label.stringN", { n: profile.stringCount - strIdx });

    const base = defaultMidi[strIdx] ?? currentMidi;
    const minM = Math.max(16, Math.min(base - 7, currentMidi - 2));
    const maxM = Math.min(96, Math.max(base + 7, currentMidi + 2));
    for (let m = minM; m <= maxM; m++) {
      const o = document.createElement("option");
      o.value = String(m);
      o.textContent = midiToScientificName(m);
      if (m === currentMidi) o.selected = true;
      sel.appendChild(o);
    }

    sel.addEventListener("change", () => {
      const nextMidi = [...settings.instrument.tuningMidi];
      nextMidi[strIdx] = Number(sel.value);
      applyInstrumentChange({
        instrumentId: profile.id,
        tuningId: detectTuningId(profile.id, nextMidi),
        tuningMidi: nextMidi,
      });
    });

    col.appendChild(lbl);
    col.appendChild(sel);
    stringTunersEl.appendChild(col);
  });
}

function applyInstrumentChange(nextInst: ActiveInstrumentConfig): void {
  settings = {
    ...settings,
    instrument: {
      ...nextInst,
      tuningMidi: [...nextInst.tuningMidi],
    },
  };
  void persistSettings(settings);
  renderTuningControls();

  if (currentInspection && currentInspection.rawText) {
    recomputeInspectionWithInstrument(settings.instrument);
  } else {
    renderInspectorView();
  }
  audioPage.onGlobalSettingsChanged();
}

function recomputeInspectionWithInstrument(inst: ActiveInstrumentConfig): void {
  if (!currentInspection) return;
  const parsed = parseCellText(currentInspection.rawText, settings.notation);
  if (
    parsed.kind !== "single" &&
    parsed.kind !== "progression" &&
    parsed.kind !== "notation"
  ) {
    renderInspectorView();
    return;
  }

  if (parsed.kind === "notation") {
    currentInspection = {
      ...currentInspection,
      instrument: { ...inst, tuningMidi: [...inst.tuningMidi] },
      chords: [],
      marks: parsed.marks,
      separators: [],
    };
    inspectorDraftIndices = [];
    inspectorDraftPins = {};
    renderInspectorView();
    return;
  }

  const cands = parsed.chords.map((c) =>
    resolveChordVoicings(c, inst, { useThumbOnSixthString: settings.useThumbOnSixthString })
  );
  const opt = optimizeProgression(cands, {
    enabled: settings.optimizeProgression,
    loopWeight: settings.loopWeight,
  });

  currentInspection = {
    ...currentInspection,
    instrument: { ...inst, tuningMidi: [...inst.tuningMidi] },
    chords: parsed.chords.map((chord, idx) => ({
      chord,
      candidates: cands[idx],
      selectedVoicingIndex: opt.selectedIndices[idx],
      isPinned: false,
    })),
    marks: parsed.marks,
    separators: parsed.separators,
  };
  inspectorDraftIndices = [...opt.selectedIndices];
  inspectorDraftPins = {};
  renderInspectorView();
}

function showStatus(text: string, kind: "ok" | "err" | "warn"): void {
  statusBannerEl.textContent = text;
  statusBannerEl.className = `status-banner ${kind}`;
}

function renderDiagnostics(entries: DiagnosticEntry[]): void {
  if (entries.length === 0) {
    diagCardEl.classList.add("hidden");
    diagListEl.innerHTML = "";
    return;
  }
  diagCountEl.textContent = String(entries.length);
  diagListEl.innerHTML = "";

  for (const item of entries) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "diag-item";
    btn.innerHTML = `<span class="diag-addr"></span><span></span>`;
    btn.children[0].textContent = item.cellAddress;
    btn.children[1].textContent = item.message;
    btn.addEventListener("click", () => {
      if (isExcelHost) {
        void orchestrator.selectCell(item.cellAddress);
      }
    });
    li.appendChild(btn);
    diagListEl.appendChild(li);
  }
  diagCardEl.classList.remove("hidden");
}

function updateUndoUi(): void {
  const depth = orchestrator.rollback.size;
  undoCountEl.textContent = String(depth);
  btnUndo.disabled = !isExcelHost || depth === 0;
  const last = orchestrator.rollback.peek();
  btnUndo.title = last ? t("btn.undoTitle", { label: last.label }) : t("btn.undoEmpty");
}

function setBusy(busy: boolean): void {
  const actionButtons = [
    btnConvert,
    btnRevert,
    btnPdfStudio,
    btnExportPdf,
    btnApplyVoicing,
    ...Array.from(document.querySelectorAll<HTMLButtonElement>(".btn-tr")),
  ];
  for (const b of actionButtons) {
    b.disabled = busy || !isExcelHost;
  }
  btnUndo.disabled = busy || !isExcelHost || orchestrator.rollback.size === 0;
}

function getQuickPdfPageValue(): string {
  const p = settings.pdfOptions.paper;
  if (p.mode === "content") return "content";
  if (p.mode === "standard") {
    const key = `${p.standardId}:${p.orientation}`;
    if (
      key === "a4:portrait" ||
      key === "a4:landscape" ||
      key === "a3:landscape" ||
      key === "letter:portrait"
    ) {
      return key;
    }
  }
  return "custom_other";
}

function syncSettingsToForm(): void {
  renderTuningControls();
  optLangSource.value = settings.language.mode;
  optLangManual.value = settings.language.manualCode;
  langManualRowEl.classList.toggle("hidden", settings.language.mode !== "manual");
  optAutoUpdate.checked = settings.autoUpdate;

  optOptimize.checked = settings.optimizeProgression;
  optAcrossCells.checked = settings.optimizeAcrossCells;
  optNotation.value = settings.notation;
  optThumbSixth.checked = settings.useThumbOnSixthString;
  optLefthand.checked = settings.renderConfig.leftHanded;
  optFlats.checked = settings.preferFlatsOnTranspose;
  optTheme.value = settings.renderConfig.theme;
  optTuningLabels.value = settings.renderConfig.showTuningLabels;
  optDpr.value = String(settings.renderConfig.dprScale);
  optFingers.checked = settings.renderConfig.showFingers;
  optNotes.checked = settings.renderConfig.showNoteNames;
  optRoot.checked = settings.renderConfig.highlightRoot;
  optAutoResize.checked = settings.autoResizeCells;
  optRowHeight.value = String(settings.targetRowHeightPt);
  optOutputMode.value = settings.outputMode;
  optPdfScope.value = settings.pdfOptions.scope;
  optPdfPage.value = getQuickPdfPageValue();
  optPdfBorders.value = settings.pdfOptions.borderMode;
  optPdfTheme.value = settings.pdfOptions.themeOverride;
}

async function readSettingsFromForm(): Promise<void> {
  const nextPaper = {
    ...settings.pdfOptions.paper,
    combined: { ...settings.pdfOptions.paper.combined },
  };
  const quickPage = optPdfPage.value;
  if (quickPage === "content") {
    nextPaper.mode = "content";
  } else if (quickPage && quickPage !== "custom_other") {
    const [stdId, orient] = quickPage.split(":");
    nextPaper.mode = "standard";
    nextPaper.standardId = stdId || "a4";
    nextPaper.orientation = orient === "landscape" ? "landscape" : "portrait";
  }

  const nextLangMode = (optLangSource.value as LanguageSourceMode) || "excel";
  const nextManualCode = optLangManual.value || "uk";
  const langChanged =
    nextLangMode !== settings.language.mode || nextManualCode !== settings.language.manualCode;
  const thumbChanged = optThumbSixth.checked !== settings.useThumbOnSixthString;

  settings = {
    ...settings,
    language: {
      ...settings.language,
      mode: nextLangMode,
      manualCode: nextManualCode,
      // Reset Russian choice if user explicitly switches source back to OS/Excel to re-evaluate
      russianChoice:
        nextLangMode !== settings.language.mode ? undefined : settings.language.russianChoice,
    },
    autoUpdate: optAutoUpdate.checked,
    notation: (optNotation.value as NotationSystem) || "intl",
    optimizeProgression: optOptimize.checked,
    optimizeAcrossCells: optAcrossCells.checked,
    useThumbOnSixthString: optThumbSixth.checked,
    preferFlatsOnTranspose: optFlats.checked,
    autoResizeCells: optAutoResize.checked,
    targetRowHeightPt: Math.max(40, Math.min(200, Number(optRowHeight.value) || 78)),
    outputMode: (optOutputMode.value as OutputModePreference) || "auto",
    renderConfig: {
      ...settings.renderConfig,
      theme: (optTheme.value as RenderThemeId) || "light",
      showTuningLabels:
        (optTuningLabels.value as RenderConfig["showTuningLabels"]) || "auto",
      dprScale: Number(optDpr.value) === 2 ? 2 : 3,
      showFingers: optFingers.checked,
      showNoteNames: optNotes.checked,
      highlightRoot: optRoot.checked,
      leftHanded: optLefthand.checked,
    },
    pdfOptions: {
      ...settings.pdfOptions,
      scope: (optPdfScope.value as PdfExportScope) || "auto",
      paper: nextPaper,
      borderMode: (optPdfBorders.value as PdfBorderMode) || "gridlines",
      themeOverride: (optPdfTheme.value as PdfThemeOption) || "current",
    },
  };
  langManualRowEl.classList.toggle("hidden", settings.language.mode !== "manual");
  void persistSettings(settings);
  if (langChanged) {
    await applyResolvedLanguage();
  } else if (thumbChanged) {
    recomputeInspectionWithInstrument(settings.instrument);
  } else {
    renderInspectorView();
  }
}

function renderInspectorView(): void {
  const hasChords = Boolean(currentInspection && currentInspection.chords.length > 0);
  const hasStandaloneNotation = Boolean(currentInspection && !hasChords && currentInspection.marks);

  if (!currentInspection || (!hasChords && !hasStandaloneNotation)) {
    inspectorAddrEl.textContent = currentInspection?.cellAddress ?? "—";
    inspectorEmptyEl.classList.remove("hidden");
    inspectorBodyEl.classList.add("hidden");
    return;
  }

  const instProfile = getInstrumentProfile(currentInspection.instrument.instrumentId);
  const tag = currentInspection.isDiagram ? ` • ${t("inspector.diagramTag")}` : "";
  inspectorAddrEl.textContent = `${currentInspection.cellAddress}${tag}`;
  inspectorEmptyEl.classList.add("hidden");
  inspectorBodyEl.classList.remove("hidden");

  if (hasStandaloneNotation) {
    inspectorSvgEl.innerHTML = renderCellDiagramsSvg(
      [],
      settings.renderConfig,
      currentInspection.instrument,
      currentInspection.marks
    );
    chordChipsEl.innerHTML = "";
    voicingLabelEl.textContent = t("inspector.notationMark", { raw: currentInspection.rawText });
    btnVoicingPrev.disabled = true;
    btnVoicingNext.disabled = true;
    btnApplyVoicing.classList.add("hidden");
    return;
  }

  btnApplyVoicing.classList.remove("hidden");

  if (inspectorChordIdx >= currentInspection.chords.length) {
    inspectorChordIdx = 0;
  }

  const items: ChordDiagramItem[] = currentInspection.chords.map((item, idx) => {
    const vIdx = Math.min(inspectorDraftIndices[idx] ?? 0, item.candidates.length - 1);
    const repeatBefore = currentInspection!.marks?.innerRepeats?.[idx];
    const barBefore =
      !repeatBefore &&
      idx > 0 &&
      (currentInspection!.separators?.[idx - 1]?.includes("|") ?? false);
    return {
      chord: item.chord,
      voicing: item.candidates[vIdx],
      barBefore,
      repeatBefore,
    };
  });
  inspectorSvgEl.innerHTML = renderCellDiagramsSvg(
    items,
    settings.renderConfig,
    currentInspection.instrument,
    currentInspection.marks
  );

  chordChipsEl.innerHTML = "";
  if (currentInspection.chords.length > 1) {
    currentInspection.chords.forEach((item, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `chord-chip${idx === inspectorChordIdx ? " active" : ""}`;
      chip.textContent = item.chord.displayName;
      if (inspectorDraftPins[idx] !== undefined) {
        const pinSpan = document.createElement("span");
        pinSpan.className = "ui-ico ui-ico-pin";
        pinSpan.innerHTML = svgIcon("pin");
        chip.appendChild(pinSpan);
      }
      chip.addEventListener("click", () => {
        inspectorChordIdx = idx;
        renderInspectorView();
      });
      chordChipsEl.appendChild(chip);
    });
  }

  const activeItem = currentInspection.chords[inspectorChordIdx];
  const curIdx = Math.min(
    inspectorDraftIndices[inspectorChordIdx] ?? 0,
    activeItem.candidates.length - 1
  );
  const curVoicing = activeItem.candidates[curIdx];

  if (instProfile.kind === "piano") {
    voicingLabelEl.textContent = `${activeItem.chord.displayName}: ${curIdx + 1} / ${activeItem.candidates.length} (${curVoicing.label ?? t("inspector.piano")})`;
  } else {
    const diffLabel = t(`diff.${curVoicing.difficulty}`);
    voicingLabelEl.textContent = `${activeItem.chord.displayName}: ${curIdx + 1} / ${activeItem.candidates.length} (${diffLabel}, ${t("inspector.fret", { fret: curVoicing.baseFret })})`;
  }

  const hasMultiple = activeItem.candidates.length > 1;
  btnVoicingPrev.disabled = !hasMultiple;
  btnVoicingNext.disabled = !hasMultiple;
}

function stepInspectorVoicing(delta: number): void {
  if (!currentInspection || currentInspection.chords.length === 0) return;
  const item = currentInspection.chords[inspectorChordIdx];
  const count = item.candidates.length;
  if (count <= 1) return;

  const current = inspectorDraftIndices[inspectorChordIdx] ?? 0;
  const next = (current + delta + count) % count;

  inspectorDraftPins = {
    ...inspectorDraftPins,
    [inspectorChordIdx]: next,
  };

  if (settings.optimizeProgression && currentInspection.chords.length > 1) {
    const opt = optimizeProgression(
      currentInspection.chords.map((c) => c.candidates),
      {
        enabled: true,
        loopWeight: settings.loopWeight,
        pinnedIndices: inspectorDraftPins,
      }
    );
    inspectorDraftIndices = opt.selectedIndices;
  } else {
    inspectorDraftIndices[inspectorChordIdx] = next;
  }

  renderInspectorView();
}

async function refreshInspector(): Promise<void> {
  if (!isExcelHost) return;
  try {
    const insp = await orchestrator.inspectActiveCell(settings);
    currentInspection = insp;
    inspectorChordIdx = 0;
    inspectorDraftIndices = insp.chords.map((c) => c.selectedVoicingIndex);
    inspectorDraftPins = {};
    insp.chords.forEach((c, i) => {
      if (c.isPinned) inspectorDraftPins[i] = c.selectedVoicingIndex;
    });
    renderInspectorView();
  } catch {
    // Non-fatal while editing formula bar
  }
}

function scheduleInspectorRefresh(): void {
  window.clearTimeout(selectionDebounceTimer);
  selectionDebounceTimer = window.setTimeout(() => {
    void refreshInspector();
    audioPage.onExcelSelectionChanged();
  }, 180);
}

async function bindActiveWorksheetSelectionListener(): Promise<void> {
  try {
    await Excel.run(async (context) => {
      const sheet = context.workbook.worksheets.getActiveWorksheet();
      sheet.load("id");
      await context.sync();
      if (activeSheetHandlerRegistered === sheet.id) return;

      sheet.onSelectionChanged.add(async () => {
        scheduleInspectorRefresh();
      });
      await context.sync();
      activeSheetHandlerRegistered = sheet.id;
    });
  } catch {
    // Non-fatal
  }
}

async function setupWorksheetActivationListener(): Promise<void> {
  try {
    await Excel.run(async (context) => {
      context.workbook.worksheets.onActivated.add(async () => {
        await bindActiveWorksheetSelectionListener();
        scheduleInspectorRefresh();
      });
      await context.sync();
    });
  } catch {
    // Non-fatal
  }
}

function formatError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

// Instrument & tuning listeners
optInstrument.addEventListener("change", () => {
  const nextId = optInstrument.value as InstrumentId;
  applyInstrumentChange(getDefaultInstrumentConfig(nextId));
});

optTuningPreset.addEventListener("change", () => {
  const presetId = optTuningPreset.value;
  if (presetId === "custom") return;
  const preset = findTuningPreset(settings.instrument.instrumentId, presetId);
  if (preset) {
    applyInstrumentChange({
      instrumentId: settings.instrument.instrumentId,
      tuningId: preset.id,
      tuningMidi: [...preset.midi],
    });
  }
});

btnTuneDown.addEventListener("click", () => {
  const shifted = settings.instrument.tuningMidi.map((m) => Math.max(16, m - 1));
  applyInstrumentChange({
    instrumentId: settings.instrument.instrumentId,
    tuningId: detectTuningId(settings.instrument.instrumentId, shifted),
    tuningMidi: shifted,
  });
});

btnTuneUp.addEventListener("click", () => {
  const shifted = settings.instrument.tuningMidi.map((m) => Math.min(96, m + 1));
  applyInstrumentChange({
    instrumentId: settings.instrument.instrumentId,
    tuningId: detectTuningId(settings.instrument.instrumentId, shifted),
    tuningMidi: shifted,
  });
});

btnTuneReset.addEventListener("click", () => {
  applyInstrumentChange(getDefaultInstrumentConfig(settings.instrument.instrumentId));
});

// Update buttons
btnApplyUpdate.addEventListener("click", () => {
  const ver = pendingUpdateVersion ?? getAppVersion();
  if (!triggerSafeAutoReload(ver)) {
    window.location.reload();
  }
});

btnCheckUpdates.addEventListener("click", () => {
  void runUpdateCheck(true);
});

// Primary action buttons
btnConvert.addEventListener("click", async () => {
  setBusy(true);
  try {
    const rep = await orchestrator.convertSelection(settings);
    renderDiagnostics(rep.diagnostics);
    if (rep.convertedCount === 0) {
      showStatus(
        rep.diagnostics.length > 0 ? t("status.checkWarnings") : t("status.noChords"),
        "warn"
      );
    } else {
      showStatus(
        t("status.converted", {
          count: rep.convertedCount,
          ms: rep.elapsedMs,
          adapter: rep.adapterLabel,
        }),
        "ok"
      );
    }
    updateUndoUi();
    await refreshInspector();
  } catch (err) {
    showStatus(t("status.convertErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

btnRevert.addEventListener("click", async () => {
  setBusy(true);
  try {
    const rep = await orchestrator.revertSelectionToText();
    renderDiagnostics([]);
    if (rep.revertedCount === 0) {
      showStatus(t("status.noDiagramsRevert"), "warn");
    } else {
      showStatus(t("status.reverted", { count: rep.revertedCount, ms: rep.elapsedMs }), "ok");
    }
    updateUndoUi();
    await refreshInspector();
  } catch (err) {
    showStatus(t("status.revertErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

btnUndo.addEventListener("click", async () => {
  setBusy(true);
  try {
    const undone = await orchestrator.undoLast();
    if (undone) {
      showStatus(t("status.undone", { label: undone.label }), "ok");
    }
    updateUndoUi();
    await refreshInspector();
  } catch (err) {
    showStatus(t("status.undoErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

btnPdfStudio.addEventListener("click", async () => {
  setBusy(true);
  showStatus(t("status.pdfPreparing"), "warn");
  try {
    const snapshots = await Excel.run((context) => readPdfStudioSnapshots(context));
    window.localStorage.setItem(
      PDF_STUDIO_PAYLOAD_KEY,
      JSON.stringify({
        snapshots,
        settings,
        activeLanguage: getActiveLanguageCode(),
      })
    );

    const studioUrl = new URL("./pdf-studio.html", window.location.href).href;
    if (typeof Office !== "undefined" && Office.context?.ui?.displayDialogAsync) {
      Office.context.ui.displayDialogAsync(
        studioUrl,
        { height: 90, width: 85, displayInIframe: false },
        (asyncResult) => {
          if (asyncResult.status === Office.AsyncResultStatus.Failed) {
            window.open(studioUrl, "_blank", "noopener");
            return;
          }
          const dialog = asyncResult.value;
          dialog.addEventHandler(
            Office.EventType.DialogMessageReceived,
            (arg: { message?: string } | { error: number }) => {
              if (!("message" in arg) || typeof arg.message !== "string") return;
              void (async () => {
                try {
                  const msg = JSON.parse(arg.message!) as {
                    type?: string;
                    pdfOptions?: PdfExportOptions;
                    captureKind?: "selection" | "sheet";
                    requestId?: string;
                  };
                  if (msg.type === "pdf_options_updated" && msg.pdfOptions) {
                    settings = { ...settings, pdfOptions: msg.pdfOptions };
                    syncSettingsToForm();
                    void persistSettings(settings);
                  } else if (msg.type === "capture_range" && msg.requestId) {
                    const kind = msg.captureKind === "sheet" ? "sheet" : "selection";
                    try {
                      const captured = await Excel.run((ctx) => readPdfSheetSnapshot(ctx, kind));
                      const responsePayload = JSON.stringify({
                        type: "captured_range",
                        requestId: msg.requestId,
                        snapshot: captured,
                      });
                      try {
                        window.localStorage.setItem(PDF_STUDIO_CAPTURE_KEY, responsePayload);
                      } catch {
                        // Ignore quota error
                      }
                      if (typeof dialog.messageChild === "function") {
                        dialog.messageChild(responsePayload);
                      }
                    } catch (capErr) {
                      const errPayload = JSON.stringify({
                        type: "captured_range_error",
                        requestId: msg.requestId,
                        error: formatError(capErr),
                      });
                      try {
                        window.localStorage.setItem(PDF_STUDIO_CAPTURE_KEY, errPayload);
                      } catch {
                        // Ignore
                      }
                      if (typeof dialog.messageChild === "function") {
                        dialog.messageChild(errPayload);
                      }
                    }
                  }
                } catch {
                  // Ignore malformed dialog messages
                }
              })();
            }
          );
        }
      );
    } else {
      window.open(studioUrl, "_blank", "noopener");
    }

    showStatus(t("status.pdfStudioOpened"), "ok");
  } catch (err) {
    showStatus(t("status.pdfStudioErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

btnExportPdf.addEventListener("click", async () => {
  setBusy(true);
  showStatus(t("status.pdfGenerating"), "warn");
  try {
    const snapshot = await Excel.run((context) =>
      readPdfSheetSnapshot(context, settings.pdfOptions.scope)
    );
    const pdfRes = await generateVectorPdf(snapshot, settings, settings.pdfOptions);

    const outcome = await savePdfBlobToDisk(pdfRes.blob, pdfRes.fileName);
    if (outcome === "cancelled") {
      showStatus(t("status.pdfCancelled"), "warn");
    } else {
      const key = outcome === "saved_picker" ? "status.pdfSaved" : "status.pdfDownloaded";
      showStatus(
        t(key, {
          file: pdfRes.fileName,
          pages: pdfRes.pageCount,
          diagrams: pdfRes.diagramCount,
          ms: pdfRes.elapsedMs,
        }),
        "ok"
      );
    }
  } catch (err) {
    showStatus(t("status.pdfErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

for (const trBtn of document.querySelectorAll<HTMLButtonElement>(".btn-tr")) {
  trBtn.addEventListener("click", async () => {
    const semi = Number(trBtn.dataset.semi || 0);
    if (!semi) return;
    setBusy(true);
    try {
      const rep = await orchestrator.transposeSelection(semi, settings);
      renderDiagnostics(rep.diagnostics);
      const total = rep.transposedTextCount + rep.transposedDiagramCount;
      if (total === 0) {
        showStatus(t("status.noTranspose"), "warn");
      } else {
        const sign = semi > 0 ? `+${semi}` : `${semi}`;
        showStatus(
          t("status.transposed", {
            sign,
            text: rep.transposedTextCount,
            diagrams: rep.transposedDiagramCount,
            ms: rep.elapsedMs,
          }),
          "ok"
        );
      }
      updateUndoUi();
      await refreshInspector();
    } catch (err) {
      showStatus(t("status.transposeErr", { err: formatError(err) }), "err");
    } finally {
      setBusy(false);
    }
  });
}

btnVoicingPrev.addEventListener("click", () => stepInspectorVoicing(-1));
btnVoicingNext.addEventListener("click", () => stepInspectorVoicing(1));

btnApplyVoicing.addEventListener("click", async () => {
  if (!currentInspection || currentInspection.chords.length === 0) return;
  setBusy(true);
  try {
    const rep = await orchestrator.applyActiveCellVoicings(
      inspectorDraftIndices,
      inspectorDraftPins,
      settings,
      currentInspection.instrument
    );
    showStatus(
      t("status.voicingUpdated", { ms: rep.elapsedMs, adapter: rep.adapterLabel }),
      "ok"
    );
    updateUndoUi();
    await refreshInspector();
  } catch (err) {
    showStatus(t("status.voicingErr", { err: formatError(err) }), "err");
  } finally {
    setBusy(false);
  }
});

// Bind settings form changes
const settingInputs = [
  optLangSource,
  optLangManual,
  optAutoUpdate,
  optOptimize,
  optAcrossCells,
  optNotation,
  optThumbSixth,
  optLefthand,
  optFlats,
  optTheme,
  optTuningLabels,
  optDpr,
  optFingers,
  optNotes,
  optRoot,
  optAutoResize,
  optRowHeight,
  optOutputMode,
  optPdfScope,
  optPdfPage,
  optPdfBorders,
  optPdfTheme,
];
for (const el of settingInputs) {
  el.addEventListener("change", () => void readSettingsFromForm());
}

function initStandaloneBrowserPreview(): void {
  hostBadgeEl.textContent = t("app.browserPreview");
  const sample = parseCellText("| Am | F | C | G |", settings.notation);
  if (sample.kind === "progression") {
    const cands = sample.chords.map((c) =>
      resolveChordVoicings(c, settings.instrument, {
        useThumbOnSixthString: settings.useThumbOnSixthString,
      })
    );
    const opt = optimizeProgression(cands, {
      enabled: settings.optimizeProgression,
      loopWeight: settings.loopWeight,
    });
    currentInspection = {
      sheetName: "Demo",
      cellAddress: "B2",
      isDiagram: false,
      hasFormula: false,
      rawText: sample.rawText,
      instrument: {
        ...settings.instrument,
        tuningMidi: [...settings.instrument.tuningMidi],
      },
      chords: sample.chords.map((chord, idx) => ({
        chord,
        candidates: cands[idx],
        selectedVoicingIndex: opt.selectedIndices[idx],
        isPinned: false,
      })),
      combinedSvg: null,
    };
    inspectorDraftIndices = opt.selectedIndices;
    renderInspectorView();
  }
}

// Initialize static widgets immediately
hydrateIcons(document);
const verStr = `v${getAppVersion()}`;
versionPillEl.textContent = verStr;
settingsVersionEl.textContent = verStr;
populateLanguageSelect(optLangManual);
populateInstrumentSelect();

async function bootstrapTaskpane(excelInfo?: { host: unknown; platform: unknown }): Promise<void> {
  settings = await loadEffectiveSettings();
  syncSettingsToForm();
  await audioPage.initialize();
  await applyResolvedLanguage();

  const justUpdated = consumeJustUpdatedNotice();
  if (justUpdated) {
    showStatus(t("update.applied", { version: justUpdated }), "ok");
  }

  if (excelInfo && typeof Office !== "undefined" && excelInfo.host === Office.HostType.Excel) {
    isExcelHost = true;
    const versions = ["1.10", "1.12", "1.14", "1.16", "1.18", "1.19", "1.20"];
    let maxApi = "<1.10";
    for (const v of versions) {
      if (Office.context.requirements.isSetSupported("ExcelApi", v)) maxApi = v;
    }
    hostBadgeEl.textContent = `Excel (${excelInfo.platform}) • API ${maxApi}`;
    setBusy(false);
    updateUndoUi();
    await bindActiveWorksheetSelectionListener();
    await setupWorksheetActivationListener();
    await refreshInspector();
  } else {
    initStandaloneBrowserPreview();
  }

  // Non-blocking background update check
  if (settings.autoUpdate) {
    void runUpdateCheck(false);
  }
}

if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady((info) => {
    void bootstrapTaskpane(info);
  });
} else {
  void bootstrapTaskpane();
}
