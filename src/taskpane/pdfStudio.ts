import {
  DEFAULT_PLUGIN_SETTINGS,
  type PluginSettings,
} from "../excel/settingsStore";
import {
  applyDomTranslations,
  setActiveLanguage,
  t,
} from "../i18n";
import {
  computeMultiRangePdfLayoutPlan,
  createDefaultRangePlacement,
  DEFAULT_PDF_EXPORT_OPTIONS,
  formatLength,
  formatPageSizeLabel,
  fromPoints,
  generateMultiRangeVectorPdf,
  PAPER_GROUP_LABELS,
  renderPlannedPageHtml,
  resolvePaperDimensionsPt,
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
  type PdfHorizontalAlign,
  type PdfLayoutPlan,
  type PdfRangeItem,
  type PdfScaleMode,
  type PdfSheetSnapshot,
  type PdfStudioSnapshotsBundle,
  type PdfThemeOption,
  type PdfVerticalAlign,
  type RangeAlignTarget,
  type RelativeCrossAlign,
  type RelativeRangeRelation,
} from "../pdf";

export const PDF_STUDIO_PAYLOAD_KEY = "excel-chord-diagrams:pdf-studio-payload:v1";
const PDF_STUDIO_CAPTURE_KEY = "excel-chord-diagrams:pdf-studio-capture:v1";

export interface PdfStudioPayload {
  snapshots: PdfStudioSnapshotsBundle;
  settings: PluginSettings;
  activeLanguage?: string;
}

const ALIGN_KEY_MAP: Record<string, string> = {
  "left:top": "align.lt",
  "center:top": "align.ct",
  "right:top": "align.rt",
  "left:center": "align.lc",
  "center:center": "align.cc",
  "right:center": "align.rc",
  "left:bottom": "align.lb",
  "center:bottom": "align.cb",
  "right:bottom": "align.rb",
};

const QUICK_PAGE_OVERRIDES: Array<{ id: string; label: string; spec: PaperSizeSpec | null }> = [
  { id: "base", label: "—", spec: null },
  {
    id: "content",
    label: "Fit to content",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "content" },
  },
  {
    id: "a4:p",
    label: "A4 Portrait",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a4", orientation: "portrait" },
  },
  {
    id: "a4:l",
    label: "A4 Landscape",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a4", orientation: "landscape" },
  },
  {
    id: "a3:p",
    label: "A3 Portrait",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a3", orientation: "portrait" },
  },
  {
    id: "a3:l",
    label: "A3 Landscape",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a3", orientation: "landscape" },
  },
  {
    id: "a5:p",
    label: "A5 Portrait",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "a5", orientation: "portrait" },
  },
  {
    id: "letter:p",
    label: "US Letter Portrait",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "letter", orientation: "portrait" },
  },
  {
    id: "letter:l",
    label: "US Letter Landscape",
    spec: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper, mode: "standard", standardId: "letter", orientation: "landscape" },
  },
  {
    id: "tabloid:l",
    label: "Tabloid / ANSI B Landscape",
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

// Multi-Range controls
const btnAddSelection = document.getElementById("btn-add-selection") as HTMLButtonElement;
const btnAddSheet = document.getElementById("btn-add-sheet") as HTMLButtonElement;
const stRangesList = document.getElementById("st-ranges-list")!;
const stQuickArrange = document.getElementById("st-quick-arrange")!;
const btnArrStackV = document.getElementById("btn-arr-stack-v") as HTMLButtonElement;
const btnArrStackH = document.getElementById("btn-arr-stack-h") as HTMLButtonElement;
const btnArrDistV = document.getElementById("btn-arr-dist-v") as HTMLButtonElement;
const btnArrDistH = document.getElementById("btn-arr-dist-h") as HTMLButtonElement;

const rngLabel = document.getElementById("rng-label") as HTMLInputElement;
const rngPage = document.getElementById("rng-page") as HTMLSelectElement;
const rngAlignTarget = document.getElementById("rng-align-target") as HTMLSelectElement;
const rngRelBox = document.getElementById("rng-rel-box")!;
const rngAnchor = document.getElementById("rng-anchor") as HTMLSelectElement;
const rngRelation = document.getElementById("rng-relation") as HTMLSelectElement;
const rngCrossRow = document.getElementById("rng-cross-row")!;
const rngCross = document.getElementById("rng-cross") as HTMLSelectElement;
const rngGapRow = document.getElementById("rng-gap-row")!;
const rngGap = document.getElementById("rng-gap") as HTMLInputElement;
const rngGapUnit = document.getElementById("rng-gap-unit") as HTMLSelectElement;
const rngOffX = document.getElementById("rng-off-x") as HTMLInputElement;
const rngOffY = document.getElementById("rng-off-y") as HTMLInputElement;
const rngScaleMode = document.getElementById("rng-scale-mode") as HTMLSelectElement;
const rngBorderMode = document.getElementById("rng-border-mode") as HTMLSelectElement;
const rngCustomScaleWrap = document.getElementById("rng-custom-scale-wrap")!;
const rngScaleRange = document.getElementById("rng-scale-range") as HTMLInputElement;
const rngScaleNum = document.getElementById("rng-scale-num") as HTMLInputElement;

const stAlignBlock = document.getElementById("st-align-block")!;
const stAlignLabel = document.getElementById("st-align-label")!;
const alignButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".align-cell"));

