import JSZip from "jszip";
import {
  escapeXml,
  parseCellText,
  rasterizeSvgToPng,
} from "../chords";
import {
  decodeAltText,
  encodeAltText,
  type AltTextMetadata,
} from "../excel/altTextCodec";
import { colIndexToLetter } from "../excel/rangeReader";
import type { PluginSettings } from "../excel/settingsStore";
import {
  parseQuickTextToGrid,
  resolveWebSheetLayout,
} from "../web/sheetAdapters";
import type { WebGridCell, WebProject, WebSheet } from "../web/types";

export interface XlsxExportOptions {
  /** Optional custom SVG -> PNG rasterizer (used in Node unit tests where Canvas is unavailable) */
  rasterizeSvg?: (
    svg: string,
    width: number,
    height: number,
    dprScale: number
  ) => Promise<Uint8Array>;
}

export interface XlsxExportResult {
  bytes: Uint8Array;
  blob: Blob;
  fileName: string;
  sheetCount: number;
  diagramCount: number;
  uniqueMediaCount: number;
}

function sanitizeSheetTabName(raw: string, used: Set<string>): string {
  const cleaned = raw
    .replace(/[\\/*?:[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 31) || "Sheet";
  let candidate = cleaned;
  let seq = 2;
  while (used.has(candidate.toLowerCase())) {
    const suffix = ` (${seq++})`;
    candidate = cleaned.slice(0, Math.max(1, 31 - suffix.length)) + suffix;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

function sanitizeFileStem(raw: string): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 96);
  return cleaned || "chord-diagrams";
}

function unescapeXml(str: string): string {
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&");
}

function parseCellRef(ref: string): { row: number; col: number } | null {
  const m = /^([A-Z]+)(\d+)$/i.exec(ref.trim());
  if (!m) return null;
  const letters = m[1].toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  const row = Number.parseInt(m[2], 10) - 1;
  if (row < 0 || col <= 0) return null;
  return { row, col: col - 1 };
}

function getAttr(tag: string, attrName: string): string | undefined {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`);
  const m = re.exec(tag);
  if (!m) return undefined;
  return unescapeXml(m[1] ?? m[2] ?? "");
}

/**
 * Exports a full multi-sheet `WebProject` into a native Microsoft Excel `.xlsx` workbook
 * with Hi-DPI chord diagrams embedded INSIDE cells (`xl/richData/*`) and full `altText` metadata
 * (100% compatible with the Excel Chord Diagrams desktop & web add-in for reverting, editing,
 * transposing, audio playback, and PDF export!).
 */
export async function exportProjectToXlsx(
  project: WebProject,
  settings: PluginSettings,
  options: XlsxExportOptions = {}
): Promise<XlsxExportResult> {
  const zip = new JSZip();
  const dprScale = settings.renderConfig.dprScale || 3;
  const rasterize =
    options.rasterizeSvg ??
    (async (svg: string, w: number, h: number, dpr: number) =>
      (await rasterizeSvgToPng(svg, w, h, dpr)).bytes);

  // Deduplicated PNG binary pool & global richValue entries across all sheets
  const mediaIndexBySvg = new Map<string, number>();
  const uniqueMediaBytes: Uint8Array[] = [];
  const rvEntries: Array<{ mediaIdx: number; altText: string }> = [];
  const rvIndexByKey = new Map<string, number>();

  const usedTabNames = new Set<string>();
  const sheetXmlPayloads: Array<{ name: string; xml: string }> = [];
  let diagramCount = 0;

  const baseRowHeight = Math.max(58, settings.targetRowHeightPt || 78);

  for (const sheet of project.sheets) {
    const safeName = sanitizeSheetTabName(sheet.name, usedTabNames);
    const layout = resolveWebSheetLayout(sheet, settings);
    const rowCount = Math.max(1, layout.rowCount);
    const colCount = Math.max(1, layout.colCount);

    const colWidthsChars: number[] = new Array(colCount).fill(18);
    const rowsXmlParts: string[] = [];

    for (let r = 0; r < layout.rowCount; r++) {
      let rowHasDiagram = false;
      const rowHasHeaderMark = layout.rowHasHeaderMarks[r] ?? false;
      const cellXmlParts: string[] = [];

      for (let c = 0; c < layout.colCount; c++) {
        const rawCell = sheet.cells[r]?.[c] ?? { text: "" };
        const resCell = layout.cells[r]?.[c];
        const cellAddr = `${colIndexToLetter(c)}${r + 1}`;

        if (resCell && resCell.kind === "diagram" && resCell.svg) {
          rowHasDiagram = true;
          diagramCount++;

          const chordCount = Math.max(1, resCell.chords.length);
          const neededChars = chordCount === 1 ? 18 : Math.min(46, 14 * Math.min(chordCount, 4));
          if (neededChars > colWidthsChars[c]) colWidthsChars[c] = neededChars;

          let mediaIdx = mediaIndexBySvg.get(resCell.svg);
          if (mediaIdx === undefined) {
            const pngBytes = await rasterize(
              resCell.svg,
              resCell.svgWidth || 200,
              resCell.svgHeight || 250,
              dprScale
            );
            mediaIdx = uniqueMediaBytes.length;
            mediaIndexBySvg.set(resCell.svg, mediaIdx);
            uniqueMediaBytes.push(pngBytes);
          }

          const pinned: Record<number, number> = {};
          resCell.chords.forEach((ch, idx) => {
            if (ch.isPinned) pinned[idx] = ch.selectedVoicingIndex;
          });
          const meta: AltTextMetadata = {
            schemaVersion: 1,
            rawText: resCell.rawText,
            voicingIndices: [...resCell.resolvedVoicingIndices],
            notation: settings.notation,
            optimized: settings.optimizeProgression,
            pinned: Object.keys(pinned).length > 0 ? pinned : undefined,
            instrument: resCell.instrument,
            reserveHeaderSpace: resCell.reserveHeaderSpace || undefined,
            useThumb: resCell.useThumb,
          };
          const altText = encodeAltText(meta);

          const rvKey = `${mediaIdx}::${altText}`;
          let rvIdx = rvIndexByKey.get(rvKey);
          if (rvIdx === undefined) {
            rvIdx = rvEntries.length;
            rvIndexByKey.set(rvKey, rvIdx);
            rvEntries.push({ mediaIdx, altText });
          }

          // vm is 1-based index into valueMetadata
          cellXmlParts.push(
            `<c r="${cellAddr}" s="2" t="e" vm="${rvIdx + 1}"><v>#VALUE!</v></c>`
          );
        } else if (rawCell.text.trim()) {
          const isHdr = Boolean(rawCell.style?.isHeader || rawCell.style?.bold);
          const styleAttr = isHdr ? ` s="1"` : "";
          cellXmlParts.push(
            `<c r="${cellAddr}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${escapeXml(rawCell.text)}</t></is></c>`
          );
        }
      }

      if (cellXmlParts.length > 0) {
        const rowHt = rowHasDiagram
          ? rowHasHeaderMark
            ? Math.round(baseRowHeight * 1.18)
            : baseRowHeight
          : 22;
        rowsXmlParts.push(
          `<row r="${r + 1}" ht="${rowHt}" customHeight="1">${cellXmlParts.join("")}</row>`
        );
      }
    }

    const colsXml = colWidthsChars
      .map(
        (w, idx) =>
          `<col min="${idx + 1}" max="${idx + 1}" width="${w.toFixed(1)}" customWidth="1"/>`
      )
      .join("");

    const dimRef = `A1:${colIndexToLetter(colCount - 1)}${rowCount}`;
    const sheetXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<dimension ref="${dimRef}"/>` +
      `<sheetViews><sheetView tabSelected="${sheetXmlPayloads.length === 0 ? "1" : "0"}" workbookViewId="0"/></sheetViews>` +
      `<sheetFormatPr defaultRowHeight="18"/>` +
      `<cols>${colsXml}</cols>` +
      `<sheetData>${rowsXmlParts.join("")}</sheetData>` +
      `</worksheet>`;

    sheetXmlPayloads.push({ name: safeName, xml: sheetXml });
  }

  const hasRichData = rvEntries.length > 0;

  // [Content_Types].xml
  const sheetOverrides = sheetXmlPayloads
    .map(
      (_, idx) =>
        `<Override PartName="/xl/worksheets/sheet${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("");
  const richOverrides = hasRichData
    ? `<Override PartName="/xl/metadata.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"/>` +
      `<Override PartName="/xl/richData/richValueRel.xml" ContentType="application/vnd.ms-excel.richvaluerel+xml"/>` +
      `<Override PartName="/xl/richData/rdrichvalue.xml" ContentType="application/vnd.ms-excel.rdrichvalue+xml"/>` +
      `<Override PartName="/xl/richData/rdrichvaluestructure.xml" ContentType="application/vnd.ms-excel.rdrichvaluestructure+xml"/>` +
      `<Override PartName="/xl/richData/rdRichValueTypes.xml" ContentType="application/vnd.ms-excel.rdrichvaluetypes+xml"/>`
    : "";

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="png" ContentType="image/png"/>` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      sheetOverrides +
      `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
      richOverrides +
      `</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`
  );

  const sheetsTagsXml = sheetXmlPayloads
    .map(
      (sh, idx) =>
        `<sheet name="${escapeXml(sh.name)}" sheetId="${idx + 1}" r:id="rId${idx + 1}"/>`
    )
    .join("");
  const extLstXml = hasRichData
    ? `<extLst><ext uri="{B58B0392-4F1F-4190-BB64-5DF3571DCE5F}" xmlns:xcalcf="http://schemas.microsoft.com/office/spreadsheetml/2018/calcfeatures">` +
      `<xcalcf:calcFeatures><xcalcf:feature name="microsoft.com:RD"/></xcalcf:calcFeatures></ext></extLst>`
    : "";

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets>${sheetsTagsXml}</sheets>` +
      extLstXml +
      `</workbook>`
  );

  let nextRelId = sheetXmlPayloads.length + 1;
  const wbRelsParts = sheetXmlPayloads.map(
    (_, idx) =>
      `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`
  );
  wbRelsParts.push(
    `<Relationship Id="rId${nextRelId++}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`
  );
  if (hasRichData) {
    wbRelsParts.push(
      `<Relationship Id="rId${nextRelId++}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata" Target="metadata.xml"/>`,
      `<Relationship Id="rId${nextRelId++}" Type="http://schemas.microsoft.com/office/2022/10/relationships/richValueRel" Target="richData/richValueRel.xml"/>`,
      `<Relationship Id="rId${nextRelId++}" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue" Target="richData/rdrichvalue.xml"/>`,
      `<Relationship Id="rId${nextRelId++}" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure" Target="richData/rdrichvaluestructure.xml"/>`,
      `<Relationship Id="rId${nextRelId++}" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueTypes" Target="richData/rdRichValueTypes.xml"/>`
    );
  }

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      wbRelsParts.join("") +
      `</Relationships>`
  );

  // Styles: 0 = regular, 1 = section heading (bold + soft blue fill), 2 = centered diagram cell
  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="2">` +
      `<font><sz val="11"/><name val="Calibri"/></font>` +
      `<font><b/><sz val="12"/><color rgb="FF1E3A8A"/><name val="Calibri"/></font>` +
      `</fonts>` +
      `<fills count="3">` +
      `<fill><patternFill patternType="none"/></fill>` +
      `<fill><patternFill patternType="gray125"/></fill>` +
      `<fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/><bgColor indexed="64"/></patternFill></fill>` +
      `</fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="3">` +
      `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
      `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>` +
      `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>` +
      `</cellXfs>` +
      `</styleSheet>`
  );

  sheetXmlPayloads.forEach((sh, idx) => {
    zip.file(`xl/worksheets/sheet${idx + 1}.xml`, sh.xml);
  });

  if (hasRichData) {
    const rvCount = rvEntries.length;
    const futureBkXml = rvEntries
      .map(
        (_, idx) =>
          `<bk><extLst><ext uri="{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}"><xlrd:rvb i="${idx}"/></ext></extLst></bk>`
      )
      .join("");
    const valueMetaBkXml = rvEntries
      .map((_, idx) => `<bk><rc t="1" v="${idx}"/></bk>`)
      .join("");

    zip.file(
      "xl/metadata.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xlrd="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata">` +
        `<metadataTypes count="1"><metadataType name="XLRICHVALUE" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1"/></metadataTypes>` +
        `<futureMetadata name="XLRICHVALUE" count="${rvCount}">${futureBkXml}</futureMetadata>` +
        `<valueMetadata count="${rvCount}">${valueMetaBkXml}</valueMetadata>` +
        `</metadata>`
    );

    const relTagsXml = uniqueMediaBytes
      .map((_, idx) => `<rel r:id="rId${idx + 1}"/>`)
      .join("");
    const relFileEntriesXml = uniqueMediaBytes
      .map(
        (_, idx) =>
          `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${idx + 1}.png"/>`
      )
      .join("");

    zip.file(
      "xl/richData/richValueRel.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<richValueRels xmlns="http://schemas.openxmlformats.org/office/spreadsheetml/2022/richvaluerel" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        relTagsXml +
        `</richValueRels>`
    );

    zip.file(
      "xl/richData/_rels/richValueRel.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        relFileEntriesXml +
        `</Relationships>`
    );

    zip.file(
      "xl/richData/rdrichvaluestructure.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<rvStructures xmlns="http://schemas.openxmlformats.org/office/spreadsheetml/2017/richdata" count="1">` +
        `<s t="_localImage"><k n="_rvRel:LocalImageIdentifier" t="i"/><k n="CalcOrigin" t="i"/><k n="Text" t="s"/></s>` +
        `</rvStructures>`
    );

    const rvXml = rvEntries
      .map(
        (entry) =>
          `<rv s="0"><v>${entry.mediaIdx}</v><v>5</v><v>${escapeXml(entry.altText)}</v></rv>`
      )
      .join("");

    zip.file(
      "xl/richData/rdrichvalue.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<rvData xmlns="http://schemas.openxmlformats.org/office/spreadsheetml/2017/richdata" count="${rvCount}">` +
        rvXml +
        `</rvData>`
    );

    zip.file(
      "xl/richData/rdRichValueTypes.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<rvTypesInfo xmlns="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata2" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x" xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<global><keyFlags>` +
        `<key name="_Self"><flag name="ExcludeFromFile" value="1"/><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_DisplayString"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_Flags"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_Format"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_SubLabel"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_Attribution"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_Icon"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_Display"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_CanonicalPropertyNames"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `<key name="_ClassificationId"><flag name="ExcludeFromCalcComparison" value="1"/></key>` +
        `</keyFlags></global>` +
        `</rvTypesInfo>`
    );

    uniqueMediaBytes.forEach((bytes, idx) => {
      zip.file(`xl/media/image${idx + 1}.png`, bytes, { binary: true });
    });
  }

  const bytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  return {
    bytes,
    blob,
    fileName: `${sanitizeFileStem(project.name)}.xlsx`,
    sheetCount: sheetXmlPayloads.length,
    diagramCount,
    uniqueMediaCount: uniqueMediaBytes.length,
  };
}

