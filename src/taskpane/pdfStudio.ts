import {
  DEFAULT_PLUGIN_SETTINGS,
  type PluginSettings,
} from "../excel/settingsStore";
import {
  computePdfLayoutPlan,
  DEFAULT_PDF_EXPORT_OPTIONS,
  formatLength,
  formatPageSizeLabel,
  fromPoints,
  generateVectorPdf,
  PAPER_GROUP_LABELS,
  renderPlannedPageHtml,
  resolvePaperDimensionsPt,
  resolvePdfGrid,
  savePdfBlobToDisk,
  STANDARD_PAPER_FORMATS,
  toPoints,
  type CombinedStrategy,
  type LengthUnit,
  type PageOrientation,
  type PaperSizeMode,
  type PaperSizeSpec,
  type PaperStandardGroup,
  type PdfBorderMode,
  type PdfExportOptions,
  type PdfExportScope,
  type PdfHorizontalAlign,
  type PdfLayoutPlan,
  type PdfScaleMode,
  type PdfSheetSnapshot,
  type PdfStudioSnapshotsBundle,
  type PdfThemeOption,
  type PdfVerticalAlign,
} from "../pdf";

export const PDF_STUDIO_PAYLOAD_KEY = "excel-chord-diagrams:pdf-studio-payload:v1";

export interface PdfStudioPayload {
  snapshots: PdfStudioSnapshotsBundle;
  settings: PluginSettings;
}

const ALIGN_LABELS: Record<string, string> = {
  "left:top": "Зверху ліворуч",
  "center:top": "Зверху по центру",
  "right:top": "Зверху праворуч",
  "left:center": "По центру ліворуч",
  "center:center": "По центру аркуша",
  "right:center": "По центру праворуч",
  "left:bottom": "Знизу ліворуч",
  "center:bottom": "Знизу по центру",
  "right:bottom": "Знизу праворуч",
};

const QUICK_PAGE_OVERRIDES: Array<{ id: string; label: string; spec: PaperSizeSpec | null }> = [
  { id: "base", label: "Як базовий формат", spec: null },
  {
    id: "a4:p",
    label: "A4 Книжкова",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a4", orientation: "portrait" },
  },
  {
    id: "a4:l",
    label: "A4 Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a4", orientation: "landscape" },
  },
  {
    id: "a3:p",
    label: "A3 Книжкова",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a3", orientation: "portrait" },
  },
  {
    id: "a3:l",
    label: "A3 Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a3", orientation: "landscape" },
  },
  {
    id: "a5:p",
    label: "A5 Книжкова",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a5", orientation: "portrait" },
  },
  {
    id: "a5:l",
    label: "A5 Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a5", orientation: "landscape" },
  },
  {
    id: "b4:l",
    label: "B4 Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "b4", orientation: "landscape" },
  },
  {
    id: "letter:p",
    label: "US Letter Книжкова",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "letter", orientation: "portrait" },
  },
  {
    id: "letter:l",
    label: "US Letter Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "letter", orientation: "landscape" },
  },
  {
    id: "legal:p",
    label: "US Legal Книжкова",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "legal", orientation: "portrait" },
  },
  {
    id: "tabloid:l",
    label: "Tabloid / ANSI B Альбомна",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "tabloid", orientation: "landscape" },
  },
];

// DOM elements
const statsEl = document.getElementById("studio-stats")!;
const statusEl = document.getElementById("studio-status")!;
const previewStageEl = document.getElementById("preview-stage")!;
const previewPagesEl = document.getElementById("preview-pages")!;

const optShowGuides = document.getElementById("opt-show-guides") as HTMLInputElement;
const optPreviewZoom = document.getElementById("opt-preview-zoom") as HTMLSelectElement;
const btnStudioPrint = document.getElementById("btn-studio-print") as HTMLButtonElement;
const btnStudioSave = document.getElementById("btn-studio-save") as HTMLButtonElement;

const stScope = document.getElementById("st-scope") as HTMLSelectElement;
const stScopeHint = document.getElementById("st-scope-hint")!;
const paperModeTabs = Array.from(document.querySelectorAll<HTMLButtonElement>(".mode-tab"));
const paneContent = document.getElementById("pane-paper-content")!;
const paneStandard = document.getElementById("pane-paper-standard")!;
const paneCustom = document.getElementById("pane-paper-custom")!;
const paneCombined = document.getElementById("pane-paper-combined")!;
const stPaperSummary = document.getElementById("st-paper-summary")!;

