import {
  hasHeaderNotationMarks,
  optimizeProgression,
  parseCellText,
  renderCellDiagramsSvgWithMetrics,
  resolveChordVoicings,
  transposeCellText,
  type ActiveInstrumentConfig,
  type CellNotationMarks,
  type ChordDiagramItem,
  type ChordSymbol,
  type ChordVoicing,
} from "../chords";
import type { AltTextMetadata } from "../excel/altTextCodec";
import {
  formatCellAddress,
  type ReadCellSnapshot,
  type ReadRangeSnapshot,
} from "../excel/rangeReader";
import type { PluginSettings } from "../excel/settingsStore";
import { getActiveReadingDirection } from "../i18n";
import type {
  PdfCellFormat,
  PdfSheetCellSnapshot,
  PdfSheetSnapshot,
} from "../pdf/vectorPdfExporter";
import {
  cloneCell,
  normalizeSelection,
  type WebGridCell,
  type WebSelectionRange,
  type WebSheet,
} from "./types";

export interface ResolvedWebCellRender {
  row: number;
  col: number;
  address: string;
  kind: "diagram" | "text" | "empty";
  rawText: string;
  svg?: string;
  svgWidth?: number;
  svgHeight?: number;
  baseCardHeight?: number;
  chords: Array<{
    chord: ChordSymbol;
    candidates: ChordVoicing[];
    selectedVoicingIndex: number;
    isPinned: boolean;
  }>;
  marks?: CellNotationMarks;
  separators?: string[];
  instrument: ActiveInstrumentConfig;
  useThumb: boolean;
  reserveHeaderSpace: boolean;
  resolvedVoicingIndices: number[];
}

export interface ResolvedWebSheetLayout {
  rowCount: number;
  colCount: number;
  rowHasHeaderMarks: boolean[];
  cells: ResolvedWebCellRender[][];
}

/**
 * Resolves the entire WebSheet into ready-to-display vector SVGs with full Viterbi
 * optimization across cells (matching the Excel plugin's exact rendering & header-alignment rules).
 */
