import { describe, expect, it } from "vitest";
import {
  decodeAltText,
  encodeAltText,
  extractLocalImageInfo,
} from "../../src/excel/altTextCodec";

describe("altTextCodec", () => {
  it("round-trips single chord and progression metadata with pinned voicings", () => {
    const encoded = encodeAltText({
      schemaVersion: 1,
      rawText: "| Am | F | C | G |",
      voicingIndices: [0, 1, 0, 2],
      notation: "intl",
      optimized: true,
      pinned: { 1: 1, 3: 2 },
    });

    expect(encoded.startsWith("| Am | F | C | G |\n[xcd:v1|")).toBe(true);

    const decoded = decodeAltText(encoded);
    expect(decoded).toEqual({
      schemaVersion: 1,
      rawText: "| Am | F | C | G |",
      voicingIndices: [0, 1, 0, 2],
      notation: "intl",
      optimized: true,
      pinned: { 1: 1, 3: 2 },
    });
  });

  it("preserves multiline rawText and European H/B notation", () => {
    const encoded = encodeAltText({
      schemaVersion: 1,
      rawText: "Hm Em\nF#7 Hm",
      voicingIndices: [0, 0, 1, 0],
      notation: "eu_h",
      optimized: false,
    });

    const decoded = decodeAltText(encoded);
    expect(decoded?.rawText).toBe("Hm Em\nF#7 Hm");
    expect(decoded?.notation).toBe("eu_h");
    expect(decoded?.optimized).toBe(false);
    expect(decoded?.pinned).toBeUndefined();
  });

  it("returns null for non-plugin altText and inspects LocalImage valuesAsJson", () => {
    expect(decodeAltText(undefined)).toBeNull();
    expect(decodeAltText("Just a regular image")).toBeNull();

    const alt = encodeAltText({
      schemaVersion: 1,
      rawText: "Am7",
      voicingIndices: [0],
      notation: "intl",
      optimized: true,
    });
    const info = extractLocalImageInfo({
      type: "LocalImage",
      altText: alt,
      image: { cachedUid: "{GUID-123}" },
    });

    expect(info.isLocalImage).toBe(true);
    expect(info.cachedUid).toBe("{GUID-123}");
    expect(info.metadata?.rawText).toBe("Am7");

    expect(extractLocalImageInfo({ type: "String", basicValue: "Am7" }).isLocalImage).toBe(false);
  });
});