// Paper & document settings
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

const stBorderMode = document.getElementById("st-border-mode") as HTMLSelectElement;
const stTheme = document.getElementById("st-theme") as HTMLSelectElement;
const stPageNumbers = document.getElementById("st-page-numbers") as HTMLInputElement;
const btnResetOverrides = document.getElementById("btn-reset-overrides") as HTMLButtonElement;

// State
let studioSettings: PluginSettings;
let pdfOptions: PdfExportOptions;
let ranges: PdfRangeItem[] = [];
let activeRangeId = "";
let rangeSeq = 1;
let currentPlan: PdfLayoutPlan | null = null;
let prevMarginUnit: LengthUnit = "mm";
let prevCustomUnit: LengthUnit = "mm";
let lastHandledRequestId = "";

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
        ? `${fmt.hint} (${fmt.widthMm}×${fmt.heightMm} mm)`
        : `${fmt.widthMm}×${fmt.heightMm} mm`;
      opt.textContent = `${fmt.name} — ${sizeStr}`;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
}

function buildDemoSnapshot(label: string, chords: string[]): PdfSheetSnapshot {
  return {
    sheetName: label,
    rangeAddress: `${label}!A1:D2`,
    rowCount: 2,
    columnCount: 4,
    rowHeights: [20, 78],
    columnWidths: [110, 110, 110, 110],
    cells: [
      [
        {
          rowOffset: 0,
          colOffset: 0,
          displayText: label,
          existingDiagram: null,
          format: { bold: true, fontSize: 12, fillColor: "#EFF6FF" },
        },
        { rowOffset: 0, colOffset: 1, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 2, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 3, displayText: "", existingDiagram: null },
      ],
      chords.map((ch, idx) => ({
        rowOffset: 1,
        colOffset: idx,
        displayText: ch,
        existingDiagram: null,
      })),
    ],
  };
}

function getActiveRange(): PdfRangeItem {
  return ranges.find((r) => r.id === activeRangeId) ?? ranges[0];
}

function showStatus(msg: string, kind: "ok" | "warn" | "err"): void {
  statusEl.textContent = msg;
  statusEl.className = `studio-status ${kind}`;
}

function notifyParentOptionsChanged(): void {
  try {
    if (typeof Office !== "undefined" && Office.context?.ui?.messageParent) {
      Office.context.ui.messageParent(
        JSON.stringify({ type: "pdf_options_updated", pdfOptions })
      );
    }
  } catch {
    // Outside Office dialog
  }
}

function addRangeSnapshot(snapshot: PdfSheetSnapshot, samePageAsActive = true): void {
  const active = getActiveRange();
  const targetPage = samePageAsActive && active ? active.placement.targetPage : 0;
  const peersOnPage = ranges.filter((r) => r.placement.targetPage === targetPage);
  const lastPeer = peersOnPage[peersOnPage.length - 1];

  const id = `range-${rangeSeq++}`;
  const label = snapshot.rangeAddress || `${snapshot.sheetName} #${rangeSeq - 1}`;
  const placement = createDefaultRangePlacement(targetPage, lastPeer?.id);

  ranges.push({ id, label, snapshot, placement });
  activeRangeId = id;
  syncFormFromOptions();
  renderPreview();
  showStatus(t("studio.rangeAdded", { label }), "ok");
}