export function resolveWebSheetLayout(
  sheet: WebSheet,
  settings: PluginSettings
): ResolvedWebSheetLayout {
  const rowCount = sheet.cells.length;
  const colCount = sheet.cells.reduce((m, r) => Math.max(m, r.length), 0);
  const readingDir = settings.readingDirection ?? getActiveReadingDirection();

  interface PendingParsed {
    r: number;
    c: number;
    cell: WebGridCell;
    inst: ActiveInstrumentConfig;
    chords: ChordSymbol[];
    marks?: CellNotationMarks;
    separators?: string[];
    isStandaloneNotation: boolean;
    candidates: ChordVoicing[][];
    voicingIndices: number[];
    pinned: Record<number, number>;
  }

  const parsedMap = new Map<string, PendingParsed>();
  const rowHasHeaderMarks: boolean[] = new Array(rowCount).fill(false);

  const traversalCoords: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < rowCount; r++) {
    if (readingDir === "rtl") {
      for (let c = colCount - 1; c >= 0; c--) traversalCoords.push({ r, c });
    } else {
      for (let c = 0; c < colCount; c++) traversalCoords.push({ r, c });
    }
  }

  // Pass 1: parse cells and collect candidates
  const globalGroupRefs = new Map<
    string,
    Array<{ entry: PendingParsed; chordIdx: number; candidates: ChordVoicing[]; pin?: number }>
  >();

  for (const { r, c } of traversalCoords) {
    const cell = sheet.cells[r]?.[c];
    if (!cell || !cell.text.trim()) continue;
    const inst: ActiveInstrumentConfig = cell.instrument
      ? { ...cell.instrument, tuningMidi: [...cell.instrument.tuningMidi] }
      : { ...settings.instrument, tuningMidi: [...settings.instrument.tuningMidi] };

    const parsed = parseCellText(cell.text, settings.notation);
    if (
      parsed.kind !== "single" &&
      parsed.kind !== "progression" &&
      parsed.kind !== "notation"
    ) {
      continue;
    }

    if (hasHeaderNotationMarks(parsed.marks)) {
      rowHasHeaderMarks[r] = true;
    }

    const candidates = parsed.chords.map((ch) =>
      resolveChordVoicings(ch, inst, {
        useThumbOnSixthString: settings.useThumbOnSixthString,
      })
    );

    const pinned: Record<number, number> = { ...(cell.pinned ?? {}) };
    const initialIndices = parsed.chords.map((_, idx) => {
      const maxIdx = Math.max(0, (candidates[idx]?.length ?? 1) - 1);
      if (pinned[idx] !== undefined) {
        return Math.max(0, Math.min(maxIdx, pinned[idx]));
      }
      if (cell.voicingIndices && cell.voicingIndices[idx] !== undefined) {
        return Math.max(0, Math.min(maxIdx, cell.voicingIndices[idx]));
      }
      return 0;
    });

    const entry: PendingParsed = {
      r,
      c,
      cell,
      inst,
      chords: parsed.chords,
      marks: parsed.marks,
      separators: parsed.separators,
      isStandaloneNotation: parsed.kind === "notation",
      candidates,
      voicingIndices: initialIndices,
      pinned,
    };
    parsedMap.set(`${r}:${c}`, entry);

    if (parsed.chords.length > 0 && settings.optimizeProgression) {
      if (settings.optimizeAcrossCells) {
        const gKey = `${inst.instrumentId}:${inst.tuningMidi.join(",")}`;
        const list = globalGroupRefs.get(gKey) ?? [];
        for (let i = 0; i < parsed.chords.length; i++) {
          list.push({
            entry,
            chordIdx: i,
            candidates: candidates[i],
            pin: pinned[i],
          });
        }
        globalGroupRefs.set(gKey, list);
      } else if (parsed.chords.length > 1) {
        const opt = optimizeProgression(candidates, {
          enabled: true,
          loopWeight: settings.loopWeight,
          pinnedIndices: pinned,
        });
        entry.voicingIndices = opt.selectedIndices;
      }
    }
  }

  // Pass 2: cross-cell Viterbi optimization (respecting all pinned voicings!)
  if (settings.optimizeProgression && settings.optimizeAcrossCells) {
    for (const group of globalGroupRefs.values()) {
      if (group.length < 2) continue;
      const pinnedIndices: Record<number, number> = {};
      group.forEach((item, flatIdx) => {
        if (item.pin !== undefined) pinnedIndices[flatIdx] = item.pin;
      });
      const opt = optimizeProgression(
        group.map((g) => g.candidates),
        {
          enabled: true,
          loopWeight: settings.loopWeight,
          pinnedIndices,
        }
      );
      group.forEach((item, flatIdx) => {
        item.entry.voicingIndices[item.chordIdx] = opt.selectedIndices[flatIdx] ?? 0;
      });
    }
  }

  // Pass 3: render SVGs with uniform row header alignment
  const cells: ResolvedWebCellRender[][] = [];
  for (let r = 0; r < rowCount; r++) {
    const rowArr: ResolvedWebCellRender[] = [];
    for (let c = 0; c < colCount; c++) {
      const cell = sheet.cells[r]?.[c] ?? { text: "" };
      const address = formatCellAddress(r, c);
      const entry = parsedMap.get(`${r}:${c}`);

      if (!entry) {
        rowArr.push({
          row: r,
          col: c,
          address,
          kind: cell.text.trim() ? "text" : "empty",
          rawText: cell.text,
          chords: [],
          instrument: { ...settings.instrument, tuningMidi: [...settings.instrument.tuningMidi] },
          useThumb: settings.useThumbOnSixthString,
          reserveHeaderSpace: false,
          resolvedVoicingIndices: [],
        });
        continue;
      }

      const reserveHeaderSpace =
        rowHasHeaderMarks[r] && !hasHeaderNotationMarks(entry.marks);

      const items: ChordDiagramItem[] = entry.chords.map((chord, idx) => {
        const cands = entry.candidates[idx];
        const vIdx = Math.max(0, Math.min(entry.voicingIndices[idx] ?? 0, cands.length - 1));
        const repeatBefore = entry.marks?.innerRepeats?.[idx];
        const barBefore =
          !repeatBefore && idx > 0 && (entry.separators?.[idx - 1]?.includes("|") ?? false);
        return {
          chord,
          voicing: cands[vIdx],
          barBefore,
          repeatBefore,
        };
      });

      const rendered = renderCellDiagramsSvgWithMetrics(
        items,
        settings.renderConfig,
        entry.inst,
        entry.marks,
        { reserveHeaderSpace }
      );

      rowArr.push({
        row: r,
        col: c,
        address,
        kind: "diagram",
        rawText: cell.text,
        svg: rendered.svg,
        svgWidth: rendered.width,
        svgHeight: rendered.height,
        baseCardHeight: rendered.baseCardHeight,
        chords: entry.chords.map((chord, idx) => ({
          chord,
          candidates: entry.candidates[idx],
          selectedVoicingIndex: entry.voicingIndices[idx] ?? 0,
          isPinned: entry.pinned[idx] !== undefined,
        })),
        marks: entry.marks,
        separators: entry.separators,
        instrument: entry.inst,
        useThumb: settings.useThumbOnSixthString,
        reserveHeaderSpace,
        resolvedVoicingIndices: [...entry.voicingIndices],
      });
    }
    cells.push(rowArr);
  }

  return { rowCount, colCount, rowHasHeaderMarks, cells };
}