const stStdFormat = document.getElementById("st-std-format") as HTMLSelectElement;
const stOrientP = document.getElementById("st-orient-p") as HTMLButtonElement;
const stOrientL = document.getElementById("st-orient-l") as HTMLButtonElement;

const stCustomW = document.getElementById("st-custom-w") as HTMLInputElement;
const stCustomH = document.getElementById("st-custom-h") as HTMLInputElement;
const stCustomUnit = document.getElementById("st-custom-unit") as HTMLSelectElement;
const btnSwapCustom = document.getElementById("btn-swap-custom") as HTMLButtonElement;

const stCombStrategy = document.getElementById("st-comb-strategy") as HTMLSelectElement;
const stCombF1 = document.getElementById("st-comb-f1") as HTMLSelectElement;
const stCombO1 = document.getElementById("st-comb-o1") as HTMLSelectElement;
const stCombCols = document.getElementById("st-comb-cols") as HTMLInputElement;
const stCombRows = document.getElementById("st-comb-rows") as HTMLInputElement;
const stCombF2 = document.getElementById("st-comb-f2") as HTMLSelectElement;
const stCombO2 = document.getElementById("st-comb-o2") as HTMLSelectElement;
const combTileWrap = document.getElementById("comb-tile-wrap")!;
const combSecondWrap = document.getElementById("comb-second-wrap")!;

const stMarginUnit = document.getElementById("st-margin-unit") as HTMLSelectElement;
const stMTop = document.getElementById("st-m-top") as HTMLInputElement;
const stMRight = document.getElementById("st-m-right") as HTMLInputElement;
const stMBottom = document.getElementById("st-m-bottom") as HTMLInputElement;
const stMLeft = document.getElementById("st-m-left") as HTMLInputElement;

const stScaleMode = document.getElementById("st-scale-mode") as HTMLSelectElement;
const stCustomScaleWrap = document.getElementById("st-custom-scale-wrap")!;
const stScaleRange = document.getElementById("st-scale-range") as HTMLInputElement;
const stScaleNum = document.getElementById("st-scale-num") as HTMLInputElement;
const stAlignBlock = document.getElementById("st-align-block")!;
const stAlignLabel = document.getElementById("st-align-label")!;
const alignButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".align-cell"));

const stBorderMode = document.getElementById("st-border-mode") as HTMLSelectElement;
const stTheme = document.getElementById("st-theme") as HTMLSelectElement;
const stPageNumbers = document.getElementById("st-page-numbers") as HTMLInputElement;
const btnResetOverrides = document.getElementById("btn-reset-overrides") as HTMLButtonElement;

// State
let studioSnapshots: PdfStudioSnapshotsBundle;
let studioSettings: PluginSettings;
let pdfOptions: PdfExportOptions;
let currentPlan: PdfLayoutPlan | null = null;
let prevMarginUnit: LengthUnit = "mm";
let prevCustomUnit: LengthUnit = "mm";

