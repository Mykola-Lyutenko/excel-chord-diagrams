import { extractLocalImageInfo } from "../excel/altTextCodec";
import type {
  PdfBorderEdge,
  PdfBorderEdgeStyle,
  PdfCellBorders,
  PdfCellFormat,
  PdfExportScope,
  PdfSheetCellSnapshot,
  PdfSheetSnapshot,
} from "./vectorPdfExporter";

function normalizeHAlign(raw: unknown): "left" | "center" | "right" | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.toLowerCase();
  if (s === "center" || s === "centeracrossselection") return "center";
  if (s === "right") return "right";
  if (s === "left") return "left";
  return undefined;
}

function normalizeVAlign(raw: unknown): "top" | "center" | "bottom" | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.toLowerCase();
  if (s === "top") return "top";
  if (s === "center") return "center";
  if (s === "bottom") return "bottom";
  return undefined;
}

function normalizeBorderStyle(raw: unknown): PdfBorderEdgeStyle {
  if (typeof raw !== "string") return "none";
  const s = raw.toLowerCase();
  if (s === "continuous") return "continuous";
  if (s === "dash") return "dash";
  if (s === "dot") return "dot";
  if (s === "dashdot" || s === "dashdotdot" || s === "slantdashdot") return "dashdot";
  if (s === "double") return "double";
  return "none";
}

function normalizeBorderWeightPt(raw: unknown): number {
  if (typeof raw !== "string") return 0.65;
  const s = raw.toLowerCase();
  if (s === "hairline") return 0.35;
  if (s === "medium") return 1.3;
  if (s === "thick") return 2.1;
  return 0.65; // Thin
}

function extractBorderEdge(borderObj: Excel.RangeBorder | undefined): PdfBorderEdge | undefined {
  if (!borderObj) return undefined;
  const style = normalizeBorderStyle(borderObj.style);
  if (style === "none") return undefined;
  const color =
    typeof borderObj.color === "string" && borderObj.color.startsWith("#")
      ? borderObj.color
      : "#111827";
  return {
    style,
    weightPt: normalizeBorderWeightPt(borderObj.weight),
    color,
  };
}

interface RawBorderRefs {
  top: Excel.RangeBorder;
  right: Excel.RangeBorder;
  bottom: Excel.RangeBorder;
  left: Excel.RangeBorder;
}

/**
 * Reads a specific Excel.Range (values, text, embedded diagram altText, row heights,
 * column widths, text formatting, fills, and actual Excel cell borders) in minimal batched syncs.
 */