function handleIncomingCaptureMessage(rawJson: string): void {
  try {
    const msg = JSON.parse(rawJson) as {
      type?: string;
      requestId?: string;
      snapshot?: PdfSheetSnapshot;
      error?: string;
    };
    if (!msg.requestId || msg.requestId === lastHandledRequestId) return;
    if (msg.type === "captured_range" && msg.snapshot) {
      lastHandledRequestId = msg.requestId;
      addRangeSnapshot(msg.snapshot, true);
    } else if (msg.type === "captured_range_error" && msg.error) {
      lastHandledRequestId = msg.requestId;
      showStatus(msg.error, "err");
    }
  } catch {
    // Ignore unrelated messages
  }
}

function requestRangeCaptureFromExcel(captureKind: "selection" | "sheet"): void {
  if (typeof Office !== "undefined" && Office.context?.ui?.messageParent) {
    const requestId = `cap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    showStatus(t("studio.captureSent"), "warn");
    Office.context.ui.messageParent(
      JSON.stringify({ type: "capture_range", captureKind, requestId })
    );
  } else {
    // Standalone browser demo: add a second demo block cleanly so multi-range alignment can be tested!
    const demoChords =
      ranges.length % 2 === 1
        ? ["[1.] Am7", "C/G", "D/F#", "G/B :| x2"]
        : ["Segno |: Cmaj9 C", "Dsus4 D", "G", "G/B (To Coda)"];
    addRangeSnapshot(buildDemoSnapshot(`Блок ${ranges.length + 1}`, demoChords), true);
  }
}

function renderRangesListUi(): void {
  stRangesList.innerHTML = "";
  const active = getActiveRange();

  ranges.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = `range-card${item.id === active.id ? " active" : ""}`;

    const info = document.createElement("div");
    info.className = "range-card-info";

    const name = document.createElement("div");
    name.className = "range-card-name";
    name.textContent = `#${idx + 1} ${item.label}`;

    const meta = document.createElement("div");
    meta.className = "range-card-meta";
    const pageLabel = `${t("studio.rangePage")} ${item.placement.targetPage + 1}`;
    const relTag =
      item.placement.alignTarget === "range" && item.placement.anchorRangeId
        ? ` • ⇄`
        : "";
    meta.textContent = `${pageLabel} • ${item.snapshot.rowCount}×${item.snapshot.columnCount}${relTag}`;

    info.appendChild(name);
    info.appendChild(meta);
    card.appendChild(info);

    if (ranges.length > 1) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "range-del-btn";
      del.textContent = "×";
      del.addEventListener("click", (ev) => {
        ev.stopPropagation();
        ranges = ranges.filter((r) => r.id !== item.id);
        // Clean up any anchor pointing to deleted range
        for (const r of ranges) {
          if (r.placement.anchorRangeId === item.id) {
            r.placement.alignTarget = "page";
            r.placement.anchorRangeId = undefined;
          }
        }
        if (activeRangeId === item.id) {
          activeRangeId = ranges[0]?.id ?? "";
        }
        syncFormFromOptions();
        renderPreview();
      });
      card.appendChild(del);
    }

    card.addEventListener("click", () => {
      activeRangeId = item.id;
      syncFormFromOptions();
      renderPreview();
    });
    stRangesList.appendChild(card);
  });
}

