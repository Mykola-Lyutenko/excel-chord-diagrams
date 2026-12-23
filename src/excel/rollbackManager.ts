export interface CellBackupEntry {
  rowOffset: number;
  colOffset: number;
  cellAddress: string;
  hasFormula: boolean;
  rawFormula: unknown;
  rawJsonValue: unknown;
}

export interface RollbackSnapshot {
  id: string;
  label: string;
  timestamp: number;
  sheetId: string;
  sheetName: string;
  startRow: number;
  startCol: number;
  cells: CellBackupEntry[];
  rowHeights: Array<{ absRow: number; height: number }>;
  colWidths: Array<{ absCol: number; width: number }>;
  insertedShapeNames?: string[];
}

/**
 * In-session Undo stack compensating for Excel's lack of native Ctrl+Z support
 * after programmatic `LocalImageCellValue` / `shapes.addImage` / `insertWorksheetsFromBase64` mutations.
 */
export class BatchRollbackManager {
  private readonly stack: RollbackSnapshot[] = [];
  private readonly maxDepth: number;

  constructor(maxDepth = 15) {
    this.maxDepth = maxDepth;
  }

  push(snapshot: RollbackSnapshot): void {
    this.stack.push(snapshot);
    if (this.stack.length > this.maxDepth) {
      this.stack.shift();
    }
  }

  peek(): RollbackSnapshot | undefined {
    return this.stack[this.stack.length - 1];
  }

  get size(): number {
    return this.stack.length;
  }

  clear(): void {
    this.stack.length = 0;
  }

  /**
   * Restores the most recent batch snapshot in Excel and pops it from the stack.
   */
  async undoLast(context: Excel.RequestContext): Promise<RollbackSnapshot | null> {
    const snap = this.stack.pop();
    if (!snap) return null;

    const sheet = context.workbook.worksheets.getItemOrNullObject(snap.sheetId);
    sheet.load("isNullObject");
    await context.sync();

    if (sheet.isNullObject) {
      throw new Error(`Аркуш "${snap.sheetName}" більше не існує.`);
    }

    // 1. Delete any floating shapes created by Tier 3 / Tier 4 adapters
    if (snap.insertedShapeNames && snap.insertedShapeNames.length > 0) {
      const shapes = sheet.shapes;
      shapes.load("items/name");
      await context.sync();
      const targetNames = new Set(snap.insertedShapeNames);
      for (const sh of shapes.items) {
        if (targetNames.has(sh.name)) {
          sh.delete();
        }
      }
    }

    // 2. Restore exact cell values/formulas/previous LocalImage cachedUids
    for (const entry of snap.cells) {
      const cell = sheet.getRange(entry.cellAddress);
      if (entry.hasFormula && typeof entry.rawFormula === "string") {
        cell.formulas = [[entry.rawFormula]];
      } else {
        cell.valuesAsJson = [[entry.rawJsonValue as Excel.CellValue]];
      }
    }

    // 3. Restore previous row heights & column widths
    for (const rh of snap.rowHeights) {
      if (rh.height > 0) {
        sheet.getRangeByIndexes(rh.absRow, 0, 1, 1).format.rowHeight = rh.height;
      }
    }
    for (const cw of snap.colWidths) {
      if (cw.width > 0) {
        sheet.getRangeByIndexes(0, cw.absCol, 1, 1).format.columnWidth = cw.width;
      }
    }

    await context.sync();
    return snap;
  }
}