function buildAltMetaFromResolved(cell: ResolvedWebCellRender, settings: PluginSettings): AltTextMetadata | null {
  if (cell.kind !== "diagram") return null;
  const pinned: Record<number, number> = {};
  cell.chords.forEach((ch, idx) => {
    if (ch.isPinned) pinned[idx] = ch.selectedVoicingIndex;
  });
  return {
    schemaVersion: 1,
    rawText: cell.rawText,
    voicingIndices: [...cell.resolvedVoicingIndices],
    notation: settings.notation,
    optimized: settings.optimizeProgression,
    pinned: Object.keys(pinned).length > 0 ? pinned : undefined,
    instrument: {
      ...cell.instrument,
      tuningMidi: [...cell.instrument.tuningMidi],
    },
    reserveHeaderSpace: cell.reserveHeaderSpace || undefined,
    useThumb: cell.useThumb,
  };
}

/**
 * Builds a `ReadRangeSnapshot` from a WebSheet (full sheet or selected sub-range)
 * so `AudioPageController` / `extractScoreFromSnapshot` plays exact pinned voicings & tunings.
 */
export function buildReadRangeSnapshotFromWebSheet(
  sheet: WebSheet,
  settings: PluginSettings,
  selection?: WebSelectionRange | null,
  scope: "selection" | "sheet" = "sheet"
): ReadRangeSnapshot {
  const layout = resolveWebSheetLayout(sheet, settings);
  const rowCount = layout.rowCount;
  const colCount = layout.colCount;

  let minRow = 0;
  let maxRow = Math.max(0, rowCount - 1);
  let minCol = 0;
  let maxCol = Math.max(0, colCount - 1);

  if (scope === "selection" && selection && rowCount > 0 && colCount > 0) {
    const norm = normalizeSelection(selection, rowCount, colCount);
    const isMulti = norm.maxRow > norm.minRow || norm.maxCol > norm.minCol;
    if (isMulti) {
      minRow = norm.minRow;
      maxRow = norm.maxRow;
      minCol = norm.minCol;
      maxCol = norm.maxCol;
    }
    // Single-cell cursor defaults to playing the full sheet in Web/PWA Studio so tapping
    // a chord to inspect it and then pressing Audio -> Play plays the entire song smoothly!
  }

  const outRows = rowCount === 0 ? 0 : maxRow - minRow + 1;
  const outCols = colCount === 0 ? 0 : maxCol - minCol + 1;
  const cells: ReadCellSnapshot[][] = [];

  for (let r = 0; r < outRows; r++) {
    const absR = minRow + r;
    const rowCells: ReadCellSnapshot[] = [];
    for (let c = 0; c < outCols; c++) {
      const absC = minCol + c;
      const rawCell = sheet.cells[absR]?.[absC] ?? { text: "" };
      const resCell = layout.cells[absR]?.[absC];
      const meta = resCell ? buildAltMetaFromResolved(resCell, settings) : null;
      rowCells.push({
        rowOffset: r,
        colOffset: c,
        absRow: absR,
        absCol: absC,
        cellAddress: formatCellAddress(absR, absC),
        rawValue: rawCell.text,
        rawFormula: rawCell.text,
        rawJsonValue: rawCell.text,
        hasFormula: false,
        isLocalImage: Boolean(meta),
        existingDiagram: meta,
        effectiveText: rawCell.text,
      });
    }
    cells.push(rowCells);
  }

  const rangeAddr =
    outRows > 0 && outCols > 0
      ? `${sheet.name}!${formatCellAddress(minRow, minCol)}:${formatCellAddress(maxRow, maxCol)}`
      : `${sheet.name}!A1`;

  return {
    sheetId: sheet.id,
    sheetName: sheet.name,
    rangeAddress: rangeAddr,
    startRow: minRow,
    startCol: minCol,
    rowCount: outRows,
    columnCount: outCols,
    cells,
    rowHeights: new Array(outRows).fill(settings.targetRowHeightPt || 78),
    columnWidths: new Array(outCols).fill(110),
  };
}

