import { getAppVersion } from "../app/autoUpdater";
import {
  ALL_INSTRUMENTS,
  detectTuningId,
  findTuningPreset,
  getDefaultInstrumentConfig,
  getInstrumentProfile,
  midiToScientificName,
  type ActiveInstrumentConfig,
  type InstrumentId,
  type NotationSystem,
  type RenderConfig,
  type RenderThemeId,
} from "../chords";
import { colIndexToLetter, formatCellAddress } from "../excel/rangeReader";
import {
  DEFAULT_PLUGIN_SETTINGS,
  loadLocalSettings,
  saveLocalSettings,
  type PluginSettings,
} from "../excel/settingsStore";
import {
  applyDomTranslations,
  getLanguageSpec,
  populateLanguageSelect,
  resolveLanguagePreference,
  setActiveLanguage,
  t,
  type LanguageSourceMode,
} from "../i18n";
import { generateVectorPdf, savePdfBlobToDisk } from "../pdf";
import { AudioPageController } from "../taskpane/audioPage";
import { createAudioPanelMarkup } from "../taskpane/audioPanelTemplate";
import { PdfStudioController } from "../taskpane/pdfStudioController";
import { hydrateIcons, svgIcon } from "../ui/icons";
import {
  buildCompositeSheetSvg,
  exportProjectToXlsx,
  exportSheetToPngBlob,
  importTextOrJsonToProject,
  importXlsxToProject,
  saveFileBlob,
} from "../xlsx/xlsxCodec";
import {
  inspectOfflineCacheStatus,
  isIosSafari,
  isRunningAsInstalledPwa,
  prefetchAllOfflineAssets,
  registerPwaServiceWorker,
  type BeforeInstallPromptEvent,
} from "./offlineManager";
import {
  createBlankProject,
  createBlankSheet,
  decodeProjectShareHash,
  deleteProjectById,
  encodeProjectShareHash,
  getSavedActiveProjectId,
  loadAllProjects,
  saveProject,
  setSavedActiveProjectId,
} from "./projectStore";
import {
  buildPdfSnapshotFromWebSheet,
  buildReadRangeSnapshotFromWebSheet,
  parseQuickTextToGrid,
  resolveWebSheetLayout,
  serializeGridToQuickText,
  transposeWebSheetCells,
  type ResolvedWebSheetLayout,
} from "./sheetAdapters";
import {
  cloneSheet,
  normalizeSelection,
  type WebGridCell,
  type WebProject,
  type WebSelectionRange,
  type WebSheet,
} from "./types";

type WebViewId = "sheet" | "tools" | "audio" | "pdf";

const QUICK_SYMBOLS: ReadonlyArray<{ label: string; insert: string; noSpace?: boolean }> = [
  { label: "/", insert: "/", noSpace: true },
  { label: "|", insert: " | " },
  { label: "|:", insert: "|: " },
  { label: ":|", insert: " :|" },
  { label: ":| x2", insert: " :| x2" },
  { label: "[1.]", insert: "[1.] " },
  { label: "[2.]", insert: "[2.] " },
  { label: "Segno", insert: "Segno " },
  { label: "Coda", insert: "Coda " },
  { label: "To Coda", insert: " (To Coda)" },
  { label: "D.S. al Coda", insert: " D.S. al Coda" },
  { label: "Fine", insert: " Fine" },
  { label: "N.C.", insert: "N.C." },
  { label: "%", insert: "%" },
];

const MAX_UNDO_STEPS = 25;

// ==================== Application State ====================

let settings: PluginSettings = loadLocalSettings();
let projects: WebProject[] = [];
let activeProject!: WebProject;
let activeView: WebViewId = "sheet";
let sheetViewMode: "diagrams" | "text" = "diagrams";
let selection: WebSelectionRange = { startRow: 1, startCol: 0, endRow: 1, endCol: 0 };
let rangeSelectTouchMode = false;
let rangeAnchorPending = false;
let inspectorChordIdx = 0;
let currentLayout: ResolvedWebSheetLayout | null = null;
let playingMeasureId: string | null = null;

let undoStack: WebSheet[] = [];
let redoStack: WebSheet[] = [];
let saveDebounceTimer: number | undefined;
let toastTimer: number | undefined;
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let swApplyUpdateFn: (() => void) | null = null;

// Shared controllers
let audioPage!: AudioPageController;
let pdfStudio!: PdfStudioController;

// ==================== DOM Helpers ====================

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
};

const webAppEl = $<HTMLDivElement>("web-app");
const projectNameInput = $<HTMLInputElement>("web-project-name");
const saveStateEl = $<HTMLSpanElement>("web-save-state");
const offlineDotEl = $<HTMLSpanElement>("web-offline-dot");
const toastEl = $<HTMLDivElement>("web-toast");
const swUpdateBannerEl = $<HTMLDivElement>("web-sw-update-banner");
const btnSwReload = $<HTMLButtonElement>("web-btn-sw-reload");
const langPromptEl = $<HTMLElement>("web-lang-prompt");
const langPromptBtnsEl = $<HTMLDivElement>("web-lang-prompt-btns");

// Navigation buttons
const navSheetBtn = $<HTMLButtonElement>("web-nav-sheet");
const navAudioBtn = $<HTMLButtonElement>("web-nav-audio");
const navPdfBtn = $<HTMLButtonElement>("web-nav-pdf");
const bnavSheetBtn = $<HTMLButtonElement>("web-bnav-sheet");
const bnavToolsBtn = $<HTMLButtonElement>("web-bnav-tools");
const bnavAudioBtn = $<HTMLButtonElement>("web-bnav-audio");
const bnavPdfBtn = $<HTMLButtonElement>("web-bnav-pdf");

const workspaceStageEl = $<HTMLDivElement>("web-workspace-stage");
const sidePaneEl = $<HTMLElement>("web-side-pane");
const audioPaneEl = $<HTMLElement>("web-audio-pane");
const pdfPaneEl = $<HTMLElement>("web-pdf-pane");

// Topbar right buttons
const btnDrawer = $<HTMLButtonElement>("web-btn-drawer");
const btnInstall = $<HTMLButtonElement>("web-btn-install");
const btnExportMenu = $<HTMLButtonElement>("web-btn-export-menu");
const btnExcelInfo = $<HTMLButtonElement>("web-btn-excel-info");

// Sheet toolbar & grid
const btnModeDiagrams = $<HTMLButtonElement>("web-mode-diagrams");
const btnModeText = $<HTMLButtonElement>("web-mode-text");
const btnQuickText = $<HTMLButtonElement>("web-btn-quicktext");
const btnUndo = $<HTMLButtonElement>("web-btn-undo");
const undoCountEl = $<HTMLSpanElement>("web-undo-count");
const btnRedo = $<HTMLButtonElement>("web-btn-redo");
const btnRangeSelect = $<HTMLButtonElement>("web-btn-range-select");
const btnAddRow = $<HTMLButtonElement>("web-btn-add-row");
const btnAddSection = $<HTMLButtonElement>("web-btn-add-section");
const btnAddCol = $<HTMLButtonElement>("web-btn-add-col");
const btnDelCol = $<HTMLButtonElement>("web-btn-del-col");
const btnAddRowBtm = $<HTMLButtonElement>("web-btn-add-row-btm");
const btnAddSecBtm = $<HTMLButtonElement>("web-btn-add-sec-btm");
const gridContainerEl = $<HTMLDivElement>("web-grid-container");
const sheetTabsEl = $<HTMLDivElement>("web-sheet-tabs");
const btnAddSheet = $<HTMLButtonElement>("web-btn-add-sheet");

// Mobile cell dock
const mobAddrEl = $<HTMLSpanElement>("web-mob-addr");
const mobCellInput = $<HTMLInputElement>("web-mob-cell-input");
const mobBtnNext = $<HTMLButtonElement>("web-mob-btn-next");
const mobBtnInspector = $<HTMLButtonElement>("web-mob-btn-inspector");
const mobSymbolChipsEl = $<HTMLDivElement>("web-mob-symbol-chips");

