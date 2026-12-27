import {
  DEFAULT_INSTRUMENT_CONFIG,
  extractCellNotationMarks,
  hasNotationMarks,
  normalizeCellInput,
  optimizeProgression,
  parseCellText,
  parseChordSymbol,
  resolveChordVoicings,
  type ActiveInstrumentConfig,
  type CellNotationMarks,
  type ChordSymbol,
  type ChordVoicing,
  type NavMarkKind,
  type NotationSystem,
} from "../chords";
import {
  formatCellAddress,
  type ReadCellSnapshot,
  type ReadRangeSnapshot,
} from "../excel/rangeReader";
import type { PluginSettings } from "../excel/settingsStore";
import { getActiveReadingDirection } from "../i18n";
import type { ScoreChordSlot, ScoreMeasure } from "./types";

const REST_TOKEN_RE = /^(?:N\.?C\.?|no[\s-]*chord|rest|пауза|тиша)$/i;
const SIMILE_TOKEN_RE = /^(?:%|𝄎|\/\/)$/;

function isRestToken(tok: string): boolean {
  return REST_TOKEN_RE.test(tok.trim());
}

function isSimileToken(tok: string): boolean {
  return SIMILE_TOKEN_RE.test(tok.trim());
}

/**
 * Checks whether an ignored cell looks like a meaningful section heading (e.g. "ВСТУП", "КУПЛЕТ 1", "Chorus")
 * rather than a pure number or blank string.
 */
function looksLikeSectionHeading(raw: string): boolean {
  const cleaned = normalizeCellInput(raw);
  if (!cleaned || cleaned.length > 42) return false;
  if (/^[\d.,:\s%+-]+$/.test(cleaned)) return false;
  return /[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(cleaned);
}

function mergeNavList(a?: NavMarkKind[], b?: NavMarkKind[]): NavMarkKind[] | undefined {
  const merged = [...(a ?? []), ...(b ?? [])];
  if (merged.length === 0) return undefined;
  return Array.from(new Set(merged));
}

function mergeLeadingMarks(
  pending: CellNotationMarks | undefined,
  target: CellNotationMarks | undefined
): CellNotationMarks | undefined {
  if (!pending) return target;
  const out: CellNotationMarks = { ...(target ?? {}) };
  if (pending.repeatStart) out.repeatStart = true;
  if (pending.volta && !out.volta) out.volta = pending.volta;
  out.leadingMarks = mergeNavList(pending.leadingMarks, out.leadingMarks);
  return hasNotationMarks(out) ? out : undefined;
}

function mergeTrailingMarks(
  target: CellNotationMarks | undefined,
  trailing: CellNotationMarks | undefined
): CellNotationMarks | undefined {
  if (!trailing) return target;
  const out: CellNotationMarks = { ...(target ?? {}) };
  if (trailing.repeatEnd) out.repeatEnd = true;
  if (trailing.repeatCount && trailing.repeatCount >= 2) {
    out.repeatCount = trailing.repeatCount;
  }
  out.trailingMarks = mergeNavList(out.trailingMarks, trailing.trailingMarks);
  return hasNotationMarks(out) ? out : undefined;
}

function isTrailingOnlyNav(kind: NavMarkKind): boolean {
  return (
    kind === "to_coda" ||
    kind === "ds" ||
    kind === "ds_al_coda" ||
    kind === "ds_al_fine" ||
    kind === "dc" ||
    kind === "dc_al_coda" ||
    kind === "dc_al_fine" ||
    kind === "fine"
  );
}

/**
 * Splits a cell with mixed chords and `N.C.` tokens (e.g. `Am N.C.`, `C | N.C. | G`)
 * when standard `parseCellText` rejected it because of `N.C.`.
 */
function parseMixedChordAndRestCell(
  rawText: string,
  notation: NotationSystem
): {
  tokens: Array<{ kind: "chord"; chord: ChordSymbol } | { kind: "rest"; label: string }>;
  marks?: CellNotationMarks;
} | null {
  const cleaned = normalizeCellInput(rawText);
  if (!cleaned) return null;
  const extracted = extractCellNotationMarks(cleaned);
  if (!extracted.coreText) return null;

  // Check single simile `%`
  if (isSimileToken(extracted.coreText)) return null;

  // Split by whitespace, barlines, arrows, commas
  const compact = extracted.coreText.replace(/\s+(\[[^\]]+\])/g, "$1");
  const rawParts = compact
    .split(/(?:\s*(?:\||,|;|→|->|\s-\s)\s*|\s+)/g)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawParts.length === 0) return null;

  const result: Array<{ kind: "chord"; chord: ChordSymbol } | { kind: "rest"; label: string }> = [];
  let hasRest = false;

  for (const tok of rawParts) {
    if (isRestToken(tok)) {
      hasRest = true;
      result.push({ kind: "rest", label: "N.C." });
    } else {
      const parsed = parseChordSymbol(tok, notation);
      if (!parsed) return null;
      result.push({ kind: "chord", chord: parsed });
    }
  }

  if (!hasRest) return null;
  return {
    tokens: result,
    marks: extracted.hasAnyMark ? extracted.marks : undefined,
  };
}