async function readRangeForPdf(
  context: Excel.RequestContext,
  sheetName: string,
  targetRange: Excel.Range,
  trimTrailingEmpty: boolean
): Promise<PdfSheetSnapshot> {
  targetRange.load(["address", "rowCount", "columnCount", "values", "text", "valuesAsJson"]);
  await context.sync();

  const rowCount = targetRange.rowCount;
  const colCount = targetRange.columnCount;

  const rowRanges: Excel.Range[] = [];
  for (let r = 0; r < rowCount; r++) {
    const rr = targetRange.getRow(r);
    rr.format.load("rowHeight");
    rowRanges.push(rr);
  }
  const colRanges: Excel.Range[] = [];
  for (let c = 0; c < colCount; c++) {
    const cc = targetRange.getColumn(c);
    cc.format.load("columnWidth");
    colRanges.push(cc);
  }

  const values = targetRange.values;
  const textGrid = targetRange.text;
  const valuesAsJson = targetRange.valuesAsJson;

  // Read styles + borders cleanly in 1 batched sync (cap cell border loads at 320 cells for speed)
  const totalCells = rowCount * colCount;
  const loadBordersForAll = totalCells <= 320;

  const formatTargets: Array<{
    r: number;
    c: number;
    cell: Excel.Range;
    isText: boolean;
    borders?: RawBorderRefs;
  }> = [];
  const rawCells: PdfSheetCellSnapshot[][] = [];

  for (let r = 0; r < rowCount; r++) {
    const rowArr: PdfSheetCellSnapshot[] = [];
    for (let c = 0; c < colCount; c++) {
      const localImg = extractLocalImageInfo(valuesAsJson[r]?.[c]);
      const displayText = localImg.isLocalImage
        ? ""
        : typeof textGrid?.[r]?.[c] === "string"
          ? textGrid[r][c]
          : values[r]?.[c] != null
            ? String(values[r][c])
            : "";

      rowArr.push({
        rowOffset: r,
        colOffset: c,
        displayText,
        existingDiagram: localImg.metadata,
      });

      const hasContent = displayText.trim().length > 0 || Boolean(localImg.metadata);
      if ((hasContent || loadBordersForAll) && formatTargets.length < 360) {
        const cellRef = targetRange.getCell(r, c);
        cellRef.format.load(["horizontalAlignment", "verticalAlignment"]);
        cellRef.format.fill.load("color");
        if (displayText.trim().length > 0) {
          cellRef.format.font.load(["bold", "italic", "size", "color"]);
        }

        let borderRefs: RawBorderRefs | undefined;
        if (loadBordersForAll || hasContent) {
          const bCol = cellRef.format.borders;
          const top = bCol.getItem("EdgeTop");
          const right = bCol.getItem("EdgeRight");
          const bottom = bCol.getItem("EdgeBottom");
          const left = bCol.getItem("EdgeLeft");
          top.load(["style", "weight", "color"]);
          right.load(["style", "weight", "color"]);
          bottom.load(["style", "weight", "color"]);
          left.load(["style", "weight", "color"]);
          borderRefs = { top, right, bottom, left };
        }

        formatTargets.push({
          r,
          c,
          cell: cellRef,
          isText: displayText.trim().length > 0,
          borders: borderRefs,
        });
      }
    }
    rawCells.push(rowArr);
  }

  await context.sync();

  const rowHeights = rowRanges.map((rr) => rr.format.rowHeight || 16);
  const columnWidths = colRanges.map((cc) => cc.format.columnWidth || 48);

  for (const ft of formatTargets) {
    const fmt: PdfCellFormat = {
      horizontalAlignment: normalizeHAlign(ft.cell.format.horizontalAlignment),
      fillColor:
        typeof ft.cell.format.fill.color === "string" ? ft.cell.format.fill.color : undefined,
    };
    if (ft.isText) {
      fmt.verticalAlignment = normalizeVAlign(ft.cell.format.verticalAlignment);
      fmt.bold = Boolean(ft.cell.format.font.bold);
      fmt.italic = Boolean(ft.cell.format.font.italic);
      fmt.fontSize =
        typeof ft.cell.format.font.size === "number" && ft.cell.format.font.size > 0
          ? ft.cell.format.font.size
          : 11;
      fmt.fontColor =
        typeof ft.cell.format.font.color === "string" ? ft.cell.format.font.color : undefined;
    }

    if (ft.borders) {
      const cellBorders: PdfCellBorders = {};
      const top = extractBorderEdge(ft.borders.top);
      const right = extractBorderEdge(ft.borders.right);
      const bottom = extractBorderEdge(ft.borders.bottom);
      const left = extractBorderEdge(ft.borders.left);
      if (top) cellBorders.top = top;
      if (right) cellBorders.right = right;
      if (bottom) cellBorders.bottom = bottom;
      if (left) cellBorders.left = left;
      if (top || right || bottom || left) {
        fmt.borders = cellBorders;
      }
    }

    rawCells[ft.r][ft.c].format = fmt;
  }

  if (!trimTrailingEmpty) {
    return {
      sheetName,
      rangeAddress: targetRange.address,
      rowCount,
      columnCount: colCount,
      rowHeights,
      columnWidths,
      cells: rawCells,
    };
  }

  let lastNonEmptyRow = -1;
  let lastNonEmptyCol = -1;
  for (let r = 0; r < rowCount; r++) {
    for (let c = 0; c < colCount; c++) {
      const cell = rawCells[r][c];
      if (cell.existingDiagram || cell.displayText.trim().length > 0 || cell.format?.borders) {
        if (r > lastNonEmptyRow) lastNonEmptyRow = r;
        if (c > lastNonEmptyCol) lastNonEmptyCol = c;
      }
    }
  }

  if (lastNonEmptyRow < 0 || lastNonEmptyCol < 0) {
    throw new Error("У вибраній області немає жодного акорду чи тексту для експорту.");
  }

  const trimmedRowCount = lastNonEmptyRow + 1;
  const trimmedColCount = lastNonEmptyCol + 1;

  return {
    sheetName,
    rangeAddress: targetRange.address,
    rowCount: trimmedRowCount,
    columnCount: trimmedColCount,
    rowHeights: rowHeights.slice(0, trimmedRowCount),
    columnWidths: columnWidths.slice(0, trimmedColCount),
    cells: rawCells.slice(0, trimmedRowCount).map((row) => row.slice(0, trimmedColCount)),
  };
}

/**
 * Reads a single target snapshot according to `scope` (`auto`, `sheet`, or `selection`).
 */