function parseSharedStringsXml(xml: string): string[] {
  const out: string[] = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m: RegExpExecArray | null;
  while ((m = siRe.exec(xml)) !== null) {
    const siBody = m[1];
    const parts: string[] = [];
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tm: RegExpExecArray | null;
    while ((tm = tRe.exec(siBody)) !== null) {
      parts.push(unescapeXml(tm[1]));
    }
    out.push(parts.join(""));
  }
  return out;
}

/**
 * Parses `xl/metadata.xml`, `xl/richData/rdrichvaluestructure.xml`, and `xl/richData/rdrichvalue.xml`
 * to build a lookup from 1-based cell `vm` index -> decoded `AltTextMetadata` (or plain altText string).
 */
async function parseRichDataVmLookup(
  zip: JSZip
): Promise<Map<number, { rawAltText: string; meta: AltTextMetadata | null }>> {
  const result = new Map<number, { rawAltText: string; meta: AltTextMetadata | null }>();
  const metaXml = await zip.file("xl/metadata.xml")?.async("string");
  const rvXml = await zip.file("xl/richData/rdrichvalue.xml")?.async("string");
  if (!metaXml || !rvXml) return result;

  const structXml = await zip.file("xl/richData/rdrichvaluestructure.xml")?.async("string");

  // 1. Find Text field index for each structure index s="0", s="1", ...
  const textFieldIdxByStruct = new Map<number, number>();
  if (structXml) {
    const sRe = /<s\b[^>]*>([\s\S]*?)<\/s>/g;
    let sm: RegExpExecArray | null;
    let sIdx = 0;
    while ((sm = sRe.exec(structXml)) !== null) {
      const kRe = /<k\b([^>]*)\/>/g;
      let km: RegExpExecArray | null;
      let kIdx = 0;
      while ((km = kRe.exec(sm[1])) !== null) {
        const name = getAttr(km[1], "n");
        if (name === "Text") {
          textFieldIdxByStruct.set(sIdx, kIdx);
          break;
        }
        kIdx++;
      }
      sIdx++;
    }
  }

  // 2. Parse <rv s="..."><v>...</v>...</rv>
  const rvAltTexts: string[] = [];
  const rvRe = /<rv\b([^>]*)>([\s\S]*?)<\/rv>/g;
  let rm: RegExpExecArray | null;
  while ((rm = rvRe.exec(rvXml)) !== null) {
    const sIdx = Number.parseInt(getAttr(rm[1], "s") ?? "0", 10) || 0;
    const vals: string[] = [];
    const vRe = /<v\b[^>]*>([\s\S]*?)<\/v>/g;
    let vm: RegExpExecArray | null;
    while ((vm = vRe.exec(rm[2])) !== null) {
      vals.push(unescapeXml(vm[1]));
    }
    const textIdx = textFieldIdxByStruct.get(sIdx);
    let candidate = "";
    if (textIdx !== undefined && vals[textIdx] !== undefined) {
      candidate = vals[textIdx];
    } else {
      // Fallback: find any value containing our `[xcd:v1|` marker
      candidate = vals.find((v) => v.includes("[xcd:v1|")) ?? "";
    }
    rvAltTexts.push(candidate);
  }

  // 3. Parse futureMetadata (XLRICHVALUE) -> futureIdx -> rvIndex
  const futureToRv: number[] = [];
  const fmMatch = /<futureMetadata\b[^>]*name=["']XLRICHVALUE["'][^>]*>([\s\S]*?)<\/futureMetadata>/.exec(
    metaXml
  );
  if (fmMatch) {
    const rvbRe = /<[^>]*:rvb\b([^>]*)\/>|<rvb\b([^>]*)\/>/g;
    let rvbM: RegExpExecArray | null;
    while ((rvbM = rvbRe.exec(fmMatch[1])) !== null) {
      const iStr = getAttr(rvbM[1] || rvbM[2] || "", "i");
      futureToRv.push(Number.parseInt(iStr ?? "-1", 10));
    }
  }

  // 4. Parse valueMetadata -> 1-based vm -> futureIdx -> rvIndex -> altText
  const vmSection = /<valueMetadata\b[^>]*>([\s\S]*?)<\/valueMetadata>/.exec(metaXml);
  if (vmSection) {
    const bkRe = /<bk\b[^>]*>([\s\S]*?)<\/bk>/g;
    let bkM: RegExpExecArray | null;
    let vm1Based = 1;
    while ((bkM = bkRe.exec(vmSection[1])) !== null) {
      const rcM = /<rc\b([^>]*)\/>/.exec(bkM[1]);
      if (rcM) {
        const futureIdx = Number.parseInt(getAttr(rcM[1], "v") ?? "-1", 10);
        const rvIdx = futureToRv[futureIdx] ?? futureIdx;
        const altText = rvAltTexts[rvIdx];
        if (altText) {
          result.set(vm1Based, {
            rawAltText: altText,
            meta: decodeAltText(altText),
          });
        }
      }
      vm1Based++;
    }
  }

  return result;
}