/**
 * Builds a `PdfSheetSnapshot` from a WebSheet (full sheet or selected range)
 * preserving pinned voicings, per-cell instruments, section header styling, and dynamic row heights.
 */
export function buildPdfSnapshotFromWebSheet(
  sheet: WebSheet,
  settings: PluginSettings,
  selection?: WebSelectionRange | null,
  useSelectionOnly = false
): PdfSheetSnapshot {
  const layout = resolveWebSheetLayout(sheet, settings);
  const rowCount = layout.rowCount;
  const colCount = layout.colCount;

  let minRow = 0;
  let maxRow = Math.max(0, rowCount - 1);
  let minCol = 0;
  let maxCol = Math.max(0, colCount - 1);

  if (useSelectionOnly && selection && rowCount > 0 && colCount > 0) {
    const norm = normalizeSelection(selection, rowCount, colCount);
    minRow = norm.minRow;
    maxRow = norm.maxRow;
    minCol = norm.minCol;
    maxCol = norm.maxCol;
  }

  const outRows = rowCount === 0 ? 0 : maxRow - minRow + 1;
  const outCols = colCount === 0 ? 0 : maxCol - minCol + 1;
  const cells: PdfSheetCellSnapshot[][] = [];
  const rowHeights: number[] = [];
  const columnWidths: number[] = new Array(outCols).fill(96);

  const baseHeight = Math.max(58, settings.targetRowHeightPt || 78);

  for (let r = 0; r < outRows; r++) {
    const absR = minRow + r;
    const rowCells: PdfSheetCellSnapshot[] = [];
    let rowHasDiagram = false;
    let rowHasHeader = layout.rowHasHeaderMarks[absR] ?? false;

    for (let c = 0; c < outCols; c++) {
      const absC = minCol + c;
      const rawCell = sheet.cells[absR]?.[absC] ?? { text: "" };
      const resCell = layout.cells[absR]?.[absC];
      const meta = resCell ? buildAltMetaFromResolved(resCell, settings) : null;

      if (meta) {
        rowHasDiagram = true;
        const chordCount = Math.max(1, resCell?.chords.length ?? 1);
        const desiredColW = chordCount === 1 ? 98 : Math.min(260, 74 * Math.min(chordCount, 4));
        if (desiredColW > columnWidths[c]) columnWidths[c] = desiredColW;
      }

      const fmt: PdfCellFormat | undefined = rawCell.style
        ? {
            bold: rawCell.style.bold || rawCell.style.isHeader,
            italic: rawCell.style.italic,
            fontSize: rawCell.style.isHeader ? 12 : 11,
            fillColor: rawCell.style.fillColor || (rawCell.style.isHeader ? "#EFF6FF" : undefined),
            fontColor: rawCell.style.fontColor || (rawCell.style.isHeader ? "#1E3A8A" : undefined),
            horizontalAlignment: rawCell.style.align,
          }
        : undefined;

      rowCells.push({
        rowOffset: r,
        colOffset: c,
        displayText: meta ? "" : rawCell.text,
        existingDiagram: meta,
        format: fmt,
      });
    }

    const explicitH = sheet.rowHeights?.[absR];
    if (explicitH && explicitH > 0) {
      rowHeights.push(explicitH);
    } else if (rowHasDiagram) {
      rowHeights.push(rowHasHeader ? Math.round(baseHeight * 1.18) : baseHeight);
    } else {
      rowHeights.push(22);
    }

    cells.push(rowCells);
  }

  for (let c = 0; c < outCols; c++) {
    const explicitW = sheet.columnWidths?.[minCol + c];
    if (explicitW && explicitW > 0) columnWidths[c] = explicitW;
  }

  const rangeAddress =
    outRows > 0 && outCols > 0
      ? `${sheet.name}!${formatCellAddress(minRow, minCol)}:${formatCellAddress(maxRow, maxCol)}`
      : `${sheet.name}!A1`;

  return {
    sheetName: sheet.name,
    rangeAddress,
    rowCount: outRows,
    columnCount: outCols,
    rowHeights: rowHeights.length > 0 ? rowHeights : [22],
    columnWidths: columnWidths.length > 0 ? columnWidths : [98],
    cells:
      cells.length > 0
        ? cells
        : [[{ rowOffset: 0, colOffset: 0, displayText: "", existingDiagram: null }]],
  };
}