function syncRangeInspectorUi(): void {
  const active = getActiveRange();
  if (!active) return;

  const pl = active.placement;
  rngLabel.value = active.label;

  // Populate target page dropdown (existing pages + "+ New Page")
  const maxPage = Math.max(0, ...ranges.map((r) => r.placement.targetPage));
  rngPage.innerHTML = "";
  for (let p = 0; p <= maxPage; p++) {
    const opt = document.createElement("option");
    opt.value = String(p);
    opt.textContent = `${t("studio.rangePage")} ${p + 1}`;
    rngPage.appendChild(opt);
  }
  const newPageOpt = document.createElement("option");
  newPageOpt.value = String(maxPage + 1);
  newPageOpt.textContent = t("studio.newPage");
  rngPage.appendChild(newPageOpt);
  rngPage.value = String(pl.targetPage);

  // Other ranges on the SAME page (for relative inter-range alignment!)
  const peersOnSamePage = ranges.filter(
    (r) => r.id !== active.id && r.placement.targetPage === pl.targetPage
  );
  stQuickArrange.classList.toggle("hidden", peersOnSamePage.length === 0);

  const rangeOpt = rngAlignTarget.querySelector<HTMLOptionElement>('option[value="range"]');
  if (rangeOpt) {
    rangeOpt.disabled = peersOnSamePage.length === 0;
  }
  if (peersOnSamePage.length === 0 && pl.alignTarget === "range") {
    pl.alignTarget = "page";
    pl.anchorRangeId = undefined;
  }

  rngAlignTarget.value = pl.alignTarget;

  const isRelToRange = pl.alignTarget === "range" && peersOnSamePage.length > 0;
  rngRelBox.classList.toggle("hidden", !isRelToRange);

  if (isRelToRange) {
    rngAnchor.innerHTML = "";
    for (const peer of peersOnSamePage) {
      const opt = document.createElement("option");
      opt.value = peer.id;
      const pIdx = ranges.findIndex((r) => r.id === peer.id) + 1;
      opt.textContent = `#${pIdx} ${peer.label}`;
      rngAnchor.appendChild(opt);
    }
    if (!pl.anchorRangeId || !peersOnSamePage.some((p) => p.id === pl.anchorRangeId)) {
      pl.anchorRangeId = peersOnSamePage[0].id;
    }
    rngAnchor.value = pl.anchorRangeId;
    rngRelation.value = pl.relation;
    rngCross.value = pl.crossAlign;
    rngGap.value = String(pl.gap);
    rngGapUnit.value = pl.gapUnit;

    const isAlignOnly = pl.relation === "align_only";
    rngCrossRow.classList.toggle("hidden", isAlignOnly);
    rngGapRow.classList.toggle("hidden", isAlignOnly);
  }

  // Show 3x3 alignment matrix when aligning to Page OR when relation === "align_only"
  const showMatrix = !isRelToRange || pl.relation === "align_only";
  stAlignBlock.classList.toggle("hidden", !showMatrix);
  const matrixDisabled = !isRelToRange && pdfOptions.paper.mode === "content" && peersOnSamePage.length === 0;
  stAlignBlock.classList.toggle("disabled", matrixDisabled);

  for (const btn of alignButtons) {
    const isAct = btn.dataset.h === pl.horizontalAlign && btn.dataset.v === pl.verticalAlign;
    btn.classList.toggle("active", isAct);
  }
  const alignKey = ALIGN_KEY_MAP[`${pl.horizontalAlign}:${pl.verticalAlign}`] ?? "align.lt";
  stAlignLabel.textContent = t(alignKey);

  rngOffX.value = String(pl.offsetX);
  rngOffY.value = String(pl.offsetY);
  rngScaleMode.value = pl.scaleMode;
  rngBorderMode.value = pl.borderMode;
  rngCustomScaleWrap.classList.toggle("hidden", pl.scaleMode !== "custom");
  rngScaleRange.value = String(pl.customScalePercent);
  rngScaleNum.value = String(pl.customScalePercent);
}