function populateStandardFormatSelect(sel: HTMLSelectElement): void {
  sel.innerHTML = "";
  const groupOrder: PaperStandardGroup[] = [
    "iso_a",
    "iso_b",
    "iso_c",
    "iso_ra",
    "us",
    "ansi",
    "arch",
  ];
  for (const grpId of groupOrder) {
    const og = document.createElement("optgroup");
    og.label = PAPER_GROUP_LABELS[grpId];
    for (const fmt of STANDARD_PAPER_FORMATS.filter((f) => f.group === grpId)) {
      const opt = document.createElement("option");
      opt.value = fmt.id;
      const sizeStr = fmt.hint
        ? `${fmt.hint} (${fmt.widthMm}×${fmt.heightMm} мм)`
        : `${fmt.widthMm}×${fmt.heightMm} мм`;
      opt.textContent = `${fmt.name} — ${sizeStr}`;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
}

function buildDemoSnapshots(): PdfStudioSnapshotsBundle {
  const demo: PdfSheetSnapshot = {
    sheetName: "Демо_Пісня",
    rangeAddress: "Демо_Пісня!A1:D5",
    rowCount: 5,
    columnCount: 4,
    rowHeights: [20, 78, 20, 90, 90],
    columnWidths: [155, 145, 95, 130],
    cells: [
      [
        {
          rowOffset: 0,
          colOffset: 0,
          displayText: "ВСТУП — Прев'ю векторного PDF",
          existingDiagram: null,
          format: { bold: true, fontSize: 12 },
        },
        { rowOffset: 0, colOffset: 1, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 2, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 3, displayText: "", existingDiagram: null },
      ],
      [
        { rowOffset: 1, colOffset: 0, displayText: "G", existingDiagram: null },
        { rowOffset: 1, colOffset: 1, displayText: "D/F#", existingDiagram: null },
        { rowOffset: 1, colOffset: 2, displayText: "Cadd9/E", existingDiagram: null },
        { rowOffset: 1, colOffset: 3, displayText: "Dsus4 D", existingDiagram: null },
      ],
      [
        {
          rowOffset: 2,
          colOffset: 0,
          displayText: "КУПЛЕТИ",
          existingDiagram: null,
          format: { bold: true, fontSize: 11, fillColor: "#EFF6FF" },
        },
        { rowOffset: 2, colOffset: 1, displayText: "", existingDiagram: null },
        { rowOffset: 2, colOffset: 2, displayText: "", existingDiagram: null },
        { rowOffset: 2, colOffset: 3, displayText: "", existingDiagram: null },
      ],
      [
        { rowOffset: 3, colOffset: 0, displayText: "Segno |: Cmaj9 C", existingDiagram: null },
        { rowOffset: 3, colOffset: 1, displayText: "Dsus4 D", existingDiagram: null },
        { rowOffset: 3, colOffset: 2, displayText: "G", existingDiagram: null },
        { rowOffset: 3, colOffset: 3, displayText: "G/B (To Coda)", existingDiagram: null },
      ],
      [
        { rowOffset: 4, colOffset: 0, displayText: "[1.] Am7", existingDiagram: null },
        { rowOffset: 4, colOffset: 1, displayText: "C/G", existingDiagram: null },
        { rowOffset: 4, colOffset: 2, displayText: "D/F#", existingDiagram: null },
        { rowOffset: 4, colOffset: 3, displayText: "G/B :| x2", existingDiagram: null },
      ],
    ],
  };
  return {
    sheetSnapshot: demo,
    selectionSnapshot: demo,
    hasMultiCellSelection: true,
  };
}

function getActiveSnapshot(): PdfSheetSnapshot {
  if (pdfOptions.scope === "sheet") return studioSnapshots.sheetSnapshot;
  if (pdfOptions.scope === "selection") return studioSnapshots.selectionSnapshot;
  return studioSnapshots.hasMultiCellSelection
    ? studioSnapshots.selectionSnapshot
    : studioSnapshots.sheetSnapshot;
}

function showStatus(msg: string, kind: "ok" | "warn" | "err"): void {
  statusEl.textContent = msg;
  statusEl.className = `studio-status ${kind}`;
}

function notifyParentOptionsChanged(): void {
  try {
    const raw = window.localStorage.getItem(PDF_STUDIO_PAYLOAD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PdfStudioPayload;
      parsed.settings.pdfOptions = pdfOptions;
      window.localStorage.setItem(PDF_STUDIO_PAYLOAD_KEY, JSON.stringify(parsed));
    }
  } catch {
    // Non-fatal
  }

  try {
    if (typeof Office !== "undefined" && Office.context?.ui?.messageParent) {
      Office.context.ui.messageParent(
        JSON.stringify({ type: "pdf_options_updated", pdfOptions })
      );
    }
  } catch {
    // Running outside Office dialog
  }
}

function syncFormFromOptions(): void {
  stScope.value = pdfOptions.scope;

  // Paper mode tabs
  for (const tab of paperModeTabs) {
    tab.classList.toggle("active", tab.dataset.mode === pdfOptions.paper.mode);
  }
  paneContent.classList.toggle("hidden", pdfOptions.paper.mode !== "content");
  paneStandard.classList.toggle("hidden", pdfOptions.paper.mode !== "standard");
  paneCustom.classList.toggle("hidden", pdfOptions.paper.mode !== "custom");
  paneCombined.classList.toggle("hidden", pdfOptions.paper.mode !== "combined");

  // Standard
  stStdFormat.value = pdfOptions.paper.standardId;
  stOrientP.classList.toggle("active", pdfOptions.paper.orientation === "portrait");
  stOrientL.classList.toggle("active", pdfOptions.paper.orientation === "landscape");

  // Custom
  stCustomW.value = String(pdfOptions.paper.customWidth);
  stCustomH.value = String(pdfOptions.paper.customHeight);
  stCustomUnit.value = pdfOptions.paper.customUnit;
  prevCustomUnit = pdfOptions.paper.customUnit;

  // Combined
  stCombStrategy.value = pdfOptions.paper.combined.strategy;
  stCombF1.value = pdfOptions.paper.combined.primaryFormatId;
  stCombO1.value = pdfOptions.paper.combined.primaryOrientation;
  stCombCols.value = String(pdfOptions.paper.combined.cols);
  stCombRows.value = String(pdfOptions.paper.combined.rows);
  stCombF2.value = pdfOptions.paper.combined.secondaryFormatId;
  stCombO2.value = pdfOptions.paper.combined.secondaryOrientation;
  const isTile = pdfOptions.paper.combined.strategy === "tile";
  combTileWrap.classList.toggle("hidden", !isTile);
  combSecondWrap.classList.toggle("hidden", isTile);

  // Margins
  stMarginUnit.value = pdfOptions.margins.unit;
  prevMarginUnit = pdfOptions.margins.unit;
  stMTop.value = String(pdfOptions.margins.top);
  stMRight.value = String(pdfOptions.margins.right);
  stMBottom.value = String(pdfOptions.margins.bottom);
  stMLeft.value = String(pdfOptions.margins.left);

  // Scale
  stScaleMode.value = pdfOptions.scaleMode;
  stCustomScaleWrap.classList.toggle("hidden", pdfOptions.scaleMode !== "custom");
  stScaleRange.value = String(pdfOptions.customScalePercent);
  stScaleNum.value = String(pdfOptions.customScalePercent);

  // Alignment 3x3
  const alignDisabled = pdfOptions.paper.mode === "content";
  stAlignBlock.classList.toggle("disabled", alignDisabled);
  for (const btn of alignButtons) {
    const active =
      btn.dataset.h === pdfOptions.horizontalAlign &&
      btn.dataset.v === pdfOptions.verticalAlign;
    btn.classList.toggle("active", active);
  }
  stAlignLabel.textContent = alignDisabled
    ? "Аркуш за розміром виділення"
    : ALIGN_LABELS[`${pdfOptions.horizontalAlign}:${pdfOptions.verticalAlign}`] ?? "—";

  // Borders & theme
  stBorderMode.value = pdfOptions.borderMode;
  stTheme.value = pdfOptions.themeOverride;
  stPageNumbers.checked = pdfOptions.showPageNumbers;

  const hasOverrides = Boolean(
    pdfOptions.pageFormatOverrides && Object.keys(pdfOptions.pageFormatOverrides).length > 0
  );
  btnResetOverrides.classList.toggle("hidden", !hasOverrides);
}

function getOverrideSelectId(spec: PaperSizeSpec | undefined): string {
  if (!spec) return "base";
  const match = QUICK_PAGE_OVERRIDES.find(
    (q) =>
      q.spec &&
      q.spec.mode === spec.mode &&
      q.spec.standardId === spec.standardId &&
      q.spec.orientation === spec.orientation
  );
  return match ? match.id : "base";
}

function computePreviewZoom(pageWidthPt: number): number {
  const raw = optPreviewZoom.value;
  if (raw !== "fit") {
    return Number.parseFloat(raw) || 1;
  }
  const stageW = Math.max(300, previewStageEl.clientWidth - 56);
  const pagePx = (pageWidthPt * 96) / 72;
  const fit = stageW / Math.max(1, pagePx);
  return Math.max(0.25, Math.min(1.15, fit));
}

function updateDynamicPrintStyle(plan: PdfLayoutPlan): void {
  let styleEl = document.getElementById("dynamic-page-style") as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "dynamic-page-style";
    document.head.appendChild(styleEl);
  }
  const p0 = plan.pages[0];
  styleEl.textContent = `@page { size: ${p0.widthPt.toFixed(2)}pt ${p0.heightPt.toFixed(2)}pt; margin: 0; }`;
}

function renderPreview(): void {
  const snap = getActiveSnapshot();
  const grid = resolvePdfGrid(snap, studioSettings, pdfOptions);
  const plan = computePdfLayoutPlan(grid, pdfOptions);
  currentPlan = plan;

  updateDynamicPrintStyle(plan);

  // Scope hint & top stats
  stScopeHint.textContent = `${snap.rangeAddress} • ${snap.rowCount} рядк. × ${snap.columnCount} кол. (${grid.diagramCount} сіток)`;
  statsEl.textContent = `${grid.sheetName} • ${plan.pages.length} стор. • ${grid.diagramCount} сіток • 100% вектор`;

  // Paper size pill
  if (pdfOptions.paper.mode === "content") {
    const p0 = plan.pages[0];
    stPaperSummary.textContent =
      `Аркуш: ${formatPageSizeLabel(p0.widthPt, p0.heightPt, "mm")} (${formatPageSizeLabel(p0.widthPt, p0.heightPt, "in")})`;
  } else {
    const dims = resolvePaperDimensionsPt(pdfOptions.paper);
    stPaperSummary.textContent =
      `${dims.label} • ${formatPageSizeLabel(dims.widthPt, dims.heightPt, "in")}`;
  }

  // Render every page card with exact scale & inline per-page format combiner
  const showGuides = optShowGuides.checked;
  previewPagesEl.innerHTML = "";

  for (const page of plan.pages) {
    const zoom = computePreviewZoom(page.widthPt);
    const frameWpx = ((page.widthPt * 96) / 72) * zoom;
    const frameHpx = ((page.heightPt * 96) / 72) * zoom;

    const card = document.createElement("div");
    card.className = "page-card";

    // Header bar above each page
    const bar = document.createElement("div");
    bar.className = "page-card-bar";
    bar.style.maxWidth = `${Math.max(280, Math.round(frameWpx))}px`;

    const title = document.createElement("span");
    title.className = "page-card-title";
    title.textContent = `Стор. ${page.pageIndex + 1} / ${plan.pages.length} — ${page.formatLabel}`;
    bar.appendChild(title);

    // Allow combining different page formats per page (when not in single-page content mode)
    if (pdfOptions.paper.mode !== "content") {
      const ovSel = document.createElement("select");
      ovSel.className = "page-override-select";
      ovSel.title = "Індивідуальний формат для цієї сторінки (комбінування форматів у PDF)";
      for (const q of QUICK_PAGE_OVERRIDES) {
        const opt = document.createElement("option");
        opt.value = q.id;
        opt.textContent = q.label;
        ovSel.appendChild(opt);
      }
      ovSel.value = getOverrideSelectId(pdfOptions.pageFormatOverrides?.[page.pageIndex]);
      ovSel.addEventListener("change", () => {
        const picked = QUICK_PAGE_OVERRIDES.find((q) => q.id === ovSel.value);
        const nextOverrides = { ...(pdfOptions.pageFormatOverrides ?? {}) };
        if (!picked || !picked.spec) {
          delete nextOverrides[page.pageIndex];
        } else {
          nextOverrides[page.pageIndex] = { ...picked.spec };
        }
        pdfOptions = {
          ...pdfOptions,
          pageFormatOverrides: Object.keys(nextOverrides).length > 0 ? nextOverrides : undefined,
        };
        syncFormFromOptions();
        notifyParentOptionsChanged();
        renderPreview();
      });
      bar.appendChild(ovSel);
    }

    const frame = document.createElement("div");
    frame.className = "page-frame";
    frame.style.width = `${Math.round(frameWpx)}px`;
    frame.style.height = `${Math.round(frameHpx)}px`;

    const scaler = document.createElement("div");
    scaler.className = "page-scaler";
    scaler.style.transform = `scale(${zoom.toFixed(4)})`;
    scaler.innerHTML = renderPlannedPageHtml(plan, page, pdfOptions, showGuides);

    frame.appendChild(scaler);
    card.appendChild(bar);
    card.appendChild(frame);
    previewPagesEl.appendChild(card);
  }
}

function updateAndRender(mutator: () => void): void {
  mutator();
  syncFormFromOptions();
  notifyParentOptionsChanged();
  renderPreview();
}

// Wire all controls
stScope.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.scope = stScope.value as PdfExportScope;
  })
);

