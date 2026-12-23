import { jsPDF } from "jspdf";
import {
  DEFAULT_INSTRUMENT_CONFIG,
  escapeXml,
  hasHeaderNotationMarks,
  optimizeProgression,
  parseCellText,
  renderCellDiagramsSvgWithMetrics,
  resolveChordVoicings,
  type ActiveInstrumentConfig,
  type CellNotationMarks,
  type ChordDiagramItem,
  type ChordSymbol,
  type ChordVoicing,
  type RenderConfig,
  type RenderThemeId,
} from "../chords";
import type { AltTextMetadata } from "../excel/altTextCodec";
import type { PluginSettings } from "../excel/settingsStore";
import {
  DEFAULT_PAPER_SIZE_SPEC,
  resolvePaperDimensionsPt,
  toPoints,
  type LengthUnit,
  type PageOrientation,
  type PaperSizeSpec,
} from "./paperFormats";
import {
  loadBrowserPdfFonts,
  PDF_FONT_FAMILY,
  registerPdfFonts,
  type PdfFontBundle,
  type PdfFontStyle,
} from "./pdfFonts";
import { renderSvgToJsPdfVector } from "./svgToPdfVector";

export type PdfExportScope = "auto" | "sheet" | "selection";
export type PdfThemeOption = "current" | "light" | "print-bw" | "dark" | "transparent";
export type PdfBorderMode = "none" | "gridlines" | "excel" | "both";
export type PdfScaleMode = "fit_width" | "fill_width" | "fit_page" | "custom";
export type PdfHorizontalAlign = "left" | "center" | "right";
export type PdfVerticalAlign = "top" | "center" | "bottom";

export interface PdfMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
  unit: LengthUnit;
}

export interface PdfExportOptions {
  scope: PdfExportScope;
  paper: PaperSizeSpec;
  margins: PdfMargins;
  borderMode: PdfBorderMode;
  scaleMode: PdfScaleMode;
  /** Used when scaleMode === "custom" (or optional scale in "content" mode), percentage 25..300 */
  customScalePercent: number;
  horizontalAlign: PdfHorizontalAlign;
  verticalAlign: PdfVerticalAlign;
  themeOverride: PdfThemeOption;
  showPageNumbers: boolean;
  /** Optional per-page paper format overrides (0-based page index -> PaperSizeSpec) */
  pageFormatOverrides?: Record<number, PaperSizeSpec>;
}

export const DEFAULT_PDF_MARGINS: PdfMargins = {
  top: 10,
  right: 10,
  bottom: 10,
  left: 10,
  unit: "mm",
};

export const DEFAULT_PDF_EXPORT_OPTIONS: PdfExportOptions = {
  scope: "auto",
  paper: {
    ...DEFAULT_PAPER_SIZE_SPEC,
    combined: { ...DEFAULT_PAPER_SIZE_SPEC.combined },
  },
  margins: { ...DEFAULT_PDF_MARGINS },
  borderMode: "gridlines",
  scaleMode: "fit_width",
  customScalePercent: 100,
  horizontalAlign: "left",
  verticalAlign: "top",
  themeOverride: "current",
  showPageNumbers: true,
};

export type PdfBorderEdgeStyle =
  | "none"
  | "continuous"
  | "dash"
  | "dot"
  | "dashdot"
  | "double";

export interface PdfBorderEdge {
  style: PdfBorderEdgeStyle;
  weightPt: number;
  color: string;
}

export interface PdfCellBorders {
  top?: PdfBorderEdge;
  right?: PdfBorderEdge;
  bottom?: PdfBorderEdge;
  left?: PdfBorderEdge;
}

export interface PdfCellFormat {
  bold?: boolean;
  italic?: boolean;
  fontSize?: number;
  fontColor?: string;
  fillColor?: string;
  horizontalAlignment?: "left" | "center" | "right";
  verticalAlignment?: "top" | "center" | "bottom";
  borders?: PdfCellBorders;
}

export interface PdfSheetCellSnapshot {
  rowOffset: number;
  colOffset: number;
  displayText: string;
  existingDiagram: AltTextMetadata | null;
  format?: PdfCellFormat;
}

export interface PdfSheetSnapshot {
  sheetName: string;
  rangeAddress: string;
  rowCount: number;
  columnCount: number;
  rowHeights: number[];
  columnWidths: number[];
  cells: PdfSheetCellSnapshot[][];
}

export interface ResolvedDiagramCell {
  kind: "diagram";
  svg: string;
  width: number;
  height: number;
  baseCardHeight: number;
  format?: PdfCellFormat;
}

export interface ResolvedTextCell {
  kind: "text";
  text: string;
  format?: PdfCellFormat;
}

export interface ResolvedEmptyCell {
  kind: "empty";
  format?: PdfCellFormat;
}

export type ResolvedPdfCell = ResolvedDiagramCell | ResolvedTextCell | ResolvedEmptyCell;

export interface ResolvedPdfGrid {
  sheetName: string;
  rowCount: number;
  columnCount: number;
  rowHeights: number[];
  columnWidths: number[];
  cells: ResolvedPdfCell[][];
  diagramCount: number;
  textCellCount: number;
}

export interface PlannedPdfPage {
  pageIndex: number;
  widthPt: number;
  heightPt: number;
  orientation: PageOrientation;
  formatLabel: string;
  isCustomOverride: boolean;
  marginsPt: { top: number; right: number; bottom: number; left: number };
  scale: number;
  /** Top-left position of the printed content block on this page (incorporating margins + 3x3 alignment) */
  blockX: number;
  blockY: number;
  blockW: number;
  blockH: number;
  rowIndices: number[];
  colIndices: number[];
  /** Absolute X coordinates on the page for each column in `colIndices` */
  colXs: number[];
  /** Scaled widths in pt for each column in `colIndices` */
  colWidths: number[];
  /** Absolute Y coordinates on the page for each row in `rowIndices` */
  rowYs: number[];
  /** Scaled heights in pt for each row in `rowIndices` */
  rowHeights: number[];
}