// Inspector
const inspAddrEl = $<HTMLSpanElement>("web-insp-addr");
const inspCloseMobBtn = $<HTMLButtonElement>("web-insp-close-mob");
const cellInput = $<HTMLInputElement>("web-cell-input");
const btnToggleHeader = $<HTMLButtonElement>("web-btn-toggle-header");
const btnClearCell = $<HTMLButtonElement>("web-btn-clear-cell");
const symbolChipsEl = $<HTMLDivElement>("web-symbol-chips");
const inspEmptyEl = $<HTMLDivElement>("web-insp-empty");
const inspBodyEl = $<HTMLDivElement>("web-insp-body");
const inspSvgEl = $<HTMLDivElement>("web-insp-svg");
const inspChipsEl = $<HTMLDivElement>("web-insp-chips");
const btnVPrev = $<HTMLButtonElement>("web-btn-v-prev");
const btnVNext = $<HTMLButtonElement>("web-btn-v-next");
const vLabelEl = $<HTMLDivElement>("web-v-label");
const btnUnpin = $<HTMLButtonElement>("web-btn-unpin");
const btnSaveCellSvg = $<HTMLButtonElement>("web-btn-save-cell-svg");

// Instrument & Settings
const optInstrument = $<HTMLSelectElement>("web-opt-instrument");
const tuningPresetRowEl = $<HTMLLabelElement>("web-tuning-preset-row");
const optTuningPreset = $<HTMLSelectElement>("web-opt-tuning-preset");
const customTuningWrapEl = $<HTMLDivElement>("web-custom-tuning-wrap");
const stringTunersEl = $<HTMLDivElement>("web-string-tuners");
const btnTuneDown = $<HTMLButtonElement>("web-btn-tune-down");
const btnTuneUp = $<HTMLButtonElement>("web-btn-tune-up");
const btnTuneReset = $<HTMLButtonElement>("web-btn-tune-reset");

const optLangSource = $<HTMLSelectElement>("web-opt-lang-source");
const langManualRowEl = $<HTMLLabelElement>("web-lang-manual-row");
const optLangManual = $<HTMLSelectElement>("web-opt-lang-manual");
const optNotation = $<HTMLSelectElement>("web-opt-notation");
const optOptimize = $<HTMLInputElement>("web-opt-optimize");
const optAcross = $<HTMLInputElement>("web-opt-across");
const optThumb = $<HTMLInputElement>("web-opt-thumb");
const optLefthand = $<HTMLInputElement>("web-opt-lefthand");
const optFlats = $<HTMLInputElement>("web-opt-flats");
const optTheme = $<HTMLSelectElement>("web-opt-theme");
const optTuningLabels = $<HTMLSelectElement>("web-opt-tuning-labels");
const optFingers = $<HTMLInputElement>("web-opt-fingers");
const optNotes = $<HTMLInputElement>("web-opt-notes");
const optRoot = $<HTMLInputElement>("web-opt-root");

const offlineStatusEl = $<HTMLDivElement>("web-offline-status");
const btnDownloadOffline = $<HTMLButtonElement>("web-btn-download-offline");
const offlineProgressWrap = $<HTMLDivElement>("web-offline-progress-wrap");
const offlineProgressFill = $<HTMLDivElement>("web-offline-progress-fill");
const offlineProgressPct = $<HTMLSpanElement>("web-offline-progress-pct");
const versionLabelEl = $<HTMLSpanElement>("web-version-label");

// Drawer & Modals
const backdropEl = $<HTMLDivElement>("web-drawer-backdrop");
const drawerEl = $<HTMLElement>("web-drawer");
const drawerCloseBtn = $<HTMLButtonElement>("web-drawer-close");
const btnNewProject = $<HTMLButtonElement>("web-btn-new-project");
const projectsListEl = $<HTMLDivElement>("web-projects-list");
const importFileInput = $<HTMLInputElement>("web-import-file-input");
const btnImportFile = $<HTMLButtonElement>("web-btn-import-file");

const quickTextModalEl = $<HTMLDivElement>("web-quicktext-modal");
const qtCloseBtn = $<HTMLButtonElement>("web-qt-close");
const qtCancelBtn = $<HTMLButtonElement>("web-qt-cancel");
const qtApplyBtn = $<HTMLButtonElement>("web-qt-apply");
const qtTextarea = $<HTMLTextAreaElement>("web-qt-textarea");

const exportModalEl = $<HTMLDivElement>("web-export-modal");
const expModalCloseBtn = $<HTMLButtonElement>("web-exp-modal-close");

const infoModalEl = $<HTMLDivElement>("web-info-modal");
const infoModalTitleEl = $<HTMLElement>("web-info-modal-title");
const infoModalBodyEl = $<HTMLDivElement>("web-info-modal-body");
const infoModalCloseBtn = $<HTMLButtonElement>("web-info-modal-close");

// ==================== Helpers ====================

function getActiveSheet(): WebSheet {
  return (
    activeProject.sheets.find((s) => s.id === activeProject.activeSheetId) ??
    activeProject.sheets[0]
  );
}

function showToast(msg: string, kind: "ok" | "warn" | "err" = "ok", durationMs = 3400): void {
  window.clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.className = `web-toast ${kind}`;
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add("hidden");
  }, durationMs);
}

function scheduleProjectSave(): void {
  saveStateEl.textContent = "...";
  window.clearTimeout(saveDebounceTimer);
  saveDebounceTimer = window.setTimeout(() => {
    activeProject.updatedAt = Date.now();
    void saveProject(activeProject).then(() => {
      saveStateEl.textContent = t("web.saved");
    });
  }, 260);
}

function pushUndoSnapshot(): void {
  undoStack.push(cloneSheet(getActiveSheet()));
  if (undoStack.length > MAX_UNDO_STEPS) undoStack.shift();
  redoStack = [];
  updateUndoRedoButtons();
}

function updateUndoRedoButtons(): void {
  undoCountEl.textContent = String(undoStack.length);
  btnUndo.disabled = undoStack.length === 0;
  btnRedo.disabled = redoStack.length === 0;
}

function applyUndo(): void {
  const prev = undoStack.pop();
  if (!prev) return;
  const sheet = getActiveSheet();
  redoStack.push(cloneSheet(sheet));
  const idx = activeProject.sheets.findIndex((s) => s.id === sheet.id);
  if (idx >= 0) activeProject.sheets[idx] = prev;
  updateUndoRedoButtons();
  onSheetMutated();
}

function applyRedo(): void {
  const next = redoStack.pop();
  if (!next) return;
  const sheet = getActiveSheet();
  undoStack.push(cloneSheet(sheet));
  const idx = activeProject.sheets.findIndex((s) => s.id === sheet.id);
  if (idx >= 0) activeProject.sheets[idx] = next;
  updateUndoRedoButtons();
  onSheetMutated();
}

function ensureSheetRect(sheet: WebSheet): void {
  if (sheet.cells.length === 0) {
    sheet.cells.push(Array.from({ length: 4 }, () => ({ text: "" })));
  }
  const maxCols = Math.max(1, ...sheet.cells.map((r) => r.length));
  for (const row of sheet.cells) {
    while (row.length < maxCols) row.push({ text: "" });
  }
}

function getNormalizedSelection() {
  const sheet = getActiveSheet();
  ensureSheetRect(sheet);
  return normalizeSelection(selection, sheet.cells.length, sheet.cells[0].length);
}

function isMultiCellSelection(): boolean {
  const norm = getNormalizedSelection();
  return norm.maxRow > norm.minRow || norm.maxCol > norm.minCol;
}

// ==================== Language & Settings ====================

function getBrowserLocaleEnv() {
  const osLocale =
    (typeof navigator !== "undefined" && (navigator.languages?.[0] || navigator.language)) ||
    undefined;
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  return { osLocale, excelLocale: undefined, timeZone };
}

function renderRussianChoicePrompt(offeredCodes: string[]): void {
  langPromptBtnsEl.innerHTML = "";
  for (const code of offeredCodes) {
    const spec = getLanguageSpec(code);
    if (!spec) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = code === "uk" ? "btn btn-mini btn-primary-inline" : "btn btn-mini";
    btn.textContent = spec.nativeName;
    btn.addEventListener("click", async () => {
      settings = {
        ...settings,
        language: { ...settings.language, russianChoice: spec.code },
      };
      langPromptEl.classList.add("hidden");
      saveLocalSettings(settings);
      await applyResolvedLanguage();
    });
    langPromptBtnsEl.appendChild(btn);
  }
  langPromptEl.classList.remove("hidden");
}

