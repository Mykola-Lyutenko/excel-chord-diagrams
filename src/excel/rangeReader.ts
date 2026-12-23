import type { AltTextMetadata } from "./altTextCodec";
import { extractLocalImageInfo } from "./altTextCodec";

export interface ReadCellSnapshot {
  rowOffset: number;
  colOffset: number;
  absRow: number;
  absCol: number;
  cellAddress: string;
  rawValue: unknown;
  rawFormula: unknown;
  rawJsonValue: unknown;
  hasFormula: boolean;
  isLocalImage: boolean;
  existingDiagram: AltTextMetadata | null;
  /** The chord text to parse — either from an existing diagram's altText or from plain cell text */
  effectiveText: string;
}

export interface ReadRangeSnapshot {
  sheetId: string;
  sheetName: string;
  rangeAddress: string;
  startRow: number;
  startCol: number;
  rowCount: number;
  columnCount: number;
  cells: ReadCellSnapshot[][];
  rowHeights: number[];
  columnWidths: number[];
}

/**
 * Converts a 0-based Excel column index to A1 column letters (0 -> "A", 25 -> "Z", 26 -> "AA").
 */
export function colIndexToLetter(colIndex: number): string {
  let n = colIndex + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function formatCellAddress(absRow: number, absCol: number): string {
  return `${colIndexToLetter(absCol)}${absRow + 1}`;
}

/**
 * Reads a range in minimal syncs (1 sync for values/formulas/valuesAsJson, plus row/col sizes).
 */
export async function readRangeSnapshot(
  context: Excel.RequestContext,
  range: Excel.Range
): Promise<ReadRangeSnapshot> {
  const sheet = range.worksheet;
  sheet.load(["id", "name"]);
  range.load([
    "address",
    "rowIndex",
    "columnIndex",
    "rowCount",
    "columnCount",
    "values",
    "formulas",
    "valuesAsJson",
  ]);
  await context.sync();

  const rowCount = range.rowCount;
  const colCount = range.columnCount;

  // Load current row heights & column widths (batched in 1 sync) so layout/undo can inspect them
  const rowRanges: Excel.Range[] = [];
  for (let r = 0; r < rowCount; r++) {
    const rr = range.getRow(r);
    rr.format.load("rowHeight");
    rowRanges.push(rr);
  }
  const colRanges: Excel.Range[] = [];
  for (let c = 0; c < colCount; c++) {
    const cc = range.getColumn(c);
    cc.format.load("columnWidth");
    colRanges.push(cc);
  }
  await context.sync();

  const rowHeights = rowRanges.map((rr) => rr.format.rowHeight);
  const columnWidths = colRanges.map((cc) => cc.format.columnWidth);

  const values = range.values;
  const formulas = range.formulas;
  const valuesAsJson = range.valuesAsJson;

  const cells: ReadCellSnapshot[][] = [];
  for (let r = 0; r < rowCount; r++) {
    const rowCells: ReadCellSnapshot[] = [];
    for (let c = 0; c < colCount; c++) {
      const absRow = range.rowIndex + r;
      const absCol = range.columnIndex + c;
      const rawValue = values[r]?.[c];
      const rawFormula = formulas[r]?.[c];
      const rawJsonValue = valuesAsJson[r]?.[c];
      const hasFormula = typeof rawFormula === "string" && rawFormula.startsWith("=");
      const localImg = extractLocalImageInfo(rawJsonValue);

      let effectiveText = "";
      if (localImg.metadata) {
        effectiveText = localImg.metadata.rawText;
      } else if (!localImg.isLocalImage && typeof rawValue === "string") {
        effectiveText = rawValue;
      }

      rowCells.push({
        rowOffset: r,
        colOffset: c,
        absRow,
        absCol,
        cellAddress: formatCellAddress(absRow, absCol),
        rawValue,
        rawFormula,
        rawJsonValue,
        hasFormula,
        isLocalImage: localImg.isLocalImage,
        existingDiagram: localImg.metadata,
        effectiveText,
      });
    }
    cells.push(rowCells);
  }

  return {
    sheetId: sheet.id,
    sheetName: sheet.name,
    rangeAddress: range.address,
    startRow: range.rowIndex,
    startCol: range.columnIndex,
    rowCount,
    columnCount: colCount,
    cells,
    rowHeights,
    columnWidths,
  };
}