export interface PdfLayoutPlan {
  grid: ResolvedPdfGrid;
  pages: PlannedPdfPage[];
  baseMarginsPt: { top: number; right: number; bottom: number; left: number };
  rawTableWidthPt: number;
  rawTableHeightPt: number;
}

export interface VectorPdfExportResult {
  bytes: Uint8Array;
  blob: Blob;
  fileName: string;
  pageCount: number;
  diagramCount: number;
  textCellCount: number;
  elapsedMs: number;
  plan: PdfLayoutPlan;
}

function parseRgb(color: string | undefined): { r: number; g: number; b: number } | null {
  if (!color) return null;
  const s = color.trim().toLowerCase();
  if (!s || s === "none" || s === "transparent" || s === "auto") return null;
  const hex = s.startsWith("#") ? s.slice(1) : s;
  if (hex.length !== 6) return null;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
  return { r, g, b };
}

function isNearWhite(rgb: { r: number; g: number; b: number }): boolean {
  return rgb.r >= 252 && rgb.g >= 252 && rgb.b >= 252;
}

function resolveEffectiveRenderConfig(
  baseConfig: RenderConfig,
  themeOverride: PdfThemeOption
): RenderConfig {
  if (themeOverride === "current") return baseConfig;
  return {
    ...baseConfig,
    theme: themeOverride as RenderThemeId,
  };
}

function buildDiagramSvgFromMetadata(
  meta: AltTextMetadata,
  renderConfig: RenderConfig,
  reserveHeaderOverride?: boolean
): ResolvedDiagramCell | null {
  const parsed = parseCellText(meta.rawText, meta.notation);
  const inst: ActiveInstrumentConfig = meta.instrument ?? DEFAULT_INSTRUMENT_CONFIG;
  const reserveHeader = Boolean(
    reserveHeaderOverride || meta.reserveHeaderSpace || hasHeaderNotationMarks(parsed.marks)
  );

  if (parsed.kind === "notation") {
    const out = renderCellDiagramsSvgWithMetrics([], renderConfig, inst, parsed.marks, {
      reserveHeaderSpace: reserveHeader,
    });
    return {
      kind: "diagram",
      svg: out.svg,
      width: out.width,
      height: out.height,
      baseCardHeight: out.baseCardHeight,
    };
  }

  if (parsed.kind !== "single" && parsed.kind !== "progression") {
    return null;
  }

  const items: ChordDiagramItem[] = parsed.chords.map((chord, idx) => {
    const cands = resolveChordVoicings(chord, inst);
    const chosenIdx = Math.max(0, Math.min(meta.voicingIndices[idx] ?? 0, cands.length - 1));
    const repeatBefore = parsed.marks?.innerRepeats?.[idx];
    const barBefore =
      !repeatBefore && idx > 0 && (parsed.separators[idx - 1]?.includes("|") ?? false);
    return {
      chord,
      voicing: cands[chosenIdx],
      barBefore,
      repeatBefore,
    };
  });

  const out = renderCellDiagramsSvgWithMetrics(items, renderConfig, inst, parsed.marks, {
    reserveHeaderSpace: reserveHeader,
  });
  return {
    kind: "diagram",
    svg: out.svg,
    width: out.width,
    height: out.height,
    baseCardHeight: out.baseCardHeight,
  };
}

/**
 * Resolves a sheet snapshot into pure vector SVG cells + formatted text cells + final row/column dimensions.
 */