async function applyResolvedLanguage(): Promise<void> {
  const effectiveLangCfg = {
    ...settings.language,
    mode: settings.language.mode === "manual" ? ("manual" as const) : ("os" as const),
  };
  const res = resolveLanguagePreference(effectiveLangCfg, getBrowserLocaleEnv());
  await setActiveLanguage(res.language);
  applyDomTranslations(document);
  populateInstrumentSelect();
  renderTuningControls();
  renderGridAndInspector();
  audioPage?.onLanguageChanged();
  pdfStudio?.onLanguageChanged();
  void refreshOfflineStatusUi();

  if (res.promptRussianChoice) {
    renderRussianChoicePrompt(res.offeredLanguages);
  } else {
    langPromptEl.classList.add("hidden");
  }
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

    col.append(lbl, sel);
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
  activeProject.instrument = { ...nextInst, tuningMidi: [...nextInst.tuningMidi] };
  saveLocalSettings(settings);
  scheduleProjectSave();
  renderTuningControls();
  renderGridAndInspector();
  audioPage?.onGlobalSettingsChanged();
  syncPdfIfVisible();
}

function syncSettingsToForm(): void {
  renderTuningControls();
  const langMode = settings.language.mode === "manual" ? "manual" : "os";
  optLangSource.value = langMode;
  optLangManual.value = settings.language.manualCode;
  langManualRowEl.classList.toggle("hidden", langMode !== "manual");

  optNotation.value = settings.notation;
  optOptimize.checked = settings.optimizeProgression;
  optAcross.checked = settings.optimizeAcrossCells;
  optThumb.checked = settings.useThumbOnSixthString;
  optLefthand.checked = settings.renderConfig.leftHanded;
  optFlats.checked = settings.preferFlatsOnTranspose;
  optTheme.value = settings.renderConfig.theme;
  optTuningLabels.value = settings.renderConfig.showTuningLabels;
  optFingers.checked = settings.renderConfig.showFingers;
  optNotes.checked = settings.renderConfig.showNoteNames;
  optRoot.checked = settings.renderConfig.highlightRoot;
}

async function readSettingsFromForm(): Promise<void> {
  const nextLangMode: LanguageSourceMode = optLangSource.value === "manual" ? "manual" : "os";
  const nextManualCode = optLangManual.value || "uk";
  const langChanged =
    nextLangMode !== (settings.language.mode === "manual" ? "manual" : "os") ||
    nextManualCode !== settings.language.manualCode;

  settings = {
    ...settings,
    language: {
      ...settings.language,
      mode: nextLangMode,
      manualCode: nextManualCode,
      russianChoice:
        nextLangMode !== settings.language.mode ? undefined : settings.language.russianChoice,
    },
    notation: (optNotation.value as NotationSystem) || "intl",
    optimizeProgression: optOptimize.checked,
    optimizeAcrossCells: optAcross.checked,
    useThumbOnSixthString: optThumb.checked,
    preferFlatsOnTranspose: optFlats.checked,
    renderConfig: {
      ...settings.renderConfig,
      theme: (optTheme.value as RenderThemeId) || "light",
      showTuningLabels:
        (optTuningLabels.value as RenderConfig["showTuningLabels"]) || "auto",
      showFingers: optFingers.checked,
      showNoteNames: optNotes.checked,
      highlightRoot: optRoot.checked,
      leftHanded: optLefthand.checked,
    },
  };

  langManualRowEl.classList.toggle("hidden", nextLangMode !== "manual");
  saveLocalSettings(settings);

  if (langChanged) {
    await applyResolvedLanguage();
  } else {
    renderGridAndInspector();
    audioPage?.onGlobalSettingsChanged();
    syncPdfIfVisible();
  }
}

// ==================== Grid & Inspector Rendering ====================

function onSheetMutated(): void {
  scheduleProjectSave();
  renderGridAndInspector();
  if (activeView === "audio") {
    void audioPage.refreshScoreFromSource();
  }
  syncPdfIfVisible();
}

function syncPdfIfVisible(replaceAll = false): void {
  if (!pdfStudio) return;
  if (activeView === "pdf" || replaceAll) {
    const snap = buildPdfSnapshotFromWebSheet(getActiveSheet(), settings, selection, false);
    pdfStudio.syncFromLiveSheet(snap, settings, replaceAll);
  }
}

function renderGridAndInspector(): void {
  const sheet = getActiveSheet();
  ensureSheetRect(sheet);
  currentLayout = resolveWebSheetLayout(sheet, settings);
  renderGridTable(sheet, currentLayout);
  renderInspector(sheet, currentLayout);
  renderSheetTabs();
}

function renderGridTable(sheet: WebSheet, layout: ResolvedWebSheetLayout): void {
  const norm = getNormalizedSelection();
  const rowCount = layout.rowCount;
  const colCount = layout.colCount;

  const table = document.createElement("table");
  table.className = "chord-sheet-table";

  // Header row (A, B, C...)
  const thead = document.createElement("thead");
  const hTr = document.createElement("tr");

  const cornerTh = document.createElement("th");
  cornerTh.className = "row-num-col";
  cornerTh.innerHTML = `<span class="ui-ico ui-ico-xs">${svgIcon("select-all")}</span>`;
  cornerTh.title = t("audio.selectAll");
  cornerTh.addEventListener("click", () => {
    selection = {
      startRow: 0,
      startCol: 0,
      endRow: rowCount - 1,
      endCol: colCount - 1,
    };
    renderGridAndInspector();
  });
  hTr.appendChild(cornerTh);

  for (let c = 0; c < colCount; c++) {
    const th = document.createElement("th");
    th.textContent = colIndexToLetter(c);
    th.addEventListener("click", () => {
      selection = { startRow: 0, startCol: c, endRow: rowCount - 1, endCol: c };
      renderGridAndInspector();
    });
    hTr.appendChild(th);
  }
  thead.appendChild(hTr);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  for (let r = 0; r < rowCount; r++) {
    const tr = document.createElement("tr");
    const rawRow = sheet.cells[r];
    const rowHasAnyDiagram = layout.cells[r].some((c) => c.kind === "diagram");
    const nonEmptyIndices: number[] = [];
    for (let c = 0; c < colCount; c++) {
      if (rawRow[c]?.text.trim()) nonEmptyIndices.push(c);
    }
    const isFullSpanHeaderRow =
      sheetViewMode === "diagrams" &&
      nonEmptyIndices.length === 1 &&
      nonEmptyIndices[0] === 0 &&
      layout.cells[r][0].kind === "text" &&
      Boolean(rawRow[0].style?.isHeader);

    // Row number + quick delete button
    const numTd = document.createElement("td");
    numTd.className = "row-num-cell";
    const numWrap = document.createElement("div");
    numWrap.className = "row-num-wrap";
    const numSpan = document.createElement("span");
    numSpan.textContent = String(r + 1);
    numWrap.appendChild(numSpan);

    if (rowCount > 1) {
      const delRowBtn = document.createElement("button");
      delRowBtn.type = "button";
      delRowBtn.className = "row-del-mini";
      delRowBtn.textContent = "×";
      delRowBtn.title = t("web.delRowTitle");
      delRowBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        pushUndoSnapshot();
        sheet.cells.splice(r, 1);
        ensureSheetRect(sheet);
        selection = {
          startRow: Math.min(r, sheet.cells.length - 1),
          startCol: 0,
          endRow: Math.min(r, sheet.cells.length - 1),
          endCol: 0,
        };
        onSheetMutated();
      });
      numWrap.appendChild(delRowBtn);
    }

    numTd.appendChild(numWrap);
    numTd.addEventListener("click", () => {
      selection = { startRow: r, startCol: 0, endRow: r, endCol: colCount - 1 };
      renderGridAndInspector();
    });
    tr.appendChild(numTd);

    if (isFullSpanHeaderRow) {
      const td = document.createElement("td");
      td.colSpan = colCount;
      td.className = "grid-cell header-cell";
      if (r >= norm.minRow && r <= norm.maxRow) td.classList.add("selected");
      if (r === norm.activeRow && norm.activeCol === 0) td.classList.add("active-cell");
      const txtDiv = document.createElement("div");
      txtDiv.className = "grid-cell-text";
      txtDiv.textContent = rawRow[0].text;
      td.appendChild(txtDiv);
      td.addEventListener("click", (ev) => handleCellClick(r, 0, ev));
      td.addEventListener("dblclick", () => focusActiveCellInput());
      tr.appendChild(td);
      tbody.appendChild(tr);
      continue;
    }

    for (let c = 0; c < colCount; c++) {
      const rawCell = rawRow[c];
      const resCell = layout.cells[r][c];
      const td = document.createElement("td");
      td.className = "grid-cell";
      td.dataset.row = String(r);
      td.dataset.col = String(c);
      const cellMeasureId = `${sheet.id}!${resCell.address}`;
      td.dataset.measureId = cellMeasureId;

      if (rawCell.style?.isHeader) {
        td.classList.add("header-cell");
      } else if (!rowHasAnyDiagram || sheetViewMode === "text") {
        td.classList.add("compact-row");
      }

      if (r >= norm.minRow && r <= norm.maxRow && c >= norm.minCol && c <= norm.maxCol) {
        td.classList.add("selected");
      }
      if (r === norm.activeRow && c === norm.activeCol) {
        td.classList.add("active-cell");
      }
      if (playingMeasureId && playingMeasureId === cellMeasureId) {
        td.classList.add("playing-cell");
      }

      if (sheetViewMode === "text") {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "grid-inline-input";
        inp.value = rawCell.text;
        inp.autocomplete = "off";
        inp.spellcheck = false;
        inp.addEventListener("focus", () => {
          selection = { startRow: r, startCol: c, endRow: r, endCol: c };
          updateActiveCellStylesOnly();
          if (currentLayout) renderInspector(sheet, currentLayout);
        });
        inp.addEventListener("input", () => {
          updateCellText(r, c, inp.value, false);
        });
        inp.addEventListener("change", () => {
          renderGridAndInspector();
        });
        inp.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            moveActiveCell(1, 0, true);
          }
        });
        td.appendChild(inp);
      } else if (resCell.kind === "diagram" && resCell.svg) {
        const wrap = document.createElement("div");
        wrap.className = "grid-cell-svg-wrap";
        wrap.innerHTML = resCell.svg;
        td.appendChild(wrap);
        if (rawCell.pinned && Object.keys(rawCell.pinned).length > 0) {
          const pin = document.createElement("span");
          pin.className = "grid-cell-pin-dot";
          pin.innerHTML = svgIcon("pin");
          td.appendChild(pin);
        }
      } else if (rawCell.text.trim()) {
        const txtDiv = document.createElement("div");
        txtDiv.className = "grid-cell-text";
        txtDiv.textContent = rawCell.text;
        td.appendChild(txtDiv);
      } else {
        const emptyDiv = document.createElement("div");
        emptyDiv.className = "grid-cell-empty";
        emptyDiv.textContent = resCell.address;
        td.appendChild(emptyDiv);
      }

      if (sheetViewMode === "diagrams") {
        td.addEventListener("click", (ev) => handleCellClick(r, c, ev));
        td.addEventListener("dblclick", () => focusActiveCellInput());
      }
      tr.appendChild(td);
    }

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  gridContainerEl.innerHTML = "";
  gridContainerEl.appendChild(table);
}

