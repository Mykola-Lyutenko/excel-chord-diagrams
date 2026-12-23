import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDefaultInstrumentConfig } from "../../src/chords";
import { DEFAULT_PLUGIN_SETTINGS } from "../../src/excel/settingsStore";
import {
  computePdfLayoutPlan,
  DEFAULT_PAPER_SIZE_SPEC,
  DEFAULT_PDF_EXPORT_OPTIONS,
  fromPoints,
  generateVectorPdf,
  getStandardPaperFormat,
  renderPlannedPageHtml,
  resolvePaperDimensionsPt,
  resolvePdfGrid,
  STANDARD_PAPER_FORMATS,
  toPoints,
  type PaperSizeSpec,
  type PdfExportOptions,
  type PdfFontBundle,
  type PdfSheetSnapshot,
} from "../../src/pdf";

function loadNodeFonts(): PdfFontBundle {
  const dir = path.resolve("assets/fonts");
  return {
    normal: fs.readFileSync(path.join(dir, "LiberationSans-Regular.ttf")).toString("base64"),
    bold: fs.readFileSync(path.join(dir, "LiberationSans-Bold.ttf")).toString("base64"),
    italic: fs.readFileSync(path.join(dir, "LiberationSans-Italic.ttf")).toString("base64"),
    bolditalic: fs
      .readFileSync(path.join(dir, "LiberationSans-BoldItalic.ttf"))
      .toString("base64"),
  };
}

function makeSampleSnapshot(): PdfSheetSnapshot {
  return {
    sheetName: "Пісня_Тест",
    rangeAddress: "Пісня_Тест!A1:D6",
    rowCount: 6,
    columnCount: 4,
    rowHeights: [18, 78, 18, 90, 90, 78],
    columnWidths: [155, 150, 90, 120],
    cells: [
      [
        {
          rowOffset: 0,
          colOffset: 0,
          displayText: "ВСТУП — Українська кирилиця (Ї, Є, Ґ, І)",
          existingDiagram: null,
          format: {
            bold: true,
            fontSize: 12,
            borders: {
              bottom: { style: "continuous", weightPt: 1.3, color: "#1E3A8A" },
            },
          },
        },
        { rowOffset: 0, colOffset: 1, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 2, displayText: "", existingDiagram: null },
        { rowOffset: 0, colOffset: 3, displayText: "", existingDiagram: null },
      ],
      [
        {
          rowOffset: 1,
          colOffset: 0,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "G",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
          },
        },
        {
          rowOffset: 1,
          colOffset: 1,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "D/F#",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
          },
        },
        {
          rowOffset: 1,
          colOffset: 2,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Cadd9/E",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
          },
        },
        {
          rowOffset: 1,
          colOffset: 3,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Dsus4 D",
            voicingIndices: [0, 0],
            notation: "intl",
            optimized: true,
          },
        },
      ],
      [
        {
          rowOffset: 2,
          colOffset: 0,
          displayText: "КУПЛЕТИ",
          existingDiagram: null,
          format: { bold: true, fontSize: 11, fillColor: "#EFF6FF" },
        },
        { rowOffset: 2, colOffset: 1, displayText: "", existingDiagram: null },
        { rowOffset: 2, colOffset: 2, displayText: "", existingDiagram: null },
        { rowOffset: 2, colOffset: 3, displayText: "", existingDiagram: null },
      ],
      [
        {
          rowOffset: 3,
          colOffset: 0,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Segno |: Cmaj9 C",
            voicingIndices: [0, 0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
          format: {
            borders: {
              top: { style: "continuous", weightPt: 1.5, color: "#111827" },
              left: { style: "continuous", weightPt: 1.5, color: "#111827" },
            },
          },
        },
        {
          rowOffset: 3,
          colOffset: 1,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Dsus4 D",
            voicingIndices: [0, 0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
          format: {
            borders: {
              top: { style: "continuous", weightPt: 1.5, color: "#111827" },
            },
          },
        },
        {
          rowOffset: 3,
          colOffset: 2,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "G",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
          format: {
            borders: {
              top: { style: "continuous", weightPt: 1.5, color: "#111827" },
            },
          },
        },
        {
          rowOffset: 3,
          colOffset: 3,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "G/B (To Coda)",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
          format: {
            borders: {
              top: { style: "continuous", weightPt: 1.5, color: "#111827" },
              right: { style: "double", weightPt: 1.0, color: "#111827" },
            },
          },
        },
      ],
      [
        {
          rowOffset: 4,
          colOffset: 0,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "[1.] Am7",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
        },
        {
          rowOffset: 4,
          colOffset: 1,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "C/G",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
        },
        {
          rowOffset: 4,
          colOffset: 2,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "D/F#",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
        },
        {
          rowOffset: 4,
          colOffset: 3,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "G/B :| x2",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            reserveHeaderSpace: true,
          },
        },
      ],
      [
        {
          rowOffset: 5,
          colOffset: 0,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Coda",
            voicingIndices: [],
            notation: "intl",
            optimized: true,
          },
        },
        {
          rowOffset: 5,
          colOffset: 1,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "Cmaj7",
            voicingIndices: [0],
            notation: "intl",
            optimized: true,
            instrument: getDefaultInstrumentConfig("piano"),
          },
        },
        {
          rowOffset: 5,
          colOffset: 2,
          displayText: "",
          existingDiagram: {
            schemaVersion: 1,
            rawText: "D.S. al Coda",
            voicingIndices: [],
            notation: "intl",
            optimized: true,
          },
        },
        { rowOffset: 5, colOffset: 3, displayText: "", existingDiagram: null },
      ],
    ],
  };
}