export function resolvePdfGrid(
  snapshot: PdfSheetSnapshot,
  settings: PluginSettings,
  options: PdfExportOptions
): ResolvedPdfGrid {
  const renderConfig = resolveEffectiveRenderConfig(settings.renderConfig, options.themeOverride);
  let hasAnyExistingDiagram = false;

  for (let r = 0; r < snapshot.rowCount; r++) {
    for (let c = 0; c < snapshot.columnCount; c++) {
      if (snapshot.cells[r]?.[c]?.existingDiagram) {
        hasAnyExistingDiagram = true;
        break;
      }
    }
    if (hasAnyExistingDiagram) break;
  }

  const cells: ResolvedPdfCell[][] = Array.from({ length: snapshot.rowCount }, () =>
    Array.from({ length: snapshot.columnCount }, (): ResolvedPdfCell => ({ kind: "empty" }))
  );

  let diagramCount = 0;
  let textCellCount = 0;

  if (hasAnyExistingDiagram) {
    const rowsWithHeader = new Set<number>();
    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const meta = snapshot.cells[r]?.[c]?.existingDiagram;
        if (!meta) continue;
        if (meta.reserveHeaderSpace) {
          rowsWithHeader.add(r);
          break;
        }
        const parsed = parseCellText(meta.rawText, meta.notation);
        if (parsed.chords.length > 0 && hasHeaderNotationMarks(parsed.marks)) {
          rowsWithHeader.add(r);
          break;
        }
      }
    }

    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const src = snapshot.cells[r]?.[c];
        if (!src) continue;

        if (src.existingDiagram) {
          const diag = buildDiagramSvgFromMetadata(
            src.existingDiagram,
            renderConfig,
            rowsWithHeader.has(r)
          );
          if (diag) {
            diag.format = src.format;
            cells[r][c] = diag;
            diagramCount++;
            continue;
          }
        }

        const txt = src.displayText.trim();
        if (txt) {
          cells[r][c] = { kind: "text", text: src.displayText, format: src.format };
          textCellCount++;
        } else {
          cells[r][c] = { kind: "empty", format: src.format };
        }
      }
    }
  } else {
    interface RawChordPlan {
      r: number;
      c: number;
      chords: ChordSymbol[];
      separators: string[];
      marks?: CellNotationMarks;
      candidatesPerChord: ChordVoicing[][];
      selectedIndices: number[];
      format?: PdfCellFormat;
    }

    const rowPlans = new Map<number, RawChordPlan[]>();
    const rowsWithHeader = new Set<number>();

    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const src = snapshot.cells[r]?.[c];
        if (!src) continue;
        const txt = src.displayText.trim();
        if (!txt) {
          cells[r][c] = { kind: "empty", format: src.format };
          continue;
        }

        const parsed = parseCellText(txt, settings.notation);
        if (
          parsed.kind === "single" ||
          parsed.kind === "progression" ||
          parsed.kind === "notation"
        ) {
          if (parsed.chords.length > 0 && hasHeaderNotationMarks(parsed.marks)) {
            rowsWithHeader.add(r);
          }
          const plan: RawChordPlan = {
            r,
            c,
            chords: parsed.chords,
            separators: parsed.separators,
            marks: parsed.marks,
            candidatesPerChord: parsed.chords.map((ch) =>
              resolveChordVoicings(ch, settings.instrument)
            ),
            selectedIndices: [],
            format: src.format,
          };
          const list = rowPlans.get(r) ?? [];
          list.push(plan);
          rowPlans.set(r, list);
        } else {
          cells[r][c] = { kind: "text", text: src.displayText, format: src.format };
          textCellCount++;
        }
      }
    }

    for (const [r, plans] of rowPlans) {
      const chordPlans = plans.filter((p) => p.candidatesPerChord.length > 0);
      if (settings.optimizeAcrossCells && chordPlans.length > 0) {
        const flatCands: ChordVoicing[][] = [];
        const spans: Array<{ plan: RawChordPlan; start: number; len: number }> = [];
        for (const p of chordPlans) {
          const start = flatCands.length;
          flatCands.push(...p.candidatesPerChord);
          spans.push({ plan: p, start, len: p.candidatesPerChord.length });
        }
        const opt = optimizeProgression(flatCands, {
          enabled: settings.optimizeProgression,
          loopWeight: settings.loopWeight,
        });
        for (const sp of spans) {
          sp.plan.selectedIndices = opt.selectedIndices.slice(sp.start, sp.start + sp.len);
        }
      } else {
        for (const p of chordPlans) {
          const opt = optimizeProgression(p.candidatesPerChord, {
            enabled: settings.optimizeProgression,
            loopWeight: settings.loopWeight,
          });
          p.selectedIndices = opt.selectedIndices;
        }
      }

      const reserveHeader = rowsWithHeader.has(r);
      for (const p of plans) {
        const items: ChordDiagramItem[] = p.chords.map((chord, idx) => {
          const cands = p.candidatesPerChord[idx];
          const vIdx = Math.min(p.selectedIndices[idx] ?? 0, cands.length - 1);
          const repeatBefore = p.marks?.innerRepeats?.[idx];
          const barBefore =
            !repeatBefore && idx > 0 && (p.separators[idx - 1]?.includes("|") ?? false);
          return {
            chord,
            voicing: cands[vIdx],
            barBefore,
            repeatBefore,
          };
        });
        const out = renderCellDiagramsSvgWithMetrics(
          items,
          renderConfig,
          settings.instrument,
          p.marks,
          { reserveHeaderSpace: reserveHeader }
        );
        cells[p.r][p.c] = {
          kind: "diagram",
          svg: out.svg,
          width: out.width,
          height: out.height,
          baseCardHeight: out.baseCardHeight,
          format: p.format,
        };
        diagramCount++;
      }
    }
  }

  const baseRowH = settings.targetRowHeightPt || 78;
  const rowHeights = snapshot.rowHeights.map((h) => (h > 0 ? h : 16));
  const columnWidths = snapshot.columnWidths.map((w) => (w > 0 ? w : 48));

  for (let r = 0; r < snapshot.rowCount; r++) {
    let maxNeededH = 0;
    for (let c = 0; c < snapshot.columnCount; c++) {
      const cell = cells[r][c];
      if (cell.kind === "diagram") {
        const ptPerUnit = baseRowH / Math.max(1, cell.baseCardHeight);
        const neededH = Math.round(cell.height * ptPerUnit);
        const neededW = Math.round(cell.width * ptPerUnit + 14);
        if (neededH > maxNeededH) maxNeededH = neededH;
        if (neededW > columnWidths[c]) {
          columnWidths[c] = neededW;
        }
      }
    }
    if (maxNeededH > 0 && (!hasAnyExistingDiagram || rowHeights[r] < maxNeededH * 0.7)) {
      rowHeights[r] = Math.max(rowHeights[r], maxNeededH);
    }
  }

  return {
    sheetName: snapshot.sheetName,
    rowCount: snapshot.rowCount,
    columnCount: snapshot.columnCount,
    rowHeights,
    columnWidths,
    cells,
    diagramCount,
    textCellCount,
  };
}

function isSectionHeadingRow(grid: ResolvedPdfGrid, r: number): boolean {
  let hasText = false;
  for (let c = 0; c < grid.columnCount; c++) {
    const cell = grid.cells[r][c];
    if (cell.kind === "diagram") return false;
    if (cell.kind === "text") hasText = true;
  }
  return hasText && grid.rowHeights[r] <= 36;
}

function sanitizeFileName(raw: string): string {
  const cleaned = raw.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim();
  return cleaned || "chord-diagrams";
}

function computeAlignedBlockOrigin(
  marginsPt: { top: number; right: number; bottom: number; left: number },
  printableW: number,
  printableH: number,
  blockW: number,
  blockH: number,
  hAlign: PdfHorizontalAlign,
  vAlign: PdfVerticalAlign
): { blockX: number; blockY: number } {
  let blockX = marginsPt.left;
  if (hAlign === "center") {
    blockX = marginsPt.left + Math.max(0, (printableW - blockW) / 2);
  } else if (hAlign === "right") {
    blockX = marginsPt.left + Math.max(0, printableW - blockW);
  }

  let blockY = marginsPt.top;
  if (vAlign === "center") {
    blockY = marginsPt.top + Math.max(0, (printableH - blockH) / 2);
  } else if (vAlign === "bottom") {
    blockY = marginsPt.top + Math.max(0, printableH - blockH);
  }

  return { blockX, blockY };
}