function updateActiveCellStylesOnly(): void {
  const norm = getNormalizedSelection();
  for (const td of gridContainerEl.querySelectorAll<HTMLTableCellElement>("td.grid-cell")) {
    const r = Number(td.dataset.row);
    const c = Number(td.dataset.col);
    if (!Number.isFinite(r) || !Number.isFinite(c)) continue;
    td.classList.toggle(
      "selected",
      r >= norm.minRow && r <= norm.maxRow && c >= norm.minCol && c <= norm.maxCol
    );
    td.classList.toggle("active-cell", r === norm.activeRow && c === norm.activeCol);
  }
}

function handleCellClick(r: number, c: number, ev: MouseEvent): void {
  if (ev.shiftKey) {
    selection = { ...selection, endRow: r, endCol: c };
  } else if (rangeSelectTouchMode) {
    if (!rangeAnchorPending) {
      selection = { startRow: r, startCol: c, endRow: r, endCol: c };
      rangeAnchorPending = true;
    } else {
      selection = { ...selection, endRow: r, endCol: c };
      rangeAnchorPending = false;
    }
  } else {
    selection = { startRow: r, startCol: c, endRow: r, endCol: c };
  }
  inspectorChordIdx = 0;
  renderGridAndInspector();
  if (activeView === "audio") {
    void audioPage.refreshScoreFromSource();
  }
}

function focusActiveCellInput(): void {
  const isMobile = window.innerWidth <= 860;
  const target = isMobile ? mobCellInput : cellInput;
  target.focus();
  target.select();
}

function moveActiveCell(dRow: number, dCol: number, focusTextGrid = false): void {
  const sheet = getActiveSheet();
  ensureSheetRect(sheet);
  const norm = getNormalizedSelection();
  let nextR = norm.activeRow + dRow;
  let nextC = norm.activeCol + dCol;
  const cols = sheet.cells[0].length;
  if (nextC >= cols) {
    nextC = 0;
    nextR++;
  }
  if (nextR >= sheet.cells.length) {
    pushUndoSnapshot();
    sheet.cells.push(Array.from({ length: cols }, () => ({ text: "" })));
  }
  nextR = Math.max(0, Math.min(sheet.cells.length - 1, nextR));
  nextC = Math.max(0, Math.min(cols - 1, nextC));
  selection = { startRow: nextR, startCol: nextC, endRow: nextR, endCol: nextC };
  inspectorChordIdx = 0;
  renderGridAndInspector();

  if (focusTextGrid && sheetViewMode === "text") {
    const inp = gridContainerEl.querySelector<HTMLInputElement>(
      `td[data-row="${nextR}"][data-col="${nextC}"] input`
    );
    inp?.focus();
  } else if (window.innerWidth <= 860) {
    mobCellInput.focus();
  }
}

function updateCellText(r: number, c: number, newText: string, reRenderGrid = true): void {
  const sheet = getActiveSheet();
  const cell = sheet.cells[r]?.[c];
  if (!cell || cell.text === newText) return;
  cell.text = newText;
  cell.pinned = undefined;
  cell.voicingIndices = undefined;
  scheduleProjectSave();
  if (reRenderGrid) {
    renderGridAndInspector();
  } else {
    currentLayout = resolveWebSheetLayout(sheet, settings);
    renderInspector(sheet, currentLayout);
  }
  if (activeView === "audio") {
    void audioPage.refreshScoreFromSource();
  }
  syncPdfIfVisible();
}

function renderInspector(sheet: WebSheet, layout: ResolvedWebSheetLayout): void {
  const norm = getNormalizedSelection();
  const r = norm.activeRow;
  const c = norm.activeCol;
  const rawCell = sheet.cells[r]?.[c] ?? { text: "" };
  const resCell = layout.cells[r]?.[c];

  const addrLabel = isMultiCellSelection()
    ? `${formatCellAddress(norm.minRow, norm.minCol)}:${formatCellAddress(norm.maxRow, norm.maxCol)}`
    : formatCellAddress(r, c);

  inspAddrEl.textContent = addrLabel;
  mobAddrEl.textContent = addrLabel;

  if (document.activeElement !== cellInput) {
    cellInput.value = rawCell.text;
  }
  if (document.activeElement !== mobCellInput) {
    mobCellInput.value = rawCell.text;
  }

  btnToggleHeader.classList.toggle("active", Boolean(rawCell.style?.isHeader));

  if (!resCell || resCell.kind !== "diagram" || !resCell.svg) {
    inspEmptyEl.classList.remove("hidden");
    inspBodyEl.classList.add("hidden");
    return;
  }

  inspEmptyEl.classList.add("hidden");
  inspBodyEl.classList.remove("hidden");
  inspSvgEl.innerHTML = resCell.svg;

  const hasChords = resCell.chords.length > 0;
  inspChipsEl.innerHTML = "";
  if (!hasChords) {
    vLabelEl.textContent = t("inspector.notationMark", { raw: resCell.rawText });
    btnVPrev.disabled = true;
    btnVNext.disabled = true;
    btnUnpin.classList.add("hidden");
    return;
  }

  if (inspectorChordIdx >= resCell.chords.length) {
    inspectorChordIdx = 0;
  }

  if (resCell.chords.length > 1) {
    resCell.chords.forEach((ch, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `chord-chip${idx === inspectorChordIdx ? " active" : ""}`;
      chip.textContent = ch.chord.displayName;
      if (ch.isPinned) {
        const pinSpan = document.createElement("span");
        pinSpan.className = "ui-ico ui-ico-pin";
        pinSpan.innerHTML = svgIcon("pin");
        chip.appendChild(pinSpan);
      }
      chip.addEventListener("click", () => {
        inspectorChordIdx = idx;
        renderInspector(sheet, layout);
      });
      inspChipsEl.appendChild(chip);
    });
  }

  const activeChord = resCell.chords[inspectorChordIdx];
  const curIdx = Math.max(
    0,
    Math.min(activeChord.selectedVoicingIndex, activeChord.candidates.length - 1)
  );
  const curVoicing = activeChord.candidates[curIdx];
  const instProfile = getInstrumentProfile(resCell.instrument.instrumentId);

  if (instProfile.kind === "piano") {
    vLabelEl.textContent = `${activeChord.chord.displayName}: ${curIdx + 1} / ${activeChord.candidates.length} (${curVoicing.label ?? t("inspector.piano")})`;
  } else {
    const diffLabel = t(`diff.${curVoicing.difficulty}`);
    vLabelEl.textContent = `${activeChord.chord.displayName}: ${curIdx + 1} / ${activeChord.candidates.length} (${diffLabel}, ${t("inspector.fret", { fret: curVoicing.baseFret })})`;
  }

  const hasMultiple = activeChord.candidates.length > 1;
  btnVPrev.disabled = !hasMultiple;
  btnVNext.disabled = !hasMultiple;
  const hasAnyPin = Boolean(rawCell.pinned && Object.keys(rawCell.pinned).length > 0);
  btnUnpin.classList.toggle("hidden", !hasAnyPin);
}