function syncFormFromOptions(): void {
  renderRangesListUi();
  syncRangeInspectorUi();

  for (const tab of paperModeTabs) {
    tab.classList.toggle("active", tab.dataset.mode === pdfOptions.paper.mode);
  }
  paneContent.classList.toggle("hidden", pdfOptions.paper.mode !== "content");
  paneStandard.classList.toggle("hidden", pdfOptions.paper.mode !== "standard");
  paneCustom.classList.toggle("hidden", pdfOptions.paper.mode !== "custom");
  paneCombined.classList.toggle("hidden", pdfOptions.paper.mode !== "combined");

  stStdFormat.value = pdfOptions.paper.standardId;
  stOrientP.classList.toggle("active", pdfOptions.paper.orientation === "portrait");
  stOrientL.classList.toggle("active", pdfOptions.paper.orientation === "landscape");

  stCustomW.value = String(pdfOptions.paper.customWidth);
  stCustomH.value = String(pdfOptions.paper.customHeight);
  stCustomUnit.value = pdfOptions.paper.customUnit;
  prevCustomUnit = pdfOptions.paper.customUnit;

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

  stMarginUnit.value = pdfOptions.margins.unit;
  prevMarginUnit = pdfOptions.margins.unit;
  stMTop.value = String(pdfOptions.margins.top);
  stMRight.value = String(pdfOptions.margins.right);
  stMBottom.value = String(pdfOptions.margins.bottom);
  stMLeft.value = String(pdfOptions.margins.left);

  stScaleMode.value = pdfOptions.scaleMode;
  stCustomScaleWrap.classList.toggle("hidden", pdfOptions.scaleMode !== "custom");
  stScaleRange.value = String(pdfOptions.customScalePercent);
  stScaleNum.value = String(pdfOptions.customScalePercent);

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
      (spec.mode === "content" ||
        (q.spec.standardId === spec.standardId && q.spec.orientation === spec.orientation))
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
  if (ranges.length === 0) return;
  const plan = computeMultiRangePdfLayoutPlan(ranges, studioSettings, pdfOptions);
  currentPlan = plan;
  updateDynamicPrintStyle(plan);

  statsEl.textContent = t("studio.stats", {
    sheet: plan.grid.sheetName,
    pages: plan.pages.length,
    ranges: ranges.length,
    diagrams: plan.totalDiagramCount,
  });

  if (pdfOptions.paper.mode === "content") {
    const p0 = plan.pages[0];
    stPaperSummary.textContent =
      `${formatPageSizeLabel(p0.widthPt, p0.heightPt, "mm")} (${formatPageSizeLabel(p0.widthPt, p0.heightPt, "in")})`;
  } else {
    const dims = resolvePaperDimensionsPt(pdfOptions.paper);
    stPaperSummary.textContent =
      `${dims.label} • ${formatPageSizeLabel(dims.widthPt, dims.heightPt, "in")}`;
  }

  const showGuides = optShowGuides.checked;
  previewPagesEl.innerHTML = "";

  for (const page of plan.pages) {
    const zoom = computePreviewZoom(page.widthPt);
    const frameWpx = ((page.widthPt * 96) / 72) * zoom;
    const frameHpx = ((page.heightPt * 96) / 72) * zoom;

    const card = document.createElement("div");
    card.className = "page-card";

    const bar = document.createElement("div");
    bar.className = "page-card-bar";
    bar.style.maxWidth = `${Math.max(280, Math.round(frameWpx))}px`;

    const title = document.createElement("span");
    title.className = "page-card-title";
    title.textContent = `${t("studio.pageOf", { n: page.pageIndex + 1, total: plan.pages.length })} — ${page.formatLabel}`;
    bar.appendChild(title);

    const ovSel = document.createElement("select");
    ovSel.className = "page-override-select";
    for (const q of QUICK_PAGE_OVERRIDES) {
      const opt = document.createElement("option");
      opt.value = q.id;
      opt.textContent = q.id === "base" ? t("studio.inherit") : q.label;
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

    const frame = document.createElement("div");
    frame.className = "page-frame";
    frame.style.width = `${Math.round(frameWpx)}px`;
    frame.style.height = `${Math.round(frameHpx)}px`;

    const scaler = document.createElement("div");
    scaler.className = "page-scaler";
    scaler.style.transform = `scale(${zoom.toFixed(4)})`;
    scaler.innerHTML = renderPlannedPageHtml(
      plan,
      page,
      pdfOptions,
      showGuides,
      ranges.length > 1 ? activeRangeId : undefined
    );

    // Click on any range block outline directly inside preview to select it!
    for (const outline of Array.from(scaler.querySelectorAll<HTMLElement>(".range-outline"))) {
      outline.addEventListener("click", () => {
        const rid = outline.dataset.rangeId;
        if (rid && rid !== activeRangeId) {
          activeRangeId = rid;
          syncFormFromOptions();
          renderPreview();
        }
      });
    }

    frame.appendChild(scaler);
    card.appendChild(bar);
    card.appendChild(frame);
    previewPagesEl.appendChild(card);
  }
}

function updateAndRender(mutator: () => void, persistDocOpts = true): void {
  mutator();
  syncFormFromOptions();
  if (persistDocOpts) notifyParentOptionsChanged();
  renderPreview();
}

// Quick multi-range layout helpers on the active page
function arrangeSamePageRanges(mode: "stack_v" | "stack_h" | "dist_v" | "dist_h"): void {
  const active = getActiveRange();
  const pageRanges = ranges.filter((r) => r.placement.targetPage === active.placement.targetPage);
  if (pageRanges.length < 2) return;

  if (mode === "stack_v" || mode === "stack_h") {
    pageRanges.forEach((r, idx) => {
      r.placement.offsetX = 0;
      r.placement.offsetY = 0;
      if (idx === 0) {
        r.placement.alignTarget = "page";
        r.placement.anchorRangeId = undefined;
      } else {
        r.placement.alignTarget = "range";
        r.placement.anchorRangeId = pageRanges[idx - 1].id;
        r.placement.relation = mode === "stack_v" ? "below" : "right_of";
        r.placement.crossAlign = "start";
        r.placement.gap = Math.max(4, r.placement.gap || 6);
      }
    });
  } else {
    // Distribute evenly across printable page area using computed block sizes
    const plan = computeMultiRangePdfLayoutPlan(ranges, studioSettings, pdfOptions);
    const pageObj = plan.pages.find((p) =>
      p.blocks.some((b) => b.rangeId === pageRanges[0].id)
    );
    if (!pageObj) return;
    const printableW = Math.max(40, pageObj.widthPt - pageObj.marginsPt.left - pageObj.marginsPt.right);
    const printableH = Math.max(40, pageObj.heightPt - pageObj.marginsPt.top - pageObj.marginsPt.bottom);

    const blocks = pageRanges
      .map((r) => pageObj.blocks.find((b) => b.rangeId === r.id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
    if (blocks.length < 2) return;

    if (mode === "dist_v") {
      const totalH = blocks.reduce((s, b) => s + b.blockH, 0);
      const gapPt = Math.max(4, (printableH - totalH) / (blocks.length - 1));
      const gapMm = Number(fromPoints(gapPt, "mm").toFixed(1));
      pageRanges.forEach((r, idx) => {
        r.placement.offsetX = 0;
        r.placement.offsetY = 0;
        r.placement.gapUnit = "mm";
        if (idx === 0) {
          r.placement.alignTarget = "page";
          r.placement.verticalAlign = "top";
          r.placement.anchorRangeId = undefined;
        } else {
          r.placement.alignTarget = "range";
          r.placement.anchorRangeId = pageRanges[idx - 1].id;
          r.placement.relation = "below";
          r.placement.crossAlign = "center";
          r.placement.gap = gapMm;
        }
      });
    } else {
      const totalW = blocks.reduce((s, b) => s + b.blockW, 0);
      const gapPt = Math.max(4, (printableW - totalW) / (blocks.length - 1));
      const gapMm = Number(fromPoints(gapPt, "mm").toFixed(1));
      pageRanges.forEach((r, idx) => {
        r.placement.offsetX = 0;
        r.placement.offsetY = 0;
        r.placement.gapUnit = "mm";
        if (idx === 0) {
          r.placement.alignTarget = "page";
          r.placement.horizontalAlign = "left";
          r.placement.anchorRangeId = undefined;
        } else {
          r.placement.alignTarget = "range";
          r.placement.anchorRangeId = pageRanges[idx - 1].id;
          r.placement.relation = "right_of";
          r.placement.crossAlign = "start";
          r.placement.gap = gapMm;
        }
      });
    }
  }

  syncFormFromOptions();
  renderPreview();
}

// Wire Multi-Range buttons
btnAddSelection.addEventListener("click", () => requestRangeCaptureFromExcel("selection"));
btnAddSheet.addEventListener("click", () => requestRangeCaptureFromExcel("sheet"));
btnArrStackV.addEventListener("click", () => arrangeSamePageRanges("stack_v"));
btnArrStackH.addEventListener("click", () => arrangeSamePageRanges("stack_h"));
btnArrDistV.addEventListener("click", () => arrangeSamePageRanges("dist_v"));
btnArrDistH.addEventListener("click", () => arrangeSamePageRanges("dist_h"));

rngLabel.addEventListener("input", () =>
  updateAndRender(() => {
    getActiveRange().label = rngLabel.value.trim() || "Range";
  }, false)
);

rngPage.addEventListener("change", () =>
  updateAndRender(() => {
    const active = getActiveRange();
    active.placement.targetPage = Math.max(0, Number.parseInt(rngPage.value, 10) || 0);
    // Reset anchor if moving to a different page
    active.placement.alignTarget = "page";
    active.placement.anchorRangeId = undefined;
  }, false)
);

rngAlignTarget.addEventListener("change", () =>
  updateAndRender(() => {
    const active = getActiveRange();
    active.placement.alignTarget = (rngAlignTarget.value as RangeAlignTarget) || "page";
    if (active.placement.alignTarget === "range") {
      const peer = ranges.find(
        (r) => r.id !== active.id && r.placement.targetPage === active.placement.targetPage
      );
      if (peer) active.placement.anchorRangeId = peer.id;
    }
  }, false)
);

rngAnchor.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.anchorRangeId = rngAnchor.value;
  }, false)
);