export async function readPdfSheetSnapshot(
  context: Excel.RequestContext,
  scope: PdfExportScope
): Promise<PdfSheetSnapshot> {
  const sheet = context.workbook.worksheets.getActiveWorksheet();
  sheet.load("name");

  let targetRange: Excel.Range;
  let trimTrailing = true;

  if (scope === "sheet") {
    const used = sheet.getUsedRangeOrNullObject(true);
    used.load("isNullObject");
    await context.sync();
    if (used.isNullObject) {
      throw new Error("Активний аркуш порожній — немає даних для експорту.");
    }
    targetRange = used;
  } else if (scope === "selection") {
    targetRange = context.workbook.getSelectedRange();
    await context.sync();
    trimTrailing = false;
  } else {
    const sel = context.workbook.getSelectedRange();
    sel.load(["rowCount", "columnCount"]);
    await context.sync();
    if (sel.rowCount > 1 || sel.columnCount > 1) {
      targetRange = sel;
      trimTrailing = false;
    } else {
      const used = sheet.getUsedRangeOrNullObject(true);
      used.load("isNullObject");
      await context.sync();
      targetRange = used.isNullObject ? sel : used;
    }
  }

  return readRangeForPdf(context, sheet.name, targetRange, trimTrailing);
}

export interface PdfStudioSnapshotsBundle {
  sheetSnapshot: PdfSheetSnapshot;
  selectionSnapshot: PdfSheetSnapshot;
  hasMultiCellSelection: boolean;
}

/**
 * Reads BOTH the full sheet `usedRange` AND the current `selection` so the interactive
 * Vector PDF Studio can switch scopes (`Авто / Весь аркуш / Лише виділення`) instantaneously!
 */
export async function readPdfStudioSnapshots(
  context: Excel.RequestContext
): Promise<PdfStudioSnapshotsBundle> {
  const sheet = context.workbook.worksheets.getActiveWorksheet();
  sheet.load("name");
  const sel = context.workbook.getSelectedRange();
  sel.load(["address", "rowIndex", "columnIndex", "rowCount", "columnCount"]);
  const used = sheet.getUsedRangeOrNullObject(true);
  used.load(["isNullObject", "address", "rowIndex", "columnIndex", "rowCount", "columnCount"]);
  await context.sync();

  const hasMultiCellSelection = sel.rowCount > 1 || sel.columnCount > 1;

  if (used.isNullObject) {
    const selSnap = await readRangeForPdf(context, sheet.name, sel, false);
    return {
      sheetSnapshot: selSnap,
      selectionSnapshot: selSnap,
      hasMultiCellSelection,
    };
  }

  const sheetSnapshot = await readRangeForPdf(context, sheet.name, used, true);

  // If selection lies completely inside the already-read sheetSnapshot, slice it in JS (0 extra syncs!)
  const relRow = sel.rowIndex - used.rowIndex;
  const relCol = sel.columnIndex - used.columnIndex;
  const fitsInsideSheet =
    relRow >= 0 &&
    relCol >= 0 &&
    relRow + sel.rowCount <= sheetSnapshot.rowCount &&
    relCol + sel.columnCount <= sheetSnapshot.columnCount;

  let selectionSnapshot: PdfSheetSnapshot;
  if (fitsInsideSheet) {
    selectionSnapshot = {
      sheetName: sheet.name,
      rangeAddress: sel.address,
      rowCount: sel.rowCount,
      columnCount: sel.columnCount,
      rowHeights: sheetSnapshot.rowHeights.slice(relRow, relRow + sel.rowCount),
      columnWidths: sheetSnapshot.columnWidths.slice(relCol, relCol + sel.columnCount),
      cells: sheetSnapshot.cells.slice(relRow, relRow + sel.rowCount).map((row, rIdx) =>
        row.slice(relCol, relCol + sel.columnCount).map((cell, cIdx) => ({
          ...cell,
          rowOffset: rIdx,
          colOffset: cIdx,
        }))
      ),
    };
  } else {
    selectionSnapshot = await readRangeForPdf(context, sheet.name, sel, false);
  }

  return {
    sheetSnapshot,
    selectionSnapshot,
    hasMultiCellSelection,
  };
}

export type SavePdfOutcome = "saved_picker" | "downloaded" | "cancelled";

/**
 * Saves a generated PDF `Blob` to disk cleanly from Excel WebView2 / Browser:
 * 1. Prefers native File System Access API (`showSaveFilePicker`) for a direct Windows Save As dialog.
 * 2. Falls back to standard `<a download>` Blob download into the user's Downloads folder.
 */
export async function savePdfBlobToDisk(
  blob: Blob,
  suggestedName: string
): Promise<SavePdfOutcome> {
  const win = window as unknown as {
    showSaveFilePicker?: (opts: {
      suggestedName: string;
      types: Array<{ description: string; accept: Record<string, string[]> }>;
    }) => Promise<{
      createWritable: () => Promise<{
        write: (data: Blob) => Promise<void>;
        close: () => Promise<void>;
      }>;
    }>;
  };

  if (typeof win.showSaveFilePicker === "function") {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: "PDF документ (векторний)",
            accept: { "application/pdf": [".pdf"] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return "saved_picker";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = suggestedName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
  return "downloaded";
}