function stepVoicing(delta: number): void {
  if (!currentLayout) return;
  const sheet = getActiveSheet();
  const norm = getNormalizedSelection();
  const resCell = currentLayout.cells[norm.activeRow]?.[norm.activeCol];
  const rawCell = sheet.cells[norm.activeRow]?.[norm.activeCol];
  if (!resCell || !rawCell || resCell.chords.length === 0) return;

  const ch = resCell.chords[inspectorChordIdx];
  if (!ch || ch.candidates.length <= 1) return;

  pushUndoSnapshot();
  const nextIdx = (ch.selectedVoicingIndex + delta + ch.candidates.length) % ch.candidates.length;
  rawCell.pinned = { ...(rawCell.pinned ?? {}), [inspectorChordIdx]: nextIdx };
  onSheetMutated();
}

function insertSymbolIntoActiveCell(sym: string, noSpace = false): void {
  const sheet = getActiveSheet();
  const norm = getNormalizedSelection();
  const cell = sheet.cells[norm.activeRow]?.[norm.activeCol];
  if (!cell) return;

  pushUndoSnapshot();
  const cur = cell.text;
  let next: string;
  if (!cur) {
    next = sym.trimStart();
  } else if (noSpace || sym.startsWith(" ")) {
    next = cur + sym;
  } else {
    const sep = cur.endsWith(" ") ? "" : " ";
    next = cur + sep + sym;
  }
  cell.text = next;
  cell.pinned = undefined;
  cell.voicingIndices = undefined;
  onSheetMutated();

  const inp = window.innerWidth <= 860 ? mobCellInput : cellInput;
  inp.value = next;
  inp.focus();
  inp.setSelectionRange(next.length, next.length);
}

function populateSymbolChips(container: HTMLElement): void {
  container.innerHTML = "";
  for (const item of QUICK_SYMBOLS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "web-sym-chip";
    btn.textContent = item.label;
    btn.addEventListener("click", () => insertSymbolIntoActiveCell(item.insert, item.noSpace));
    container.appendChild(btn);
  }
}

function highlightPlayingCellInGrid(measureId: string | null): void {
  playingMeasureId = measureId;
  for (const td of gridContainerEl.querySelectorAll<HTMLTableCellElement>("td.grid-cell")) {
    const isHit = Boolean(measureId && td.dataset.measureId === measureId);
    td.classList.toggle("playing-cell", isHit);
    if (isHit) {
      td.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
}

// ==================== Sheet Tabs & Projects Library ====================

function renderSheetTabs(): void {
  sheetTabsEl.innerHTML = "";
  for (const sh of activeProject.sheets) {
    const isAct = sh.id === activeProject.activeSheetId;
    const tab = document.createElement("div");
    tab.className = `web-sheet-tab${isAct ? " active" : ""}`;

    const lbl = document.createElement("span");
    lbl.textContent = sh.name;
    tab.appendChild(lbl);

    tab.addEventListener("click", () => {
      if (activeProject.activeSheetId === sh.id) return;
      activeProject.activeSheetId = sh.id;
      undoStack = [];
      redoStack = [];
      updateUndoRedoButtons();
      selection = { startRow: 0, startCol: 0, endRow: 0, endCol: 0 };
      scheduleProjectSave();
      renderGridAndInspector();
      if (activeView === "audio") void audioPage.refreshScoreFromSource();
      syncPdfIfVisible(true);
    });

    tab.addEventListener("dblclick", () => {
      const renamed = window.prompt(t("web.renameSheetPrompt"), sh.name);
      if (renamed && renamed.trim()) {
        sh.name = renamed.trim().slice(0, 31);
        scheduleProjectSave();
        renderSheetTabs();
      }
    });

    if (activeProject.sheets.length > 1) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "web-sheet-tab-del";
      del.textContent = "×";
      del.addEventListener("click", (ev) => {
        ev.stopPropagation();
        activeProject.sheets = activeProject.sheets.filter((s) => s.id !== sh.id);
        if (activeProject.activeSheetId === sh.id) {
          activeProject.activeSheetId = activeProject.sheets[0].id;
        }
        undoStack = [];
        redoStack = [];
        updateUndoRedoButtons();
        scheduleProjectSave();
        renderGridAndInspector();
      });
      tab.appendChild(del);
    }

    sheetTabsEl.appendChild(tab);
  }
}

function renderProjectsDrawerList(): void {
  projectsListEl.innerHTML = "";
  for (const proj of projects) {
    const isAct = proj.id === activeProject.id;
    const item = document.createElement("div");
    item.className = `web-project-item${isAct ? " active" : ""}`;

    const info = document.createElement("div");
    info.className = "web-project-item-info";

    const name = document.createElement("div");
    name.className = "web-project-item-name";
    name.textContent = proj.name;

    const meta = document.createElement("div");
    meta.className = "web-project-item-meta";
    const dt = new Date(proj.updatedAt || proj.createdAt).toLocaleDateString();
    meta.textContent = `${proj.sheets.length} ${t("web.sheetsCountShort")} • ${dt}`;

    info.append(name, meta);
    item.appendChild(info);

    if (projects.length > 1) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "range-del-btn";
      del.textContent = "×";
      del.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        await deleteProjectById(proj.id);
        projects = projects.filter((p) => p.id !== proj.id);
        if (activeProject.id === proj.id) {
          selectActiveProject(projects[0]);
        }
        renderProjectsDrawerList();
      });
      item.appendChild(del);
    }

    item.addEventListener("click", () => {
      selectActiveProject(proj);
      closeDrawer();
    });

    projectsListEl.appendChild(item);
  }
}

function selectActiveProject(proj: WebProject): void {
  activeProject = proj;
  setSavedActiveProjectId(proj.id);
  projectNameInput.value = proj.name;
  undoStack = [];
  redoStack = [];
  updateUndoRedoButtons();
  selection = { startRow: 0, startCol: 0, endRow: 0, endCol: 0 };

  if (proj.instrument) {
    settings = {
      ...settings,
      instrument: {
        ...proj.instrument,
        tuningMidi: [...proj.instrument.tuningMidi],
      },
    };
    renderTuningControls();
  }

  renderGridAndInspector();
  renderProjectsDrawerList();
  if (activeView === "audio") {
    void audioPage.refreshScoreFromSource();
  }
  syncPdfIfVisible(true);
}

// ==================== View Routing ====================