rngRelation.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.relation = rngRelation.value as RelativeRangeRelation;
  }, false)
);

rngCross.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.crossAlign = rngCross.value as RelativeCrossAlign;
  }, false)
);

rngGap.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseFloat(rngGap.value);
    if (Number.isFinite(v)) getActiveRange().placement.gap = v;
  }, false)
);

rngGapUnit.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.gapUnit = rngGapUnit.value as LengthUnit;
  }, false)
);

rngOffX.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseFloat(rngOffX.value);
    if (Number.isFinite(v)) getActiveRange().placement.offsetX = v;
  }, false)
);

rngOffY.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseFloat(rngOffY.value);
    if (Number.isFinite(v)) getActiveRange().placement.offsetY = v;
  }, false)
);

rngScaleMode.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.scaleMode = rngScaleMode.value as "inherit" | PdfScaleMode;
  }, false)
);

rngBorderMode.addEventListener("change", () =>
  updateAndRender(() => {
    getActiveRange().placement.borderMode = rngBorderMode.value as "inherit" | PdfBorderMode;
  }, false)
);

rngScaleRange.addEventListener("input", () =>
  updateAndRender(() => {
    getActiveRange().placement.customScalePercent = Number.parseInt(rngScaleRange.value, 10) || 100;
  }, false)
);