describe("Paper format catalog (ISO, US, ANSI, ARCH, Custom, Combined, Content)", () => {
  it("contains complete ISO A/B/C/RA/SRA, US, ANSI, and ARCH standards with exact dimensions", () => {
    expect(STANDARD_PAPER_FORMATS.length).toBeGreaterThanOrEqual(60);
    expect(getStandardPaperFormat("a4")).toMatchObject({ widthMm: 210, heightMm: 297 });
    expect(getStandardPaperFormat("b5")).toMatchObject({ widthMm: 176, heightMm: 250 });
    expect(getStandardPaperFormat("c4")).toMatchObject({ widthMm: 229, heightMm: 324 });
    expect(getStandardPaperFormat("sra3")).toMatchObject({ widthMm: 320, heightMm: 450 });
    expect(getStandardPaperFormat("letter")).toMatchObject({ widthMm: 215.9, heightMm: 279.4 });
    expect(getStandardPaperFormat("ansi_d")).toMatchObject({ widthMm: 558.8, heightMm: 863.6 });
    expect(getStandardPaperFormat("arch_e1")).toMatchObject({ widthMm: 762, heightMm: 1066.8 });
  });

  it("computes combined formats accurately (tile, join_horizontal, join_vertical, mix_axes)", () => {
    const base = DEFAULT_PAPER_SIZE_SPEC;

    // A4 × 3 vertical = 210 × 891 mm
    const a4x3 = resolvePaperDimensionsPt({
      ...base,
      mode: "combined",
      combined: { ...base.combined, strategy: "tile", primaryFormatId: "a4", primaryOrientation: "portrait", cols: 1, rows: 3 },
    });
    expect(Math.round(fromPoints(a4x3.widthPt, "mm"))).toBe(210);
    expect(Math.round(fromPoints(a4x3.heightPt, "mm"))).toBe(891);

    // A4 + A5 horizontal = 210 + 148 = 358 mm wide, 297 mm tall
    const a4PlusA5 = resolvePaperDimensionsPt({
      ...base,
      mode: "combined",
      combined: {
        ...base.combined,
        strategy: "join_horizontal",
        primaryFormatId: "a4",
        primaryOrientation: "portrait",
        secondaryFormatId: "a5",
        secondaryOrientation: "portrait",
      },
    });
    expect(Math.round(fromPoints(a4PlusA5.widthPt, "mm"))).toBe(358);
    expect(Math.round(fromPoints(a4PlusA5.heightPt, "mm"))).toBe(297);

    // Width from A3 (297mm) × Height from US Letter (279.4mm)
    const mix = resolvePaperDimensionsPt({
      ...base,
      mode: "combined",
      combined: {
        ...base.combined,
        strategy: "mix_axes",
        primaryFormatId: "a3",
        primaryOrientation: "portrait",
        secondaryFormatId: "letter",
        secondaryOrientation: "portrait",
      },
    });
    expect(Math.round(fromPoints(mix.widthPt, "mm"))).toBe(297);
    expect(Math.round(fromPoints(mix.heightPt, "mm"))).toBe(279);
  });

  it("computes content-sized paper dimensions directly from selection bounds + margins", () => {
    const dims = resolvePaperDimensionsPt(
      { ...DEFAULT_PAPER_SIZE_SPEC, mode: "content" },
      { widthPt: 400, heightPt: 250 },
      { top: 20, right: 15, bottom: 20, left: 15 }
    );
    expect(dims.widthPt).toBe(430);
    expect(dims.heightPt).toBe(290);
    expect(dims.orientation).toBe("landscape");
  });
});