/**
 * Imports a `.xlsx` file (plain text OR already-converted Excel Chord Diagrams with `xl/richData/*`
 * in-cell diagrams + `altText` metadata!) into a `WebProject`. Works 100% offline in Browser & Node.
 */
export async function importXlsxToProject(
  data: ArrayBuffer | Uint8Array,
  fileName = "Imported.xlsx",
  notation: PluginSettings["notation"] = "intl"
): Promise<WebProject> {
  const zip = await JSZip.loadAsync(data);
  const workbookXml = await zip.file("xl/workbook.xml")?.async("string");
  const relsXml = await zip.file("xl/_rels/workbook.xml.rels")?.async("string");
  if (!workbookXml) {
    throw new Error("Некоректний .xlsx файл (відсутній xl/workbook.xml).");
  }

  // Map rId -> Target path inside xl/
  const relTargets = new Map<string, string>();
  if (relsXml) {
    const relRe = /<Relationship\b([^>]*)\/>/g;
    let rm: RegExpExecArray | null;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const id = getAttr(rm[1], "Id");
      const target = getAttr(rm[1], "Target");
      if (id && target) {
        const clean = target.replace(/^\/+/, "");
        relTargets.set(id, clean.startsWith("xl/") ? clean : `xl/${clean}`);
      }
    }
  }

  const sharedStringsXml = await zip.file("xl/sharedStrings.xml")?.async("string");
  const sharedStrings = sharedStringsXml ? parseSharedStringsXml(sharedStringsXml) : [];
  const vmLookup = await parseRichDataVmLookup(zip);

  // Extract sheets in workbook order
  const sheetDefs: Array<{ name: string; path: string }> = [];
  const sheetRe = /<sheet\b([^>]*)\/>/g;
  let sm: RegExpExecArray | null;
  let fallbackIdx = 1;
  while ((sm = sheetRe.exec(workbookXml)) !== null) {
    const name = getAttr(sm[1], "name") || `Sheet ${fallbackIdx}`;
    const rId = getAttr(sm[1], "r:id");
    const targetPath = (rId && relTargets.get(rId)) || `xl/worksheets/sheet${fallbackIdx}.xml`;
    sheetDefs.push({ name, path: targetPath });
    fallbackIdx++;
  }

  const now = Date.now();
  const sheets: WebSheet[] = [];

  for (let sIdx = 0; sIdx < sheetDefs.length; sIdx++) {
    const def = sheetDefs[sIdx];
    const sheetXml = await zip.file(def.path)?.async("string");
    if (!sheetXml) continue;

    const cellMap = new Map<string, WebGridCell>();
    let maxRow = 0;
    let maxCol = 0;

    // Match both self-closing <c .../> and <c ...>...</c>
    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm: RegExpExecArray | null;
    while ((cm = cellRe.exec(sheetXml)) !== null) {
      const attrs = cm[1];
      const body = cm[2] ?? "";
      const ref = getAttr(attrs, "r");
      if (!ref) continue;
      const pos = parseCellRef(ref);
      if (!pos) continue;

      const tAttr = getAttr(attrs, "t");
      const vmAttr = getAttr(attrs, "vm");
      let cell: WebGridCell | null = null;

      // 1. Check RichValue (embedded chord diagram with altText metadata!)
      if (vmAttr) {
        const vmNum = Number.parseInt(vmAttr, 10);
        const rich = vmLookup.get(vmNum);
        if (rich?.meta) {
          cell = {
            text: rich.meta.rawText,
            voicingIndices: [...rich.meta.voicingIndices],
            pinned: rich.meta.pinned ? { ...rich.meta.pinned } : undefined,
            instrument: rich.meta.instrument
              ? {
                  ...rich.meta.instrument,
                  tuningMidi: [...rich.meta.instrument.tuningMidi],
                }
              : undefined,
          };
        } else if (rich?.rawAltText) {
          cell = { text: rich.rawAltText.split("\n")[0] ?? "" };
        }
      }

      // 2. Otherwise read standard text / sharedString / inlineStr / numeric
      if (!cell) {
        let text = "";
        if (tAttr === "s") {
          const vmMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body);
          if (vmMatch) {
            const idx = Number.parseInt(vmMatch[1].trim(), 10);
            text = sharedStrings[idx] ?? "";
          }
        } else if (tAttr === "inlineStr") {
          const tParts: string[] = [];
          const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
          let tm: RegExpExecArray | null;
          while ((tm = tRe.exec(body)) !== null) {
            tParts.push(unescapeXml(tm[1]));
          }
          text = tParts.join("");
        } else if (tAttr === "str" || !tAttr) {
          const vmMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body);
          if (vmMatch) text = unescapeXml(vmMatch[1]);
        }

        if (text.trim()) {
          cell = { text };
        }
      }

      if (cell && cell.text.trim()) {
        cellMap.set(`${pos.row}:${pos.col}`, cell);
        if (pos.row > maxRow) maxRow = pos.row;
        if (pos.col > maxCol) maxCol = pos.col;
      }
    }

    const rowCount = Math.max(1, maxRow + 1);
    const colCount = Math.max(4, maxCol + 1);
    const cells: WebGridCell[][] = [];

    for (let r = 0; r < rowCount; r++) {
      const row: WebGridCell[] = [];
      let nonEmptyCount = 0;
      let firstNonEmptyCol = -1;
      for (let c = 0; c < colCount; c++) {
        const found = cellMap.get(`${r}:${c}`) ?? { text: "" };
        if (found.text.trim()) {
          nonEmptyCount++;
          if (firstNonEmptyCol < 0) firstNonEmptyCol = c;
        }
        row.push(found);
      }
      // Auto-style single-cell non-chord rows (like "ВСТУП", "КУПЛЕТИ") as section headings
      if (nonEmptyCount === 1 && firstNonEmptyCol === 0) {
        const txt = row[0].text.trim();
        if (parseCellText(txt, notation).kind === "ignored") {
          row[0].style = { ...(row[0].style ?? {}), isHeader: true, bold: true };
        }
      }
      cells.push(row);
    }

    sheets.push({
      id: `sh_imp_${now.toString(36)}_${sIdx}`,
      name: def.name,
      cells,
    });
  }

  if (sheets.length === 0) {
    throw new Error("У файлі .xlsx не знайдено жодного аркуша.");
  }

  const stem = fileName.replace(/\.xlsx$/i, "").trim() || "Імпортована пісня";
  return {
    id: `proj_imp_${now.toString(36)}`,
    name: stem,
    createdAt: now,
    updatedAt: now,
    activeSheetId: sheets[0].id,
    sheets,
  };
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