/**
 * Pure deterministic layout planner shared by BOTH the interactive Vector PDF Studio live preview
 * AND the jsPDF vector generator — guaranteeing exact 1:1 WYSIWYG parity!
 *
 * Supports:
 * - Page sized directly to the selection bounds (`paper.mode === "content"`)
 * - All ISO (A/B/C/RA/SRA), US, ANSI, ARCH, Custom, and Combined formats
 * - Per-page format overrides (`options.pageFormatOverrides`)
 * - Custom 4-sided margins (`mm` / `cm` / `in` / `pt`)
 * - Scale modes (`fit_width`, `fill_width`, `fit_page`, `custom` with 2D tiling)
 * - 3x3 Horizontal & Vertical alignment of the printed area on every page
 */
export function computePdfLayoutPlan(
  grid: ResolvedPdfGrid,
  options: PdfExportOptions
): PdfLayoutPlan {
  const marginsPt = {
    top: Math.max(0, toPoints(options.margins.top, options.margins.unit)),
    right: Math.max(0, toPoints(options.margins.right, options.margins.unit)),
    bottom: Math.max(0, toPoints(options.margins.bottom, options.margins.unit)),
    left: Math.max(0, toPoints(options.margins.left, options.margins.unit)),
  };

  const rawTableWidthPt = grid.columnWidths.reduce((s, w) => s + w, 0) || 1;
  const rawTableHeightPt = grid.rowHeights.reduce((s, h) => s + h, 0) || 1;
  const allRows = Array.from({ length: grid.rowCount }, (_, i) => i);
  const allCols = Array.from({ length: grid.columnCount }, (_, i) => i);

  // Mode 1: Page sized directly to the selected area + margins (always 1 seamless page!)
  if (options.paper.mode === "content") {
    const scale =
      options.scaleMode === "custom"
        ? Math.max(0.25, Math.min(3, (options.customScalePercent || 100) / 100))
        : 1;
    const blockW = rawTableWidthPt * scale;
    const blockH = rawTableHeightPt * scale;
    const dims = resolvePaperDimensionsPt(
      options.paper,
      { widthPt: blockW, heightPt: blockH },
      marginsPt
    );

    const colWidths = grid.columnWidths.map((w) => w * scale);
    const rowHeights = grid.rowHeights.map((h) => h * scale);
    const blockX = marginsPt.left;
    const blockY = marginsPt.top;

    const colXs: number[] = [];
    let cx = blockX;
    for (const w of colWidths) {
      colXs.push(cx);
      cx += w;
    }
    const rowYs: number[] = [];
    let ry = blockY;
    for (const h of rowHeights) {
      rowYs.push(ry);
      ry += h;
    }

    return {
      grid,
      baseMarginsPt: marginsPt,
      rawTableWidthPt,
      rawTableHeightPt,
      pages: [
        {
          pageIndex: 0,
          widthPt: dims.widthPt,
          heightPt: dims.heightPt,
          orientation: dims.orientation,
          formatLabel: dims.label,
          isCustomOverride: false,
          marginsPt,
          scale,
          blockX,
          blockY,
          blockW,
          blockH,
          rowIndices: allRows,
          colIndices: allCols,
          colXs,
          colWidths,
          rowYs,
          rowHeights,
        },
      ],
    };
  }

  // Standard / Custom / Combined paper mode
  const baseDims = resolvePaperDimensionsPt(options.paper);
  const footerReserve = options.showPageNumbers ? 14 : 0;
  const basePrintableW = Math.max(40, baseDims.widthPt - marginsPt.left - marginsPt.right);
  const basePrintableH = Math.max(
    40,
    baseDims.heightPt - marginsPt.top - marginsPt.bottom - footerReserve
  );

  // Determine uniform scale for the document
  let baseScale = 1;
  if (options.scaleMode === "fit_width") {
    baseScale = rawTableWidthPt > basePrintableW ? basePrintableW / rawTableWidthPt : 1;
  } else if (options.scaleMode === "fill_width") {
    baseScale = basePrintableW / rawTableWidthPt;
  } else if (options.scaleMode === "fit_page") {
    baseScale = Math.min(basePrintableW / rawTableWidthPt, basePrintableH / rawTableHeightPt);
  } else {
    baseScale = Math.max(0.25, Math.min(3, (options.customScalePercent || 100) / 100));
  }

  // Mode 2: Fit everything onto 1 single page
  if (options.scaleMode === "fit_page") {
    const ov = options.pageFormatOverrides?.[0];
    const dims = ov ? resolvePaperDimensionsPt(ov) : baseDims;
    const pW = Math.max(40, dims.widthPt - marginsPt.left - marginsPt.right);
    const pH = Math.max(40, dims.heightPt - marginsPt.top - marginsPt.bottom);
    const scale = Math.min(pW / rawTableWidthPt, pH / rawTableHeightPt);
    const colWidths = grid.columnWidths.map((w) => w * scale);
    const rowHeights = grid.rowHeights.map((h) => h * scale);
    const blockW = rawTableWidthPt * scale;
    const blockH = rawTableHeightPt * scale;
    const { blockX, blockY } = computeAlignedBlockOrigin(
      marginsPt,
      pW,
      pH,
      blockW,
      blockH,
      options.horizontalAlign,
      options.verticalAlign
    );

    const colXs: number[] = [];
    let cx = blockX;
    for (const w of colWidths) {
      colXs.push(cx);
      cx += w;
    }
    const rowYs: number[] = [];
    let ry = blockY;
    for (const h of rowHeights) {
      rowYs.push(ry);
      ry += h;
    }

    return {
      grid,
      baseMarginsPt: marginsPt,
      rawTableWidthPt,
      rawTableHeightPt,
      pages: [
        {
          pageIndex: 0,
          widthPt: dims.widthPt,
          heightPt: dims.heightPt,
          orientation: dims.orientation,
          formatLabel: dims.label,
          isCustomOverride: Boolean(ov),
          marginsPt,
          scale,
          blockX,
          blockY,
          blockW,
          blockH,
          rowIndices: allRows,
          colIndices: allCols,
          colXs,
          colWidths,
          rowYs,
          rowHeights,
        },
      ],
    };
  }

  // Mode 3: Multi-page vertical (and horizontal if custom scale exceeds page width) pagination
  // First compute column bands (almost always 1 band unless custom scale > printable width)
  const colBands: number[][] = [];
  if (options.scaleMode === "custom" && rawTableWidthPt * baseScale > basePrintableW + 0.5) {
    let curCols: number[] = [];
    let curW = 0;
    for (let c = 0; c < grid.columnCount; c++) {
      const cw = grid.columnWidths[c] * baseScale;
      if (curCols.length > 0 && curW + cw > basePrintableW + 0.5) {
        colBands.push(curCols);
        curCols = [];
        curW = 0;
      }
      curCols.push(c);
      curW += cw;
    }
    if (curCols.length > 0) colBands.push(curCols);
  } else {
    colBands.push(allCols);
  }

  // Paginate rows vertically, accounting for per-page format overrides when present
  const pages: PlannedPdfPage[] = [];
  let rowCursor = 0;
  let pageCounter = 0;

  while (rowCursor < grid.rowCount || pageCounter === 0) {
    // Determine available height on this page (respecting any per-page format override!)
    const firstBandOverride = options.pageFormatOverrides?.[pageCounter];
    const bandDims = firstBandOverride ? resolvePaperDimensionsPt(firstBandOverride) : baseDims;
    const bandPrintableH = Math.max(
      40,
      bandDims.heightPt - marginsPt.top - marginsPt.bottom - footerReserve
    );

    const bandRows: number[] = [];
    let accH = 0;
    while (rowCursor < grid.rowCount) {
      const rh = grid.rowHeights[rowCursor] * baseScale;
      const nextRh =
        rowCursor + 1 < grid.rowCount ? grid.rowHeights[rowCursor + 1] * baseScale : 0;
      const isOrphanHeading =
        bandRows.length > 0 &&
        isSectionHeadingRow(grid, rowCursor) &&
        rowCursor + 1 < grid.rowCount &&
        accH + rh + nextRh > bandPrintableH + 0.5;

      if (bandRows.length > 0 && (accH + rh > bandPrintableH + 0.5 || isOrphanHeading)) {
        break;
      }
      bandRows.push(rowCursor);
      accH += rh;
      rowCursor++;
    }

    for (const colIndices of colBands) {
      const ov = options.pageFormatOverrides?.[pageCounter];
      const pageDims = ov ? resolvePaperDimensionsPt(ov) : baseDims;
      const printableW = Math.max(40, pageDims.widthPt - marginsPt.left - marginsPt.right);
      const printableH = Math.max(
        40,
        pageDims.heightPt - marginsPt.top - marginsPt.bottom - footerReserve
      );

      // If this page has a custom format override (e.g. A3 Landscape on Page 2!), adapt width-fit cleanly
      const rawBandW = colIndices.reduce((s, c) => s + grid.columnWidths[c], 0) || 1;
      let pageScale = baseScale;
      if (ov && options.scaleMode === "fit_width") {
        pageScale = rawBandW > printableW ? printableW / rawBandW : 1;
      } else if (ov && options.scaleMode === "fill_width") {
        pageScale = printableW / rawBandW;
      }

      const colWidths = colIndices.map((c) => grid.columnWidths[c] * pageScale);
      const rowHeights = bandRows.map((r) => grid.rowHeights[r] * pageScale);
      const blockW = colWidths.reduce((s, w) => s + w, 0);
      const blockH = rowHeights.reduce((s, h) => s + h, 0);

      const { blockX, blockY } = computeAlignedBlockOrigin(
        marginsPt,
        printableW,
        printableH,
        blockW,
        blockH,
        options.horizontalAlign,
        options.verticalAlign
      );

      const colXs: number[] = [];
      let cx = blockX;
      for (const w of colWidths) {
        colXs.push(cx);
        cx += w;
      }
      const rowYs: number[] = [];
      let ry = blockY;
      for (const h of rowHeights) {
        rowYs.push(ry);
        ry += h;
      }

      pages.push({
        pageIndex: pageCounter,
        widthPt: pageDims.widthPt,
        heightPt: pageDims.heightPt,
        orientation: pageDims.orientation,
        formatLabel: pageDims.label,
        isCustomOverride: Boolean(ov),
        marginsPt,
        scale: pageScale,
        blockX,
        blockY,
        blockW,
        blockH,
        rowIndices: bandRows,
        colIndices,
        colXs,
        colWidths,
        rowYs,
        rowHeights,
      });
      pageCounter++;
    }

    if (grid.rowCount === 0) break;
  }

  return {
    grid,
    pages,
    baseMarginsPt: marginsPt,
    rawTableWidthPt,
    rawTableHeightPt,
  };
}

