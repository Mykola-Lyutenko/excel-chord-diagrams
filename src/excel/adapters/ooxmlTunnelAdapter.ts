import JSZip from "jszip";
import { escapeXml } from "../../chords/renderer/svgRenderer";
import type {
  CellWriteTask,
  IExcelOutputAdapter,
  WriteAdapterResult,
} from "./outputAdapter";

export interface OoxmlRichImageItem {
  renderKey: string;
  pngBytes: Uint8Array;
  altText: string;
}

/**
 * Builds a minimal, self-contained OOXML `.xlsx` (Base64) containing a single worksheet
 * whose column A (`A1:A{N}`) embeds each unique `(renderKey, altText)` diagram via `xl/richData/*`.
 * Deduplicates PNG media files inside `xl/media/` by `renderKey`.
 */
export async function buildOoxmlRichImageWorkbook(
  items: OoxmlRichImageItem[],
  sheetName = "_xcd_tmp"
): Promise<string> {
  const zip = new JSZip();

  // Deduplicate binary PNG media by renderKey
  const mediaIndexByKey = new Map<string, number>();
  const uniqueMediaBytes: Uint8Array[] = [];
  const rvEntries: Array<{ mediaIdx: number; altText: string }> = [];

  for (const item of items) {
    let mediaIdx = mediaIndexByKey.get(item.renderKey);
    if (mediaIdx === undefined) {
      mediaIdx = uniqueMediaBytes.length;
      mediaIndexByKey.set(item.renderKey, mediaIdx);
      uniqueMediaBytes.push(item.pngBytes);
    }
    rvEntries.push({ mediaIdx, altText: item.altText });
  }

  const rvCount = rvEntries.length;

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="png" ContentType="image/png"/>` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
      `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
      `<Override PartName="/xl/metadata.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml"/>` +
      `<Override PartName="/xl/richData/richValueRel.xml" ContentType="application/vnd.ms-excel.richvaluerel+xml"/>` +
      `<Override PartName="/xl/richData/rdrichvalue.xml" ContentType="application/vnd.ms-excel.rdrichvalue+xml"/>` +
      `<Override PartName="/xl/richData/rdrichvaluestructure.xml" ContentType="application/vnd.ms-excel.rdrichvaluestructure+xml"/>` +
      `<Override PartName="/xl/richData/rdRichValueTypes.xml" ContentType="application/vnd.ms-excel.rdrichvaluetypes+xml"/>` +
      `</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`
  );

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
      `<extLst>` +
      `<ext uri="{B58B0392-4F1F-4190-BB64-5DF3571DCE5F}" xmlns:xcalcf="http://schemas.microsoft.com/office/spreadsheetml/2018/calcfeatures">` +
      `<xcalcf:calcFeatures><xcalcf:feature name="microsoft.com:RD"/></xcalcf:calcFeatures>` +
      `</ext>` +
      `</extLst>` +
      `</workbook>`
  );

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
      `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
      `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata" Target="metadata.xml"/>` +
      `<Relationship Id="rId4" Type="http://schemas.microsoft.com/office/2022/10/relationships/richValueRel" Target="richData/richValueRel.xml"/>` +
      `<Relationship Id="rId5" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue" Target="richData/rdrichvalue.xml"/>` +
      `<Relationship Id="rId6" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure" Target="richData/rdrichvaluestructure.xml"/>` +
      `<Relationship Id="rId7" Type="http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueTypes" Target="richData/rdRichValueTypes.xml"/>` +
      `</Relationships>`
  );

  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>` +
      `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
      `</styleSheet>`
  );

  const sheetRowsXml = rvEntries
    .map(
      (_, idx) =>
        `<row r="${idx + 1}"><c r="A${idx + 1}" t="e" vm="${idx + 1}"><v>#VALUE!</v></c></row>`
    )
    .join("");

  zip.file(
    "xl/worksheets/sheet1.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<dimension ref="A1:A${Math.max(1, rvCount)}"/>` +
      `<sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews>` +
      `<sheetFormatPr defaultRowHeight="15"/>` +
      `<sheetData>${sheetRowsXml}</sheetData>` +
      `</worksheet>`
  );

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
      `<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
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
      `<rvStructures xmlns="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata" count="1">` +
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
      `<rvData xmlns="http://schemas.microsoft.com/office/spreadsheetml/2017/richdata" count="${rvCount}">` +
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

  return zip.generateAsync({ type: "base64", compression: "DEFLATE" });
}

/**
 * Tier 2 (Automatic In-Cell Fallback) output adapter:
 * Generates an in-memory OOXML `.xlsx` via JSZip with `xl/richData/*`, imports a temporary
 * worksheet via `insertWorksheetsFromBase64`, copies in-cell images to target cells via `copyFrom`,
 * and deletes the temporary sheet. Works 100% offline and in-place without opening a new workbook.
 */
export class OoxmlTunnelOutputAdapter implements IExcelOutputAdapter {
  readonly id = "ooxml_tunnel" as const;
  readonly label = "OOXML Tunnel (В клітинку)";

  async writeCells(
    context: Excel.RequestContext,
    _sheet: Excel.Worksheet,
    baseRange: Excel.Range,
    tasks: CellWriteTask[]
  ): Promise<WriteAdapterResult> {
    if (tasks.length === 0) {
      return { adapterId: this.id, adapterLabel: this.label, writtenCount: 0 };
    }

    // Deduplicate (renderKey, altText) cells in the temp sheet
    const uniqueKeyToRow = new Map<string, number>();
    const uniqueItems: OoxmlRichImageItem[] = [];
    const taskRowIndices: number[] = [];

    for (const t of tasks) {
      const pairKey = `${t.renderKey}::${t.altText}`;
      let rowNum = uniqueKeyToRow.get(pairKey);
      if (rowNum === undefined) {
        rowNum = uniqueItems.length + 1;
        uniqueKeyToRow.set(pairKey, rowNum);
        uniqueItems.push({
          renderKey: t.renderKey,
          pngBytes: t.png.bytes,
          altText: t.altText,
        });
      }
      taskRowIndices.push(rowNum);
    }

    const tmpName = `_xcd_${Date.now().toString(36).slice(-5)}`;
    const xlsxBase64 = await buildOoxmlRichImageWorkbook(uniqueItems, tmpName);

    const wb = context.workbook;
    const insertedIds = wb.insertWorksheetsFromBase64(xlsxBase64, {
      positionType: Excel.WorksheetPositionType.end,
    });
    await context.sync();

    const tmpSheet = wb.worksheets.getItem(insertedIds.value[0]);
    try {
      for (let i = 0; i < tasks.length; i++) {
        const t = tasks[i];
        const srcCell = tmpSheet.getRange(`A${taskRowIndices[i]}`);
        const dstCell = baseRange.getCell(t.rowOffset, t.colOffset);
        dstCell.copyFrom(srcCell, Excel.RangeCopyType.values);
      }
      await context.sync();
    } finally {
      tmpSheet.delete();
      await context.sync();
    }

    return { adapterId: this.id, adapterLabel: this.label, writtenCount: tasks.length };
  }
}