/**
 * Imports a `.xcd.json`, `.csv`, `.tsv`, or plain `.txt` file into a `WebProject`.
 */
export function importTextOrJsonToProject(
  rawText: string,
  fileName: string,
  notation: PluginSettings["notation"] = "intl"
): WebProject {
  const now = Date.now();
  const lower = fileName.toLowerCase();

  if (lower.endsWith(".json")) {
    const parsed = JSON.parse(rawText) as Partial<WebProject>;
    if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length > 0) {
      const sheets: WebSheet[] = parsed.sheets.map((sh, idx) => ({
        id: sh.id || `sh_${now}_${idx}`,
        name: sh.name || `Аркуш ${idx + 1}`,
        cells: Array.isArray(sh.cells)
          ? sh.cells.map((row) =>
              Array.isArray(row)
                ? row.map((c) => ({
                    text: String(c?.text ?? ""),
                    pinned: c?.pinned,
                    voicingIndices: c?.voicingIndices,
                    instrument: c?.instrument,
                    style: c?.style,
                  }))
                : [{ text: "" }]
            )
          : [[{ text: "" }]],
      }));
      return {
        id: `proj_imp_${now.toString(36)}`,
        name: parsed.name || fileName.replace(/\.xcd\.json$|\.json$/i, ""),
        createdAt: now,
        updatedAt: now,
        activeSheetId: sheets[0].id,
        sheets,
        instrument: parsed.instrument,
      };
    }
  }

  let cells: WebGridCell[][];
  if (lower.endsWith(".csv")) {
    const csvRows = parseCsvRows(rawText);
    const maxCols = Math.max(4, ...csvRows.map((r) => r.length));
    cells = csvRows.map((r) => {
      const padded = [...r];
      while (padded.length < maxCols) padded.push("");
      const nonEmpty = padded.filter(Boolean);
      const isHeading =
        nonEmpty.length === 1 &&
        padded[0].length > 0 &&
        parseCellText(padded[0], notation).kind === "ignored";
      return padded.map((txt, idx) => ({
        text: txt,
        style: isHeading && idx === 0 ? { isHeader: true, bold: true } : undefined,
      }));
    });
    if (cells.length === 0) {
      cells = [Array.from({ length: 4 }, () => ({ text: "" }))];
    }
  } else {
    cells = parseQuickTextToGrid(rawText, notation, 4);
  }

  const stem = fileName.replace(/\.(?:csv|tsv|txt|json)$/i, "").trim() || "Імпортована пісня";
  const sheetId = `sh_imp_${now.toString(36)}`;
  return {
    id: `proj_imp_${now.toString(36)}`,
    name: stem,
    createdAt: now,
    updatedAt: now,
    activeSheetId: sheetId,
    sheets: [{ id: sheetId, name: stem, cells }],
  };
}