function drawPdfBorderEdge(
  doc: jsPDF,
  edge: PdfBorderEdge,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  scale: number
): void {
  if (edge.style === "none") return;
  const rgb = parseRgb(edge.color) ?? { r: 17, g: 24, b: 39 };
  doc.setDrawColor(rgb.r, rgb.g, rgb.b);
  const w = Math.max(0.3, edge.weightPt * scale);

  if (edge.style === "double") {
    const gap = Math.max(1.0, 1.3 * scale);
    const isHoriz = Math.abs(y1 - y2) < 0.01;
    doc.setLineWidth(Math.max(0.35, 0.55 * scale));
    doc.setLineDashPattern([], 0);
    if (isHoriz) {
      doc.line(x1, y1 - gap / 2, x2, y2 - gap / 2);
      doc.line(x1, y1 + gap / 2, x2, y2 + gap / 2);
    } else {
      doc.line(x1 - gap / 2, y1, x2 - gap / 2, y2);
      doc.line(x1 + gap / 2, y1, x2 + gap / 2, y2);
    }
    return;
  }

  doc.setLineWidth(w);
  if (edge.style === "dash") {
    doc.setLineDashPattern([3.5 * scale, 2.2 * scale], 0);
  } else if (edge.style === "dot") {
    doc.setLineDashPattern([1.2 * scale, 1.6 * scale], 0);
  } else if (edge.style === "dashdot") {
    doc.setLineDashPattern([3.5 * scale, 1.5 * scale, 1.2 * scale, 1.5 * scale], 0);
  } else {
    doc.setLineDashPattern([], 0);
  }

  doc.line(x1, y1, x2, y2);
  if (edge.style !== "continuous") {
    doc.setLineDashPattern([], 0);
  }
}

