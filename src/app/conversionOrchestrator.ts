import {
  buildRenderCacheKey,
  DEFAULT_INSTRUMENT_CONFIG,
  hasHeaderNotationMarks,
  LruCache,
  optimizeProgression,
  parseCellText,
  rasterizeSvgToPng,
  renderCellDiagramsSvgWithMetrics,
  resolveChordVoicings,
  transposeCellText,
  type ActiveInstrumentConfig,
  type CellNotationMarks,
  type ChordDiagramItem,
  type ChordSymbol,
  type ChordVoicing,
  type RasterizedPng,
} from "../chords";
import type { AdapterId, CellWriteTask } from "../excel/adapters/outputAdapter";
import { OutputAdapterRouter } from "../excel/adapters/outputRouter";
import { encodeAltText } from "../excel/altTextCodec";
import {
  applyLayoutAdjustments,
  computeLayoutAdjustments,
} from "../excel/layoutCalculator";
import {
  readRangeSnapshot,
  type ReadCellSnapshot,
  type ReadRangeSnapshot,
} from "../excel/rangeReader";
import {
  BatchRollbackManager,
  type CellBackupEntry,
  type RollbackSnapshot,
} from "../excel/rollbackManager";
import type { PluginSettings } from "../excel/settingsStore";

export interface DiagnosticEntry {
  cellAddress: string;
  rawText: string;
  reason: "formula" | "invalid";
  message: string;
}

export interface ConversionReport {
  convertedCount: number;
  adapterId: AdapterId | null;
  adapterLabel: string;
  diagnostics: DiagnosticEntry[];
  elapsedMs: number;
  cacheHits: number;
  cacheMisses: number;
}

export interface RevertReport {
  revertedCount: number;
  elapsedMs: number;
}

export interface TransposeReport {
  transposedTextCount: number;
  transposedDiagramCount: number;
  diagnostics: DiagnosticEntry[];
  elapsedMs: number;
}

export interface InspectedChordItem {
  chord: ChordSymbol;
  candidates: ChordVoicing[];
  selectedVoicingIndex: number;
  isPinned: boolean;
}

export interface ActiveCellInspection {
  sheetName: string;
  cellAddress: string;
  isDiagram: boolean;
  hasFormula: boolean;
  rawText: string;
  instrument: ActiveInstrumentConfig;
  chords: InspectedChordItem[];
  marks?: CellNotationMarks;
  separators?: string[];
  combinedSvg: string | null;
}

export type RasterizerFn = (
  svgXml: string,
  logicalWidth: number,
  logicalHeight: number,
  dprScale: number
) => Promise<RasterizedPng>;

interface PlannedCell {
  cell: ReadCellSnapshot;
  rawText: string;
  chords: ChordSymbol[];
  separators: string[];
  marks?: CellNotationMarks;
  reserveHeaderSpace?: boolean;
  instrument: ActiveInstrumentConfig;
  candidatesPerChord: ChordVoicing[][];
  existingPins?: Record<number, number>;
  selectedIndices: number[];
}

export interface OrchestratorDeps {
  router?: OutputAdapterRouter;
  rollback?: BatchRollbackManager;
  cache?: LruCache<string, RasterizedPng>;
  rasterize?: RasterizerFn;
  readSnapshot?: (
    context: Excel.RequestContext,
    range: Excel.Range
  ) => Promise<ReadRangeSnapshot>;
}

function sameInstrumentConfig(
  a: ActiveInstrumentConfig | undefined,
  b: ActiveInstrumentConfig
): boolean {
  const effA = a ?? DEFAULT_INSTRUMENT_CONFIG;
  return (
    effA.instrumentId === b.instrumentId &&
    effA.tuningMidi.length === b.tuningMidi.length &&
    effA.tuningMidi.every((m, idx) => m === b.tuningMidi[idx])
  );
}

