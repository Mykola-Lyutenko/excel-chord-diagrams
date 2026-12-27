import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { extractScoreFromSnapshot } from "../../src/audio/scoreExtractor";
import { getDefaultInstrumentConfig } from "../../src/chords";
import { DEFAULT_PLUGIN_SETTINGS } from "../../src/excel/settingsStore";
import {
  createStarterDemoProject,
  decodeProjectShareHash,
  encodeProjectShareHash,
} from "../../src/web/projectStore";
import {
  buildPdfSnapshotFromWebSheet,
  buildReadRangeSnapshotFromWebSheet,
  parseQuickTextToGrid,
  resolveWebSheetLayout,
  serializeGridToQuickText,
  transposeWebSheetCells,
} from "../../src/web/sheetAdapters";
import type { WebProject } from "../../src/web/types";
import {
  buildCompositeSheetSvg,
  exportProjectToXlsx,
  importTextOrJsonToProject,
  importXlsxToProject,
} from "../../src/xlsx/xlsxCodec";

// Valid minimal 1x1 transparent PNG bytes for Node rasterizer stub
const TINY_PNG = new Uint8Array([
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0,
  0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10,
  45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
]);

describe("Web Studio Sheet Adapters & Share Hash", () => {
  it("parses pipe-separated and tab-separated text while preserving repeat bars and section headings", () => {
    const raw = [
      "ВСТУП",
      "G | D/F# | Cadd9/E | Dsus4 D",
      "КУПЛЕТИ",
      "Segno |: Cmaj9 C | Dsus4 D | G | G/B :| x2",
    ].join("\n");

    const grid = parseQuickTextToGrid(raw, "intl", 4);
    expect(grid.length).toBe(4);
    expect(grid[0][0].text).toBe("ВСТУП");
    expect(grid[0][0].style?.isHeader).toBe(true);
    expect(grid[1].map((c) => c.text)).toEqual(["G", "D/F#", "Cadd9/E", "Dsus4 D"]);
    expect(grid[3].map((c) => c.text)).toEqual([
      "Segno |: Cmaj9 C",
      "Dsus4 D",
      "G",
      "G/B :| x2",
    ]);

    const back = serializeGridToQuickText({ id: "s1", name: "S1", cells: grid });
    expect(back).toContain("Segno |: Cmaj9 C\tDsus4 D\tG\tG/B :| x2");
  });

  it("preserves pinned voicings in ReadRangeSnapshot -> Audio Score & PdfSheetSnapshot", () => {
    const proj = createStarterDemoProject();
    const sheet = proj.sheets[0];
    // Pin cell (1, 0) ("G") to voicing index 2
    sheet.cells[1][0].pinned = { 0: 2 };

    const layout = resolveWebSheetLayout(sheet, DEFAULT_PLUGIN_SETTINGS);
    expect(layout.cells[1][0].kind).toBe("diagram");
    expect(layout.cells[1][0].chords[0].isPinned).toBe(true);
    expect(layout.cells[1][0].chords[0].selectedVoicingIndex).toBe(2);

    const readSnap = buildReadRangeSnapshotFromWebSheet(sheet, DEFAULT_PLUGIN_SETTINGS);
    expect(readSnap.cells[1][0].existingDiagram?.pinned).toEqual({ 0: 2 });
    expect(readSnap.cells[1][0].existingDiagram?.voicingIndices[0]).toBe(2);

    const measures = extractScoreFromSnapshot(readSnap, DEFAULT_PLUGIN_SETTINGS);
    expect(measures.length).toBeGreaterThanOrEqual(12);

    const pdfSnap = buildPdfSnapshotFromWebSheet(sheet, DEFAULT_PLUGIN_SETTINGS);
    expect(pdfSnap.cells[1][0].existingDiagram?.voicingIndices[0]).toBe(2);
    expect(pdfSnap.cells[0][0].format?.bold).toBe(true);
  });

  it("transposes selected sub-range only without altering unselected cells", () => {
    const proj = createStarterDemoProject();
    const sheet = proj.sheets[0];
    const { changedCount } = transposeWebSheetCells(sheet, 2, DEFAULT_PLUGIN_SETTINGS, {
      startRow: 1,
      startCol: 0,
      endRow: 1,
      endCol: 1,
    });
    expect(changedCount).toBe(2);
    expect(sheet.cells[1][0].text).toBe("A");
    expect(sheet.cells[1][1].text).toBe("E/G#");
    // Unselected cell remains untouched
    expect(sheet.cells[1][2].text).toBe("Cadd9/E");
  });

  it("round-trips projects cleanly through URL share hash", async () => {
    const proj = createStarterDemoProject();
    proj.sheets[0].cells[1][0].pinned = { 0: 1 };
    const hash = await encodeProjectShareHash(proj);
    expect(hash.length).toBeGreaterThan(20);
    const decoded = await decodeProjectShareHash(`#xcd=${hash}`);
    expect(decoded).not.toBeNull();
    expect(decoded!.name).toBe(proj.name);
    expect(decoded!.sheets[0].cells[1][0].text).toBe("G");
    expect(decoded!.sheets[0].cells[1][0].pinned).toEqual({ 0: 1 });
    expect(decoded!.sheets[0].cells[0][0].style?.isHeader).toBe(true);
  });
});