rngScaleNum.addEventListener("input", () =>
  updateAndRender(() => {
    const v = Number.parseInt(rngScaleNum.value, 10);
    if (Number.isFinite(v)) {
      getActiveRange().placement.customScalePercent = Math.max(25, Math.min(300, v));
    }
  }, false)
);

for (const btn of alignButtons) {
  btn.addEventListener("click", () =>
    updateAndRender(() => {
      const h = (btn.dataset.h as PdfHorizontalAlign) || "left";
      const v = (btn.dataset.v as PdfVerticalAlign) || "top";
      getActiveRange().placement.horizontalAlign = h;
      getActiveRange().placement.verticalAlign = v;
      if (ranges.length === 1) {
        pdfOptions.horizontalAlign = h;
        pdfOptions.verticalAlign = v;
      }
    })
  );
}

// Wire Paper, Margins, Document defaults
for (const tab of paperModeTabs) {
  tab.addEventListener("click", () =>
    updateAndRender(() => {
      pdfOptions.paper.mode = (tab.dataset.mode as PaperSizeMode) || "standard";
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
      if (Number.isFinite(v) && v >= 0) pdfOptions.margins[side] = v;
    })
  );
};
bindMarginInput(stMTop, "top");
bindMarginInput(stMRight, "right");
bindMarginInput(stMBottom, "bottom");
bindMarginInput(stMLeft, "left");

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
    if (Number.isFinite(v)) pdfOptions.customScalePercent = Math.max(25, Math.min(300, v));
  })
);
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

// Listen for captured ranges from parent Excel Taskpane via BOTH DialogParentMessageReceived and localStorage!
window.addEventListener("storage", (ev) => {
  if (ev.key === PDF_STUDIO_CAPTURE_KEY && ev.newValue) {
    handleIncomingCaptureMessage(ev.newValue);
  }
});