export class ConversionOrchestrator {
  readonly router: OutputAdapterRouter;
  readonly rollback: BatchRollbackManager;
  readonly cache: LruCache<string, RasterizedPng>;
  private readonly rasterize: RasterizerFn;
  private readonly readSnapshot: (
    context: Excel.RequestContext,
    range: Excel.Range
  ) => Promise<ReadRangeSnapshot>;

  constructor(deps: OrchestratorDeps = {}) {
    this.router = deps.router ?? new OutputAdapterRouter();
    this.rollback = deps.rollback ?? new BatchRollbackManager(15);
    this.cache = deps.cache ?? new LruCache<string, RasterizedPng>(300);
    this.rasterize = deps.rasterize ?? rasterizeSvgToPng;
    this.readSnapshot = deps.readSnapshot ?? readRangeSnapshot;
  }

  /**
   * Plans and optimizes voicings across parsed chord cells using global Viterbi DP.
   * When `optimizeAcrossCells` is true, groups chord cells of the same instrument in each row
   * into one continuous progression (bridging empty rhythm-spacing columns).
   */
  private optimizePlannedCells(planned: PlannedCell[], settings: PluginSettings): void {
    const chordCells = planned.filter((p) => p.candidatesPerChord.length > 0);
    if (chordCells.length === 0) return;

    if (!settings.optimizeAcrossCells) {
      for (const p of chordCells) {
        const res = optimizeProgression(p.candidatesPerChord, {
          enabled: settings.optimizeProgression,
          loopWeight: settings.loopWeight,
          pinnedIndices: p.existingPins,
        });
        p.selectedIndices = res.selectedIndices;
      }
      return;
    }

    const byRowAndInst = new Map<string, PlannedCell[]>();
    for (const p of chordCells) {
      const key = `${p.cell.rowOffset}::${p.instrument.instrumentId}:${p.instrument.tuningMidi.join(",")}`;
      const rowList = byRowAndInst.get(key) ?? [];
      rowList.push(p);
      byRowAndInst.set(key, rowList);
    }

    for (const rowCells of byRowAndInst.values()) {
      rowCells.sort((a, b) => a.cell.colOffset - b.cell.colOffset);

      const flatCandidates: ChordVoicing[][] = [];
      const flatPins: Record<number, number> = {};
      const spans: Array<{ cell: PlannedCell; start: number; len: number }> = [];

      for (const p of rowCells) {
        const start = flatCandidates.length;
        for (let i = 0; i < p.candidatesPerChord.length; i++) {
          flatCandidates.push(p.candidatesPerChord[i]);
          const pin = p.existingPins?.[i];
          if (pin !== undefined) {
            flatPins[start + i] = pin;
          }
        }
        spans.push({ cell: p, start, len: p.candidatesPerChord.length });
      }

      const res = optimizeProgression(flatCandidates, {
        enabled: settings.optimizeProgression,
        loopWeight: settings.loopWeight,
        pinnedIndices: flatPins,
      });

      for (const sp of spans) {
        sp.cell.selectedIndices = res.selectedIndices.slice(sp.start, sp.start + sp.len);
      }
    }
  }