for (const tab of paperModeTabs) {
  tab.addEventListener("click", () =>
    updateAndRender(() => {
      pdfOptions.paper.mode = (tab.dataset.mode as PaperSizeMode) || "standard";
      if (pdfOptions.paper.mode === "content") {
        pdfOptions.pageFormatOverrides = undefined;
      }
    })
  );
}

stStdFormat.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.standardId = stStdFormat.value;
  })
);

stOrientP.addEventListener("click", () =>
  updateAndRender(() => {
    pdfOptions.paper.orientation = "portrait";
  })
);

stOrientL.addEventListener("click", () =>
  updateAndRender(() => {
    pdfOptions.paper.orientation = "landscape";
  })
);

stCustomW.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseFloat(stCustomW.value);
    if (Number.isFinite(v) && v > 0) pdfOptions.paper.customWidth = v;
  })
);

stCustomH.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseFloat(stCustomH.value);
    if (Number.isFinite(v) && v > 0) pdfOptions.paper.customHeight = v;
  })
);

btnSwapCustom.addEventListener("click", () =>
  updateAndRender(() => {
    const tmp = pdfOptions.paper.customWidth;
    pdfOptions.paper.customWidth = pdfOptions.paper.customHeight;
    pdfOptions.paper.customHeight = tmp;
  })
);

