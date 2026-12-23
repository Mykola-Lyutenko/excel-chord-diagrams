import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { buildOoxmlRichImageWorkbook } from "../../src/excel/adapters/ooxmlTunnelAdapter";

describe("buildOoxmlRichImageWorkbook (OOXML Tunnel Tier 2)", () => {
  it("generates a valid .xlsx package with deduplicated PNG media and altText in richData", async () => {
    const pngA = new Uint8Array([137, 80, 78, 71, 1, 2, 3, 4]);
    const pngB = new Uint8Array([137, 80, 78, 71, 5, 6, 7, 8]);

    const b64 = await buildOoxmlRichImageWorkbook(
      [
        { renderKey: "k_am", pngBytes: pngA, altText: "Am\n[xcd:v1|v=0|n=intl|o=1]" },
        { renderKey: "k_c", pngBytes: pngB, altText: "C & G\n[xcd:v1|v=0|n=intl|o=1]" },
        { renderKey: "k_am", pngBytes: pngA, altText: "Am (dup)\n[xcd:v1|v=0|n=intl|o=1]" },
      ],
      "_xcd_tmp"
    );

    const zip = await JSZip.loadAsync(b64, { base64: true });

    // PNG binary deduplication: 3 cells, but only 2 unique PNG files!
    expect(zip.file("xl/media/image1.png")).not.toBeNull();
    expect(zip.file("xl/media/image2.png")).not.toBeNull();
    expect(zip.file("xl/media/image3.png")).toBeNull();

    const sheetXml = await zip.file("xl/worksheets/sheet1.xml")!.async("string");
    expect(sheetXml).toContain('r="A1" t="e" vm="1"');
    expect(sheetXml).toContain('r="A2" t="e" vm="2"');
    expect(sheetXml).toContain('r="A3" t="e" vm="3"');

    const metaXml = await zip.file("xl/metadata.xml")!.async("string");
    expect(metaXml).toContain('futureMetadata name="XLRICHVALUE" count="3"');
    expect(metaXml).toContain('valueMetadata count="3"');

    const structXml = await zip.file("xl/richData/rdrichvaluestructure.xml")!.async("string");
    expect(structXml).toContain('_rvRel:LocalImageIdentifier');
    expect(structXml).toContain('n="CalcOrigin"');
    expect(structXml).toContain('n="Text" t="s"');

    const rvXml = await zip.file("xl/richData/rdrichvalue.xml")!.async("string");
    expect(rvXml).toContain('count="3"');
    // Row 1 & Row 3 both reference media index 0; Row 2 references media index 1 & XML-escaped "&amp;"
    expect(rvXml).toContain("<v>0</v><v>5</v><v>Am");
    expect(rvXml).toContain("<v>1</v><v>5</v><v>C &amp; G");
    expect(rvXml).toContain("<v>0</v><v>5</v><v>Am (dup)");
  });
});