  /**
   * Marks every cell in a row with `reserveHeaderSpace = true` whenever ANY cell in that row
   * has a top header sign (volta, coda, segno, D.S./D.C./Fine, or repeat count `×2`),
   * so all chord grids in the row keep identical visual size & baseline alignment.
   */
  private propagateRowHeaderReservation(
    planned: PlannedCell[],
    snapshot: ReadRangeSnapshot,
    settings: PluginSettings
  ): void {
    const rowsWithHeader = new Set<number>();
    const plannedKeys = new Set<string>();

    for (const p of planned) {
      plannedKeys.add(`${p.cell.rowOffset}:${p.cell.colOffset}`);
      if ((p.chords.length > 0 && hasHeaderNotationMarks(p.marks)) || p.reserveHeaderSpace) {
        rowsWithHeader.add(p.cell.rowOffset);
      }
    }

    // Inspect untouched already-converted diagram cells in the same selected rows
    // (or preserve existing `reserveHeaderSpace` when re-converting a single column)
    for (let r = 0; r < snapshot.rowCount; r++) {
      if (rowsWithHeader.has(r)) continue;
      for (let c = 0; c < snapshot.columnCount; c++) {
        const cell = snapshot.cells[r][c];
        if (!cell.existingDiagram) continue;
        const isBeingReconverted = plannedKeys.has(`${r}:${c}`);
        if (isBeingReconverted && snapshot.columnCount > 1) continue;

        if (cell.existingDiagram.reserveHeaderSpace) {
          rowsWithHeader.add(r);
          break;
        }
        const parsed = parseCellText(
          cell.existingDiagram.rawText,
          cell.existingDiagram.notation ?? settings.notation
        );
        if (parsed.chords.length > 0 && hasHeaderNotationMarks(parsed.marks)) {
          rowsWithHeader.add(r);
          break;
        }
      }
    }

    for (const p of planned) {
      if (rowsWithHeader.has(p.cell.rowOffset)) {
        p.reserveHeaderSpace = true;
      }
    }
  }

  private async buildWriteTasks(
    planned: PlannedCell[],
    settings: PluginSettings
  ): Promise<CellWriteTask[]> {
    const tasks: CellWriteTask[] = [];

    for (const p of planned) {
      const items: ChordDiagramItem[] = p.chords.map((chord, idx) => {
        const cands = p.candidatesPerChord[idx];
        const chosenIdx = Math.min(p.selectedIndices[idx] ?? 0, cands.length - 1);
        const repeatBefore = p.marks?.innerRepeats?.[idx];
        const barBefore =
          !repeatBefore && idx > 0 && (p.separators[idx - 1]?.includes("|") ?? false);
        return {
          chord,
          voicing: cands[chosenIdx],
          barBefore,
          repeatBefore,
        };
      });

      const reserveHeader = Boolean(p.reserveHeaderSpace || hasHeaderNotationMarks(p.marks));
      const renderKey = buildRenderCacheKey(
        items,
        settings.renderConfig,
        p.instrument,
        p.marks,
        reserveHeader
      );
      const { svg, width, height, baseCardHeight } = renderCellDiagramsSvgWithMetrics(
        items,
        settings.renderConfig,
        p.instrument,
        p.marks,
        { reserveHeaderSpace: reserveHeader }
      );

      let png = this.cache.get(renderKey);
      if (!png) {
        png = await this.rasterize(svg, width, height, settings.renderConfig.dprScale);
        this.cache.set(renderKey, png);
      }

      const altText = encodeAltText({
        schemaVersion: 1,
        rawText: p.rawText,
        voicingIndices: p.selectedIndices,
        notation: settings.notation,
        optimized: settings.optimizeProgression,
        pinned: p.existingPins,
        instrument: p.instrument,
        reserveHeaderSpace: reserveHeader || undefined,
      });

      tasks.push({
        rowOffset: p.cell.rowOffset,
        colOffset: p.cell.colOffset,
        cellAddress: p.cell.cellAddress,
        rawText: p.rawText,
        altText,
        svg,
        logicalWidth: width,
        logicalHeight: height,
        baseCardHeight,
        png,
        renderKey,
      });
    }

    return tasks;
  }

