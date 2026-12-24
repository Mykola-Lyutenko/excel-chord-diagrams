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
import { getActiveReadingDirection } from "../i18n";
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

// ============================================================================
// Multi-Range Composition Types (Same-Page & Multi-Page + Relative Alignment)
// ============================================================================

export type RangeAlignTarget = "page" | "range";

export type RelativeRangeRelation =
  | "below"
  | "above"
  | "right_of"
  | "left_of"
  | "align_only";

export type RelativeCrossAlign =
  | "start"
  | "center"
  | "end"
  | "match_size";

export interface PdfRangePlacement {
  /** 0-based target page index */
  targetPage: number;
  /** Align relative to the page margin box OR relative to another range on the same page */
  alignTarget: RangeAlignTarget;
  /** Used when alignTarget === "page" */
  horizontalAlign: PdfHorizontalAlign;
  verticalAlign: PdfVerticalAlign;
  /** Used when alignTarget === "range" */
  anchorRangeId?: string;
  relation: RelativeRangeRelation;
  /** Cross-axis alignment relative to anchor (for below/above: left/center/right/match width; for left/right: top/center/bottom/match height) */
  crossAlign: RelativeCrossAlign;
  /** Gap between anchor and this range when stacked/side-by-side */
  gap: number;
  gapUnit: LengthUnit;
  /** Optional fine offset in `gapUnit` */
  offsetX: number;
  offsetY: number;
  /** Per-range scale override ("inherit" uses document options.scaleMode) */
  scaleMode: "inherit" | PdfScaleMode;
  customScalePercent: number;
  /** Per-range border override */
  borderMode: "inherit" | PdfBorderMode;
  /** Per-range theme override */
  themeOverride: "inherit" | PdfThemeOption;
}

export interface PdfRangeItem {
  id: string;
  label: string;
  snapshot: PdfSheetSnapshot;
  placement: PdfRangePlacement;
}

export function createDefaultRangePlacement(
  targetPage = 0,
  anchorRangeId?: string
): PdfRangePlacement {
  if (anchorRangeId) {
    return {
      targetPage,
      alignTarget: "range",
      horizontalAlign: "left",
      verticalAlign: "top",
      anchorRangeId,
      relation: "below",
      crossAlign: "start",
      gap: 6,
      gapUnit: "mm",
      offsetX: 0,
      offsetY: 0,
      scaleMode: "inherit",
      customScalePercent: 100,
      borderMode: "inherit",
      themeOverride: "inherit",
    };
  }
  return {
    targetPage,
    alignTarget: "page",
    horizontalAlign: "left",
    verticalAlign: "top",
    relation: "below",
    crossAlign: "start",
    gap: 6,
    gapUnit: "mm",
    offsetX: 0,
    offsetY: 0,
    scaleMode: "inherit",
    customScalePercent: 100,
    borderMode: "inherit",
    themeOverride: "inherit",
  };
}

/**
 * A concrete placed range block on a specific planned PDF page.
 * Single-range pagination emits 1 block per page; multi-range composition emits 1..N blocks per page!
 */
export interface PlannedPageBlock {
  rangeId: string;
  label: string;
  grid: ResolvedPdfGrid;
  borderMode: PdfBorderMode;
  scale: number;
  blockX: number;
  blockY: number;
  blockW: number;
  blockH: number;
  rowIndices: number[];
  colIndices: number[];
  colXs: number[];
  colWidths: number[];
  rowYs: number[];
  rowHeights: number[];
}

export interface PlannedPdfPage {
  pageIndex: number;
  widthPt: number;
  heightPt: number;
  orientation: PageOrientation;
  formatLabel: string;
  isCustomOverride: boolean;
  marginsPt: { top: number; right: number; bottom: number; left: number };
  /** All content blocks placed on this page (1 for single-range mode, 1..N for multi-range mode) */
  blocks: PlannedPageBlock[];
  // Backwards-compatible shortcuts mirroring `blocks[0]`
  scale: number;
  blockX: number;
  blockY: number;
  blockW: number;
  blockH: number;
  rowIndices: number[];
  colIndices: number[];
  colXs: number[];
  colWidths: number[];
  rowYs: number[];
  rowHeights: number[];
}