stCustomUnit.addEventListener("change", () =>
  updateAndRender(() => {
    const nextUnit = stCustomUnit.value as LengthUnit;
    const wPt = toPoints(pdfOptions.paper.customWidth, prevCustomUnit);
    const hPt = toPoints(pdfOptions.paper.customHeight, prevCustomUnit);
    pdfOptions.paper.customWidth = Number(formatLength(wPt, nextUnit));
    pdfOptions.paper.customHeight = Number(formatLength(hPt, nextUnit));
    pdfOptions.paper.customUnit = nextUnit;
    prevCustomUnit = nextUnit;
  })
);

stCombStrategy.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.strategy = stCombStrategy.value as CombinedStrategy;
  })
);

stCombF1.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.primaryFormatId = stCombF1.value;
  })
);

stCombO1.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.primaryOrientation = stCombO1.value as PageOrientation;
  })
);

stCombCols.addEventListener("input", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.cols = Math.max(1, Math.min(8, Number.parseInt(stCombCols.value, 10) || 1));
  })
);

stCombRows.addEventListener("input", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.rows = Math.max(1, Math.min(8, Number.parseInt(stCombRows.value, 10) || 1));
  })
);

stCombF2.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.secondaryFormatId = stCombF2.value;
  })
);

stCombO2.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.paper.combined.secondaryOrientation = stCombO2.value as PageOrientation;
  })
);

