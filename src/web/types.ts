import type { ActiveInstrumentConfig } from "../chords/types";

export interface WebCellStyle {
  /** Styled as a song section heading (e.g. ВСТУП, КУПЛЕТ, ПРИСПІВ) */
  isHeader?: boolean;
  bold?: boolean;
  italic?: boolean;
  fillColor?: string;
  fontColor?: string;
  align?: "left" | "center" | "right";
}

export interface WebGridCell {
  /** Raw chord notation, progression, form mark, or heading text */
  text: string;
  /** Manually pinned chord voicing indices inside this cell (chordIdx -> voicingIdx) */
  pinned?: Record<number, number>;
  /** Resolved or imported voicing indices snapshot */
  voicingIndices?: number[];
  /** Optional per-cell instrument override (if different from global instrument) */
  instrument?: ActiveInstrumentConfig;
  /** Optional cell formatting */
  style?: WebCellStyle;
}

export interface WebSheet {
  id: string;
  name: string;
  /** Rectangular 2D matrix [row][col] */
  cells: WebGridCell[][];
  columnWidths?: number[];
  rowHeights?: number[];
}

export interface WebProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  activeSheetId: string;
  sheets: WebSheet[];
  /** Optional project-level default instrument */
  instrument?: ActiveInstrumentConfig;
}

export interface WebSelectionRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface NormalizedSelection {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
  activeRow: number;
  activeCol: number;
}

export function normalizeSelection(
  sel: WebSelectionRange,
  rowCount: number,
  colCount: number
): NormalizedSelection {
  const clampR = (r: number) => Math.max(0, Math.min(Math.max(0, rowCount - 1), r));
  const clampC = (c: number) => Math.max(0, Math.min(Math.max(0, colCount - 1), c));
  const r1 = clampR(sel.startRow);
  const c1 = clampC(sel.startCol);
  const r2 = clampR(sel.endRow);
  const c2 = clampC(sel.endCol);
  return {
    minRow: Math.min(r1, r2),
    maxRow: Math.max(r1, r2),
    minCol: Math.min(c1, c2),
    maxCol: Math.max(c1, c2),
    activeRow: r2,
    activeCol: c2,
  };
}

export function cloneCell(cell: WebGridCell): WebGridCell {
  return {
    text: cell.text,
    pinned: cell.pinned ? { ...cell.pinned } : undefined,
    voicingIndices: cell.voicingIndices ? [...cell.voicingIndices] : undefined,
    instrument: cell.instrument
      ? {
          ...cell.instrument,
          tuningMidi: [...cell.instrument.tuningMidi],
        }
      : undefined,
    style: cell.style ? { ...cell.style } : undefined,
  };
}

export function cloneSheet(sheet: WebSheet): WebSheet {
  return {
    id: sheet.id,
    name: sheet.name,
    cells: sheet.cells.map((row) => row.map(cloneCell)),
    columnWidths: sheet.columnWidths ? [...sheet.columnWidths] : undefined,
    rowHeights: sheet.rowHeights ? [...sheet.rowHeights] : undefined,
  };
}

export function cloneProject(project: WebProject): WebProject {
  return {
    id: project.id,
    name: project.name,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    activeSheetId: project.activeSheetId,
    sheets: project.sheets.map(cloneSheet),
    instrument: project.instrument
      ? {
          ...project.instrument,
          tuningMidi: [...project.instrument.tuningMidi],
        }
      : undefined,
  };
}
