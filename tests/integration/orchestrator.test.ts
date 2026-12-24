import { describe, expect, it } from "vitest";
import { ConversionOrchestrator } from "../../src/app/conversionOrchestrator";
import type { RasterizedPng } from "../../src/chords/renderer/pngRasterizer";
import type {
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "../../src/excel/adapters/outputAdapter";
import { OutputAdapterRouter } from "../../src/excel/adapters/outputRouter";
import { decodeAltText, encodeAltText } from "../../src/excel/altTextCodec";
import {
  formatCellAddress,
  type ReadCellSnapshot,
  type ReadRangeSnapshot,
} from "../../src/excel/rangeReader";
import { DEFAULT_PLUGIN_SETTINGS } from "../../src/excel/settingsStore";

const fakeRasterizer = async (
  svg: string,
  w: number,
  h: number,
  dpr: number
): Promise<RasterizedPng> => ({
  base64: Buffer.from(svg).toString("base64").slice(0, 32),
  bytes: new Uint8Array([137, 80, 78, 71]),
  width: w * dpr,
  height: h * dpr,
});

function makeCell(
  r: number,
  c: number,
  opts: Partial<ReadCellSnapshot> = {}
): ReadCellSnapshot {
  return {
    rowOffset: r,
    colOffset: c,
    absRow: r,
    absCol: c,
    cellAddress: formatCellAddress(r, c),
    rawValue: opts.effectiveText ?? "",
    rawFormula: opts.rawFormula ?? opts.effectiveText ?? "",
    rawJsonValue: opts.rawJsonValue ?? { type: "String", basicValue: opts.effectiveText ?? "" },
    hasFormula: opts.hasFormula ?? false,
    isLocalImage: opts.isLocalImage ?? false,
    existingDiagram: opts.existingDiagram ?? null,
    effectiveText: opts.effectiveText ?? "",
  };
}

function makeFakeRange() {
  const writtenValues = new Map<string, unknown>();
  const rowHeights = new Map<number, number>();
  const colWidths = new Map<number, number>();

  const range = {
    worksheet: { id: "{SHEET-1}", name: "Sheet1" },
    getCell(r: number, c: number) {
      return {
        set values(v: unknown[][]) {
          writtenValues.set(`${r},${c}`, v[0][0]);
        },
      };
    },
    getRow(r: number) {
      return {
        format: {
          set rowHeight(h: number) {
            rowHeights.set(r, h);
          },
        },
      };
    },
    getColumn(c: number) {
      return {
        format: {
          set columnWidth(w: number) {
            colWidths.set(c, w);
          },
        },
      };
    },
  };

  const context = {
    sync: async () => {},
  };

  return {
    context: context as unknown as Excel.RequestContext,
    range: range as unknown as Excel.Range,
    writtenValues,
    rowHeights,
    colWidths,
  };
}

describe("ConversionOrchestrator integration", () => {
  it("optimizes chords across cells in a row (bridging empty spacers), skips formulas, and reports typos", async () => {
    const capturedTasks: CellWriteTask[] = [];
    const spyAdapter: IExcelOutputAdapter = {
      id: "local_image",
      label: "Mock LocalImage",
      async writeCells(_ctx, _sheet, _range, tasks): Promise<WriteAdapterResult> {
        capturedTasks.push(...tasks);
        return { adapterId: "local_image", adapterLabel: "Mock LocalImage", writtenCount: tasks.length };
      },
    };

    // Row 0: A1 = Am (already diagram pinned to voicing 1 = 5th fret barre), B1 = empty spacer, C1 = Dm, D1 = E7
    // Row 1: A2 = formula, B2 = typo "Am99", C2 = Ukrainian heading "Приспів:", D2 = empty
    const am5Meta = {
      schemaVersion: 1 as const,
      rawText: "Am",
      voicingIndices: [1],
      notation: "intl" as const,
      optimized: true,
      pinned: { 0: 1 },
    };

    const snapshot: ReadRangeSnapshot = {
      sheetId: "{SHEET-1}",
      sheetName: "Sheet1",
      rangeAddress: "Sheet1!A1:D2",
      startRow: 0,
      startCol: 0,
      rowCount: 2,
      columnCount: 4,
      rowHeights: [15, 15],
      columnWidths: [48, 48, 48, 48],
      cells: [
        [
          makeCell(0, 0, {
            effectiveText: "Am",
            isLocalImage: true,
            existingDiagram: am5Meta,
            rawJsonValue: { type: "LocalImage", altText: encodeAltText(am5Meta) },
          }),
          makeCell(0, 1, { effectiveText: "" }),
          makeCell(0, 2, { effectiveText: "Dm" }),
          makeCell(0, 3, { effectiveText: "E7" }),
        ],
        [
          makeCell(1, 0, {
            effectiveText: "Am",
            hasFormula: true,
            rawFormula: '=IF(1=1,"Am","Em")',
          }),
          makeCell(1, 1, { effectiveText: "Am99" }),
          makeCell(1, 2, { effectiveText: "Приспів:" }),
          makeCell(1, 3, { effectiveText: "" }),
        ],
      ],
    };

    const orch = new ConversionOrchestrator({
      router: new OutputAdapterRouter({ local_image: spyAdapter }),
      rasterize: fakeRasterizer,
      readSnapshot: async () => snapshot,
    });

    const { context, range, rowHeights } = makeFakeRange();
    const report = await orch.convertRange(context, range, DEFAULT_PLUGIN_SETTINGS);

    expect(report.convertedCount).toBe(3); // A1, C1, D1
    expect(report.adapterId).toBe("local_image");
    expect(report.diagnostics).toHaveLength(2);
    expect(report.diagnostics.map((d) => d.reason)).toEqual(["formula", "invalid"]);

    // Verify cross-cell Viterbi pulled Dm (C1) to 5th-fret barre (svg contains "5fr") around pinned Am(5)!
    const dmTask = capturedTasks.find((t) => t.cellAddress === "C1")!;
    expect(dmTask).toBeDefined();
    expect(dmTask.svg).toContain("5fr");

    // Verify altText metadata encoded cleanly & Undo snapshot recorded
    const decodedDm = decodeAltText(dmTask.altText);
    expect(decodedDm?.rawText).toBe("Dm");
    expect(orch.rollback.size).toBe(1);
    expect(rowHeights.get(0)).toBeGreaterThanOrEqual(78);
  });

  it("reverts embedded diagrams back to original text and transposes diagrams in-place", async () => {
    const writtenTasks: CellWriteTask[] = [];
    const spyAdapter: IExcelOutputAdapter = {
      id: "local_image",
      label: "Mock LocalImage",
      async writeCells(_ctx, _sheet, _range, tasks): Promise<WriteAdapterResult> {
        writtenTasks.push(...tasks);
        return { adapterId: "local_image", adapterLabel: "Mock LocalImage", writtenCount: tasks.length };
      },
    };

    const progMeta = {
      schemaVersion: 1 as const,
      rawText: "| Am | F | C | G |",
      voicingIndices: [0, 0, 0, 0],
      notation: "intl" as const,
      optimized: true,
    };

    const snapshot: ReadRangeSnapshot = {
      sheetId: "{SHEET-1}",
      sheetName: "Sheet1",
      rangeAddress: "Sheet1!A1:B1",
      startRow: 0,
      startCol: 0,
      rowCount: 1,
      columnCount: 2,
      rowHeights: [80],
      columnWidths: [200, 60],
      cells: [
        [
          makeCell(0, 0, {
            effectiveText: progMeta.rawText,
            isLocalImage: true,
            existingDiagram: progMeta,
          }),
          makeCell(0, 1, {
            effectiveText: "Dm",
          }),
        ],
      ],
    };

    const orch = new ConversionOrchestrator({
      router: new OutputAdapterRouter({ local_image: spyAdapter }),
      rasterize: fakeRasterizer,
      readSnapshot: async () => snapshot,
    });

    // 1. Revert to text
    const fake1 = makeFakeRange();
    const rev = await orch.revertRangeToText(fake1.context, fake1.range);
    expect(rev.revertedCount).toBe(1);
    expect(fake1.writtenValues.get("0,0")).toBe("| Am | F | C | G |");

    // 2. Transpose +2 semitones: A1 (diagram) re-renders as "| Bm | G | D | A |", B1 (text) becomes "Em"
    const fake2 = makeFakeRange();
    const tr = await orch.transposeRange(fake2.context, fake2.range, 2, DEFAULT_PLUGIN_SETTINGS);
    expect(tr.transposedTextCount).toBe(1);
    expect(tr.transposedDiagramCount).toBe(1);
    expect(fake2.writtenValues.get("0,1")).toBe("Em");

    expect(writtenTasks).toHaveLength(1);
    expect(decodeAltText(writtenTasks[0].altText)?.rawText).toBe("| Bm | G | D | A |");
    expect(writtenTasks[0].svg).toContain(">Bm</text>");
    expect(writtenTasks[0].svg).toContain(">D</text>");
  });

  it("extends plain chord cells in sign-rows upward with transparent header space and scales row height proportionally", async () => {
    const capturedTasks: CellWriteTask[] = [];
    const spyAdapter: IExcelOutputAdapter = {
      id: "local_image",
      label: "Mock LocalImage",
      async writeCells(_ctx, _sheet, _range, tasks): Promise<WriteAdapterResult> {
        capturedTasks.push(...tasks);
        return { adapterId: "local_image", adapterLabel: "Mock LocalImage", writtenCount: tasks.length };
      },
    };

    // Row 0: plain row WITHOUT top header signs (`|: Am`, `F`) -> base height 78 pt, SVG height 250
    // Row 1: row WITH Segno / Volta (`Segno |: Am`, `F`, `[1.] Dm E7 :|`) -> SVG height 288, auto row height 90 pt
    const snapshot: ReadRangeSnapshot = {
      sheetId: "{SHEET-1}",
      sheetName: "Sheet1",
      rangeAddress: "Sheet1!A1:C2",
      startRow: 0,
      startCol: 0,
      rowCount: 2,
      columnCount: 3,
      rowHeights: [15, 15],
      columnWidths: [48, 48, 48],
      cells: [
        [
          makeCell(0, 0, { effectiveText: "|: Am" }),
          makeCell(0, 1, { effectiveText: "F" }),
          makeCell(0, 2, { effectiveText: "" }),
        ],
        [
          makeCell(1, 0, { effectiveText: "Segno |: Am" }),
          makeCell(1, 1, { effectiveText: "F" }),
          makeCell(1, 2, { effectiveText: "[1.] Dm E7 :|" }),
        ],
      ],
    };

    const orch = new ConversionOrchestrator({
      router: new OutputAdapterRouter({ local_image: spyAdapter }),
      rasterize: fakeRasterizer,
      readSnapshot: async () => snapshot,
    });

    const { context, range, rowHeights } = makeFakeRange();
    await orch.convertRange(context, range, {
      ...DEFAULT_PLUGIN_SETTINGS,
      targetRowHeightPt: 78,
    });

    const row0Am = capturedTasks.find((t) => t.cellAddress === "A1")!;
    const row0F = capturedTasks.find((t) => t.cellAddress === "B1")!;
    const row1Segno = capturedTasks.find((t) => t.cellAddress === "A2")!;
    const row1F = capturedTasks.find((t) => t.cellAddress === "B2")!;
    const row1Volta = capturedTasks.find((t) => t.cellAddress === "C2")!;

    // Row 0 (no header signs): both `|: Am` and `F` are exactly 250 units tall -> row height = 78 pt
    expect(row0Am.logicalHeight).toBe(250);
    expect(row0F.logicalHeight).toBe(250);
    expect(rowHeights.get(0)).toBe(78);
    expect(decodeAltText(row0F.altText)?.reserveHeaderSpace).toBeUndefined();

    // Row 1 (has Segno & Volta): ALL cells in row 1 are 288 units tall -> row height = round(288 * 78 / 250) = 90 pt
    expect(row1Segno.logicalHeight).toBe(288);
    expect(row1F.logicalHeight).toBe(288);
    expect(row1Volta.logicalHeight).toBe(288);
    expect(rowHeights.get(1)).toBe(90);

    // Plain sibling cell B2 (`F`) keeps the top 38-unit header band genuinely transparent (bg rect starts at y="38")
    // while shifting the chord group down by 38 units to align identically with Segno/Volta cells!
    expect(row1F.svg).toContain('y="38" width="200" height="250"');
    expect(row1F.svg).toContain('transform="translate(0,38)"');
    // Sign cell A2 (`Segno |: Am`) covers full 0..288 background so Segno/Volta text stays readable in Dark theme
    expect(row1Segno.svg).toContain('y="0" width=');
    expect(row1Segno.svg).toContain('height="288"');
    // Persists h=1 in altText so future single-cell voicing switches keep alignment
    expect(decodeAltText(row1F.altText)?.reserveHeaderSpace).toBe(true);

    // Visual chord body height is identical across Row 0 and Row 1 (within < 0.2 pt)
    const bodyPtRow0 = rowHeights.get(0)! * (250 / row0F.logicalHeight);
    const bodyPtRow1 = rowHeights.get(1)! * (250 / row1F.logicalHeight);
    expect(Math.abs(bodyPtRow0 - bodyPtRow1)).toBeLessThan(0.2);

    // Also verify transparent theme emits NO 1px anchor hacks
    const transTasks: CellWriteTask[] = [];
    const transOrch = new ConversionOrchestrator({
      router: new OutputAdapterRouter({
        local_image: {
          id: "local_image",
          label: "Mock",
          async writeCells(_c, _s, _r, tasks) {
            transTasks.push(...tasks);
            return { adapterId: "local_image", adapterLabel: "Mock", writtenCount: tasks.length };
          },
        },
      }),
      rasterize: fakeRasterizer,
      readSnapshot: async () => snapshot,
    });
    const fakeTrans = makeFakeRange();
    await transOrch.convertRange(fakeTrans.context, fakeTrans.range, {
      ...DEFAULT_PLUGIN_SETTINGS,
      renderConfig: { ...DEFAULT_PLUGIN_SETTINGS.renderConfig, theme: "transparent" },
    });
    const transRow1F = transTasks.find((t) => t.cellAddress === "B2")!;
    expect(transRow1F.logicalHeight).toBe(288);
    expect(transRow1F.svg).not.toContain("fill-opacity");
    expect(transRow1F.svg).toContain('transform="translate(0,38)"');
  });

  it("automatically falls back from LocalImage (Tier 1) to OoxmlTunnel (Tier 2) in auto mode", async () => {
    const failingLocal: IExcelOutputAdapter = {
      id: "local_image",
      label: "LocalImage",
      async writeCells() {
        throw new Error("InvalidArgument: LocalImage not supported on this build");
      },
    };
    const workingTunnel: IExcelOutputAdapter = {
      id: "ooxml_tunnel",
      label: "OOXML Tunnel",
      async writeCells(_c, _s, _r, tasks) {
        return { adapterId: "ooxml_tunnel", adapterLabel: "OOXML Tunnel", writtenCount: tasks.length };
      },
    };

    const router = new OutputAdapterRouter({
      local_image: failingLocal,
      ooxml_tunnel: workingTunnel,
    });

    const { context, range } = makeFakeRange();
    const res = await router.writeWithPreference("auto", context, range.worksheet, range, []);
    expect(res.adapterId).toBe("ooxml_tunnel");
    expect(router.lastAutoAdapterId).toBe("ooxml_tunnel");
  });

  it("runs Viterbi across the entire selected range following the active UI language reading order (LTR vs RTL)", async () => {
    const amOpenPin = {
      schemaVersion: 1 as const,
      rawText: "Am",
      voicingIndices: [0],
      notation: "intl" as const,
      optimized: true,
      pinned: { 0: 0 },
      useThumb: true,
    };
    const amBarrePin = {
      schemaVersion: 1 as const,
      rawText: "Am",
      voicingIndices: [1],
      notation: "intl" as const,
      optimized: true,
      pinned: { 0: 1 },
      useThumb: true,
    };

    // 3x2 asymmetric grid:
    // Row 0: A1 = Am(open), B1 = Am(5fr)
    // Row 1: A2 = Dm,       B2 = Dm
    // Row 2: A3 = Am(5fr),  B3 = Am(open)
    //
    // In LTR (A1 -> B1 -> A2 -> B2 -> A3 -> B3): A2 & B2 sit between B1(5fr) and A3(5fr) -> both jump to 5fr!
    // In RTL (B1 -> A1 -> B2 -> A2 -> B3 -> A3): B2 & A2 sit between A1(open) and B3(open) -> both stay open!
    const snapshot: ReadRangeSnapshot = {
      sheetId: "{SHEET-1}",
      sheetName: "Sheet1",
      rangeAddress: "Sheet1!A1:B3",
      startRow: 0,
      startCol: 0,
      rowCount: 3,
      columnCount: 2,
      rowHeights: [78, 78, 78],
      columnWidths: [48, 48],
      cells: [
        [
          makeCell(0, 0, { effectiveText: "Am", isLocalImage: true, existingDiagram: amOpenPin }),
          makeCell(0, 1, { effectiveText: "Am", isLocalImage: true, existingDiagram: amBarrePin }),
        ],
        [
          makeCell(1, 0, { effectiveText: "Dm" }),
          makeCell(1, 1, { effectiveText: "Dm" }),
        ],
        [
          makeCell(2, 0, { effectiveText: "Am", isLocalImage: true, existingDiagram: amBarrePin }),
          makeCell(2, 1, { effectiveText: "Am", isLocalImage: true, existingDiagram: amOpenPin }),
        ],
      ],
    };

    const runWithDir = async (dir: "ltr" | "rtl") => {
      const tasks: CellWriteTask[] = [];
      const orch = new ConversionOrchestrator({
        router: new OutputAdapterRouter({
          local_image: {
            id: "local_image",
            label: "Mock",
            async writeCells(_c, _s, _r, t) {
              tasks.push(...t);
              return { adapterId: "local_image", adapterLabel: "Mock", writtenCount: t.length };
            },
          },
        }),
        rasterize: fakeRasterizer,
        readSnapshot: async () => snapshot,
      });
      const fake = makeFakeRange();
      await orch.convertRange(fake.context, fake.range, {
        ...DEFAULT_PLUGIN_SETTINGS,
        loopWeight: 0,
        readingDirection: dir,
      });
      return tasks;
    };

    const ltrTasks = await runWithDir("ltr");
    expect(ltrTasks.find((t) => t.cellAddress === "A2")!.svg).toContain("5fr");
    expect(ltrTasks.find((t) => t.cellAddress === "B2")!.svg).toContain("5fr");

    const rtlTasks = await runWithDir("rtl");
    expect(rtlTasks.find((t) => t.cellAddress === "A2")!.svg).not.toContain("5fr");
    expect(rtlTasks.find((t) => t.cellAddress === "B2")!.svg).not.toContain("5fr");
  });
});