describe("Bidirectional XLSX Rich-Image Codec & Composite SVG", () => {
  it("exports multi-sheet .xlsx with embedded xl/richData diagrams and imports them back losslessly", async () => {
    const base = createStarterDemoProject();
    const ukeInst = getDefaultInstrumentConfig("ukulele");
    const project: WebProject = {
      ...base,
      name: "Worship Set",
      sheets: [
        base.sheets[0],
        {
          id: "sh_uke",
          name: "Укулеле",
          cells: [
            [{ text: "ПРИСПІВ", style: { isHeader: true, bold: true } }, { text: "" }, { text: "" }, { text: "" }],
            [
              { text: "C", pinned: { 0: 1 }, instrument: ukeInst },
              { text: "G", instrument: ukeInst },
              { text: "Am", instrument: ukeInst },
              { text: "F", instrument: ukeInst },
            ],
          ],
        },
      ],
    };

    const exported = await exportProjectToXlsx(project, DEFAULT_PLUGIN_SETTINGS, {
      rasterizeSvg: async () => TINY_PNG,
    });

    expect(exported.sheetCount).toBe(2);
    expect(exported.diagramCount).toBeGreaterThanOrEqual(16);
    expect(exported.uniqueMediaCount).toBeLessThanOrEqual(exported.diagramCount);

    // Verify OOXML ZIP structure contains richData & deduplicated PNG media
    const zip = await JSZip.loadAsync(exported.bytes);
    expect(zip.file("xl/workbook.xml")).not.toBeNull();
    expect(zip.file("xl/worksheets/sheet1.xml")).not.toBeNull();
    expect(zip.file("xl/worksheets/sheet2.xml")).not.toBeNull();
    expect(zip.file("xl/metadata.xml")).not.toBeNull();
    expect(zip.file("xl/richData/rdrichvalue.xml")).not.toBeNull();
    expect(zip.file("xl/media/image1.png")).not.toBeNull();

    // Import back into WebProject and verify exact chord text, pins, instrument, and headings survive!
    const imported = await importXlsxToProject(exported.bytes, "Worship Set.xlsx");
    expect(imported.name).toBe("Worship Set");
    expect(imported.sheets.length).toBe(2);
    expect(imported.sheets[0].cells[0][0].text).toBe("ВСТУП");
    expect(imported.sheets[0].cells[0][0].style?.isHeader).toBe(true);
    expect(imported.sheets[0].cells[1][0].text).toBe("G");
    expect(imported.sheets[0].cells[3][0].text).toBe("Segno |: Cmaj9 C");

    // Second sheet preserved pinned voicing and Ukulele instrument metadata!
    expect(imported.sheets[1].name).toBe("Укулеле");
    expect(imported.sheets[1].cells[1][0].text).toBe("C");
    expect(imported.sheets[1].cells[1][0].pinned).toEqual({ 0: 1 });
    expect(imported.sheets[1].cells[1][0].instrument?.instrumentId).toBe("ukulele");
  });

  it("imports CSV and .xcd.json files cleanly", () => {
    const csvProj = importTextOrJsonToProject(
      "INTRO,,,\nAm,F,C,G\n",
      "my-song.csv"
    );
    expect(csvProj.name).toBe("my-song");
    expect(csvProj.sheets[0].cells[0][0].style?.isHeader).toBe(true);
    expect(csvProj.sheets[0].cells[1].map((c) => c.text)).toEqual(["Am", "F", "C", "G"]);

    const jsonProj = importTextOrJsonToProject(JSON.stringify(csvProj), "backup.xcd.json");
    expect(jsonProj.sheets[0].cells[1][2].text).toBe("C");
  });

  it("builds valid composite SVG without duplicate width/height attributes", () => {
    const proj = createStarterDemoProject();
    const { svg, width, height } = buildCompositeSheetSvg(
      proj.sheets[0],
      DEFAULT_PLUGIN_SETTINGS
    );
    expect(width).toBeGreaterThan(400);
    expect(height).toBeGreaterThan(400);
    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    // Ensure no nested <svg> tag accidentally has duplicate width attributes
    const nestedTags = svg.match(/<svg\b[^>]*>/g) ?? [];
    expect(nestedTags.length).toBeGreaterThan(5);
    for (const tag of nestedTags) {
      const widthMatches = tag.match(/\bwidth=/g) ?? [];
      const heightMatches = tag.match(/\bheight=/g) ?? [];
      expect(widthMatches.length).toBe(1);
      expect(heightMatches.length).toBe(1);
    }
  });
});