function setActiveView(view: WebViewId): void {
  const prev = activeView;
  activeView = view;
  webAppEl.dataset.view = view;
  closeMobileInspector();

  const isPdf = view === "pdf";
  const isAudio = view === "audio";

  workspaceStageEl.classList.toggle("hidden", isPdf);
  pdfPaneEl.classList.toggle("hidden", !isPdf);

  // Desktop split: Sheet shows sidePane, Audio shows audioPane alongside sheetPane!
  sidePaneEl.classList.toggle("hidden", isAudio);
  audioPaneEl.classList.toggle("hidden", !isAudio);

  // Update desktop nav active & ARIA states
  const isSheetOrTools = view === "sheet" || view === "tools";
  navSheetBtn.classList.toggle("active", isSheetOrTools);
  navSheetBtn.setAttribute("aria-selected", String(isSheetOrTools));
  navAudioBtn.classList.toggle("active", isAudio);
  navAudioBtn.setAttribute("aria-selected", String(isAudio));
  navPdfBtn.classList.toggle("active", isPdf);
  navPdfBtn.setAttribute("aria-selected", String(isPdf));

  // Update mobile bottom nav active & ARIA states
  bnavSheetBtn.classList.toggle("active", view === "sheet");
  bnavSheetBtn.setAttribute("aria-selected", String(view === "sheet"));
  bnavToolsBtn.classList.toggle("active", view === "tools");
  bnavToolsBtn.setAttribute("aria-selected", String(view === "tools"));
  bnavAudioBtn.classList.toggle("active", isAudio);
  bnavAudioBtn.setAttribute("aria-selected", String(isAudio));
  bnavPdfBtn.classList.toggle("active", isPdf);
  bnavPdfBtn.setAttribute("aria-selected", String(isPdf));

  if (isAudio) {
    void audioPage.onTabActivated();
  } else if (prev === "audio") {
    audioPage.onTabDeactivated();
    highlightPlayingCellInGrid(null);
  }

  if (isPdf) {
    const snap = buildPdfSnapshotFromWebSheet(getActiveSheet(), settings, selection, false);
    pdfStudio.syncFromLiveSheet(snap, settings, pdfStudio.getRangesCount() === 0);
    pdfStudio.refreshLayout();
  }
}

function openMobileInspector(): void {
  webAppEl.classList.add("mobile-inspector-open");
  backdropEl.classList.remove("hidden");
}

function closeMobileInspector(): void {
  webAppEl.classList.remove("mobile-inspector-open");
  if (drawerEl.classList.contains("hidden")) {
    backdropEl.classList.add("hidden");
  }
}

function openDrawer(): void {
  renderProjectsDrawerList();
  drawerEl.classList.remove("hidden");
  backdropEl.classList.remove("hidden");
}

function closeDrawer(): void {
  drawerEl.classList.add("hidden");
  if (!webAppEl.classList.contains("mobile-inspector-open")) {
    backdropEl.classList.add("hidden");
  }
}

// ==================== Import / Export Actions ====================

async function handleExportXlsx(): Promise<void> {
  closeExportModal();
  closeDrawer();
  showToast(t("web.toastXlsxGenerating"), "warn", 8000);
  try {
    const res = await exportProjectToXlsx(activeProject, settings);
    const outcome = await saveFileBlob(
      res.blob,
      res.fileName,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".xlsx",
      "Microsoft Excel Workbook (.xlsx)"
    );
    if (outcome === "cancelled") {
      showToast(t("status.pdfCancelled"), "warn");
    } else {
      showToast(
        t("web.toastXlsxDone", {
          file: res.fileName,
          diagrams: res.diagramCount,
        }),
        "ok"
      );
    }
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), "err", 5000);
  }
}

async function handleExportQuickPdf(): Promise<void> {
  closeExportModal();
  closeDrawer();
  showToast(t("status.pdfGenerating"), "warn", 8000);
  try {
    const snap = buildPdfSnapshotFromWebSheet(getActiveSheet(), settings, selection, false);
    const res = await generateVectorPdf(snap, settings, settings.pdfOptions);
    const outcome = await savePdfBlobToDisk(res.blob, res.fileName);
    if (outcome === "cancelled") {
      showToast(t("status.pdfCancelled"), "warn");
    } else {
      showToast(
        t("status.pdfDownloaded", {
          file: res.fileName,
          pages: res.pageCount,
          diagrams: res.diagramCount,
          ms: res.elapsedMs,
        }),
        "ok"
      );
    }
  } catch (err) {
    showToast(t("status.pdfErr", { err: err instanceof Error ? err.message : String(err) }), "err");
  }
}

async function handleExportPng(): Promise<void> {
  closeExportModal();
  closeDrawer();
  try {
    const { blob, fileName } = await exportSheetToPngBlob(getActiveSheet(), settings, 2);
    const outcome = await saveFileBlob(blob, fileName, "image/png", ".png", "PNG Image");
    if (outcome !== "cancelled") showToast(t("web.toastSavedFile", { file: fileName }), "ok");
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), "err");
  }
}

async function handleExportSvg(): Promise<void> {
  closeExportModal();
  closeDrawer();
  try {
    const sheet = getActiveSheet();
    const { svg } = buildCompositeSheetSvg(sheet, settings);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const fileName = `${sheet.name.replace(/[\\/:*?"<>|]/g, "_") || "chords"}.svg`;
    const outcome = await saveFileBlob(blob, fileName, "image/svg+xml", ".svg", "SVG Vector Image");
    if (outcome !== "cancelled") showToast(t("web.toastSavedFile", { file: fileName }), "ok");
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), "err");
  }
}