/**
 * Generates a 100% PURE VECTOR PDF (`Uint8Array` + `Blob`) from a sheet snapshot using `jsPDF`,
 * native vector paths, embedded Liberation Sans Cyrillic TTF fonts, and full layout control.
 *
 * Zero raster images, zero JPEG (`DCTDecode`), zero artifacts at any zoom level.
 */
export async function generateVectorPdf(
  snapshot: PdfSheetSnapshot,
  settings: PluginSettings,
  options: PdfExportOptions = DEFAULT_PDF_EXPORT_OPTIONS,
  fontBundle?: PdfFontBundle
): Promise<VectorPdfExportResult> {
  const t0 = performance.now();
  const fonts = fontBundle ?? (await loadBrowserPdfFonts());
  const grid = resolvePdfGrid(snapshot, settings, options);
  const plan = computePdfLayoutPlan(grid, options);

  const firstPage = plan.pages[0];
  const doc = new jsPDF({
    orientation: firstPage.orientation,
    unit: "pt",
    format: [firstPage.widthPt, firstPage.heightPt],
    compress: true,
  });

  registerPdfFonts(doc, fonts);
  doc.setDocumentProperties({
    title: `${grid.sheetName} — Chord Diagrams`,
    creator: "Excel Chord Diagrams Add-in (100% Vector PDF Studio)",
  });

  const drawGridlines = options.borderMode === "gridlines" || options.borderMode === "both";
  const drawExcelBorders = options.borderMode === "excel" || options.borderMode === "both";
  const totalPages = plan.pages.length;

  plan.pages.forEach((page, pageIdx) => {
    if (pageIdx > 0) {
      doc.addPage([page.widthPt, page.heightPt], page.orientation);
    }

    const pageScale = page.scale;

    for (let rIdx = 0; rIdx < page.rowIndices.length; rIdx++) {
      const r = page.rowIndices[rIdx];
      const y = page.rowYs[rIdx];
      const rh = page.rowHeights[rIdx];

      // Determine left-aligned overflowing text cells so subtle gridlines don't cut through text
      const skipLeftBorder = new Set<number>();
      for (let cIdx = 0; cIdx < page.colIndices.length; cIdx++) {
        const c = page.colIndices[cIdx];
        const cell = grid.cells[r][c];
        if (cell.kind !== "text") continue;
        const hAlign = cell.format?.horizontalAlignment ?? "left";
        if (hAlign !== "left") continue;

        const fmt = cell.format;
        const style: PdfFontStyle =
          fmt?.bold && fmt?.italic
            ? "bolditalic"
            : fmt?.bold
              ? "bold"
              : fmt?.italic
                ? "italic"
                : "normal";
        const fontSize = Math.max(6, (fmt?.fontSize ?? 11) * pageScale);
        doc.setFont(PDF_FONT_FAMILY, style);
        doc.setFontSize(fontSize);
        const textW = doc.getTextWidth(cell.text) + 6 * pageScale;
        let spannedW = page.colWidths[cIdx];
        for (let ncIdx = cIdx + 1; ncIdx < page.colIndices.length && textW > spannedW; ncIdx++) {
          const nc = page.colIndices[ncIdx];
          if (grid.cells[r][nc].kind !== "empty") break;
          skipLeftBorder.add(ncIdx);
          spannedW += page.colWidths[ncIdx];
        }
      }

      // 1. Cell background fills & faint gridlines
      for (let cIdx = 0; cIdx < page.colIndices.length; cIdx++) {
        const c = page.colIndices[cIdx];
        const cell = grid.cells[r][c];
        const x = page.colXs[cIdx];
        const w = page.colWidths[cIdx];

        const fillRgb = parseRgb(cell.format?.fillColor);
        if (fillRgb && !isNearWhite(fillRgb)) {
          doc.setFillColor(fillRgb.r, fillRgb.g, fillRgb.b);
          doc.rect(x, y, w, rh, "F");
        }

        if (drawGridlines) {
          doc.setDrawColor(229, 231, 235);
          doc.setLineWidth(0.45);
          doc.setLineDashPattern([], 0);
          doc.line(x, y, x + w, y);
          doc.line(x, y + rh, x + w, y + rh);
          if (!skipLeftBorder.has(cIdx)) {
            doc.line(x, y, x, y + rh);
          }
          if (!skipLeftBorder.has(cIdx + 1)) {
            doc.line(x + w, y, x + w, y + rh);
          }
        }
      }

      // 2. Render pure-vector chord diagrams and text cells
      for (let cIdx = 0; cIdx < page.colIndices.length; cIdx++) {
        const c = page.colIndices[cIdx];
        const cell = grid.cells[r][c];
        const x = page.colXs[cIdx];
        const w = page.colWidths[cIdx];

        if (cell.kind === "diagram") {
          const padX = 2 * pageScale;
          const padY = 1 * pageScale;
          const availW = Math.max(4, w - padX * 2);
          const availH = Math.max(4, rh - padY * 2);
          const fitScale = Math.min(availW / cell.width, availH / cell.height);
          const drawW = cell.width * fitScale;
          const drawH = cell.height * fitScale;

          const hAlign = cell.format?.horizontalAlignment ?? "left";
          let drawX = x + padX;
          if (hAlign === "center") {
            drawX = x + (w - drawW) / 2;
          } else if (hAlign === "right") {
            drawX = x + w - padX - drawW;
          }
          const drawY = y + (rh - drawH) / 2;

          renderSvgToJsPdfVector(doc, cell.svg, drawX, drawY, drawW, drawH);
        } else if (cell.kind === "text") {
          const fmt = cell.format;
          const style: PdfFontStyle =
            fmt?.bold && fmt?.italic
              ? "bolditalic"
              : fmt?.bold
                ? "bold"
                : fmt?.italic
                  ? "italic"
                  : "normal";
          const fontSize = Math.max(6, (fmt?.fontSize ?? 11) * pageScale);
          const textRgb = parseRgb(fmt?.fontColor) ?? { r: 17, g: 24, b: 39 };

          doc.setFont(PDF_FONT_FAMILY, style);
          doc.setFontSize(fontSize);
          doc.setTextColor(textRgb.r, textRgb.g, textRgb.b);

          const hAlign = fmt?.horizontalAlignment ?? "left";
          const vAlign = fmt?.verticalAlignment ?? "bottom";
          const padX = 3 * pageScale;

          let availW = w - padX * 2;
          if (hAlign === "left") {
            for (let ncIdx = cIdx + 1; ncIdx < page.colIndices.length; ncIdx++) {
              const nc = page.colIndices[ncIdx];
              if (grid.cells[r][nc].kind !== "empty") break;
              availW += page.colWidths[ncIdx];
            }
          }

          let tx = x + padX;
          let align: "left" | "center" | "right" = "left";
          if (hAlign === "center") {
            tx = x + w / 2;
            align = "center";
          } else if (hAlign === "right") {
            tx = x + w - padX;
            align = "right";
          }

          let ty: number;
          if (vAlign === "top") {
            ty = y + fontSize + 2 * pageScale;
          } else if (vAlign === "center") {
            ty = y + rh / 2 + fontSize * 0.34;
          } else {
            ty = y + rh - Math.max(2.5 * pageScale, (rh - fontSize) * 0.25);
          }

          const lines = doc.splitTextToSize(cell.text, Math.max(20, availW)) as string[];
          if (lines.length === 1) {
            doc.text(lines[0], tx, ty, { align, baseline: "alphabetic" });
          } else {
            const lineH = fontSize * 1.18;
            const blockH = lines.length * lineH;
            let startY =
              vAlign === "top"
                ? y + fontSize + 2 * pageScale
                : y + (rh - blockH) / 2 + fontSize * 0.85;
            for (const line of lines) {
              if (startY > y + rh + 1) break;
              doc.text(line, tx, startY, { align, baseline: "alphabetic" });
              startY += lineH;
            }
          }
        }
      }

      // 3. Draw real Excel cell borders on top (when enabled)
      if (drawExcelBorders) {
        for (let cIdx = 0; cIdx < page.colIndices.length; cIdx++) {
          const c = page.colIndices[cIdx];
          const borders = grid.cells[r][c].format?.borders;
          if (!borders) continue;
          const x = page.colXs[cIdx];
          const w = page.colWidths[cIdx];

          if (borders.top) drawPdfBorderEdge(doc, borders.top, x, y, x + w, y, pageScale);
          if (borders.bottom)
            drawPdfBorderEdge(doc, borders.bottom, x, y + rh, x + w, y + rh, pageScale);
          if (borders.left) drawPdfBorderEdge(doc, borders.left, x, y, x, y + rh, pageScale);
          if (borders.right)
            drawPdfBorderEdge(doc, borders.right, x + w, y, x + w, y + rh, pageScale);
        }
      }
    }

    // Optional page footer on multi-page exports
    if (options.showPageNumbers && totalPages > 1) {
      doc.setFont(PDF_FONT_FAMILY, "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      const footerY = Math.min(page.heightPt - 6, page.heightPt - Math.max(8, page.marginsPt.bottom * 0.45));
      doc.text(
        `${grid.sheetName}  •  ${pageIdx + 1} / ${totalPages}`,
        page.widthPt - Math.max(12, page.marginsPt.right),
        footerY,
        { align: "right" }
      );
    }
  });

  const arrayBuf = doc.output("arraybuffer");
  const bytes = new Uint8Array(arrayBuf);
  const blob = new Blob([bytes], { type: "application/pdf" });
  const fileName = `${sanitizeFileName(grid.sheetName)}_chords.pdf`;

  return {
    bytes,
    blob,
    fileName,
    pageCount: totalPages,
    diagramCount: grid.diagramCount,
    textCellCount: grid.textCellCount,
    elapsedMs: Math.round(performance.now() - t0),
    plan,
  };
}

function borderEdgeToCss(edge: PdfBorderEdge | undefined, scale: number): string {
  if (!edge || edge.style === "none") return "";
  const w = Math.max(0.4, edge.weightPt * scale).toFixed(2);
  const styleMap: Record<PdfBorderEdgeStyle, string> = {
    none: "none",
    continuous: "solid",
    dash: "dashed",
    dot: "dotted",
    dashdot: "dashed",
    double: "double",
  };
  const cssW = edge.style === "double" ? Math.max(2.2, edge.weightPt * scale * 2.5).toFixed(2) : w;
  return `${cssW}pt ${styleMap[edge.style]} ${edge.color || "#111827"}`;
}

/**
 * Renders a single `PlannedPdfPage` into exact-proportion HTML+inline-SVG markup for live
 * WYSIWYG preview inside Vector PDF Studio (and clean browser printing).
 */
export function renderPlannedPageHtml(
  plan: PdfLayoutPlan,
  page: PlannedPdfPage,
  options: PdfExportOptions,
  showMarginGuides = true
): string {
  const { grid } = plan;
  const drawGridlines = options.borderMode === "gridlines" || options.borderMode === "both";
  const drawExcelBorders = options.borderMode === "excel" || options.borderMode === "both";
  const s = page.scale;

  const parts: string[] = [];

  // Optional dashed cyan margin guides (preview only, hidden on print)
  if (showMarginGuides) {
    const m = page.marginsPt;
    const mw = Math.max(0, page.widthPt - m.left - m.right);
    const mh = Math.max(0, page.heightPt - m.top - m.bottom);
    parts.push(
      `<div class="margin-guide" style="left:${m.left.toFixed(2)}pt;top:${m.top.toFixed(2)}pt;width:${mw.toFixed(2)}pt;height:${mh.toFixed(2)}pt;"></div>`
    );
  }

  for (let rIdx = 0; rIdx < page.rowIndices.length; rIdx++) {
    const r = page.rowIndices[rIdx];
    const y = page.rowYs[rIdx];
    const rh = page.rowHeights[rIdx];

    for (let cIdx = 0; cIdx < page.colIndices.length; cIdx++) {
      const c = page.colIndices[cIdx];
      const cell = grid.cells[r][c];
      const x = page.colXs[cIdx];
      const w = page.colWidths[cIdx];

      const bgRgb = parseRgb(cell.format?.fillColor);
      const bgCss = bgRgb && !isNearWhite(bgRgb) ? `background:${cell.format!.fillColor};` : "";

      const b = drawExcelBorders ? cell.format?.borders : undefined;
      const baseBorder = drawGridlines ? "0.45pt solid #E5E7EB" : "none";
      const bTop = borderEdgeToCss(b?.top, s) || baseBorder;
      const bRight = borderEdgeToCss(b?.right, s) || baseBorder;
      const bBot = borderEdgeToCss(b?.bottom, s) || baseBorder;
      const bLeft = borderEdgeToCss(b?.left, s) || baseBorder;

      const boxStyle =
        `left:${x.toFixed(2)}pt;top:${y.toFixed(2)}pt;width:${w.toFixed(2)}pt;height:${rh.toFixed(2)}pt;` +
        `${bgCss}border-top:${bTop};border-right:${bRight};border-bottom:${bBot};border-left:${bLeft};`;

      if (cell.kind === "diagram") {
        const padX = 2 * s;
        const padY = 1 * s;
        const availW = Math.max(4, w - padX * 2);
        const availH = Math.max(4, rh - padY * 2);
        const fitScale = Math.min(availW / cell.width, availH / cell.height);
        const drawW = cell.width * fitScale;
        const drawH = cell.height * fitScale;
        const hAlign = cell.format?.horizontalAlignment ?? "left";
        const leftOff =
          hAlign === "center"
            ? (w - drawW) / 2
            : hAlign === "right"
              ? w - padX - drawW
              : padX;
        const topOff = (rh - drawH) / 2;

        parts.push(
          `<div class="pdf-cell" style="${boxStyle}">` +
            `<div class="pdf-svg-slot" style="left:${leftOff.toFixed(2)}pt;top:${topOff.toFixed(2)}pt;width:${drawW.toFixed(2)}pt;height:${drawH.toFixed(2)}pt;">${cell.svg}</div>` +
            `</div>`
        );
      } else if (cell.kind === "text") {
        const fmt = cell.format;
        const fs = Math.max(6, (fmt?.fontSize ?? 11) * s);
        const fw = fmt?.bold ? "700" : "400";
        const fi = fmt?.italic ? "italic" : "normal";
        const fc = fmt?.fontColor ?? "#111827";
        const ha = fmt?.horizontalAlignment ?? "left";
        const va = fmt?.verticalAlignment ?? "bottom";
        const alignItems = va === "top" ? "flex-start" : va === "center" ? "center" : "flex-end";
        const justify = ha === "center" ? "center" : ha === "right" ? "flex-end" : "flex-start";

        // Allow left-aligned heading text to extend visibly over empty right neighbor cells
        let spanW = w;
        if (ha === "left") {
          for (let ncIdx = cIdx + 1; ncIdx < page.colIndices.length; ncIdx++) {
            if (grid.cells[r][page.colIndices[ncIdx]].kind !== "empty") break;
            spanW += page.colWidths[ncIdx];
          }
        }

        parts.push(
          `<div class="pdf-cell" style="${boxStyle}">` +
            `<div class="pdf-text-slot" style="width:${spanW.toFixed(2)}pt;height:${rh.toFixed(2)}pt;font-size:${fs.toFixed(2)}pt;font-weight:${fw};font-style:${fi};color:${fc};justify-content:${justify};align-items:${alignItems};padding:1.5pt ${(3 * s).toFixed(2)}pt;">${escapeXml(cell.text)}</div>` +
            `</div>`
        );
      } else {
        parts.push(`<div class="pdf-cell" style="${boxStyle}"></div>`);
      }
    }
  }

  if (options.showPageNumbers && plan.pages.length > 1) {
    const fy = Math.min(page.heightPt - 14, page.heightPt - Math.max(12, page.marginsPt.bottom * 0.6));
    const fr = Math.max(12, page.marginsPt.right);
    parts.push(
      `<div class="pdf-page-footer" style="top:${fy.toFixed(2)}pt;right:${fr.toFixed(2)}pt;">${escapeXml(grid.sheetName)} • ${page.pageIndex + 1} / ${plan.pages.length}</div>`
    );
  }

  return `<div class="pdf-page-canvas" style="width:${page.widthPt.toFixed(2)}pt;height:${page.heightPt.toFixed(2)}pt;">${parts.join("")}</div>`;
}