// Save 100% Vector PDF
btnStudioSave.addEventListener("click", async () => {
  btnStudioSave.disabled = true;
  showStatus(t("status.pdfGenerating"), "warn");
  try {
    const res = await generateMultiRangeVectorPdf(ranges, studioSettings, pdfOptions);
    const outcome = await savePdfBlobToDisk(res.blob, res.fileName);
    if (outcome === "cancelled") {
      showStatus(t("status.pdfCancelled"), "warn");
    } else {
      const key = outcome === "saved_picker" ? "status.pdfSaved" : "status.pdfDownloaded";
      showStatus(
        t(key, {
          file: res.fileName,
          pages: res.pageCount,
          diagrams: res.diagramCount,
          ms: res.elapsedMs,
        }),
        "ok"
      );
    }
  } catch (err) {
    showStatus(
      t("status.pdfErr", { err: err instanceof Error ? err.message : String(err) }),
      "err"
    );
  } finally {
    btnStudioSave.disabled = false;
  }
});

btnStudioPrint.addEventListener("click", () => {
  if (currentPlan) updateDynamicPrintStyle(currentPlan);
  window.print();
});

async function initStudio(): Promise<void> {
  populateStandardFormatSelect(stStdFormat);
  populateStandardFormatSelect(stCombF1);
  populateStandardFormatSelect(stCombF2);

  let loaded: PdfStudioPayload | null = null;
  try {
    const raw = window.localStorage.getItem(PDF_STUDIO_PAYLOAD_KEY);
    if (raw) loaded = JSON.parse(raw) as PdfStudioPayload;
  } catch {
    loaded = null;
  }

  const langCode = loaded?.activeLanguage || "uk";
  await setActiveLanguage(langCode);
  applyDomTranslations(document);

  if (loaded?.snapshots && loaded?.settings) {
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
    const initialSnap =
      pdfOptions.scope === "sheet"
        ? loaded.snapshots.sheetSnapshot
        : pdfOptions.scope === "selection"
          ? loaded.snapshots.selectionSnapshot
          : loaded.snapshots.hasMultiCellSelection
            ? loaded.snapshots.selectionSnapshot
            : loaded.snapshots.sheetSnapshot;
    const pl = createDefaultRangePlacement(0);
    pl.horizontalAlign = pdfOptions.horizontalAlign;
    pl.verticalAlign = pdfOptions.verticalAlign;
    ranges = [
      {
        id: `range-${rangeSeq++}`,
        label: initialSnap.rangeAddress || initialSnap.sheetName,
        snapshot: initialSnap,
        placement: pl,
      },
    ];
    activeRangeId = ranges[0].id;
  } else {
    studioSettings = { ...DEFAULT_PLUGIN_SETTINGS };
    pdfOptions = {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      paper: {
        ...DEFAULT_PDF_EXPORT_OPTIONS.paper,
        combined: { ...DEFAULT_PDF_EXPORT_OPTIONS.paper.combined },
      },
      margins: { ...DEFAULT_PDF_EXPORT_OPTIONS.margins },
    };
    const demo1 = buildDemoSnapshot("ВСТУП", ["G", "D/F#", "Cadd9/E", "Dsus4 D"]);
    const demo2 = buildDemoSnapshot("КУПЛЕТИ", ["Segno |: Cmaj9 C", "Dsus4 D", "G", "G/B (To Coda)"]);
    const r1Id = `range-${rangeSeq++}`;
    const r2Id = `range-${rangeSeq++}`;
    ranges = [
      { id: r1Id, label: "ВСТУП (A1:D2)", snapshot: demo1, placement: createDefaultRangePlacement(0) },
      { id: r2Id, label: "КУПЛЕТИ (A4:D5)", snapshot: demo2, placement: createDefaultRangePlacement(0, r1Id) },
    ];
    activeRangeId = r2Id;
  }

  // Register Office DialogApi 1.2 parent message listener when inside Excel
  try {
    if (typeof Office !== "undefined" && Office.context?.ui?.addHandlerAsync) {
      Office.context.ui.addHandlerAsync(
        Office.EventType.DialogParentMessageReceived,
        (arg: { message?: string }) => {
          if (arg && typeof arg.message === "string") {
            handleIncomingCaptureMessage(arg.message);
          }
        }
      );
    }
  } catch {
    // Fallback to localStorage storage event already registered above
  }

  syncFormFromOptions();
  renderPreview();
}

if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady(() => void initStudio());
} else {
  void initStudio();
}