/**
 * Transposes all chord cells in the specified range (or entire sheet) by `semitones`,
 * resetting stale voicing pins so Viterbi re-optimizes smoothly in the new key.
 */
export function transposeWebSheetCells(
  sheet: WebSheet,
  semitones: number,
  settings: PluginSettings,
  selection?: WebSelectionRange | null
): { changedCount: number } {
  const rowCount = sheet.cells.length;
  const colCount = sheet.cells.reduce((m, r) => Math.max(m, r.length), 0);
  if (rowCount === 0 || colCount === 0) return { changedCount: 0 };

  let minRow = 0;
  let maxRow = rowCount - 1;
  let minCol = 0;
  let maxCol = colCount - 1;

  if (selection) {
    const norm = normalizeSelection(selection, rowCount, colCount);
    minRow = norm.minRow;
    maxRow = norm.maxRow;
    minCol = norm.minCol;
    maxCol = norm.maxCol;
  }

  let changedCount = 0;
  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const cell = sheet.cells[r]?.[c];
      if (!cell || !cell.text.trim()) continue;
      const nextText = transposeCellText(cell.text, semitones, {
        notation: settings.notation,
        preferFlats: settings.preferFlatsOnTranspose,
      });
      if (nextText && nextText !== cell.text) {
        cell.text = nextText;
        cell.pinned = undefined;
        cell.voicingIndices = undefined;
        changedCount++;
      }
    }
  }
  return { changedCount };
}

/**
 * Parses quick text input (tab-separated, pipe-separated, or free-form chord rows) into a rectangular WebGridCell[][].
 * Recognizes section heading lines (e.g. "ВСТУП", "КУПЛЕТ 1:", "[Chorus]") and styles them automatically!
 */