async function handleExportJson(): Promise<void> {
  closeExportModal();
  closeDrawer();
  const blob = new Blob([JSON.stringify(activeProject, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const fileName = `${activeProject.name.replace(/[\\/:*?"<>|]/g, "_") || "song"}.xcd.json`;
  const outcome = await saveFileBlob(blob, fileName, "application/json", ".json", "Chord Diagrams Project");
  if (outcome !== "cancelled") showToast(t("web.toastSavedFile", { file: fileName }), "ok");
}

async function handleShareLink(): Promise<void> {
  closeExportModal();
  closeDrawer();
  try {
    const hash = await encodeProjectShareHash(activeProject);
    const url = `${window.location.origin}${window.location.pathname}#xcd=${hash}`;
    if (navigator.share && window.innerWidth <= 860) {
      try {
        await navigator.share({ title: activeProject.name, url });
        return;
      } catch {
        // Fall through to clipboard copy
      }
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      showToast(t("web.toastLinkCopied"), "ok");
    } else {
      window.prompt(t("web.shareLink"), url);
    }
  } catch (err) {
    showToast(err instanceof Error ? err.message : String(err), "err");
  }
}

async function handleImportFile(file: File): Promise<void> {
  try {
    let imported: WebProject;
    if (file.name.toLowerCase().endsWith(".xlsx")) {
      const buf = await file.arrayBuffer();
      imported = await importXlsxToProject(buf, file.name, settings.notation);
    } else {
      const txt = await file.text();
      imported = importTextOrJsonToProject(txt, file.name, settings.notation);
    }
    await saveProject(imported);
    projects.unshift(imported);
    selectActiveProject(imported);
    closeDrawer();
    showToast(t("web.toastImported", { name: imported.name }), "ok");
  } catch (err) {
    showToast(
      t("web.toastImportErr", { err: err instanceof Error ? err.message : String(err) }),
      "err",
      5000
    );
  }
}

function closeExportModal(): void {
  exportModalEl.classList.add("hidden");
}

function showInfoModal(title: string, htmlBody: string): void {
  infoModalTitleEl.textContent = title;
  infoModalBodyEl.innerHTML = htmlBody;
  infoModalEl.classList.remove("hidden");
}

// ==================== Offline PWA Manager UI ====================

async function refreshOfflineStatusUi(): Promise<void> {
  offlineDotEl.classList.toggle("hidden", navigator.onLine !== false);
  const st = await inspectOfflineCacheStatus();
  if (!st.supported) {
    offlineStatusEl.textContent = t("web.offlineUnsupported");
    btnDownloadOffline.disabled = true;
    return;
  }
  offlineStatusEl.textContent = t("web.offlineStatus", {
    fonts: st.cachedFonts,
    totalFonts: st.totalFonts,
    samples: st.cachedSampleEntries,
  });
}

function updateInstallButtonVisibility(): void {
  const installed = isRunningAsInstalledPwa();
  const canPrompt = Boolean(deferredInstallPrompt) || isIosSafari();
  btnInstall.classList.toggle("hidden", installed || !canPrompt);
}

// ==================== Event Bindings ====================

function bindEvents(): void {
  // Desktop & Mobile Navigation
  navSheetBtn.addEventListener("click", () => setActiveView("sheet"));
  navAudioBtn.addEventListener("click", () => setActiveView("audio"));
  navPdfBtn.addEventListener("click", () => setActiveView("pdf"));
  bnavSheetBtn.addEventListener("click", () => setActiveView("sheet"));
  bnavToolsBtn.addEventListener("click", () => setActiveView("tools"));
  bnavAudioBtn.addEventListener("click", () => setActiveView("audio"));
  bnavPdfBtn.addEventListener("click", () => setActiveView("pdf"));

  // Project name inline edit
  projectNameInput.addEventListener("input", () => {
    const val = projectNameInput.value.trim();
    if (val) {
      activeProject.name = val;
      scheduleProjectSave();
    }
  });

  // Drawer & Backdrop
  btnDrawer.addEventListener("click", openDrawer);
  drawerCloseBtn.addEventListener("click", closeDrawer);
  backdropEl.addEventListener("click", () => {
    closeDrawer();
    closeMobileInspector();
  });

  btnNewProject.addEventListener("click", async () => {
    const proj = createBlankProject(
      `${t("web.newSongDefault")} ${projects.length + 1}`,
      t("web.defaultSheetName")
    );
    await saveProject(proj);
    projects.unshift(proj);
    selectActiveProject(proj);
    closeDrawer();
  });

  btnImportFile.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });
  importFileInput.addEventListener("change", () => {
    const file = importFileInput.files?.[0];
    if (file) void handleImportFile(file);
  });

  // Export modal & drawer export buttons
  btnExportMenu.addEventListener("click", () => exportModalEl.classList.remove("hidden"));
  expModalCloseBtn.addEventListener("click", closeExportModal);
  exportModalEl.addEventListener("click", (ev) => {
    if (ev.target === exportModalEl) closeExportModal();
  });

  for (const id of ["web-exp-xlsx", "web-mexp-xlsx"]) {
    $(id).addEventListener("click", () => void handleExportXlsx());
  }
  for (const id of ["web-exp-pdf", "web-mexp-pdf"]) {
    $(id).addEventListener("click", () => void handleExportQuickPdf());
  }
  for (const id of ["web-exp-png", "web-mexp-png"]) {
    $(id).addEventListener("click", () => void handleExportPng());
  }
  for (const id of ["web-exp-svg", "web-mexp-svg"]) {
    $(id).addEventListener("click", () => void handleExportSvg());
  }
  for (const id of ["web-exp-json", "web-mexp-json"]) {
    $(id).addEventListener("click", () => void handleExportJson());
  }
  for (const id of ["web-exp-share", "web-mexp-share"]) {
    $(id).addEventListener("click", () => void handleShareLink());
  }

  // Excel Add-in info modal
  btnExcelInfo.addEventListener("click", () => {
    showInfoModal(
      t("web.excelAddinSec"),
      `<p>${t("web.excelAddinDesc")}</p>
       <a class="btn btn-primary" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Setup-win.exe" target="_blank" rel="noopener"><span class="ui-ico">${svgIcon("windows")}</span> Windows Installer (.exe)</a>
       <a class="btn btn-secondary" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams/releases/latest/download/ExcelChordDiagrams-Installer-macos.dmg" target="_blank" rel="noopener"><span class="ui-ico">${svgIcon("apple")}</span> macOS Installer (.dmg)</a>
       <a class="btn btn-secondary" href="./manifest.xml" download="manifest.xml"><span class="ui-ico">${svgIcon("globe")}</span> Excel for the Web (manifest.xml)</a>
       <a class="btn btn-mini" href="https://github.com/Mykola-Lyutenko/excel-chord-diagrams" target="_blank" rel="noopener">GitHub</a>`
    );
  });
  infoModalCloseBtn.addEventListener("click", () => infoModalEl.classList.add("hidden"));
  infoModalEl.addEventListener("click", (ev) => {
    if (ev.target === infoModalEl) infoModalEl.classList.add("hidden");
  });

  // View Mode (Diagrams vs Text)
  btnModeDiagrams.addEventListener("click", () => {
    sheetViewMode = "diagrams";
    btnModeDiagrams.classList.add("active");
    btnModeText.classList.remove("active");
    renderGridAndInspector();
  });
  btnModeText.addEventListener("click", () => {
    sheetViewMode = "text";
    btnModeText.classList.add("active");
    btnModeDiagrams.classList.remove("active");
    renderGridAndInspector();
  });

  // Quick Bulk Text Modal
  btnQuickText.addEventListener("click", () => {
    qtTextarea.value = serializeGridToQuickText(getActiveSheet());
    quickTextModalEl.classList.remove("hidden");
    qtTextarea.focus();
  });
  const closeQt = () => quickTextModalEl.classList.add("hidden");
  qtCloseBtn.addEventListener("click", closeQt);
  qtCancelBtn.addEventListener("click", closeQt);
  quickTextModalEl.addEventListener("click", (ev) => {
    if (ev.target === quickTextModalEl) closeQt();
  });
  qtApplyBtn.addEventListener("click", () => {
    const sheet = getActiveSheet();
    pushUndoSnapshot();
    sheet.cells = parseQuickTextToGrid(qtTextarea.value, settings.notation, 4);
    selection = { startRow: 0, startCol: 0, endRow: 0, endCol: 0 };
    closeQt();
    onSheetMutated();
  });

  // Undo / Redo / Range Select
  btnUndo.addEventListener("click", applyUndo);
  btnRedo.addEventListener("click", applyRedo);
  btnRangeSelect.addEventListener("click", () => {
    rangeSelectTouchMode = !rangeSelectTouchMode;
    rangeAnchorPending = false;
    btnRangeSelect.classList.toggle("active", rangeSelectTouchMode);
    btnRangeSelect.setAttribute("aria-pressed", String(rangeSelectTouchMode));
  });

  // Transpose buttons (both toolbar and tools tab)
  for (const trBtn of document.querySelectorAll<HTMLButtonElement>(".web-tr-btn")) {
    trBtn.addEventListener("click", () => {
      const semi = Number(trBtn.dataset.semi || 0);
      if (!semi) return;
      const sheet = getActiveSheet();
      pushUndoSnapshot();
      const targetSel = isMultiCellSelection() ? selection : null;
      const { changedCount } = transposeWebSheetCells(sheet, semi, settings, targetSel);
      if (changedCount === 0) {
        undoStack.pop();
        updateUndoRedoButtons();
        showToast(t("status.noTranspose"), "warn");
      } else {
        onSheetMutated();
        const sign = semi > 0 ? `+${semi}` : `${semi}`;
        showToast(t("web.toastTransposed", { sign, count: changedCount }), "ok");
      }
    });
  }

  // Grid structure buttons
  const addBarRow = () => {
    const sheet = getActiveSheet();
    ensureSheetRect(sheet);
    pushUndoSnapshot();
    const cols = sheet.cells[0].length;
    sheet.cells.push(Array.from({ length: cols }, () => ({ text: "" })));
    const newR = sheet.cells.length - 1;
    selection = { startRow: newR, startCol: 0, endRow: newR, endCol: 0 };
    onSheetMutated();
  };
  const addSectionRow = () => {
    const sheet = getActiveSheet();
    ensureSheetRect(sheet);
    pushUndoSnapshot();
    const cols = sheet.cells[0].length;
    const row: WebGridCell[] = Array.from({ length: cols }, (_, idx) =>
      idx === 0
        ? { text: t("web.sectionPlaceholder"), style: { isHeader: true, bold: true } }
        : { text: "" }
    );
    sheet.cells.push(row);
    const newR = sheet.cells.length - 1;
    selection = { startRow: newR, startCol: 0, endRow: newR, endCol: 0 };
    onSheetMutated();
    focusActiveCellInput();
  };

  btnAddRow.addEventListener("click", addBarRow);
  btnAddRowBtm.addEventListener("click", addBarRow);
  btnAddSection.addEventListener("click", addSectionRow);
  btnAddSecBtm.addEventListener("click", addSectionRow);

  btnAddCol.addEventListener("click", () => {
    const sheet = getActiveSheet();
    ensureSheetRect(sheet);
    if (sheet.cells[0].length >= 12) return;
    pushUndoSnapshot();
    for (const row of sheet.cells) row.push({ text: "" });
    onSheetMutated();
  });

  btnDelCol.addEventListener("click", () => {
    const sheet = getActiveSheet();
    ensureSheetRect(sheet);
    if (sheet.cells[0].length <= 1) return;
    pushUndoSnapshot();
    for (const row of sheet.cells) row.pop();
    onSheetMutated();
  });

  btnAddSheet.addEventListener("click", () => {
    const nextNum = activeProject.sheets.length + 1;
    const newSh = createBlankSheet(`${t("web.defaultSheetName")} ${nextNum}`, 4, 4);
    activeProject.sheets.push(newSh);
    activeProject.activeSheetId = newSh.id;
    undoStack = [];
    redoStack = [];
    updateUndoRedoButtons();
    selection = { startRow: 0, startCol: 0, endRow: 0, endCol: 0 };
    scheduleProjectSave();
    renderGridAndInspector();
    syncPdfIfVisible(true);
  });

  // Cell input (Desktop inspector + Mobile dock)
  const handleCellInputEdit = (val: string) => {
    const norm = getNormalizedSelection();
    updateCellText(norm.activeRow, norm.activeCol, val, true);
  };
  let undoPushedForTyping = false;
  for (const inp of [cellInput, mobCellInput]) {
    inp.addEventListener("focus", () => {
      undoPushedForTyping = false;
    });
    inp.addEventListener("input", () => {
      if (!undoPushedForTyping) {
        pushUndoSnapshot();
        undoPushedForTyping = true;
      }
      handleCellInputEdit(inp.value);
    });
    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        moveActiveCell(0, 1);
      }
    });
  }

  mobBtnNext.addEventListener("click", () => moveActiveCell(0, 1));
  mobBtnInspector.addEventListener("click", openMobileInspector);
  inspCloseMobBtn.addEventListener("click", closeMobileInspector);

  btnToggleHeader.addEventListener("click", () => {
    const sheet = getActiveSheet();
    const norm = getNormalizedSelection();
    const cell = sheet.cells[norm.activeRow]?.[norm.activeCol];
    if (!cell) return;
    pushUndoSnapshot();
    const nextHdr = !cell.style?.isHeader;
    cell.style = nextHdr ? { ...(cell.style ?? {}), isHeader: true, bold: true } : undefined;
    onSheetMutated();
  });

  btnClearCell.addEventListener("click", () => {
    const sheet = getActiveSheet();
    const norm = getNormalizedSelection();
    pushUndoSnapshot();
    for (let r = norm.minRow; r <= norm.maxRow; r++) {
      for (let c = norm.minCol; c <= norm.maxCol; c++) {
        const cell = sheet.cells[r]?.[c];
        if (cell) {
          cell.text = "";
          cell.pinned = undefined;
          cell.voicingIndices = undefined;
          cell.style = undefined;
        }
      }
    }
    onSheetMutated();
  });

  btnVPrev.addEventListener("click", () => stepVoicing(-1));
  btnVNext.addEventListener("click", () => stepVoicing(1));
  btnUnpin.addEventListener("click", () => {
    const sheet = getActiveSheet();
    const norm = getNormalizedSelection();
    const cell = sheet.cells[norm.activeRow]?.[norm.activeCol];
    if (!cell) return;
    pushUndoSnapshot();
    cell.pinned = undefined;
    cell.voicingIndices = undefined;
    onSheetMutated();
  });

  btnSaveCellSvg.addEventListener("click", async () => {
    if (!currentLayout) return;
    const norm = getNormalizedSelection();
    const resCell = currentLayout.cells[norm.activeRow]?.[norm.activeCol];
    if (!resCell?.svg) return;
    const blob = new Blob([resCell.svg], { type: "image/svg+xml;charset=utf-8" });
    const safeName = `${resCell.rawText.replace(/[^a-zA-Z0-9#b_-]+/g, "_") || resCell.address}.svg`;
    await saveFileBlob(blob, safeName, "image/svg+xml", ".svg", "SVG Chord Diagram");
  });

  // Instrument & Tuning controls
  optInstrument.addEventListener("change", () => {
    applyInstrumentChange(getDefaultInstrumentConfig(optInstrument.value as InstrumentId));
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

  // Settings form listeners
  for (const el of [
    optLangSource,
    optLangManual,
    optNotation,
    optOptimize,
    optAcross,
    optThumb,
    optLefthand,
    optFlats,
    optTheme,
    optTuningLabels,
    optFingers,
    optNotes,
    optRoot,
  ]) {
    el.addEventListener("change", () => void readSettingsFromForm());
  }

  // Offline download button
  btnDownloadOffline.addEventListener("click", async () => {
    btnDownloadOffline.disabled = true;
    offlineProgressWrap.classList.remove("hidden");
    try {
      const res = await prefetchAllOfflineAssets((p) => {
        const pct = p.total > 0 ? Math.round((p.loaded / p.total) * 100) : 0;
        offlineProgressFill.style.width = `${pct}%`;
        offlineProgressPct.textContent = `${pct}%`;
      });
      showToast(t("web.offlineReadyToast", { count: res.cachedCount }), "ok");
      await refreshOfflineStatusUi();
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err), "err");
    } finally {
      btnDownloadOffline.disabled = false;
      window.setTimeout(() => offlineProgressWrap.classList.add("hidden"), 1500);
    }
  });

  // PWA Install button
  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    deferredInstallPrompt = ev as BeforeInstallPromptEvent;
    updateInstallButtonVisibility();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateInstallButtonVisibility();
    showToast(t("web.pwaInstalledToast"), "ok");
  });

  btnInstall.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        deferredInstallPrompt = null;
        updateInstallButtonVisibility();
      }
    } else if (isIosSafari()) {
      showInfoModal(t("web.installPwa"), `<p>${t("web.iosInstallGuide")}</p>`);
    }
  });

  btnSwReload.addEventListener("click", () => {
    if (swApplyUpdateFn) swApplyUpdateFn();
    else window.location.reload();
  });

  window.addEventListener("online", () => void refreshOfflineStatusUi());
  window.addEventListener("offline", () => void refreshOfflineStatusUi());

  // Global keyboard shortcuts (Undo / Redo)
  window.addEventListener("keydown", (ev) => {
    const tag = (ev.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") {
      ev.preventDefault();
      if (ev.shiftKey) applyRedo();
      else applyUndo();
    } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") {
      ev.preventDefault();
      applyRedo();
    }
  });
}