// Margins
stMarginUnit.addEventListener("change", () =>
  updateAndRender(() => {
    const nextUnit = stMarginUnit.value as LengthUnit;
    const conv = (val: number) => Number(formatLength(toPoints(val, prevMarginUnit), nextUnit));
    pdfOptions.margins.top = conv(pdfOptions.margins.top);
    pdfOptions.margins.right = conv(pdfOptions.margins.right);
    pdfOptions.margins.bottom = conv(pdfOptions.margins.bottom);
    pdfOptions.margins.left = conv(pdfOptions.margins.left);
    pdfOptions.margins.unit = nextUnit;
    prevMarginUnit = nextUnit;
  })
);

for (const chip of document.querySelectorAll<HTMLButtonElement>("[data-margin-mm]")) {
  chip.addEventListener("click", () =>
    updateAndRender(() => {
      const mm = Number.parseFloat(chip.dataset.marginMm || "10");
      const val = Number(fromPoints(toPoints(mm, "mm"), pdfOptions.margins.unit).toFixed(2));
      pdfOptions.margins.top = val;
      pdfOptions.margins.right = val;
      pdfOptions.margins.bottom = val;
      pdfOptions.margins.left = val;
    })
  );
}

const bindMarginInput = (el: HTMLInputElement, side: "top" | "right" | "bottom" | "left") => {
  el.addEventListener("input", () =>
    updateAndRender(() => {
      const v = Number.parseFloat(el.value);
      if (Number.isFinite(v) && v >= 0) {
        pdfOptions.margins[side] = v;
      }
    })
  );
};
bindMarginInput(stMTop, "top");
bindMarginInput(stMRight, "right");
bindMarginInput(stMBottom, "bottom");
bindMarginInput(stMLeft, "left");

// Scale & Alignment
stScaleMode.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.scaleMode = stScaleMode.value as PdfScaleMode;
  })
);

stScaleRange.addEventListener("input", () =>
  updateAndRender(() => {
    pdfOptions.customScalePercent = Number.parseInt(stScaleRange.value, 10) || 100;
  })
);