export function parseQuickTextToGrid(
  rawText: string,
  notation: PluginSettings["notation"],
  minCols = 4
): WebGridCell[][] {
  const lines = rawText.replace(/\r\n/g, "\n").split("\n");
  const rows: WebGridCell[][] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // 1. Tab-separated (pasted from Excel / Google Sheets!)
    if (line.includes("\t")) {
      const cols = rawLine.split("\t").map((s) => s.trim());
      const nonEmpty = cols.filter(Boolean);
      const isHeading =
        nonEmpty.length === 1 &&
        parseCellText(nonEmpty[0], notation).kind === "ignored";
      rows.push(
        cols.map((txt, idx) => ({
          text: txt,
          style: isHeading && idx === 0 && txt ? { isHeader: true, bold: true } : undefined,
        }))
      );
      continue;
    }

    // 2. Check if the whole line is a single section heading (e.g., "ВСТУП", "КУПЛЕТ 1", "Chorus:")
    const wholeParsed = parseCellText(line, notation);
    if (wholeParsed.kind === "ignored" && !line.includes("|") && !line.includes(";")) {
      rows.push([{ text: line, style: { isHeader: true, bold: true } }]);
      continue;
    }

    // 3. Split by `|` (preserving repeat tokens `|:`, `:|`, `:|:`) or `;`
    // Temporarily protect repeat barlines so we split on regular single `|`
    const protectedLine = line
      .replace(/:\|:/g, "__REP_BOTH__")
      .replace(/\|:/g, "__REP_START__")
      .replace(/:\|/g, "__REP_END__");

    if (protectedLine.includes("|")) {
      const parts = protectedLine
        .split("|")
        .map((p) =>
          p
            .replace(/__REP_BOTH__/g, ":|:")
            .replace(/__REP_START__/g, "|:")
            .replace(/__REP_END__/g, ":|")
            .trim()
        )
        .filter(Boolean);
      if (parts.length > 0) {
        rows.push(parts.map((text) => ({ text })));
        continue;
      }
    }

    // 4. Multiple chords separated by 2+ spaces -> split into separate bar cells; otherwise single spaces if <= 8 chords
    if (/\s{2,}/.test(line)) {
      const parts = line.split(/\s{2,}/).map((s) => s.trim()).filter(Boolean);
      rows.push(parts.map((text) => ({ text })));
      continue;
    }

    if (wholeParsed.kind === "progression" && wholeParsed.chords.length > 1 && !wholeParsed.marks) {
      const tokens = line.split(/\s+/).filter(Boolean);
      rows.push(tokens.map((text) => ({ text })));
      continue;
    }

    rows.push([{ text: line }]);
  }

  if (rows.length === 0) {
    return [Array.from({ length: minCols }, () => ({ text: "" }))];
  }

  const maxCols = Math.max(minCols, ...rows.map((r) => r.length));
  return rows.map((row) => {
    const padded = row.map(cloneCell);
    while (padded.length < maxCols) padded.push({ text: "" });
    return padded;
  });
}

/**
 * Serializes a WebSheet back into clean human-editable text for Quick Text mode.
 */
export function serializeGridToQuickText(sheet: WebSheet): string {
  const lines: string[] = [];
  for (const row of sheet.cells) {
    let lastNonEmpty = -1;
    for (let c = row.length - 1; c >= 0; c--) {
      if (row[c]?.text.trim()) {
        lastNonEmpty = c;
        break;
      }
    }
    if (lastNonEmpty < 0) continue;
    if (lastNonEmpty === 0) {
      lines.push(row[0].text.trim());
    } else {
      lines.push(
        row
          .slice(0, lastNonEmpty + 1)
          .map((cell) => cell.text.trim())
          .join("\t")
      );
    }
  }
  return lines.join("\n");
}
