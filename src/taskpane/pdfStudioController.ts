import {
  DEFAULT_PLUGIN_SETTINGS,
  type PluginSettings,
} from "../excel/settingsStore";
import { applyDomTranslations, t } from "../i18n";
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
import { hydrateIcons, syncRangeFill } from "../ui/icons";
import { createPdfStudioMarkup } from "./pdfStudioTemplate";

export interface PdfStudioHostBridge {
  /** Called when user clicks "+ Add selection" or "+ Add sheet". Return snapshot directly, or null if handled asynchronously (Office Dialog). */
  requestRangeCapture?: (kind: "selection" | "sheet") => Promise<PdfSheetSnapshot | null> | PdfSheetSnapshot | null;
  /** Called whenever document-level PDF options change so host can persist them. */
  onOptionsChanged?: (options: PdfExportOptions) => void;
  /** True when mounted inside a parent SPA (Web/PWA) rather than full-viewport standalone window. */
  embedded?: boolean;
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

export function buildDemoPdfSnapshot(label: string, chords: string[]): PdfSheetSnapshot {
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

function clonePdfOptions(raw?: Partial<PdfExportOptions>): PdfExportOptions {
  return {
    ...DEFAULT_PDF_EXPORT_OPTIONS,
    ...(raw ?? {}),
    paper: {
      ...DEFAULT_PDF_EXPORT_OPTIONS.paper,
      ...(raw?.paper ?? {}),
      combined: {
        ...DEFAULT_PDF_EXPORT_OPTIONS.paper.combined,
        ...(raw?.paper?.combined ?? {}),
      },
    },
    margins: {
      ...DEFAULT_PDF_EXPORT_OPTIONS.margins,
      ...(raw?.margins ?? {}),
    },
  };
}

export class PdfStudioController {
  private readonly root: HTMLElement;
  private readonly bridge: PdfStudioHostBridge;

  // DOM elements
  private readonly statsEl: HTMLElement;
  private readonly statusEl: HTMLElement;
  private readonly previewStageEl: HTMLElement;
  private readonly previewPagesEl: HTMLElement;

  private readonly btnMobileSettings: HTMLButtonElement;
  private readonly btnMobilePreview: HTMLButtonElement;
  private readonly pagesBadgeEl: HTMLElement;
  private readonly mobileRangePillEl: HTMLElement;
  private readonly mobileRangePillNameEl: HTMLElement;
  private readonly btnMobileEditRange: HTMLButtonElement;

  private readonly optShowGuides: HTMLInputElement;
  private readonly optPreviewZoom: HTMLSelectElement;
  private readonly optShowGuidesMob: HTMLInputElement;
  private readonly optPreviewZoomMob: HTMLSelectElement;
  private readonly btnStudioPrint: HTMLButtonElement;
  private readonly btnStudioSave: HTMLButtonElement;

  private readonly btnAddSelection: HTMLButtonElement;
  private readonly btnAddSheet: HTMLButtonElement;
  private readonly stRangesList: HTMLElement;
  private readonly stQuickArrange: HTMLElement;
  private readonly btnArrStackV: HTMLButtonElement;
  private readonly btnArrStackH: HTMLButtonElement;
  private readonly btnArrDistV: HTMLButtonElement;
  private readonly btnArrDistH: HTMLButtonElement;

  private readonly rngLabel: HTMLInputElement;
  private readonly rngPage: HTMLSelectElement;
  private readonly rngAlignTarget: HTMLSelectElement;
  private readonly rngRelBox: HTMLElement;
  private readonly rngAnchor: HTMLSelectElement;
  private readonly rngRelation: HTMLSelectElement;
  private readonly rngCrossRow: HTMLElement;
  private readonly rngCross: HTMLSelectElement;
  private readonly rngGapRow: HTMLElement;
  private readonly rngGap: HTMLInputElement;
  private readonly rngGapUnit: HTMLSelectElement;
  private readonly rngOffX: HTMLInputElement;
  private readonly rngOffY: HTMLInputElement;
  private readonly rngScaleMode: HTMLSelectElement;
  private readonly rngBorderMode: HTMLSelectElement;
  private readonly rngCustomScaleWrap: HTMLElement;
  private readonly rngScaleRange: HTMLInputElement;
  private readonly rngScaleNum: HTMLInputElement;

  private readonly stAlignBlock: HTMLElement;
  private readonly stAlignLabel: HTMLElement;
  private readonly alignButtons: HTMLButtonElement[];

  private readonly paperModeTabs: HTMLButtonElement[];
  private readonly paneContent: HTMLElement;
  private readonly paneStandard: HTMLElement;
  private readonly paneCustom: HTMLElement;
  private readonly paneCombined: HTMLElement;
  private readonly stPaperSummary: HTMLElement;

  private readonly stStdFormat: HTMLSelectElement;
  private readonly stOrientP: HTMLButtonElement;
  private readonly stOrientL: HTMLButtonElement;

  private readonly stCustomW: HTMLInputElement;
  private readonly stCustomH: HTMLInputElement;
  private readonly stCustomUnit: HTMLSelectElement;
  private readonly btnSwapCustom: HTMLButtonElement;

  private readonly stCombStrategy: HTMLSelectElement;
  private readonly stCombF1: HTMLSelectElement;
  private readonly stCombO1: HTMLSelectElement;
  private readonly stCombCols: HTMLInputElement;
  private readonly stCombRows: HTMLInputElement;
  private readonly stCombF2: HTMLSelectElement;
  private readonly stCombO2: HTMLSelectElement;
  private readonly combTileWrap: HTMLElement;
  private readonly combSecondWrap: HTMLElement;

  private readonly stMarginUnit: HTMLSelectElement;
  private readonly stMTop: HTMLInputElement;
  private readonly stMRight: HTMLInputElement;
  private readonly stMBottom: HTMLInputElement;
  private readonly stMLeft: HTMLInputElement;

  private readonly stScaleMode: HTMLSelectElement;
  private readonly stCustomScaleWrap: HTMLElement;
  private readonly stScaleRange: HTMLInputElement;
  private readonly stScaleNum: HTMLInputElement;

  private readonly stBorderMode: HTMLSelectElement;
  private readonly stTheme: HTMLSelectElement;
  private readonly stPageNumbers: HTMLInputElement;
  private readonly btnResetOverrides: HTMLButtonElement;

  // State
  private studioSettings: PluginSettings = { ...DEFAULT_PLUGIN_SETTINGS };
  private pdfOptions: PdfExportOptions = clonePdfOptions();
  private ranges: PdfRangeItem[] = [];
  private activeRangeId = "";
  private rangeSeq = 1;
  private currentPlan: PdfLayoutPlan | null = null;
  private prevMarginUnit: LengthUnit = "mm";
  private prevCustomUnit: LengthUnit = "mm";
  private resizeObserver: ResizeObserver | null = null;
  private resizeRaf = 0;

  constructor(root: HTMLElement, bridge: PdfStudioHostBridge = {}) {
    this.root = root;
    this.bridge = bridge;

    this.root.classList.add("studio-shell");
    if (bridge.embedded) {
      this.root.classList.add("embedded-mode");
    }
    this.root.dataset.mobileView = "settings";
    this.root.innerHTML = createPdfStudioMarkup();
    hydrateIcons(this.root);

    const q = <T extends HTMLElement>(sel: string): T => {
      const node = this.root.querySelector<T>(sel);
      if (!node) throw new Error(`PdfStudioController missing element ${sel}`);
      return node;
    };

    this.statsEl = q("#studio-stats");
    this.statusEl = q("#studio-status");
    this.previewStageEl = q("#preview-stage");
    this.previewPagesEl = q("#preview-pages");

    this.btnMobileSettings = q("#btn-mobile-tab-settings");
    this.btnMobilePreview = q("#btn-mobile-tab-preview");
    this.pagesBadgeEl = q("#studio-pages-badge");
    this.mobileRangePillEl = q("#mobile-range-pill");
    this.mobileRangePillNameEl = q("#mobile-range-pill-name");
    this.btnMobileEditRange = q("#btn-mobile-edit-range");

    this.optShowGuides = q("#opt-show-guides");
    this.optPreviewZoom = q("#opt-preview-zoom");
    this.optShowGuidesMob = q("#opt-show-guides-mob");
    this.optPreviewZoomMob = q("#opt-preview-zoom-mob");
    this.btnStudioPrint = q("#btn-studio-print");
    this.btnStudioSave = q("#btn-studio-save");

    this.btnAddSelection = q("#btn-add-selection");
    this.btnAddSheet = q("#btn-add-sheet");
    this.stRangesList = q("#st-ranges-list");
    this.stQuickArrange = q("#st-quick-arrange");
    this.btnArrStackV = q("#btn-arr-stack-v");
    this.btnArrStackH = q("#btn-arr-stack-h");
    this.btnArrDistV = q("#btn-arr-dist-v");
    this.btnArrDistH = q("#btn-arr-dist-h");

    this.rngLabel = q("#rng-label");
    this.rngPage = q("#rng-page");
    this.rngAlignTarget = q("#rng-align-target");
    this.rngRelBox = q("#rng-rel-box");
    this.rngAnchor = q("#rng-anchor");
    this.rngRelation = q("#rng-relation");
    this.rngCrossRow = q("#rng-cross-row");
    this.rngCross = q("#rng-cross");
    this.rngGapRow = q("#rng-gap-row");
    this.rngGap = q("#rng-gap");
    this.rngGapUnit = q("#rng-gap-unit");
    this.rngOffX = q("#rng-off-x");
    this.rngOffY = q("#rng-off-y");
    this.rngScaleMode = q("#rng-scale-mode");
    this.rngBorderMode = q("#rng-border-mode");
    this.rngCustomScaleWrap = q("#rng-custom-scale-wrap");
    this.rngScaleRange = q("#rng-scale-range");
    this.rngScaleNum = q("#rng-scale-num");

    this.stAlignBlock = q("#st-align-block");
    this.stAlignLabel = q("#st-align-label");
    this.alignButtons = Array.from(this.root.querySelectorAll<HTMLButtonElement>(".align-cell"));

    this.paperModeTabs = Array.from(this.root.querySelectorAll<HTMLButtonElement>(".mode-tab"));
    this.paneContent = q("#pane-paper-content");
    this.paneStandard = q("#pane-paper-standard");
    this.paneCustom = q("#pane-paper-custom");
    this.paneCombined = q("#pane-paper-combined");
    this.stPaperSummary = q("#st-paper-summary");

    this.stStdFormat = q("#st-std-format");
    this.stOrientP = q("#st-orient-p");
    this.stOrientL = q("#st-orient-l");

    this.stCustomW = q("#st-custom-w");
    this.stCustomH = q("#st-custom-h");
    this.stCustomUnit = q("#st-custom-unit");
    this.btnSwapCustom = q("#btn-swap-custom");

    this.stCombStrategy = q("#st-comb-strategy");
    this.stCombF1 = q("#st-comb-f1");
    this.stCombO1 = q("#st-comb-o1");
    this.stCombCols = q("#st-comb-cols");
    this.stCombRows = q("#st-comb-rows");
    this.stCombF2 = q("#st-comb-f2");
    this.stCombO2 = q("#st-comb-o2");
    this.combTileWrap = q("#comb-tile-wrap");
    this.combSecondWrap = q("#comb-second-wrap");

    this.stMarginUnit = q("#st-margin-unit");
    this.stMTop = q("#st-m-top");
    this.stMRight = q("#st-m-right");
    this.stMBottom = q("#st-m-bottom");
    this.stMLeft = q("#st-m-left");

    this.stScaleMode = q("#st-scale-mode");
    this.stCustomScaleWrap = q("#st-custom-scale-wrap");
    this.stScaleRange = q("#st-scale-range");
    this.stScaleNum = q("#st-scale-num");

    this.stBorderMode = q("#st-border-mode");
    this.stTheme = q("#st-theme");
    this.stPageNumbers = q("#st-page-numbers");
    this.btnResetOverrides = q("#btn-reset-overrides");

    this.populateStandardFormatSelect(this.stStdFormat);
    this.populateStandardFormatSelect(this.stCombF1);
    this.populateStandardFormatSelect(this.stCombF2);

    this.bindEvents();
    this.setupResizeObserver();
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === "undefined") return;
    let lastWidth = 0;
    this.resizeObserver = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect?.width ?? 0);
      if (w > 40 && Math.abs(w - lastWidth) >= 4) {
        lastWidth = w;
        if (this.optPreviewZoom.value === "fit") {
          cancelAnimationFrame(this.resizeRaf);
          this.resizeRaf = requestAnimationFrame(() => this.renderPreview());
        }
      }
    });
    this.resizeObserver.observe(this.previewStageEl);
  }

  setMobileView(view: "settings" | "preview"): void {
    this.root.dataset.mobileView = view;
    const isPreview = view === "preview";
    this.btnMobileSettings.classList.toggle("active", !isPreview);
    this.btnMobileSettings.setAttribute("aria-selected", String(!isPreview));
    this.btnMobilePreview.classList.toggle("active", isPreview);
    this.btnMobilePreview.setAttribute("aria-selected", String(isPreview));
    if (isPreview) {
      requestAnimationFrame(() => this.renderPreview());
    }
  }

  onLanguageChanged(): void {
    applyDomTranslations(this.root);
    this.syncFormFromOptions();
    this.renderPreview();
  }

  showStatus(msg: string, kind: "ok" | "warn" | "err"): void {
    this.statusEl.textContent = msg;
    this.statusEl.className = `studio-status ${kind}`;
  }

  loadFromSnapshotsBundle(
    snapshots: PdfStudioSnapshotsBundle,
    settings: PluginSettings
  ): void {
    this.studioSettings = settings;
    this.pdfOptions = clonePdfOptions(settings.pdfOptions);

    const initialSnap =
      this.pdfOptions.scope === "sheet"
        ? snapshots.sheetSnapshot
        : this.pdfOptions.scope === "selection"
          ? snapshots.selectionSnapshot
          : snapshots.hasMultiCellSelection
            ? snapshots.selectionSnapshot
            : snapshots.sheetSnapshot;

    const pl = createDefaultRangePlacement(0);
    pl.horizontalAlign = this.pdfOptions.horizontalAlign;
    pl.verticalAlign = this.pdfOptions.verticalAlign;

    this.rangeSeq = 1;
    this.ranges = [
      {
        id: `range-${this.rangeSeq++}`,
        label: initialSnap.rangeAddress || initialSnap.sheetName,
        snapshot: initialSnap,
        placement: pl,
      },
    ];
    this.activeRangeId = this.ranges[0].id;
    applyDomTranslations(this.root);
    this.syncFormFromOptions();
    this.renderPreview();
  }

  loadDemoRanges(settings: PluginSettings = DEFAULT_PLUGIN_SETTINGS): void {
    this.studioSettings = { ...settings };
    this.pdfOptions = clonePdfOptions(settings.pdfOptions);
    const demo1 = buildDemoPdfSnapshot("ВСТУП", ["G", "D/F#", "Cadd9/E", "Dsus4 D"]);
    const demo2 = buildDemoPdfSnapshot("КУПЛЕТИ", [
      "Segno |: Cmaj9 C",
      "Dsus4 D",
      "G",
      "G/B (To Coda)",
    ]);
    this.rangeSeq = 1;
    const r1Id = `range-${this.rangeSeq++}`;
    const r2Id = `range-${this.rangeSeq++}`;
    this.ranges = [
      {
        id: r1Id,
        label: "ВСТУП (A1:D2)",
        snapshot: demo1,
        placement: createDefaultRangePlacement(0),
      },
      {
        id: r2Id,
        label: "КУПЛЕТИ (A4:D5)",
        snapshot: demo2,
        placement: createDefaultRangePlacement(0, r1Id),
      },
    ];
    this.activeRangeId = r2Id;
    applyDomTranslations(this.root);
    this.syncFormFromOptions();
    this.renderPreview();
  }

  /**
   * Synchronizes the primary range (or initializes ranges if empty) from live Web/PWA sheet edits
   * while preserving user paper/margin/multi-range customization.
   */
  syncFromLiveSheet(
    snapshot: PdfSheetSnapshot,
    settings: PluginSettings,
    replaceAll = false
  ): void {
    this.studioSettings = settings;
    if (this.ranges.length === 0 || replaceAll) {
      this.pdfOptions = clonePdfOptions(settings.pdfOptions);
      const pl = createDefaultRangePlacement(0);
      pl.horizontalAlign = this.pdfOptions.horizontalAlign;
      pl.verticalAlign = this.pdfOptions.verticalAlign;
      this.rangeSeq = 1;
      this.ranges = [
        {
          id: `range-${this.rangeSeq++}`,
          label: snapshot.rangeAddress || snapshot.sheetName,
          snapshot,
          placement: pl,
        },
      ];
      this.activeRangeId = this.ranges[0].id;
    } else {
      // Update first range snapshot in place if it matches same sheet, or when there is 1 range
      const primary = this.ranges[0];
      if (this.ranges.length === 1 || primary.snapshot.sheetName === snapshot.sheetName) {
        primary.snapshot = snapshot;
        primary.label = snapshot.rangeAddress || snapshot.sheetName;
      }
    }
    applyDomTranslations(this.root);
    this.syncFormFromOptions();
    this.renderPreview();
  }

  addRangeSnapshot(snapshot: PdfSheetSnapshot, samePageAsActive = true): void {
    const active = this.getActiveRange();
    const targetPage = samePageAsActive && active ? active.placement.targetPage : 0;
    const peersOnPage = this.ranges.filter((r) => r.placement.targetPage === targetPage);
    const lastPeer = peersOnPage[peersOnPage.length - 1];

    const id = `range-${this.rangeSeq++}`;
    const label = snapshot.rangeAddress || `${snapshot.sheetName} #${this.rangeSeq - 1}`;
    const placement = createDefaultRangePlacement(targetPage, lastPeer?.id);

    this.ranges.push({ id, label, snapshot, placement });
    this.activeRangeId = id;
    this.syncFormFromOptions();
    this.renderPreview();
    this.showStatus(t("studio.rangeAdded", { label }), "ok");
  }

  refreshLayout(): void {
    requestAnimationFrame(() => this.renderPreview());
  }

  getRangesCount(): number {
    return this.ranges.length;
  }

  private getActiveRange(): PdfRangeItem {
    return this.ranges.find((r) => r.id === this.activeRangeId) ?? this.ranges[0];
  }

  private populateStandardFormatSelect(sel: HTMLSelectElement): void {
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

  private renderRangesListUi(): void {
    this.stRangesList.innerHTML = "";
    const active = this.getActiveRange();
    if (!active) return;

    this.ranges.forEach((item, idx) => {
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

      if (this.ranges.length > 1) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "range-del-btn";
        del.textContent = "×";
        del.addEventListener("click", (ev) => {
          ev.stopPropagation();
          this.ranges = this.ranges.filter((r) => r.id !== item.id);
          for (const r of this.ranges) {
            if (r.placement.anchorRangeId === item.id) {
              r.placement.alignTarget = "page";
              r.placement.anchorRangeId = undefined;
            }
          }
          if (this.activeRangeId === item.id) {
            this.activeRangeId = this.ranges[0]?.id ?? "";
          }
          this.syncFormFromOptions();
          this.renderPreview();
        });
        card.appendChild(del);
      }

      card.addEventListener("click", () => {
        this.activeRangeId = item.id;
        this.syncFormFromOptions();
        this.renderPreview();
      });
      this.stRangesList.appendChild(card);
    });
  }

  private syncRangeInspectorUi(): void {
    const active = this.getActiveRange();
    if (!active) return;

    const pl = active.placement;
    this.rngLabel.value = active.label;

    const maxPage = Math.max(0, ...this.ranges.map((r) => r.placement.targetPage));
    this.rngPage.innerHTML = "";
    for (let p = 0; p <= maxPage; p++) {
      const opt = document.createElement("option");
      opt.value = String(p);
      opt.textContent = `${t("studio.rangePage")} ${p + 1}`;
      this.rngPage.appendChild(opt);
    }
    const newPageOpt = document.createElement("option");
    newPageOpt.value = String(maxPage + 1);
    newPageOpt.textContent = t("studio.newPage");
    this.rngPage.appendChild(newPageOpt);
    this.rngPage.value = String(pl.targetPage);

    const peersOnSamePage = this.ranges.filter(
      (r) => r.id !== active.id && r.placement.targetPage === pl.targetPage
    );
    this.stQuickArrange.classList.toggle("hidden", peersOnSamePage.length === 0);

    const rangeOpt = this.rngAlignTarget.querySelector<HTMLOptionElement>('option[value="range"]');
    if (rangeOpt) {
      rangeOpt.disabled = peersOnSamePage.length === 0;
    }
    if (peersOnSamePage.length === 0 && pl.alignTarget === "range") {
      pl.alignTarget = "page";
      pl.anchorRangeId = undefined;
    }

    this.rngAlignTarget.value = pl.alignTarget;

    const isRelToRange = pl.alignTarget === "range" && peersOnSamePage.length > 0;
    this.rngRelBox.classList.toggle("hidden", !isRelToRange);

    if (isRelToRange) {
      this.rngAnchor.innerHTML = "";
      for (const peer of peersOnSamePage) {
        const opt = document.createElement("option");
        opt.value = peer.id;
        const pIdx = this.ranges.findIndex((r) => r.id === peer.id) + 1;
        opt.textContent = `#${pIdx} ${peer.label}`;
        this.rngAnchor.appendChild(opt);
      }
      if (!pl.anchorRangeId || !peersOnSamePage.some((p) => p.id === pl.anchorRangeId)) {
        pl.anchorRangeId = peersOnSamePage[0].id;
      }
      this.rngAnchor.value = pl.anchorRangeId;
      this.rngRelation.value = pl.relation;
      this.rngCross.value = pl.crossAlign;
      this.rngGap.value = String(pl.gap);
      this.rngGapUnit.value = pl.gapUnit;

      const isAlignOnly = pl.relation === "align_only";
      this.rngCrossRow.classList.toggle("hidden", isAlignOnly);
      this.rngGapRow.classList.toggle("hidden", isAlignOnly);
    }

    const showMatrix = !isRelToRange || pl.relation === "align_only";
    this.stAlignBlock.classList.toggle("hidden", !showMatrix);
    const matrixDisabled =
      !isRelToRange && this.pdfOptions.paper.mode === "content" && peersOnSamePage.length === 0;
    this.stAlignBlock.classList.toggle("disabled", matrixDisabled);

    for (const btn of this.alignButtons) {
      const isAct = btn.dataset.h === pl.horizontalAlign && btn.dataset.v === pl.verticalAlign;
      btn.classList.toggle("active", isAct);
    }
    const alignKey = ALIGN_KEY_MAP[`${pl.horizontalAlign}:${pl.verticalAlign}`] ?? "align.lt";
    this.stAlignLabel.textContent = t(alignKey);

    this.rngOffX.value = String(pl.offsetX);
    this.rngOffY.value = String(pl.offsetY);
    this.rngScaleMode.value = pl.scaleMode;
    this.rngBorderMode.value = pl.borderMode;
    this.rngCustomScaleWrap.classList.toggle("hidden", pl.scaleMode !== "custom");
    this.rngScaleRange.value = String(pl.customScalePercent);
    syncRangeFill(this.rngScaleRange);
    this.rngScaleNum.value = String(pl.customScalePercent);

    // Update mobile range pill
    if (this.ranges.length > 1) {
      const idx = this.ranges.findIndex((r) => r.id === active.id) + 1;
      this.mobileRangePillNameEl.textContent = `#${idx} ${active.label}`;
      this.mobileRangePillEl.classList.remove("hidden");
    } else {
      this.mobileRangePillEl.classList.add("hidden");
    }
  }

  private syncFormFromOptions(): void {
    this.renderRangesListUi();
    this.syncRangeInspectorUi();

    for (const tab of this.paperModeTabs) {
      tab.classList.toggle("active", tab.dataset.mode === this.pdfOptions.paper.mode);
    }
    this.paneContent.classList.toggle("hidden", this.pdfOptions.paper.mode !== "content");
    this.paneStandard.classList.toggle("hidden", this.pdfOptions.paper.mode !== "standard");
    this.paneCustom.classList.toggle("hidden", this.pdfOptions.paper.mode !== "custom");
    this.paneCombined.classList.toggle("hidden", this.pdfOptions.paper.mode !== "combined");

    this.stStdFormat.value = this.pdfOptions.paper.standardId;
    this.stOrientP.classList.toggle("active", this.pdfOptions.paper.orientation === "portrait");
    this.stOrientL.classList.toggle("active", this.pdfOptions.paper.orientation === "landscape");

    this.stCustomW.value = String(this.pdfOptions.paper.customWidth);
    this.stCustomH.value = String(this.pdfOptions.paper.customHeight);
    this.stCustomUnit.value = this.pdfOptions.paper.customUnit;
    this.prevCustomUnit = this.pdfOptions.paper.customUnit;

    this.stCombStrategy.value = this.pdfOptions.paper.combined.strategy;
    this.stCombF1.value = this.pdfOptions.paper.combined.primaryFormatId;
    this.stCombO1.value = this.pdfOptions.paper.combined.primaryOrientation;
    this.stCombCols.value = String(this.pdfOptions.paper.combined.cols);
    this.stCombRows.value = String(this.pdfOptions.paper.combined.rows);
    this.stCombF2.value = this.pdfOptions.paper.combined.secondaryFormatId;
    this.stCombO2.value = this.pdfOptions.paper.combined.secondaryOrientation;
    const isTile = this.pdfOptions.paper.combined.strategy === "tile";
    this.combTileWrap.classList.toggle("hidden", !isTile);
    this.combSecondWrap.classList.toggle("hidden", isTile);

    this.stMarginUnit.value = this.pdfOptions.margins.unit;
    this.prevMarginUnit = this.pdfOptions.margins.unit;
    this.stMTop.value = String(this.pdfOptions.margins.top);
    this.stMRight.value = String(this.pdfOptions.margins.right);
    this.stMBottom.value = String(this.pdfOptions.margins.bottom);
    this.stMLeft.value = String(this.pdfOptions.margins.left);

    this.stScaleMode.value = this.pdfOptions.scaleMode;
    this.stCustomScaleWrap.classList.toggle("hidden", this.pdfOptions.scaleMode !== "custom");
    this.stScaleRange.value = String(this.pdfOptions.customScalePercent);
    syncRangeFill(this.stScaleRange);
    this.stScaleNum.value = String(this.pdfOptions.customScalePercent);

    this.stBorderMode.value = this.pdfOptions.borderMode;
    this.stTheme.value = this.pdfOptions.themeOverride;
    this.stPageNumbers.checked = this.pdfOptions.showPageNumbers;

    const hasOverrides = Boolean(
      this.pdfOptions.pageFormatOverrides &&
        Object.keys(this.pdfOptions.pageFormatOverrides).length > 0
    );
    this.btnResetOverrides.classList.toggle("hidden", !hasOverrides);
  }

  private getOverrideSelectId(spec: PaperSizeSpec | undefined): string {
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

  private computePreviewZoom(pageWidthPt: number): number {
    const raw = this.optPreviewZoom.value;
    if (raw !== "fit") {
      return Number.parseFloat(raw) || 1;
    }
    const isNarrow = window.innerWidth <= 860;
    const rawW =
      this.previewStageEl.clientWidth > 40
        ? this.previewStageEl.clientWidth
        : Math.max(280, window.innerWidth);
    const pad = isNarrow ? 24 : 56;
    const stageW = Math.max(220, rawW - pad);
    const pagePx = (pageWidthPt * 96) / 72;
    const fit = stageW / Math.max(1, pagePx);
    return Math.max(0.22, Math.min(1.15, fit));
  }

  private updateDynamicPrintStyle(plan: PdfLayoutPlan): void {
    let styleEl = document.getElementById("dynamic-page-style") as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "dynamic-page-style";
      document.head.appendChild(styleEl);
    }
    const p0 = plan.pages[0];
    styleEl.textContent = `@page { size: ${p0.widthPt.toFixed(2)}pt ${p0.heightPt.toFixed(2)}pt; margin: 0; }`;
  }

  renderPreview(): void {
    if (this.ranges.length === 0) return;
    const plan = computeMultiRangePdfLayoutPlan(
      this.ranges,
      this.studioSettings,
      this.pdfOptions
    );
    this.currentPlan = plan;
    this.updateDynamicPrintStyle(plan);

    this.pagesBadgeEl.textContent = String(plan.pages.length);
    this.statsEl.textContent = t("studio.stats", {
      sheet: plan.grid.sheetName,
      pages: plan.pages.length,
      ranges: this.ranges.length,
      diagrams: plan.totalDiagramCount,
    });

    if (this.pdfOptions.paper.mode === "content") {
      const p0 = plan.pages[0];
      this.stPaperSummary.textContent =
        `${formatPageSizeLabel(p0.widthPt, p0.heightPt, "mm")} (${formatPageSizeLabel(p0.widthPt, p0.heightPt, "in")})`;
    } else {
      const dims = resolvePaperDimensionsPt(this.pdfOptions.paper);
      this.stPaperSummary.textContent =
        `${dims.label} • ${formatPageSizeLabel(dims.widthPt, dims.heightPt, "in")}`;
    }

    const showGuides = this.optShowGuides.checked;
    this.previewPagesEl.innerHTML = "";

    for (const page of plan.pages) {
      const zoom = this.computePreviewZoom(page.widthPt);
      const frameWpx = ((page.widthPt * 96) / 72) * zoom;
      const frameHpx = ((page.heightPt * 96) / 72) * zoom;

      const card = document.createElement("div");
      card.className = "page-card";

      const bar = document.createElement("div");
      bar.className = "page-card-bar";
      bar.style.maxWidth = `${Math.max(240, Math.round(frameWpx))}px`;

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
      ovSel.value = this.getOverrideSelectId(this.pdfOptions.pageFormatOverrides?.[page.pageIndex]);
      ovSel.addEventListener("change", () => {
        const picked = QUICK_PAGE_OVERRIDES.find((q) => q.id === ovSel.value);
        const nextOverrides = { ...(this.pdfOptions.pageFormatOverrides ?? {}) };
        if (!picked || !picked.spec) {
          delete nextOverrides[page.pageIndex];
        } else {
          nextOverrides[page.pageIndex] = { ...picked.spec };
        }
        this.pdfOptions = {
          ...this.pdfOptions,
          pageFormatOverrides: Object.keys(nextOverrides).length > 0 ? nextOverrides : undefined,
        };
        this.syncFormFromOptions();
        this.bridge.onOptionsChanged?.(this.pdfOptions);
        this.renderPreview();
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
        this.pdfOptions,
        showGuides,
        this.ranges.length > 1 ? this.activeRangeId : undefined
      );

      for (const outline of Array.from(scaler.querySelectorAll<HTMLElement>(".range-outline"))) {
        outline.addEventListener("click", () => {
          const rid = outline.dataset.rangeId;
          if (rid && rid !== this.activeRangeId) {
            this.activeRangeId = rid;
            this.syncFormFromOptions();
            this.renderPreview();
          }
        });
      }

      frame.appendChild(scaler);
      card.appendChild(bar);
      card.appendChild(frame);
      this.previewPagesEl.appendChild(card);
    }
  }

  private updateAndRender(mutator: () => void, persistDocOpts = true): void {
    mutator();
    this.syncFormFromOptions();
    if (persistDocOpts) this.bridge.onOptionsChanged?.(this.pdfOptions);
    this.renderPreview();
  }

  private arrangeSamePageRanges(mode: "stack_v" | "stack_h" | "dist_v" | "dist_h"): void {
    const active = this.getActiveRange();
    const pageRanges = this.ranges.filter(
      (r) => r.placement.targetPage === active.placement.targetPage
    );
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
      const plan = computeMultiRangePdfLayoutPlan(
        this.ranges,
        this.studioSettings,
        this.pdfOptions
      );
      const pageObj = plan.pages.find((p) =>
        p.blocks.some((b) => b.rangeId === pageRanges[0].id)
      );
      if (!pageObj) return;
      const printableW = Math.max(
        40,
        pageObj.widthPt - pageObj.marginsPt.left - pageObj.marginsPt.right
      );
      const printableH = Math.max(
        40,
        pageObj.heightPt - pageObj.marginsPt.top - pageObj.marginsPt.bottom
      );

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

    this.syncFormFromOptions();
    this.renderPreview();
  }

  private async handleAddRangeClick(kind: "selection" | "sheet"): Promise<void> {
    if (this.bridge.requestRangeCapture) {
      const snap = await this.bridge.requestRangeCapture(kind);
      if (snap) {
        this.addRangeSnapshot(snap, true);
      }
      return;
    }
    const demoChords =
      this.ranges.length % 2 === 1
        ? ["[1.] Am7", "C/G", "D/F#", "G/B :| x2"]
        : ["Segno |: Cmaj9 C", "Dsus4 D", "G", "G/B (To Coda)"];
    this.addRangeSnapshot(buildDemoPdfSnapshot(`Блок ${this.ranges.length + 1}`, demoChords), true);
  }

  private bindEvents(): void {
    // Mobile view switchers
    this.btnMobileSettings.addEventListener("click", () => this.setMobileView("settings"));
    this.btnMobilePreview.addEventListener("click", () => this.setMobileView("preview"));
    this.btnMobileEditRange.addEventListener("click", () => this.setMobileView("settings"));

    // Sync desktop & mobile guides/zoom controls
    this.optShowGuides.addEventListener("change", () => {
      this.optShowGuidesMob.checked = this.optShowGuides.checked;
      this.renderPreview();
    });
    this.optShowGuidesMob.addEventListener("change", () => {
      this.optShowGuides.checked = this.optShowGuidesMob.checked;
      this.renderPreview();
    });
    this.optPreviewZoom.addEventListener("change", () => {
      this.optPreviewZoomMob.value = this.optPreviewZoom.value;
      this.renderPreview();
    });
    this.optPreviewZoomMob.addEventListener("change", () => {
      this.optPreviewZoom.value = this.optPreviewZoomMob.value;
      this.renderPreview();
    });

    // Multi-range controls
    this.btnAddSelection.addEventListener("click", () => void this.handleAddRangeClick("selection"));
    this.btnAddSheet.addEventListener("click", () => void this.handleAddRangeClick("sheet"));
    this.btnArrStackV.addEventListener("click", () => this.arrangeSamePageRanges("stack_v"));
    this.btnArrStackH.addEventListener("click", () => this.arrangeSamePageRanges("stack_h"));
    this.btnArrDistV.addEventListener("click", () => this.arrangeSamePageRanges("dist_v"));
    this.btnArrDistH.addEventListener("click", () => this.arrangeSamePageRanges("dist_h"));

    this.rngLabel.addEventListener("input", () =>
      this.updateAndRender(() => {
        this.getActiveRange().label = this.rngLabel.value.trim() || "Range";
      }, false)
    );

    this.rngPage.addEventListener("change", () =>
      this.updateAndRender(() => {
        const active = this.getActiveRange();
        active.placement.targetPage = Math.max(0, Number.parseInt(this.rngPage.value, 10) || 0);
        active.placement.alignTarget = "page";
        active.placement.anchorRangeId = undefined;
      }, false)
    );

    this.rngAlignTarget.addEventListener("change", () =>
      this.updateAndRender(() => {
        const active = this.getActiveRange();
        active.placement.alignTarget = (this.rngAlignTarget.value as RangeAlignTarget) || "page";
        if (active.placement.alignTarget === "range") {
          const peer = this.ranges.find(
            (r) => r.id !== active.id && r.placement.targetPage === active.placement.targetPage
          );
          if (peer) active.placement.anchorRangeId = peer.id;
        }
      }, false)
    );

    this.rngAnchor.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.anchorRangeId = this.rngAnchor.value;
      }, false)
    );

    this.rngRelation.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.relation =
          this.rngRelation.value as RelativeRangeRelation;
      }, false)
    );

    this.rngCross.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.crossAlign = this.rngCross.value as RelativeCrossAlign;
      }, false)
    );

    this.rngGap.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseFloat(this.rngGap.value);
        if (Number.isFinite(v)) this.getActiveRange().placement.gap = v;
      }, false)
    );

    this.rngGapUnit.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.gapUnit = this.rngGapUnit.value as LengthUnit;
      }, false)
    );

    this.rngOffX.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseFloat(this.rngOffX.value);
        if (Number.isFinite(v)) this.getActiveRange().placement.offsetX = v;
      }, false)
    );

    this.rngOffY.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseFloat(this.rngOffY.value);
        if (Number.isFinite(v)) this.getActiveRange().placement.offsetY = v;
      }, false)
    );

    this.rngScaleMode.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.scaleMode =
          this.rngScaleMode.value as "inherit" | PdfScaleMode;
      }, false)
    );

    this.rngBorderMode.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.borderMode =
          this.rngBorderMode.value as "inherit" | PdfBorderMode;
      }, false)
    );

    this.rngScaleRange.addEventListener("input", () =>
      this.updateAndRender(() => {
        this.getActiveRange().placement.customScalePercent =
          Number.parseInt(this.rngScaleRange.value, 10) || 100;
      }, false)
    );

    this.rngScaleNum.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseInt(this.rngScaleNum.value, 10);
        if (Number.isFinite(v)) {
          this.getActiveRange().placement.customScalePercent = Math.max(25, Math.min(300, v));
        }
      }, false)
    );

    for (const btn of this.alignButtons) {
      btn.addEventListener("click", () =>
        this.updateAndRender(() => {
          const h = (btn.dataset.h as PdfHorizontalAlign) || "left";
          const v = (btn.dataset.v as PdfVerticalAlign) || "top";
          this.getActiveRange().placement.horizontalAlign = h;
          this.getActiveRange().placement.verticalAlign = v;
          if (this.ranges.length === 1) {
            this.pdfOptions.horizontalAlign = h;
            this.pdfOptions.verticalAlign = v;
          }
        })
      );
    }

    for (const tab of this.paperModeTabs) {
      tab.addEventListener("click", () =>
        this.updateAndRender(() => {
          this.pdfOptions.paper.mode = (tab.dataset.mode as PaperSizeMode) || "standard";
        })
      );
    }

    this.stStdFormat.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.standardId = this.stStdFormat.value;
      })
    );
    this.stOrientP.addEventListener("click", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.orientation = "portrait";
      })
    );
    this.stOrientL.addEventListener("click", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.orientation = "landscape";
      })
    );
    this.stCustomW.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseFloat(this.stCustomW.value);
        if (Number.isFinite(v) && v > 0) this.pdfOptions.paper.customWidth = v;
      })
    );
    this.stCustomH.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseFloat(this.stCustomH.value);
        if (Number.isFinite(v) && v > 0) this.pdfOptions.paper.customHeight = v;
      })
    );
    this.btnSwapCustom.addEventListener("click", () =>
      this.updateAndRender(() => {
        const tmp = this.pdfOptions.paper.customWidth;
        this.pdfOptions.paper.customWidth = this.pdfOptions.paper.customHeight;
        this.pdfOptions.paper.customHeight = tmp;
      })
    );
    this.stCustomUnit.addEventListener("change", () =>
      this.updateAndRender(() => {
        const nextUnit = this.stCustomUnit.value as LengthUnit;
        const wPt = toPoints(this.pdfOptions.paper.customWidth, this.prevCustomUnit);
        const hPt = toPoints(this.pdfOptions.paper.customHeight, this.prevCustomUnit);
        this.pdfOptions.paper.customWidth = Number(formatLength(wPt, nextUnit));
        this.pdfOptions.paper.customHeight = Number(formatLength(hPt, nextUnit));
        this.pdfOptions.paper.customUnit = nextUnit;
        this.prevCustomUnit = nextUnit;
      })
    );

    this.stCombStrategy.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.strategy = this.stCombStrategy.value as CombinedStrategy;
      })
    );
    this.stCombF1.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.primaryFormatId = this.stCombF1.value;
      })
    );
    this.stCombO1.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.primaryOrientation =
          this.stCombO1.value as PageOrientation;
      })
    );
    this.stCombCols.addEventListener("input", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.cols = Math.max(
          1,
          Math.min(8, Number.parseInt(this.stCombCols.value, 10) || 1)
        );
      })
    );
    this.stCombRows.addEventListener("input", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.rows = Math.max(
          1,
          Math.min(8, Number.parseInt(this.stCombRows.value, 10) || 1)
        );
      })
    );
    this.stCombF2.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.secondaryFormatId = this.stCombF2.value;
      })
    );
    this.stCombO2.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.paper.combined.secondaryOrientation =
          this.stCombO2.value as PageOrientation;
      })
    );

    this.stMarginUnit.addEventListener("change", () =>
      this.updateAndRender(() => {
        const nextUnit = this.stMarginUnit.value as LengthUnit;
        const conv = (val: number) =>
          Number(formatLength(toPoints(val, this.prevMarginUnit), nextUnit));
        this.pdfOptions.margins.top = conv(this.pdfOptions.margins.top);
        this.pdfOptions.margins.right = conv(this.pdfOptions.margins.right);
        this.pdfOptions.margins.bottom = conv(this.pdfOptions.margins.bottom);
        this.pdfOptions.margins.left = conv(this.pdfOptions.margins.left);
        this.pdfOptions.margins.unit = nextUnit;
        this.prevMarginUnit = nextUnit;
      })
    );

    for (const chip of this.root.querySelectorAll<HTMLButtonElement>("[data-margin-mm]")) {
      chip.addEventListener("click", () =>
        this.updateAndRender(() => {
          const mm = Number.parseFloat(chip.dataset.marginMm || "10");
          const val = Number(fromPoints(toPoints(mm, "mm"), this.pdfOptions.margins.unit).toFixed(2));
          this.pdfOptions.margins.top = val;
          this.pdfOptions.margins.right = val;
          this.pdfOptions.margins.bottom = val;
          this.pdfOptions.margins.left = val;
        })
      );
    }

    const bindMarginInput = (el: HTMLInputElement, side: "top" | "right" | "bottom" | "left") => {
      el.addEventListener("input", () =>
        this.updateAndRender(() => {
          const v = Number.parseFloat(el.value);
          if (Number.isFinite(v) && v >= 0) this.pdfOptions.margins[side] = v;
        })
      );
    };
    bindMarginInput(this.stMTop, "top");
    bindMarginInput(this.stMRight, "right");
    bindMarginInput(this.stMBottom, "bottom");
    bindMarginInput(this.stMLeft, "left");

    this.stScaleMode.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.scaleMode = this.stScaleMode.value as PdfScaleMode;
      })
    );
    this.stScaleRange.addEventListener("input", () =>
      this.updateAndRender(() => {
        this.pdfOptions.customScalePercent = Number.parseInt(this.stScaleRange.value, 10) || 100;
      })
    );
    this.stScaleNum.addEventListener("input", () =>
      this.updateAndRender(() => {
        const v = Number.parseInt(this.stScaleNum.value, 10);
        if (Number.isFinite(v)) this.pdfOptions.customScalePercent = Math.max(25, Math.min(300, v));
      })
    );
    this.stBorderMode.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.borderMode = this.stBorderMode.value as PdfBorderMode;
      })
    );
    this.stTheme.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.themeOverride = this.stTheme.value as PdfThemeOption;
      })
    );
    this.stPageNumbers.addEventListener("change", () =>
      this.updateAndRender(() => {
        this.pdfOptions.showPageNumbers = this.stPageNumbers.checked;
      })
    );
    this.btnResetOverrides.addEventListener("click", () =>
      this.updateAndRender(() => {
        this.pdfOptions.pageFormatOverrides = undefined;
      })
    );

    window.addEventListener("resize", () => {
      if (this.optPreviewZoom.value === "fit") this.renderPreview();
    });

    // Save 100% Vector PDF
    this.btnStudioSave.addEventListener("click", async () => {
      if (this.ranges.length === 0) return;
      this.btnStudioSave.disabled = true;
      this.showStatus(t("status.pdfGenerating"), "warn");
      try {
        const res = await generateMultiRangeVectorPdf(
          this.ranges,
          this.studioSettings,
          this.pdfOptions
        );
        const outcome = await savePdfBlobToDisk(res.blob, res.fileName);
        if (outcome === "cancelled") {
          this.showStatus(t("status.pdfCancelled"), "warn");
        } else {
          const key = outcome === "saved_picker" ? "status.pdfSaved" : "status.pdfDownloaded";
          this.showStatus(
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
        this.showStatus(
          t("status.pdfErr", { err: err instanceof Error ? err.message : String(err) }),
          "err"
        );
      } finally {
        this.btnStudioSave.disabled = false;
      }
    });

    this.btnStudioPrint.addEventListener("click", () => {
      if (this.currentPlan) this.updateDynamicPrintStyle(this.currentPlan);
      window.print();
    });
  }
}