export interface PdfLayoutPlan {
  grid: ResolvedPdfGrid;
  pages: PlannedPdfPage[];
  baseMarginsPt: { top: number; right: number; bottom: number; left: number };
  rawTableWidthPt: number;
  rawTableHeightPt: number;
  totalDiagramCount: number;
  totalTextCellCount: number;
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
  reserveHeaderOverride?: boolean,
  defaultUseThumb = true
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

  const useThumb = meta.useThumb ?? defaultUseThumb;
  const items: ChordDiagramItem[] = parsed.chords.map((chord, idx) => {
    const cands = resolveChordVoicings(chord, inst, { useThumbOnSixthString: useThumb });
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
  options: Pick<PdfExportOptions, "themeOverride">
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
            rowsWithHeader.has(r),
            settings.useThumbOnSixthString !== false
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

    const allPlans: RawChordPlan[] = [];
    const rowsWithHeader = new Set<number>();
    const useThumb = settings.useThumbOnSixthString !== false;
    const readingDir = settings.readingDirection ?? getActiveReadingDirection();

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
          allPlans.push({
            r,
            c,
            chords: parsed.chords,
            separators: parsed.separators,
            marks: parsed.marks,
            candidatesPerChord: parsed.chords.map((ch) =>
              resolveChordVoicings(ch, settings.instrument, { useThumbOnSixthString: useThumb })
            ),
            selectedIndices: [],
            format: src.format,
          });
        } else {
          cells[r][c] = { kind: "text", text: src.displayText, format: src.format };
          textCellCount++;
        }
      }
    }

    const chordPlans = allPlans.filter((p) => p.candidatesPerChord.length > 0);
    if (settings.optimizeAcrossCells && chordPlans.length > 0) {
      chordPlans.sort((a, b) => {
        if (a.r !== b.r) return a.r - b.r;
        return readingDir === "rtl" ? b.c - a.c : a.c - b.c;
      });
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

    for (const p of allPlans) {
      const reserveHeader = rowsWithHeader.has(p.r);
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

function buildBlockGeometry(
  rangeId: string,
  label: string,
  grid: ResolvedPdfGrid,
  borderMode: PdfBorderMode,
  rowIndices: number[],
  colIndices: number[],
  scale: number,
  blockX: number,
  blockY: number
): PlannedPageBlock {
  const colWidths = colIndices.map((c) => grid.columnWidths[c] * scale);
  const rowHeights = rowIndices.map((r) => grid.rowHeights[r] * scale);
  const blockW = colWidths.reduce((s, w) => s + w, 0);
  const blockH = rowHeights.reduce((s, h) => s + h, 0);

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
    rangeId,
    label,
    grid,
    borderMode,
    scale,
    blockX,
    blockY,
    blockW,
    blockH,
    rowIndices,
    colIndices,
    colXs,
    colWidths,
    rowYs,
    rowHeights,
  };
}

function makePlannedPage(
  pageIndex: number,
  widthPt: number,
  heightPt: number,
  orientation: PageOrientation,
  formatLabel: string,
  isCustomOverride: boolean,
  marginsPt: { top: number; right: number; bottom: number; left: number },
  blocks: PlannedPageBlock[]
): PlannedPdfPage {
  const b0 = blocks[0];
  return {
    pageIndex,
    widthPt,
    heightPt,
    orientation,
    formatLabel,
    isCustomOverride,
    marginsPt,
    blocks,
    scale: b0?.scale ?? 1,
    blockX: b0?.blockX ?? marginsPt.left,
    blockY: b0?.blockY ?? marginsPt.top,
    blockW: b0?.blockW ?? 0,
    blockH: b0?.blockH ?? 0,
    rowIndices: b0?.rowIndices ?? [],
    colIndices: b0?.colIndices ?? [],
    colXs: b0?.colXs ?? [],
    colWidths: b0?.colWidths ?? [],
    rowYs: b0?.rowYs ?? [],
    rowHeights: b0?.rowHeights ?? [],
  };
}

/**
 * Pure deterministic layout planner for a single range (auto-paginated across 1..N pages).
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

  // Mode 1: Page sized directly to selection + margins (1 seamless page)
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
    const block = buildBlockGeometry(
      "range-1",
      grid.sheetName,
      grid,
      options.borderMode,
      allRows,
      allCols,
      scale,
      marginsPt.left,
      marginsPt.top
    );

    return {
      grid,
      baseMarginsPt: marginsPt,
      rawTableWidthPt,
      rawTableHeightPt,
      totalDiagramCount: grid.diagramCount,
      totalTextCellCount: grid.textCellCount,
      pages: [
        makePlannedPage(
          0,
          dims.widthPt,
          dims.heightPt,
          dims.orientation,
          dims.label,
          false,
          marginsPt,
          [block]
        ),
      ],
    };
  }

  const baseDims = resolvePaperDimensionsPt(options.paper);
  const footerReserve = options.showPageNumbers ? 14 : 0;
  const basePrintableW = Math.max(40, baseDims.widthPt - marginsPt.left - marginsPt.right);
  const basePrintableH = Math.max(
    40,
    baseDims.heightPt - marginsPt.top - marginsPt.bottom - footerReserve
  );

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
    const block = buildBlockGeometry(
      "range-1",
      grid.sheetName,
      grid,
      options.borderMode,
      allRows,
      allCols,
      scale,
      blockX,
      blockY
    );

    return {
      grid,
      baseMarginsPt: marginsPt,
      rawTableWidthPt,
      rawTableHeightPt,
      totalDiagramCount: grid.diagramCount,
      totalTextCellCount: grid.textCellCount,
      pages: [
        makePlannedPage(
          0,
          dims.widthPt,
          dims.heightPt,
          dims.orientation,
          dims.label,
          Boolean(ov),
          marginsPt,
          [block]
        ),
      ],
    };
  }

  // Mode 3: Multi-page pagination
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

  const pages: PlannedPdfPage[] = [];
  let rowCursor = 0;
  let pageCounter = 0;

  while (rowCursor < grid.rowCount || pageCounter === 0) {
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

      const rawBandW = colIndices.reduce((s, c) => s + grid.columnWidths[c], 0) || 1;
      let pageScale = baseScale;
      if (ov && options.scaleMode === "fit_width") {
        pageScale = rawBandW > printableW ? printableW / rawBandW : 1;
      } else if (ov && options.scaleMode === "fill_width") {
        pageScale = printableW / rawBandW;
      }

      const blockW = colIndices.reduce((s, c) => s + grid.columnWidths[c] * pageScale, 0);
      const blockH = bandRows.reduce((s, r) => s + grid.rowHeights[r] * pageScale, 0);
      const { blockX, blockY } = computeAlignedBlockOrigin(
        marginsPt,
        printableW,
        printableH,
        blockW,
        blockH,
        options.horizontalAlign,
        options.verticalAlign
      );

      const block = buildBlockGeometry(
        "range-1",
        grid.sheetName,
        grid,
        options.borderMode,
        bandRows,
        colIndices,
        pageScale,
        blockX,
        blockY
      );

      pages.push(
        makePlannedPage(
          pageCounter,
          pageDims.widthPt,
          pageDims.heightPt,
          pageDims.orientation,
          pageDims.label,
          Boolean(ov),
          marginsPt,
          [block]
        )
      );
      pageCounter++;
    }

    if (grid.rowCount === 0) break;
  }

  return {
    grid,
    baseMarginsPt: marginsPt,
    rawTableWidthPt,
    rawTableHeightPt,
    totalDiagramCount: grid.diagramCount,
    totalTextCellCount: grid.textCellCount,
    pages,
  };
}

/**
 * Multi-range PDF composition planner:
 * Places 1..N ranges across 1..M pages, supporting:
 * - Independent alignment (3x3), scaling, borders, and theme per range
 * - Relative alignment between ranges on the same page (`below`, `above`, `right_of`, `left_of`, `align_only` + cross-axis `start`/`center`/`end`/`match_size` + custom gap & offsets, with automatic cycle protection!)
 * - Content-sized pages (`mode === "content"`) tightly wrapping ALL ranges placed on that page!
 * - Per-page paper format overrides!
 */
export function computeMultiRangePdfLayoutPlan(
  ranges: PdfRangeItem[],
  settings: PluginSettings,
  options: PdfExportOptions
): PdfLayoutPlan {
  if (ranges.length === 0) {
    throw new Error("Немає жодного діапазону для експорту.");
  }

  // Single-range fast path preserves full multi-page automatic pagination!
  if (ranges.length === 1 && ranges[0].placement.targetPage === 0) {
    const r0 = ranges[0];
    const effOpts: PdfExportOptions = {
      ...options,
      horizontalAlign: r0.placement.horizontalAlign,
      verticalAlign: r0.placement.verticalAlign,
      scaleMode: r0.placement.scaleMode === "inherit" ? options.scaleMode : r0.placement.scaleMode,
      customScalePercent:
        r0.placement.scaleMode === "inherit"
          ? options.customScalePercent
          : r0.placement.customScalePercent,
      borderMode: r0.placement.borderMode === "inherit" ? options.borderMode : r0.placement.borderMode,
      themeOverride:
        r0.placement.themeOverride === "inherit"
          ? options.themeOverride
          : r0.placement.themeOverride,
    };
    const grid = resolvePdfGrid(r0.snapshot, settings, effOpts);
    const plan = computePdfLayoutPlan(grid, effOpts);
    // Apply optional fine offset if set on single range
    const dx = toPoints(r0.placement.offsetX || 0, r0.placement.gapUnit);
    const dy = toPoints(r0.placement.offsetY || 0, r0.placement.gapUnit);
    if (dx !== 0 || dy !== 0) {
      for (const pg of plan.pages) {
        pg.blocks = pg.blocks.map((b) =>
          buildBlockGeometry(
            r0.id,
            r0.label,
            b.grid,
            b.borderMode,
            b.rowIndices,
            b.colIndices,
            b.scale,
            b.blockX + dx,
            b.blockY + dy
          )
        );
        pg.blockX = pg.blocks[0]?.blockX ?? pg.blockX;
        pg.blockY = pg.blocks[0]?.blockY ?? pg.blockY;
        pg.colXs = pg.blocks[0]?.colXs ?? pg.colXs;
        pg.rowYs = pg.blocks[0]?.rowYs ?? pg.rowYs;
      }
    } else {
      for (const pg of plan.pages) {
        for (const b of pg.blocks) {
          b.rangeId = r0.id;
          b.label = r0.label;
        }
      }
    }
    return plan;
  }

  const marginsPt = {
    top: Math.max(0, toPoints(options.margins.top, options.margins.unit)),
    right: Math.max(0, toPoints(options.margins.right, options.margins.unit)),
    bottom: Math.max(0, toPoints(options.margins.bottom, options.margins.unit)),
    left: Math.max(0, toPoints(options.margins.left, options.margins.unit)),
  };

  // Resolve grids for all ranges
  interface PreparedRange {
    item: PdfRangeItem;
    grid: ResolvedPdfGrid;
    rawW: number;
    rawH: number;
    effBorder: PdfBorderMode;
    effScaleMode: PdfScaleMode;
    effScalePct: number;
  }

  let totalDiagrams = 0;
  let totalTextCells = 0;

  const prepared: PreparedRange[] = ranges.map((item) => {
    const effTheme: PdfThemeOption =
      item.placement.themeOverride === "inherit"
        ? options.themeOverride
        : item.placement.themeOverride;
    const grid = resolvePdfGrid(item.snapshot, settings, { themeOverride: effTheme });
    totalDiagrams += grid.diagramCount;
    totalTextCells += grid.textCellCount;
    return {
      item,
      grid,
      rawW: grid.columnWidths.reduce((s, w) => s + w, 0) || 1,
      rawH: grid.rowHeights.reduce((s, h) => s + h, 0) || 1,
      effBorder:
        item.placement.borderMode === "inherit" ? options.borderMode : item.placement.borderMode,
      effScaleMode:
        item.placement.scaleMode === "inherit" ? options.scaleMode : item.placement.scaleMode,
      effScalePct:
        item.placement.scaleMode === "inherit"
          ? options.customScalePercent
          : item.placement.customScalePercent,
    };
  });

  // Group ranges by sorted distinct target pages
  const pageNumbers = Array.from(
    new Set(prepared.map((p) => Math.max(0, Math.round(p.item.placement.targetPage))))
  ).sort((a, b) => a - b);

  const footerReserve = options.showPageNumbers && pageNumbers.length > 1 ? 14 : 0;
  const pages: PlannedPdfPage[] = [];

  pageNumbers.forEach((logicalPageNum, outPageIdx) => {
    const pageRanges = prepared.filter(
      (p) => Math.max(0, Math.round(p.item.placement.targetPage)) === logicalPageNum
    );
    const ov = options.pageFormatOverrides?.[outPageIdx];
    const effectiveSpec = ov ?? options.paper;
    const isContentSized = effectiveSpec.mode === "content";

    // Preliminary page printable dimensions (for non-content pages, exact; for content pages, 1:1 natural scale)
    const prelimDims = isContentSized
      ? { widthPt: 595.28, heightPt: 841.89, orientation: "portrait" as PageOrientation, label: "" }
      : resolvePaperDimensionsPt(effectiveSpec);
    const printableW = Math.max(40, prelimDims.widthPt - marginsPt.left - marginsPt.right);
    const printableH = Math.max(
      40,
      prelimDims.heightPt - marginsPt.top - marginsPt.bottom - footerReserve
    );

    const byId = new Map<string, PreparedRange>(pageRanges.map((pr) => [pr.item.id, pr]));
    const resolvedBlocks = new Map<string, PlannedPageBlock>();
    const visiting = new Set<string>();

    const resolveBlock = (pr: PreparedRange): PlannedPageBlock => {
      const cached = resolvedBlocks.get(pr.item.id);
      if (cached) return cached;

      visiting.add(pr.item.id);
      const pl = pr.item.placement;

      // Compute natural scale for this range
      let scale = 1;
      if (isContentSized) {
        scale =
          pr.effScaleMode === "custom"
            ? Math.max(0.25, Math.min(3, (pr.effScalePct || 100) / 100))
            : 1;
      } else if (pr.effScaleMode === "fit_width") {
        scale = pr.rawW > printableW ? printableW / pr.rawW : 1;
      } else if (pr.effScaleMode === "fill_width") {
        scale = printableW / pr.rawW;
      } else if (pr.effScaleMode === "fit_page") {
        scale = Math.min(printableW / pr.rawW, printableH / pr.rawH);
      } else {
        scale = Math.max(0.25, Math.min(3, (pr.effScalePct || 100) / 100));
      }

      const dx = toPoints(pl.offsetX || 0, pl.gapUnit);
      const dy = toPoints(pl.offsetY || 0, pl.gapUnit);
      const gapPt = toPoints(pl.gap || 0, pl.gapUnit);

      // Check if valid non-cyclic anchor exists on THIS same page
      const anchorPr =
        pl.alignTarget === "range" &&
        pl.anchorRangeId &&
        pl.anchorRangeId !== pr.item.id &&
        byId.has(pl.anchorRangeId) &&
        !visiting.has(pl.anchorRangeId)
          ? byId.get(pl.anchorRangeId)!
          : null;

      let blockX = marginsPt.left;
      let blockY = marginsPt.top;

      if (anchorPr) {
        const anchor = resolveBlock(anchorPr);
        const rel = pl.relation;

        // Support match_size (match anchor width when stacked, or match anchor height when side-by-side)
        if (pl.crossAlign === "match_size") {
          if (rel === "below" || rel === "above") {
            scale = anchor.blockW / pr.rawW;
          } else if (rel === "right_of" || rel === "left_of") {
            scale = anchor.blockH / pr.rawH;
          }
        }

        const w = pr.rawW * scale;
        const h = pr.rawH * scale;

        if (rel === "below" || rel === "above") {
          blockY = rel === "below" ? anchor.blockY + anchor.blockH + gapPt : anchor.blockY - gapPt - h;
          if (pl.crossAlign === "center") {
            blockX = anchor.blockX + (anchor.blockW - w) / 2;
          } else if (pl.crossAlign === "end") {
            blockX = anchor.blockX + anchor.blockW - w;
          } else {
            blockX = anchor.blockX;
          }
        } else if (rel === "right_of" || rel === "left_of") {
          blockX =
            rel === "right_of" ? anchor.blockX + anchor.blockW + gapPt : anchor.blockX - gapPt - w;
          if (pl.crossAlign === "center") {
            blockY = anchor.blockY + (anchor.blockH - h) / 2;
          } else if (pl.crossAlign === "end") {
            blockY = anchor.blockY + anchor.blockH - h;
          } else {
            blockY = anchor.blockY;
          }
        } else {
          // align_only: align directly to anchor's X & Y edges/centers using horizontalAlign & verticalAlign
          if (pl.horizontalAlign === "center") {
            blockX = anchor.blockX + (anchor.blockW - w) / 2;
          } else if (pl.horizontalAlign === "right") {
            blockX = anchor.blockX + anchor.blockW - w;
          } else {
            blockX = anchor.blockX;
          }

          if (pl.verticalAlign === "center") {
            blockY = anchor.blockY + (anchor.blockH - h) / 2;
          } else if (pl.verticalAlign === "bottom") {
            blockY = anchor.blockY + anchor.blockH - h;
          } else {
            blockY = anchor.blockY;
          }
        }

        blockX += dx;
        blockY += dy;
      } else {
        // Align relative to page margin box (3x3 matrix)
        const w = pr.rawW * scale;
        const h = pr.rawH * scale;
        const origin = computeAlignedBlockOrigin(
          marginsPt,
          printableW,
          printableH,
          w,
          h,
          pl.horizontalAlign,
          pl.verticalAlign
        );
        blockX = origin.blockX + dx;
        blockY = origin.blockY + dy;
      }

      visiting.delete(pr.item.id);

      const allRows = Array.from({ length: pr.grid.rowCount }, (_, i) => i);
      const allCols = Array.from({ length: pr.grid.columnCount }, (_, i) => i);
      const block = buildBlockGeometry(
        pr.item.id,
        pr.item.label,
        pr.grid,
        pr.effBorder,
        allRows,
        allCols,
        scale,
        blockX,
        blockY
      );
      resolvedBlocks.set(pr.item.id, block);
      return block;
    };

    let blocks = pageRanges.map((pr) => resolveBlock(pr));
    let finalDims = prelimDims;

    // If page is content-sized, compute tight bounding box around ALL ranges on this page + margins!
    if (isContentSized && blocks.length > 0) {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const b of blocks) {
        if (b.blockX < minX) minX = b.blockX;
        if (b.blockY < minY) minY = b.blockY;
        if (b.blockX + b.blockW > maxX) maxX = b.blockX + b.blockW;
        if (b.blockY + b.blockH > maxY) maxY = b.blockY + b.blockH;
      }
      const shiftX = marginsPt.left - minX;
      const shiftY = marginsPt.top - minY;
      if (Math.abs(shiftX) > 0.01 || Math.abs(shiftY) > 0.01) {
        blocks = blocks.map((b) =>
          buildBlockGeometry(
            b.rangeId,
            b.label,
            b.grid,
            b.borderMode,
            b.rowIndices,
            b.colIndices,
            b.scale,
            b.blockX + shiftX,
            b.blockY + shiftY
          )
        );
      }
      finalDims = resolvePaperDimensionsPt(
        effectiveSpec,
        { widthPt: Math.max(40, maxX - minX), heightPt: Math.max(40, maxY - minY) },
        marginsPt
      );
    }

    pages.push(
      makePlannedPage(
        outPageIdx,
        finalDims.widthPt,
        finalDims.heightPt,
        finalDims.orientation,
        finalDims.label,
        Boolean(ov),
        marginsPt,
        blocks
      )
    );
  });

  return {
    grid: prepared[0].grid,
    pages,
    baseMarginsPt: marginsPt,
    rawTableWidthPt: prepared[0].rawW,
    rawTableHeightPt: prepared[0].rawH,
    totalDiagramCount: totalDiagrams,
    totalTextCellCount: totalTextCells,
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

function renderBlockToJsPdf(doc: jsPDF, block: PlannedPageBlock): void {
  const { grid } = block;
  const pageScale = block.scale;
  const drawGridlines = block.borderMode === "gridlines" || block.borderMode === "both";
  const drawExcelBorders = block.borderMode === "excel" || block.borderMode === "both";

  for (let rIdx = 0; rIdx < block.rowIndices.length; rIdx++) {
    const r = block.rowIndices[rIdx];
    const y = block.rowYs[rIdx];
    const rh = block.rowHeights[rIdx];

    // Skip interior vertical gridlines cut by left-aligned overflowing text
    const skipLeftBorder = new Set<number>();
    for (let cIdx = 0; cIdx < block.colIndices.length; cIdx++) {
      const c = block.colIndices[cIdx];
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
      let spannedW = block.colWidths[cIdx];
      for (let ncIdx = cIdx + 1; ncIdx < block.colIndices.length && textW > spannedW; ncIdx++) {
        const nc = block.colIndices[ncIdx];
        if (grid.cells[r][nc].kind !== "empty") break;
        skipLeftBorder.add(ncIdx);
        spannedW += block.colWidths[ncIdx];
      }
    }

    // 1. Cell fills & faint gridlines
    for (let cIdx = 0; cIdx < block.colIndices.length; cIdx++) {
      const c = block.colIndices[cIdx];
      const cell = grid.cells[r][c];
      const x = block.colXs[cIdx];
      const w = block.colWidths[cIdx];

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

    // 2. Vector chord diagrams & Unicode text
    for (let cIdx = 0; cIdx < block.colIndices.length; cIdx++) {
      const c = block.colIndices[cIdx];
      const cell = grid.cells[r][c];
      const x = block.colXs[cIdx];
      const w = block.colWidths[cIdx];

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
          for (let ncIdx = cIdx + 1; ncIdx < block.colIndices.length; ncIdx++) {
            const nc = block.colIndices[ncIdx];
            if (grid.cells[r][nc].kind !== "empty") break;
            availW += block.colWidths[ncIdx];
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

    // 3. Real Excel borders
    if (drawExcelBorders) {
      for (let cIdx = 0; cIdx < block.colIndices.length; cIdx++) {
        const c = block.colIndices[cIdx];
        const borders = grid.cells[r][c].format?.borders;
        if (!borders) continue;
        const x = block.colXs[cIdx];
        const w = block.colWidths[cIdx];

        if (borders.top) drawPdfBorderEdge(doc, borders.top, x, y, x + w, y, pageScale);
        if (borders.bottom)
          drawPdfBorderEdge(doc, borders.bottom, x, y + rh, x + w, y + rh, pageScale);
        if (borders.left) drawPdfBorderEdge(doc, borders.left, x, y, x, y + rh, pageScale);
        if (borders.right) drawPdfBorderEdge(doc, borders.right, x + w, y, x + w, y + rh, pageScale);
      }
    }
  }
}

/**
 * Compiles any pre-computed `PdfLayoutPlan` (single-range or multi-range) into a 100% pure vector PDF.
 */
export async function renderLayoutPlanToVectorPdf(
  plan: PdfLayoutPlan,
  options: PdfExportOptions,
  docTitle: string,
  fontBundle?: PdfFontBundle
): Promise<VectorPdfExportResult> {
  const t0 = performance.now();
  const fonts = fontBundle ?? (await loadBrowserPdfFonts());
  const firstPage = plan.pages[0];

  const doc = new jsPDF({
    orientation: firstPage.orientation,
    unit: "pt",
    format: [firstPage.widthPt, firstPage.heightPt],
    compress: true,
  });

  registerPdfFonts(doc, fonts);
  doc.setDocumentProperties({
    title: `${docTitle} — Chord Diagrams`,
    creator: "Excel Chord Diagrams Add-in (100% Vector PDF Studio)",
  });

  const totalPages = plan.pages.length;

  plan.pages.forEach((page, pageIdx) => {
    if (pageIdx > 0) {
      doc.addPage([page.widthPt, page.heightPt], page.orientation);
    }

    for (const block of page.blocks) {
      renderBlockToJsPdf(doc, block);
    }

    if (options.showPageNumbers && totalPages > 1) {
      doc.setFont(PDF_FONT_FAMILY, "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(107, 114, 128);
      const footerY = Math.min(
        page.heightPt - 6,
        page.heightPt - Math.max(8, page.marginsPt.bottom * 0.45)
      );
      doc.text(
        `${docTitle}  •  ${pageIdx + 1} / ${totalPages}`,
        page.widthPt - Math.max(12, page.marginsPt.right),
        footerY,
        { align: "right" }
      );
    }
  });

  const arrayBuf = doc.output("arraybuffer");
  const bytes = new Uint8Array(arrayBuf);
  const blob = new Blob([bytes], { type: "application/pdf" });
  const fileName = `${sanitizeFileName(docTitle)}_chords.pdf`;

  return {
    bytes,
    blob,
    fileName,
    pageCount: totalPages,
    diagramCount: plan.totalDiagramCount,
    textCellCount: plan.totalTextCellCount,
    elapsedMs: Math.round(performance.now() - t0),
    plan,
  };
}

/**
 * Generates a 100% PURE VECTOR PDF from a single sheet snapshot (used by Quick Export & tests).
 */
export async function generateVectorPdf(
  snapshot: PdfSheetSnapshot,
  settings: PluginSettings,
  options: PdfExportOptions = DEFAULT_PDF_EXPORT_OPTIONS,
  fontBundle?: PdfFontBundle
): Promise<VectorPdfExportResult> {
  const grid = resolvePdfGrid(snapshot, settings, options);
  const plan = computePdfLayoutPlan(grid, options);
  return renderLayoutPlanToVectorPdf(plan, options, grid.sheetName, fontBundle);
}

/**
 * Generates a 100% PURE VECTOR PDF from multiple composed ranges across one or multiple pages.
 */
export async function generateMultiRangeVectorPdf(
  ranges: PdfRangeItem[],
  settings: PluginSettings,
  options: PdfExportOptions = DEFAULT_PDF_EXPORT_OPTIONS,
  fontBundle?: PdfFontBundle
): Promise<VectorPdfExportResult> {
  const plan = computeMultiRangePdfLayoutPlan(ranges, settings, options);
  const title = ranges[0]?.snapshot.sheetName || "chord-diagrams";
  return renderLayoutPlanToVectorPdf(plan, options, title, fontBundle);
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
  const cssW =
    edge.style === "double" ? Math.max(2.2, edge.weightPt * scale * 2.5).toFixed(2) : w;
  return `${cssW}pt ${styleMap[edge.style]} ${edge.color || "#111827"}`;
}

/**
 * Renders a `PlannedPdfPage` (1 or multiple ranges) into exact-proportion HTML+inline-SVG markup
 * for live WYSIWYG preview inside Vector PDF Studio.
 */
export function renderPlannedPageHtml(
  plan: PdfLayoutPlan,
  page: PlannedPdfPage,
  options: PdfExportOptions,
  showMarginGuides = true,
  activeRangeId?: string
): string {
  const parts: string[] = [];

  if (showMarginGuides) {
    const m = page.marginsPt;
    const mw = Math.max(0, page.widthPt - m.left - m.right);
    const mh = Math.max(0, page.heightPt - m.top - m.bottom);
    parts.push(
      `<div class="margin-guide" style="left:${m.left.toFixed(2)}pt;top:${m.top.toFixed(2)}pt;width:${mw.toFixed(2)}pt;height:${mh.toFixed(2)}pt;"></div>`
    );
  }

  for (const block of page.blocks) {
    const { grid } = block;
    const drawGridlines = block.borderMode === "gridlines" || block.borderMode === "both";
    const drawExcelBorders = block.borderMode === "excel" || block.borderMode === "both";
    const s = block.scale;

    // Subtle selection outline in multi-range preview (hidden on print)
    if (page.blocks.length > 1 || activeRangeId) {
      const isActive = activeRangeId === block.rangeId;
      parts.push(
        `<div class="range-outline${isActive ? " active" : ""}" data-range-id="${escapeXml(block.rangeId)}" style="left:${block.blockX.toFixed(2)}pt;top:${block.blockY.toFixed(2)}pt;width:${block.blockW.toFixed(2)}pt;height:${block.blockH.toFixed(2)}pt;"><span class="range-tag">${escapeXml(block.label)}</span></div>`
      );
    }

    for (let rIdx = 0; rIdx < block.rowIndices.length; rIdx++) {
      const r = block.rowIndices[rIdx];
      const y = block.rowYs[rIdx];
      const rh = block.rowHeights[rIdx];

      for (let cIdx = 0; cIdx < block.colIndices.length; cIdx++) {
        const c = block.colIndices[cIdx];
        const cell = grid.cells[r][c];
        const x = block.colXs[cIdx];
        const w = block.colWidths[cIdx];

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

          let spanW = w;
          if (ha === "left") {
            for (let ncIdx = cIdx + 1; ncIdx < block.colIndices.length; ncIdx++) {
              if (grid.cells[r][block.colIndices[ncIdx]].kind !== "empty") break;
              spanW += block.colWidths[ncIdx];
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
  }

  if (options.showPageNumbers && plan.pages.length > 1) {
    const fy = Math.min(
      page.heightPt - 14,
      page.heightPt - Math.max(12, page.marginsPt.bottom * 0.6)
    );
    const fr = Math.max(12, page.marginsPt.right);
    parts.push(
      `<div class="pdf-page-footer" style="top:${fy.toFixed(2)}pt;right:${fr.toFixed(2)}pt;">${escapeXml(plan.grid.sheetName)} • ${page.pageIndex + 1} / ${plan.pages.length}</div>`
    );
  }

  return `<div class="pdf-page-canvas" style="width:${page.widthPt.toFixed(2)}pt;height:${page.heightPt.toFixed(2)}pt;">${parts.join("")}</div>`;
}