  /**
   * Core conversion operation on an explicit Excel.Range inside an existing Excel.run context.
   */
  async convertRange(
    context: Excel.RequestContext,
    range: Excel.Range,
    settings: PluginSettings
  ): Promise<ConversionReport> {
    const t0 = performance.now();
    const hitsBefore = this.cache.stats.hits;
    const missesBefore = this.cache.stats.misses;

    const snapshot = await this.readSnapshot(context, range);
    const diagnostics: DiagnosticEntry[] = [];
    const planned: PlannedCell[] = [];

    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const cell = snapshot.cells[r][c];

        if (cell.hasFormula) {
          diagnostics.push({
            cellAddress: cell.cellAddress,
            rawText: String(cell.rawFormula ?? ""),
            reason: "formula",
            message: `Пропущено формулу (${String(cell.rawFormula)})`,
          });
          continue;
        }

        if (!cell.effectiveText.trim()) continue;

        const parsed = parseCellText(cell.effectiveText, settings.notation);
        if (parsed.kind === "invalid") {
          diagnostics.push({
            cellAddress: cell.cellAddress,
            rawText: cell.effectiveText,
            reason: "invalid",
            message: `Нерозпізнаний акорд: ${(parsed.invalidTokens ?? []).join(", ")}`,
          });
          continue;
        }

        if (
          parsed.kind !== "single" &&
          parsed.kind !== "progression" &&
          parsed.kind !== "notation"
        ) {
          continue;
        }

        const candidatesPerChord = parsed.chords.map((ch) =>
          resolveChordVoicings(ch, settings.instrument)
        );
        // Preserve manual pins only if the instrument & tuning did NOT change!
        const keepPins =
          cell.existingDiagram &&
          sameInstrumentConfig(cell.existingDiagram.instrument, settings.instrument)
            ? cell.existingDiagram.pinned
            : undefined;

        planned.push({
          cell,
          rawText: cell.effectiveText,
          chords: parsed.chords,
          separators: parsed.separators,
          marks: parsed.marks,
          instrument: settings.instrument,
          candidatesPerChord,
          existingPins: keepPins,
          selectedIndices: [],
        });
      }
    }

    if (planned.length === 0) {
      return {
        convertedCount: 0,
        adapterId: null,
        adapterLabel: "—",
        diagnostics,
        elapsedMs: Math.round(performance.now() - t0),
        cacheHits: this.cache.stats.hits - hitsBefore,
        cacheMisses: this.cache.stats.misses - missesBefore,
      };
    }

    this.optimizePlannedCells(planned, settings);
    this.propagateRowHeaderReservation(planned, snapshot, settings);
    const tasks = await this.buildWriteTasks(planned, settings);

    const cellBackups: CellBackupEntry[] = planned.map((p) => ({
      rowOffset: p.cell.rowOffset,
      colOffset: p.cell.colOffset,
      cellAddress: p.cell.cellAddress,
      hasFormula: p.cell.hasFormula,
      rawFormula: p.cell.rawFormula,
      rawJsonValue: p.cell.rawJsonValue,
    }));

    const layoutAdj = settings.autoResizeCells
      ? computeLayoutAdjustments(
          tasks,
          snapshot.rowHeights,
          snapshot.columnWidths,
          settings.targetRowHeightPt
        )
      : { rowHeights: new Map<number, number>(), colWidths: new Map<number, number>() };

    const rowHeightBackups: Array<{ absRow: number; height: number }> = [];
    for (const rOff of layoutAdj.rowHeights.keys()) {
      rowHeightBackups.push({
        absRow: snapshot.startRow + rOff,
        height: snapshot.rowHeights[rOff],
      });
    }
    const colWidthBackups: Array<{ absCol: number; width: number }> = [];
    for (const cOff of layoutAdj.colWidths.keys()) {
      colWidthBackups.push({
        absCol: snapshot.startCol + cOff,
        width: snapshot.columnWidths[cOff],
      });
    }

    if (
      settings.autoResizeCells &&
      (layoutAdj.rowHeights.size > 0 || layoutAdj.colWidths.size > 0)
    ) {
      applyLayoutAdjustments(range, layoutAdj);
    }

    const writeResult = await this.router.writeWithPreference(
      settings.outputMode,
      context,
      range.worksheet,
      range,
      tasks
    );

    const rollbackSnap: RollbackSnapshot = {
      id: `conv_${Date.now()}`,
      label: `Сітки (${tasks.length} кл.)`,
      timestamp: Date.now(),
      sheetId: snapshot.sheetId,
      sheetName: snapshot.sheetName,
      startRow: snapshot.startRow,
      startCol: snapshot.startCol,
      cells: cellBackups,
      rowHeights: rowHeightBackups,
      colWidths: colWidthBackups,
      insertedShapeNames: writeResult.insertedShapeNames,
    };
    this.rollback.push(rollbackSnap);

    return {
      convertedCount: writeResult.writtenCount,
      adapterId: writeResult.adapterId,
      adapterLabel: writeResult.adapterLabel,
      diagnostics,
      elapsedMs: Math.round(performance.now() - t0),
      cacheHits: this.cache.stats.hits - hitsBefore,
      cacheMisses: this.cache.stats.misses - missesBefore,
    };
  }

  async convertSelection(settings: PluginSettings): Promise<ConversionReport> {
    return Excel.run(async (context) => {
      const range = context.workbook.getSelectedRange();
      return this.convertRange(context, range, settings);
    });
  }

  /**
   * Reverts embedded chord diagram cells back to their original chord text from `altText`.
   */
  async revertRangeToText(
    context: Excel.RequestContext,
    range: Excel.Range
  ): Promise<RevertReport> {
    const t0 = performance.now();
    const snapshot = await this.readSnapshot(context, range);

    const diagramCells: ReadCellSnapshot[] = [];
    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const cell = snapshot.cells[r][c];
        if (cell.existingDiagram) {
          diagramCells.push(cell);
        }
      }
    }

    if (diagramCells.length === 0) {
      return { revertedCount: 0, elapsedMs: Math.round(performance.now() - t0) };
    }

    const backups: CellBackupEntry[] = diagramCells.map((cell) => ({
      rowOffset: cell.rowOffset,
      colOffset: cell.colOffset,
      cellAddress: cell.cellAddress,
      hasFormula: cell.hasFormula,
      rawFormula: cell.rawFormula,
      rawJsonValue: cell.rawJsonValue,
    }));

    for (const cell of diagramCells) {
      range.getCell(cell.rowOffset, cell.colOffset).values = [[cell.existingDiagram!.rawText]];
    }
    await context.sync();

    this.rollback.push({
      id: `rev_${Date.now()}`,
      label: `Повернення тексту (${diagramCells.length} кл.)`,
      timestamp: Date.now(),
      sheetId: snapshot.sheetId,
      sheetName: snapshot.sheetName,
      startRow: snapshot.startRow,
      startCol: snapshot.startCol,
      cells: backups,
      rowHeights: [],
      colWidths: [],
    });

    return {
      revertedCount: diagramCells.length,
      elapsedMs: Math.round(performance.now() - t0),
    };
  }

  async revertSelectionToText(): Promise<RevertReport> {
    return Excel.run(async (context) => {
      const range = context.workbook.getSelectedRange();
      return this.revertRangeToText(context, range);
    });
  }

  /**
   * Transposes both plain chord text cells AND already-converted embedded diagram cells in-place!
   * Preserves each embedded diagram's own instrument & tuning.
   */
  async transposeRange(
    context: Excel.RequestContext,
    range: Excel.Range,
    semitones: number,
    settings: PluginSettings
  ): Promise<TransposeReport> {
    const t0 = performance.now();
    const snapshot = await this.readSnapshot(context, range);
    const diagnostics: DiagnosticEntry[] = [];

    const textUpdates: Array<{ cell: ReadCellSnapshot; newText: string }> = [];
    const diagramPlanned: PlannedCell[] = [];
    const backups: CellBackupEntry[] = [];

    for (let r = 0; r < snapshot.rowCount; r++) {
      for (let c = 0; c < snapshot.columnCount; c++) {
        const cell = snapshot.cells[r][c];
        if (cell.hasFormula) {
          diagnostics.push({
            cellAddress: cell.cellAddress,
            rawText: String(cell.rawFormula ?? ""),
            reason: "formula",
            message: `Пропущено формулу при транспонуванні`,
          });
          continue;
        }
        if (!cell.effectiveText.trim()) continue;

        const notation = cell.existingDiagram?.notation ?? settings.notation;
        const parsedOriginal = parseCellText(cell.effectiveText, notation);
        if (parsedOriginal.kind !== "single" && parsedOriginal.kind !== "progression") {
          continue;
        }

        const newText = transposeCellText(cell.effectiveText, semitones, {
          preferFlats: settings.preferFlatsOnTranspose,
          notation,
        });

        backups.push({
          rowOffset: cell.rowOffset,
          colOffset: cell.colOffset,
          cellAddress: cell.cellAddress,
          hasFormula: cell.hasFormula,
          rawFormula: cell.rawFormula,
          rawJsonValue: cell.rawJsonValue,
        });

        if (cell.existingDiagram) {
          const cellInstrument = cell.existingDiagram.instrument ?? settings.instrument;
          const parsedNew = parseCellText(newText, notation);
          if (parsedNew.kind === "single" || parsedNew.kind === "progression") {
            diagramPlanned.push({
              cell,
              rawText: newText,
              chords: parsedNew.chords,
              separators: parsedNew.separators,
              marks: parsedNew.marks,
              reserveHeaderSpace: cell.existingDiagram.reserveHeaderSpace,
              instrument: cellInstrument,
              candidatesPerChord: parsedNew.chords.map((ch) =>
                resolveChordVoicings(ch, cellInstrument)
              ),
              existingPins: undefined,
              selectedIndices: [],
            });
          }
        } else {
          textUpdates.push({ cell, newText });
        }
      }
    }

    if (textUpdates.length === 0 && diagramPlanned.length === 0) {
      return {
        transposedTextCount: 0,
        transposedDiagramCount: 0,
        diagnostics,
        elapsedMs: Math.round(performance.now() - t0),
      };
    }

    if (textUpdates.length > 0) {
      for (const u of textUpdates) {
        range.getCell(u.cell.rowOffset, u.cell.colOffset).values = [[u.newText]];
      }
      await context.sync();
    }

    let insertedShapeNames: string[] | undefined;
    if (diagramPlanned.length > 0) {
      this.optimizePlannedCells(diagramPlanned, settings);
      this.propagateRowHeaderReservation(diagramPlanned, snapshot, settings);
      const tasks = await this.buildWriteTasks(diagramPlanned, settings);
      const res = await this.router.writeWithPreference(
        settings.outputMode,
        context,
        range.worksheet,
        range,
        tasks
      );
      insertedShapeNames = res.insertedShapeNames;
    }

    const sign = semitones > 0 ? `+${semitones}` : `${semitones}`;
    this.rollback.push({
      id: `tr_${Date.now()}`,
      label: `Транспонування ${sign} (${textUpdates.length + diagramPlanned.length} кл.)`,
      timestamp: Date.now(),
      sheetId: snapshot.sheetId,
      sheetName: snapshot.sheetName,
      startRow: snapshot.startRow,
      startCol: snapshot.startCol,
      cells: backups,
      rowHeights: [],
      colWidths: [],
      insertedShapeNames,
    });

    return {
      transposedTextCount: textUpdates.length,
      transposedDiagramCount: diagramPlanned.length,
      diagnostics,
      elapsedMs: Math.round(performance.now() - t0),
    };
  }

  async transposeSelection(
    semitones: number,
    settings: PluginSettings
  ): Promise<TransposeReport> {
    return Excel.run(async (context) => {
      const range = context.workbook.getSelectedRange();
      return this.transposeRange(context, range, semitones, settings);
    });
  }

  /**
   * Reads the top-left cell of the current selection for the Live Selection Inspector.
   */
  async inspectActiveCell(settings: PluginSettings): Promise<ActiveCellInspection> {
    return Excel.run(async (context) => {
      const cellRange = context.workbook.getSelectedRange().getCell(0, 0);
      const snapshot = await this.readSnapshot(context, cellRange);
      const cell = snapshot.cells[0][0];

      const effectiveInstrument =
        cell.existingDiagram?.instrument ?? settings.instrument;

      if (cell.hasFormula || !cell.effectiveText.trim()) {
        return {
          sheetName: snapshot.sheetName,
          cellAddress: cell.cellAddress,
          isDiagram: Boolean(cell.existingDiagram),
          hasFormula: cell.hasFormula,
          rawText: cell.effectiveText,
          instrument: effectiveInstrument,
          chords: [],
          combinedSvg: null,
        };
      }

      const notation = cell.existingDiagram?.notation ?? settings.notation;
      const parsed = parseCellText(cell.effectiveText, notation);
      if (
        parsed.kind !== "single" &&
        parsed.kind !== "progression" &&
        parsed.kind !== "notation"
      ) {
        return {
          sheetName: snapshot.sheetName,
          cellAddress: cell.cellAddress,
          isDiagram: Boolean(cell.existingDiagram),
          hasFormula: false,
          rawText: cell.effectiveText,
          instrument: effectiveInstrument,
          chords: [],
          combinedSvg: null,
        };
      }

      if (parsed.kind === "notation") {
        const { svg } = renderCellDiagramsSvgWithMetrics(
          [],
          settings.renderConfig,
          effectiveInstrument,
          parsed.marks
        );
        return {
          sheetName: snapshot.sheetName,
          cellAddress: cell.cellAddress,
          isDiagram: Boolean(cell.existingDiagram),
          hasFormula: false,
          rawText: cell.effectiveText,
          instrument: effectiveInstrument,
          chords: [],
          marks: parsed.marks,
          separators: [],
          combinedSvg: svg,
        };
      }

      const candidatesPerChord = parsed.chords.map((ch) =>
        resolveChordVoicings(ch, effectiveInstrument)
      );
      let selectedIndices: number[];
      if (
        cell.existingDiagram &&
        cell.existingDiagram.voicingIndices.length === parsed.chords.length
      ) {
        selectedIndices = cell.existingDiagram.voicingIndices.map((v, i) =>
          Math.min(v, candidatesPerChord[i].length - 1)
        );
      } else {
        const opt = optimizeProgression(candidatesPerChord, {
          enabled: settings.optimizeProgression,
          loopWeight: settings.loopWeight,
          pinnedIndices: cell.existingDiagram?.pinned,
        });
        selectedIndices = opt.selectedIndices;
      }

      const items: ChordDiagramItem[] = parsed.chords.map((chord, idx) => {
        const repeatBefore = parsed.marks?.innerRepeats?.[idx];
        return {
          chord,
          voicing: candidatesPerChord[idx][selectedIndices[idx]],
          barBefore: !repeatBefore && idx > 0 && (parsed.separators[idx - 1]?.includes("|") ?? false),
          repeatBefore,
        };
      });

      const { svg } = renderCellDiagramsSvgWithMetrics(
        items,
        settings.renderConfig,
        effectiveInstrument,
        parsed.marks
      );

      return {
        sheetName: snapshot.sheetName,
        cellAddress: cell.cellAddress,
        isDiagram: Boolean(cell.existingDiagram),
        hasFormula: false,
        rawText: cell.effectiveText,
        instrument: effectiveInstrument,
        chords: parsed.chords.map((chord, idx) => ({
          chord,
          candidates: candidatesPerChord[idx],
          selectedVoicingIndex: selectedIndices[idx],
          isPinned: cell.existingDiagram?.pinned?.[idx] !== undefined,
        })),
        marks: parsed.marks,
        separators: parsed.separators,
        combinedSvg: svg,
      };
    });
  }

  /**
   * Pins specific chord voicings inside the active cell and writes the updated diagram in-place.
   */
  async applyActiveCellVoicings(
    selectedIndices: number[],
    pinned: Record<number, number>,
    settings: PluginSettings,
    instrumentOverride?: ActiveInstrumentConfig
  ): Promise<ConversionReport> {
    return Excel.run(async (context) => {
      const t0 = performance.now();
      const hitsBefore = this.cache.stats.hits;
      const missesBefore = this.cache.stats.misses;

      const cellRange = context.workbook.getSelectedRange().getCell(0, 0);
      const snapshot = await this.readSnapshot(context, cellRange);
      const cell = snapshot.cells[0][0];

      const effectiveInstrument = instrumentOverride ?? settings.instrument;
      const parsed = parseCellText(cell.effectiveText, settings.notation);
      if (parsed.kind !== "single" && parsed.kind !== "progression") {
        throw new Error("Активна клітинка не містить розпізнаних акордів.");
      }

      const candidatesPerChord = parsed.chords.map((ch) =>
        resolveChordVoicings(ch, effectiveInstrument)
      );
      const planned: PlannedCell = {
        cell,
        rawText: cell.effectiveText,
        chords: parsed.chords,
        separators: parsed.separators,
        marks: parsed.marks,
        reserveHeaderSpace:
          cell.existingDiagram?.reserveHeaderSpace || hasHeaderNotationMarks(parsed.marks),
        instrument: effectiveInstrument,
        candidatesPerChord,
        existingPins: Object.keys(pinned).length > 0 ? pinned : undefined,
        selectedIndices: selectedIndices.map((idx, i) =>
          Math.max(0, Math.min(idx, candidatesPerChord[i].length - 1))
        ),
      };

      const tasks = await this.buildWriteTasks([planned], settings);

      const layoutAdj = settings.autoResizeCells
        ? computeLayoutAdjustments(
            tasks,
            snapshot.rowHeights,
            snapshot.columnWidths,
            settings.targetRowHeightPt
          )
        : { rowHeights: new Map<number, number>(), colWidths: new Map<number, number>() };

      if (
        settings.autoResizeCells &&
        (layoutAdj.rowHeights.size > 0 || layoutAdj.colWidths.size > 0)
      ) {
        applyLayoutAdjustments(cellRange, layoutAdj);
      }

      const writeResult = await this.router.writeWithPreference(
        settings.outputMode,
        context,
        cellRange.worksheet,
        cellRange,
        tasks
      );

      this.rollback.push({
        id: `pin_${Date.now()}`,
        label: `Аплікатура (${cell.cellAddress})`,
        timestamp: Date.now(),
        sheetId: snapshot.sheetId,
        sheetName: snapshot.sheetName,
        startRow: snapshot.startRow,
        startCol: snapshot.startCol,
        cells: [
          {
            rowOffset: 0,
            colOffset: 0,
            cellAddress: cell.cellAddress,
            hasFormula: cell.hasFormula,
            rawFormula: cell.rawFormula,
            rawJsonValue: cell.rawJsonValue,
          },
        ],
        rowHeights: layoutAdj.rowHeights.has(0)
          ? [{ absRow: snapshot.startRow, height: snapshot.rowHeights[0] }]
          : [],
        colWidths: layoutAdj.colWidths.has(0)
          ? [{ absCol: snapshot.startCol, width: snapshot.columnWidths[0] }]
          : [],
        insertedShapeNames: writeResult.insertedShapeNames,
      });

      return {
        convertedCount: writeResult.writtenCount,
        adapterId: writeResult.adapterId,
        adapterLabel: writeResult.adapterLabel,
        diagnostics: [],
        elapsedMs: Math.round(performance.now() - t0),
        cacheHits: this.cache.stats.hits - hitsBefore,
        cacheMisses: this.cache.stats.misses - missesBefore,
      };
    });
  }

  async undoLast(): Promise<RollbackSnapshot | null> {
    return Excel.run(async (context) => this.rollback.undoLast(context));
  }

  async selectCell(cellAddress: string): Promise<void> {
    await Excel.run(async (context) => {
      const sheet = context.workbook.worksheets.getActiveWorksheet();
      sheet.getRange(cellAddress).select();
      await context.sync();
    });
  }
}