describe("100% Vector PDF Studio Exporter", () => {
  const fonts = loadNodeFonts();

  it("generates a pure-vector PDF with Ukrainian Cyrillic, Excel borders, chords, reprises, voltas, segno & coda (ZERO raster/JPEG)", async () => {
    const res = await generateVectorPdf(
      makeSampleSnapshot(),
      DEFAULT_PLUGIN_SETTINGS,
      {
        ...DEFAULT_PDF_EXPORT_OPTIONS,
        borderMode: "both",
      },
      fonts
    );

    expect(res.diagramCount).toBe(15);
    expect(res.textCellCount).toBe(2);
    expect(res.pageCount).toBe(1);
    expect(res.fileName).toBe("Пісня_Тест_chords.pdf");
    expect(res.bytes.length).toBeGreaterThan(10_000);

    const pdfLatin1 = Buffer.from(res.bytes).toString("latin1");
    expect(pdfLatin1.startsWith("%PDF-1.")).toBe(true);
    expect(pdfLatin1).toContain("Identity-H");
    expect(pdfLatin1).not.toContain("/DCTDecode");
    expect(pdfLatin1).not.toContain("/Subtype /Image");

    // Live preview HTML renders pure inline SVG with matching page dimensions
    const pageHtml = renderPlannedPageHtml(res.plan, res.plan.pages[0], DEFAULT_PDF_EXPORT_OPTIONS, true);
    expect(pageHtml).toContain("<svg ");
    expect(pageHtml).toContain("ВСТУП");
    expect(pageHtml).toContain("margin-guide");
  });

  it("sizes page exactly to selection bounds in 'content' mode with custom asymmetric margins", async () => {
    const snap = makeSampleSnapshot();
    const opts: PdfExportOptions = {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      paper: { ...DEFAULT_PAPER_SIZE_SPEC, mode: "content" },
      margins: { top: 12, right: 8, bottom: 16, left: 20, unit: "mm" },
      borderMode: "excel",
    };

    const res = await generateVectorPdf(snap, DEFAULT_PLUGIN_SETTINGS, opts, fonts);
    expect(res.pageCount).toBe(1);

    const p0 = res.plan.pages[0];
    const expectedW = res.plan.rawTableWidthPt + toPoints(20, "mm") + toPoints(8, "mm");
    const expectedH = res.plan.rawTableHeightPt + toPoints(12, "mm") + toPoints(16, "mm");
    expect(Math.abs(p0.widthPt - expectedW)).toBeLessThan(0.5);
    expect(Math.abs(p0.heightPt - expectedH)).toBeLessThan(0.5);
    expect(Math.abs(p0.blockX - toPoints(20, "mm"))).toBeLessThan(0.2);
    expect(Math.abs(p0.blockY - toPoints(12, "mm"))).toBeLessThan(0.2);
  });

  it("positions printed content cleanly according to all 3x3 horizontal & vertical alignments", () => {
    const snap = makeSampleSnapshot();
    const grid = resolvePdfGrid(snap, DEFAULT_PLUGIN_SETTINGS, DEFAULT_PDF_EXPORT_OPTIONS);

    const baseOpts: PdfExportOptions = {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      paper: { ...DEFAULT_PAPER_SIZE_SPEC, mode: "standard", standardId: "a3", orientation: "landscape" },
      margins: { top: 10, right: 10, bottom: 10, left: 10, unit: "mm" },
      scaleMode: "fit_width",
    };

    const topLeft = computePdfLayoutPlan(grid, { ...baseOpts, horizontalAlign: "left", verticalAlign: "top" }).pages[0];
    const center = computePdfLayoutPlan(grid, { ...baseOpts, horizontalAlign: "center", verticalAlign: "center" }).pages[0];
    const botRight = computePdfLayoutPlan(grid, { ...baseOpts, horizontalAlign: "right", verticalAlign: "bottom" }).pages[0];

    expect(center.blockX).toBeGreaterThan(topLeft.blockX + 100);
    expect(center.blockY).toBeGreaterThan(topLeft.blockY + 100);
    expect(botRight.blockX).toBeGreaterThan(center.blockX + 100);
    expect(botRight.blockY).toBeGreaterThan(center.blockY + 100);
  });

  it("supports per-page format combining (e.g. Page 1 A4 Portrait + Page 2 A3 Landscape) in one multi-page PDF", async () => {
    const rows = Array.from({ length: 16 }, (_, r) => [
      { rowOffset: r, colOffset: 0, displayText: r % 4 === 0 ? `Секція ${r / 4 + 1}` : "|: Am", existingDiagram: null },
      { rowOffset: r, colOffset: 1, displayText: r % 4 === 0 ? "" : "F", existingDiagram: null },
      { rowOffset: r, colOffset: 2, displayText: r % 4 === 0 ? "" : "C", existingDiagram: null },
      { rowOffset: r, colOffset: 3, displayText: r % 4 === 0 ? "" : "G :|", existingDiagram: null },
    ]);

    const snapshot: PdfSheetSnapshot = {
      sheetName: "MultiFormat",
      rangeAddress: "MultiFormat!A1:D16",
      rowCount: 16,
      columnCount: 4,
      rowHeights: Array.from({ length: 16 }, (_, r) => (r % 4 === 0 ? 18 : 78)),
      columnWidths: [90, 90, 90, 90],
      cells: rows,
    };

    const a3Land: PaperSizeSpec = {
      ...DEFAULT_PAPER_SIZE_SPEC,
      mode: "standard",
      standardId: "a3",
      orientation: "landscape",
    };

    const res = await generateVectorPdf(
      snapshot,
      DEFAULT_PLUGIN_SETTINGS,
      {
        ...DEFAULT_PDF_EXPORT_OPTIONS,
        borderMode: "none",
        themeOverride: "print-bw",
        pageFormatOverrides: { 1: a3Land },
      },
      fonts
    );

    expect(res.diagramCount).toBe(48);
    expect(res.pageCount).toBeGreaterThanOrEqual(2);
    expect(Math.round(fromPoints(res.plan.pages[0].widthPt, "mm"))).toBe(210);
    expect(Math.round(fromPoints(res.plan.pages[1].widthPt, "mm"))).toBe(420);
    expect(Math.round(fromPoints(res.plan.pages[1].heightPt, "mm"))).toBe(297);

    const pdfLatin1 = Buffer.from(res.bytes).toString("latin1");
    expect(pdfLatin1).not.toContain("/DCTDecode");
    expect(pdfLatin1).not.toContain("/Subtype /Image");
  });
});