stScaleNum.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseInt(stScaleNum.value, 10);
    if (Number.isFinite(v)) {
      pdfOptions.customScalePercent = Math.max(25, Math.min(300, v));
    }
  })
);

for (const btn of alignButtons) {
  btn.addEventListener("click", () =>
    updateAndRender(() => {
      pdfOptions.horizontalAlign = (btn.dataset.h as PdfHorizontalAlign) || "left";
      pdfOptions.verticalAlign = (btn.dataset.v as PdfVerticalAlign) || "top";
    })
  );
}

// Borders & Theme
stBorderMode.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.borderMode = stBorderMode.value as PdfBorderMode;
  })
);

stTheme.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.themeOverride = stTheme.value as PdfThemeOption;
  })
);

stPageNumbers.addEventListener("change", () =>
  updateAndRender(() => {
    pdfOptions.showPageNumbers = stPageNumbers.checked;
  })
);

btnResetOverrides.addEventListener("click", () =>
  updateAndRender(() => {
    pdfOptions.pageFormatOverrides = undefined;
  })
);

optShowGuides.addEventListener("change", renderPreview);
optPreviewZoom.addEventListener("change", renderPreview);
window.addEventListener("resize", () => {
  if (optPreviewZoom.value === "fit") renderPreview();
});

// Save 100% Vector PDF
btnStudioSave.addEventListener("click", async () => {
  btnStudioSave.disabled = true;
  showStatus("Генерація 100% векторного PDF...", "warn");
  try {
    const snap = getActiveSnapshot();
    const res = await generateVectorPdf(snap, studioSettings, pdfOptions);
    const outcome = await savePdfBlobToDisk(res.blob, res.fileName);
    if (outcome === "cancelled") {
      showStatus("Збереження PDF скасовано.", "warn");
    } else {
      const verb = outcome === "saved_picker" ? "Збережено" : "Завантажено";
      showStatus(
        `${verb}: ${res.fileName} (${res.pageCount} стор., ${res.diagramCount} сіток за ${res.elapsedMs} мс • 100% вектор, без растру)`,
        "ok"
      );
    }
  } catch (err) {
    showStatus(
      `Помилка створення PDF: ${err instanceof Error ? err.message : String(err)}`,
      "err"
    );
  } finally {
    btnStudioSave.disabled = false;
  }
});

// Direct browser vector print
btnStudioPrint.addEventListener("click", () => {
  if (currentPlan) {
    updateDynamicPrintStyle(currentPlan);
  }
  window.print();
});

// Initialize Studio
function initStudio(): void {
  populateStandardFormatSelect(stStdFormat);
  populateStandardFormatSelect(stCombF1);
  populateStandardFormatSelect(stCombF2);

  let loaded: PdfStudioPayload | null = null;
  try {
    const raw = window.localStorage.getItem(PDF_STUDIO_PAYLOAD_KEY);
    if (raw) {
      loaded = JSON.parse(raw) as PdfStudioPayload;
    }
  } catch {
    loaded = null;
  }

  if (loaded?.snapshots && loaded?.settings) {
    studioSnapshots = loaded.snapshots;
    studioSettings = loaded.settings;
    pdfOptions = {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      ...(loaded.settings.pdfOptions ?? {}),
      paper: {
        ...DEFAULT_PDF_EXPORT_OPTIONS.paper,
        ...(loaded.settings.pdfOptions?.paper ?? {}),
        combined: {
          ...DEFAULT_PDF_EXPORT_OPTIONS.paper.combined,
          ...(loaded.settings.pdfOptions?.paper?.combined ?? {}),
        },
      },
      margins: {
        ...DEFAULT_PDF_EXPORT_OPTIONS.margins,
        ...(loaded.settings.pdfOptions?.margins ?? {}),
      },
    };
  } else {
    studioSnapshots = buildDemoSnapshots();
    studioSettings = { ...DEFAULT_PLUGIN_SETTINGS };
    pdfOptions = {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      paper: {
        ...DEFAULT_PDF_EXPORT_OPTIONS.paper,
        combined: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper.combined },
      },
      margins: { ...DEFAULT_PDF_EXPORT_OPTIONS.margins },
    };
  }

  syncFormFromOptions();
  renderPreview();
}

if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady(() => initStudio());
} else {
  initStudio();
}