// ==================== Bootstrap ====================

async function bootstrapWebStudio(): Promise<void> {
  versionLabelEl.textContent = `v${getAppVersion()}`;
  populateLanguageSelect(optLangManual);
  populateInstrumentSelect();
  populateSymbolChips(symbolChipsEl);
  populateSymbolChips(mobSymbolChipsEl);

  // Mount shared Audio panel BEFORE creating AudioPageController
  const audioMount = $("web-audio-mount");
  audioMount.innerHTML = createAudioPanelMarkup();
  hydrateIcons(document);

  audioPage = new AudioPageController({
    getSettings: () => settings,
    updateAudioSettings: (nextAudio) => {
      settings = { ...settings, audio: nextAudio };
      saveLocalSettings(settings);
    },
    isExcelHost: () => false,
    readExternalScoreSource: (scope) => {
      const sheet = getActiveSheet();
      return {
        snapshot: buildReadRangeSnapshotFromWebSheet(sheet, settings, selection, scope),
        workbookBaseName: activeProject.name,
        sheetCount: activeProject.sheets.length,
      };
    },
    onActiveMeasureChanged: (measureId) => {
      highlightPlayingCellInGrid(measureId);
    },
  });

  // Mount shared Vector PDF Studio controller (embedded inside PDF tab)
  const pdfMount = $("web-pdf-mount");
  pdfStudio = new PdfStudioController(pdfMount, {
    embedded: true,
    onOptionsChanged: (pdfOptions) => {
      settings = { ...settings, pdfOptions };
      saveLocalSettings(settings);
    },
    requestRangeCapture: (kind) => {
      return buildPdfSnapshotFromWebSheet(
        getActiveSheet(),
        settings,
        selection,
        kind === "selection"
      );
    },
  });

  // Load saved projects from IndexedDB + check URL share hash `#xcd=...`
  projects = await loadAllProjects();
  if (window.location.hash.startsWith("#xcd=")) {
    const shared = await decodeProjectShareHash(window.location.hash);
    if (shared) {
      await saveProject(shared);
      projects.unshift(shared);
      setSavedActiveProjectId(shared.id);
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {
        // Ignore history restrictions
      }
    }
  }

  const savedId = getSavedActiveProjectId();
  activeProject = projects.find((p) => p.id === savedId) ?? projects[0];
  if (activeProject.instrument) {
    settings = {
      ...DEFAULT_PLUGIN_SETTINGS,
      ...settings,
      instrument: {
        ...activeProject.instrument,
        tuningMidi: [...activeProject.instrument.tuningMidi],
      },
    };
  }
  projectNameInput.value = activeProject.name;

  syncSettingsToForm();
  await audioPage.initialize();
  bindEvents();
  await applyResolvedLanguage();

  setActiveView("sheet");
  updateUndoRedoButtons();
  updateInstallButtonVisibility();
  void refreshOfflineStatusUi();

  // Register PWA Service Worker (only in standalone Web/PWA, never in Excel taskpane!)
  void registerPwaServiceWorker((applyUpdate) => {
    swApplyUpdateFn = applyUpdate;
    swUpdateBannerEl.classList.remove("hidden");
  });
}

void bootstrapWebStudio();