/**
 * Generates a crisp standalone composite SVG image of the entire active sheet
 * (ready for downloading as `.svg` or rasterizing to high-res `.png` for sharing!).
 */
export function buildCompositeSheetSvg(
  sheet: WebSheet,
  settings: PluginSettings
): { svg: string; width: number; height: number } {
  const layout = resolveWebSheetLayout(sheet, settings);
  const pad = 20;
  const colGap = 12;
  const rowGap = 12;
  const cellW = 190;
  const cellH = 225;
  const headerH = 34;

  const colWidths = new Array(Math.max(1, layout.colCount)).fill(cellW);
  const rowHeights: number[] = [];

  for (let r = 0; r < layout.rowCount; r++) {
    let hasDiag = false;
    let maxH = headerH;
    for (let c = 0; c < layout.colCount; c++) {
      const cell = layout.cells[r][c];
      if (cell.kind === "diagram" && cell.svgWidth && cell.svgHeight) {
        hasDiag = true;
        const scaledW = Math.max(cellW, Math.round((cell.svgWidth / Math.max(1, cell.svgHeight)) * cellH));
        if (scaledW > colWidths[c]) colWidths[c] = scaledW;
        const h = layout.rowHasHeaderMarks[r] ? Math.round(cellH * 1.16) : cellH;
        if (h > maxH) maxH = h;
      }
    }
    rowHeights.push(hasDiag ? maxH : headerH);
  }

  const totalW =
    pad * 2 +
    colWidths.reduce((s, w) => s + w, 0) +
    Math.max(0, colWidths.length - 1) * colGap;
  const totalH =
    pad * 2 +
    rowHeights.reduce((s, h) => s + h, 0) +
    Math.max(0, rowHeights.length - 1) * rowGap;

  const bg = settings.renderConfig.theme === "dark" ? "#111827" : "#FFFFFF";
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">`,
    `<rect width="${totalW}" height="${totalH}" fill="${bg}" />`,
  ];

  let y = pad;
  for (let r = 0; r < layout.rowCount; r++) {
    const rh = rowHeights[r];
    let x = pad;
    const rawRow = sheet.cells[r] ?? [];
    const isHeaderRow =
      rawRow.filter((c) => c.text.trim()).length === 1 &&
      Boolean(rawRow[0]?.style?.isHeader || layout.cells[r][0]?.kind === "text");

    if (isHeaderRow && rawRow[0]?.text.trim()) {
      const fill = settings.renderConfig.theme === "dark" ? "#1E293B" : "#EFF6FF";
      const txtCol = settings.renderConfig.theme === "dark" ? "#93C5FD" : "#1E3A8A";
      const barW = totalW - pad * 2;
      parts.push(
        `<rect x="${pad}" y="${y}" width="${barW}" height="${rh}" rx="6" fill="${fill}" />`,
        `<text x="${pad + 12}" y="${y + rh * 0.67}" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="${txtCol}">${escapeXml(rawRow[0].text.trim())}</text>`
      );
    } else {
      for (let c = 0; c < layout.colCount; c++) {
        const cw = colWidths[c];
        const cell = layout.cells[r][c];
        if (cell.kind === "diagram" && cell.svg) {
          // Embed inner SVG cleanly with preserveAspectRatio (strip outer width/height to avoid duplicate attrs)
          const inner = cell.svg.replace(/^<svg\b([^>]*)>/, (_, attrs: string) => {
            const cleanAttrs = attrs
              .replace(/\s+(?:width|height|x|y|preserveAspectRatio)\s*=\s*(?:"[^"]*"|'[^']*')/g, "");
            return `<svg x="${x}" y="${y}" width="${cw}" height="${rh}" preserveAspectRatio="xMidYMid meet"${cleanAttrs}>`;
          });
          parts.push(inner);
        } else if (cell.kind === "text" && cell.rawText.trim()) {
          const txtCol = settings.renderConfig.theme === "dark" ? "#E5E7EB" : "#1F2937";
          parts.push(
            `<text x="${x + 6}" y="${y + rh * 0.55}" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="600" fill="${txtCol}">${escapeXml(cell.rawText.trim())}</text>`
          );
        }
        x += cw + colGap;
      }
    }
    y += rh + rowGap;
  }

  parts.push(`</svg>`);
  return { svg: parts.join(""), width: totalW, height: totalH };
}

export async function exportSheetToPngBlob(
  sheet: WebSheet,
  settings: PluginSettings,
  dprScale = 2
): Promise<{ blob: Blob; fileName: string }> {
  const { svg, width, height } = buildCompositeSheetSvg(sheet, settings);
  const res = await rasterizeSvgToPng(svg, width, height, dprScale);
  const copy = new Uint8Array(res.bytes.byteLength);
  copy.set(res.bytes);
  return {
    blob: new Blob([copy.buffer], { type: "image/png" }),
    fileName: `${sanitizeFileStem(sheet.name)}.png`,
  };
}

export async function saveFileBlob(
  blob: Blob,
  suggestedName: string,
  mimeType: string,
  ext: string,
  description: string
): Promise<"saved_picker" | "downloaded" | "cancelled"> {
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
        types: [{ description, accept: { [mimeType]: [ext] } }],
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
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}