interface PendingUnresolvedMeasure {
  measure: ScoreMeasure;
  useThumb: boolean;
  /** Non-null when coming from an already converted Excel diagram with stored voicingIndices */
  storedVoicingIndices: number[] | null;
  storedPins?: Record<number, number>;
}

/**
 * Extracts musical measures (`1 cell = 1 measure`) from an Excel `ReadRangeSnapshot`.
 * - Converted diagram cells preserve their EXACT stored voicing, instrument, and tuning.
 * - Plain text chord cells resolve voicings with Viterbi optimization using current settings.
 * - Supports `N.C.` (rest bar or mixed rest slot), `%` / `𝄎` (simile bar repeat),
 *   standalone form mark cells (`Coda`, `|:`, `:| x2`, `D.S. al Coda`), and section headings.
 */
export function extractScoreFromSnapshot(
  snapshot: ReadRangeSnapshot,
  settings: PluginSettings
): ScoreMeasure[] {
  const readingDir = settings.readingDirection ?? getActiveReadingDirection();
  const orderedCells: ReadCellSnapshot[] = [];

  for (let r = 0; r < snapshot.rowCount; r++) {
    if (readingDir === "rtl") {
      for (let c = snapshot.columnCount - 1; c >= 0; c--) {
        orderedCells.push(snapshot.cells[r][c]);
      }
    } else {
      for (let c = 0; c < snapshot.columnCount; c++) {
        orderedCells.push(snapshot.cells[r][c]);
      }
    }
  }

  const pendingMeasures: PendingUnresolvedMeasure[] = [];
  let pendingLeadingMarks: CellNotationMarks | undefined;
  let pendingSectionTitle: string | undefined;

  const applyPendingTo = (m: ScoreMeasure) => {
    if (pendingLeadingMarks) {
      m.marks = mergeLeadingMarks(pendingLeadingMarks, m.marks);
      pendingLeadingMarks = undefined;
    }
    if (pendingSectionTitle) {
      m.sectionTitle = pendingSectionTitle;
      pendingSectionTitle = undefined;
    }
  };

  for (const cell of orderedCells) {
    if (cell.hasFormula) continue;
    const text = cell.effectiveText?.trim() ?? "";
    if (!text) continue;

    const existing = cell.existingDiagram;
    const cellNotation: NotationSystem = existing?.notation ?? settings.notation;
    const cellInstrument: ActiveInstrumentConfig = existing
      ? existing.instrument
        ? {
            instrumentId: existing.instrument.instrumentId,
            tuningId: existing.instrument.tuningId,
            tuningMidi: [...existing.instrument.tuningMidi],
          }
        : {
            ...DEFAULT_INSTRUMENT_CONFIG,
            tuningMidi: [...DEFAULT_INSTRUMENT_CONFIG.tuningMidi],
          }
      : {
          instrumentId: settings.instrument.instrumentId,
          tuningId: settings.instrument.tuningId,
          tuningMidi: [...settings.instrument.tuningMidi],
        };
    const cellUseThumb = existing?.useThumb ?? settings.useThumbOnSixthString;

    const parsed = parseCellText(text, cellNotation);

    // 1. Standalone musical notation cell (`Coda`, `|:`, `:| x2`, `D.S. al Coda`, `:|:` etc.)
    if (parsed.kind === "notation" && parsed.marks) {
      const m = parsed.marks;
      const prevMeasure = pendingMeasures[pendingMeasures.length - 1]?.measure;

      // Split trailing parts (repeatEnd, D.S./D.C./To Coda/Fine) -> attach to previous measure
      const trailingChunk: CellNotationMarks = {};
      if (m.repeatEnd) trailingChunk.repeatEnd = true;
      if (m.repeatCount) trailingChunk.repeatCount = m.repeatCount;

      const leadingChunk: CellNotationMarks = {};
      if (m.repeatStart) leadingChunk.repeatStart = true;
      if (m.volta) leadingChunk.volta = m.volta;

      for (const nav of [...(m.leadingMarks ?? []), ...(m.trailingMarks ?? [])]) {
        if (isTrailingOnlyNav(nav)) {
          trailingChunk.trailingMarks = mergeNavList(trailingChunk.trailingMarks, [nav]);
        } else {
          leadingChunk.leadingMarks = mergeNavList(leadingChunk.leadingMarks, [nav]);
        }
      }

      if (prevMeasure && hasNotationMarks(trailingChunk)) {
        prevMeasure.marks = mergeTrailingMarks(prevMeasure.marks, trailingChunk);
      }
      if (hasNotationMarks(leadingChunk)) {
        pendingLeadingMarks = mergeLeadingMarks(pendingLeadingMarks, leadingChunk);
      }
      continue;
    }

    // 2. Normal single chord or multi-chord progression cell
    if (parsed.kind === "single" || parsed.kind === "progression") {
      const slots: ScoreChordSlot[] = parsed.chords.map((chord, idx) => ({
        kind: "chord",
        chord,
        label: chord.displayName,
        slotIndex: idx,
      }));

      const measure: ScoreMeasure = {
        id: `${snapshot.sheetId}!${cell.cellAddress}`,
        sheetId: snapshot.sheetId,
        sheetName: snapshot.sheetName,
        cellAddress: cell.cellAddress,
        rowOffset: cell.rowOffset,
        colOffset: cell.colOffset,
        rawText: text,
        instrument: cellInstrument,
        slots,
        marks: parsed.marks ? { ...parsed.marks } : undefined,
      };
      applyPendingTo(measure);

      pendingMeasures.push({
        measure,
        useThumb: cellUseThumb,
        storedVoicingIndices: existing ? [...existing.voicingIndices] : null,
        storedPins: existing?.pinned,
      });
      continue;
    }

    // 3. Special audio-aware cells: `%` (repeat previous bar) or `N.C.` (rest bar / mixed chord+rest)
    const extractedMarks = extractCellNotationMarks(normalizeCellInput(text));

    // 3a. Simile `%` / `𝄎` — repeats the immediately preceding musical measure
    if (isSimileToken(extractedMarks.coreText)) {
      const prev = pendingMeasures[pendingMeasures.length - 1];
      if (prev) {
        const clonedSlots: ScoreChordSlot[] = prev.measure.slots.map((s) => ({
          ...s,
        }));
        const measure: ScoreMeasure = {
          id: `${snapshot.sheetId}!${cell.cellAddress}`,
          sheetId: snapshot.sheetId,
          sheetName: snapshot.sheetName,
          cellAddress: cell.cellAddress,
          rowOffset: cell.rowOffset,
          colOffset: cell.colOffset,
          rawText: text,
          instrument: {
            instrumentId: prev.measure.instrument.instrumentId,
            tuningId: prev.measure.instrument.tuningId,
            tuningMidi: [...prev.measure.instrument.tuningMidi],
          },
          slots: clonedSlots,
          marks: extractedMarks.hasAnyMark ? { ...extractedMarks.marks } : undefined,
          isSimile: true,
        };
        applyPendingTo(measure);
        pendingMeasures.push({
          measure,
          useThumb: prev.useThumb,
          storedVoicingIndices: prev.storedVoicingIndices ? [...prev.storedVoicingIndices] : null,
          storedPins: prev.storedPins ? { ...prev.storedPins } : undefined,
        });
      }
      continue;
    }

    // 3b. Pure `N.C.` rest measure or mixed chord + `N.C.` measure (e.g. `Am N.C.`)
    const mixedRest = parseMixedChordAndRestCell(text, cellNotation);
    if (mixedRest) {
      const slots: ScoreChordSlot[] = mixedRest.tokens.map((tok, idx) =>
        tok.kind === "rest"
          ? { kind: "rest", label: tok.label, slotIndex: idx }
          : { kind: "chord", chord: tok.chord, label: tok.chord.displayName, slotIndex: idx }
      );
      const measure: ScoreMeasure = {
        id: `${snapshot.sheetId}!${cell.cellAddress}`,
        sheetId: snapshot.sheetId,
        sheetName: snapshot.sheetName,
        cellAddress: cell.cellAddress,
        rowOffset: cell.rowOffset,
        colOffset: cell.colOffset,
        rawText: text,
        instrument: cellInstrument,
        slots,
        marks: mixedRest.marks ? { ...mixedRest.marks } : undefined,
      };
      applyPendingTo(measure);
      pendingMeasures.push({
        measure,
        useThumb: cellUseThumb,
        storedVoicingIndices: null,
      });
      continue;
    }

    // 4. Section heading text (e.g., "ВСТУП", "КУПЛЕТИ", "ПРИСПІВ")
    if (parsed.kind === "ignored" && looksLikeSectionHeading(text)) {
      pendingSectionTitle = normalizeCellInput(text).replace(/:$/, "").trim();
    }
  }

  // Resolve exact voicings for all chord slots:
  // - Diagrams with storedVoicingIndices use their exact saved voicing index.
  // - Plain text cells optimize transitions across the selection with Viterbi (matching Page 1).
  const textChordRefs: Array<{
    slot: ScoreChordSlot;
    candidates: ChordVoicing[];
    groupKey: string;
  }> = [];

  for (const item of pendingMeasures) {
    let chordCounter = 0;
    for (const slot of item.measure.slots) {
      if (slot.kind !== "chord" || !slot.chord) continue;
      const candidates = resolveChordVoicings(slot.chord, item.measure.instrument, {
        useThumbOnSixthString: item.useThumb,
      });
      if (candidates.length === 0) continue;

      if (item.storedVoicingIndices !== null) {
        const storedIdx = item.storedVoicingIndices[chordCounter] ?? 0;
        slot.voicing = candidates[Math.max(0, Math.min(candidates.length - 1, storedIdx))];
      } else {
        const groupKey = `${item.measure.instrument.instrumentId}:${item.measure.instrument.tuningMidi.join(",")}:${item.useThumb ? 1 : 0}`;
        textChordRefs.push({ slot, candidates, groupKey });
      }
      chordCounter++;
    }
  }

  // Run Viterbi per instrument group on plain-text chords
  const grouped = new Map<string, typeof textChordRefs>();
  for (const ref of textChordRefs) {
    const list = grouped.get(ref.groupKey) ?? [];
    list.push(ref);
    grouped.set(ref.groupKey, list);
  }
  for (const group of grouped.values()) {
    const opt = optimizeProgression(
      group.map((g) => g.candidates),
      {
        enabled: settings.optimizeProgression,
        loopWeight: settings.loopWeight,
      }
    );
    for (let i = 0; i < group.length; i++) {
      const idx = opt.selectedIndices[i] ?? 0;
      group[i].slot.voicing = group[i].candidates[idx] ?? group[i].candidates[0];
    }
  }

  return pendingMeasures.map((p) => p.measure);
}

/**
 * Convenience helper for browser preview mode & unit tests: builds a synthetic `ReadRangeSnapshot`
 * from a 2D string grid and runs `extractScoreFromSnapshot`.
 */
export function extractScoreFromTextGrid(
  rows: string[][],
  settings: PluginSettings,
  sheetId = "demo",
  sheetName = "Demo"
): ScoreMeasure[] {
  const rowCount = rows.length;
  const columnCount = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const cells: ReadCellSnapshot[][] = [];

  for (let r = 0; r < rowCount; r++) {
    const rowCells: ReadCellSnapshot[] = [];
    for (let c = 0; c < columnCount; c++) {
      const val = rows[r]?.[c] ?? "";
      rowCells.push({
        rowOffset: r,
        colOffset: c,
        absRow: r,
        absCol: c,
        cellAddress: formatCellAddress(r, c),
        rawValue: val,
        rawFormula: val,
        rawJsonValue: val,
        hasFormula: false,
        isLocalImage: false,
        existingDiagram: null,
        effectiveText: val,
      });
    }
    cells.push(rowCells);
  }

  const snapshot: ReadRangeSnapshot = {
    sheetId,
    sheetName,
    rangeAddress: `${sheetName}!A1:${formatCellAddress(Math.max(0, rowCount - 1), Math.max(0, columnCount - 1))}`,
    startRow: 0,
    startCol: 0,
    rowCount,
    columnCount,
    cells,
    rowHeights: new Array(rowCount).fill(78),
    columnWidths: new Array(columnCount).fill(110),
  };

  return extractScoreFromSnapshot(snapshot, settings);
}
