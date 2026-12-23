import { describe, expect, it } from "vitest";
import { parseChordSymbol } from "../../src/chords/parser/chordParser";
import {
  buildRenderCacheKey,
  LruCache,
} from "../../src/chords/renderer/renderCache";
import {
  escapeXml,
  renderCellDiagramsSvgWithMetrics,
  renderSingleChordSvg,
} from "../../src/chords/renderer/svgRenderer";
import { DEFAULT_RENDER_CONFIG } from "../../src/chords/types";
import { resolveChordVoicings } from "../../src/chords/voicings/voicingResolver";

describe("svgRenderer", () => {
  it("renders valid single-chord SVG with title, markers, dots, and barres", () => {
    const f = parseChordSymbol("F")!;
    const fBarre = resolveChordVoicings(f)[0];
    const svg = renderSingleChordSvg(f, fBarre, DEFAULT_RENDER_CONFIG);

    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).toContain(">F</text>");
    // Barre pill rendered as rounded rect
    expect(svg).toContain("<rect ");
    expect(svg).toContain("<circle ");
  });

  it("renders base fret label for higher positions and mirrors for left-handed mode", () => {
    const am5 = resolveChordVoicings(parseChordSymbol("Am(5)")!)[0];
    const rightHanded = renderSingleChordSvg(parseChordSymbol("Am")!, am5, {
      ...DEFAULT_RENDER_CONFIG,
      leftHanded: false,
    });
    const leftHanded = renderSingleChordSvg(parseChordSymbol("Am")!, am5, {
      ...DEFAULT_RENDER_CONFIG,
      leftHanded: true,
    });

    expect(rightHanded).toContain("5fr");
    expect(rightHanded).toContain('text-anchor="end"');
    expect(leftHanded).toContain("5fr");
    expect(leftHanded).toContain('text-anchor="start"');
  });

  it("renders multi-chord progression strip and wraps rows beyond maxChordsPerRow", () => {
    const chords = ["Am", "F", "C", "G", "Dm", "E7"].map((t) => {
      const c = parseChordSymbol(t)!;
      return { chord: c, voicing: resolveChordVoicings(c)[0], barBefore: true };
    });

    const singleRow = renderCellDiagramsSvgWithMetrics(chords.slice(0, 4), {
      ...DEFAULT_RENDER_CONFIG,
      maxChordsPerRow: 4,
    });
    expect(singleRow.width).toBeGreaterThan(800);
    expect(singleRow.height).toBeLessThan(300);
    expect(singleRow.svg).toContain("stroke-dasharray");

    const wrapped = renderCellDiagramsSvgWithMetrics(chords, {
      ...DEFAULT_RENDER_CONFIG,
      maxChordsPerRow: 4,
    });
    expect(wrapped.height).toBeGreaterThan(500);
  });

  it("supports transparent background and XML escaping", () => {
    const am = parseChordSymbol("Am")!;
    const svg = renderSingleChordSvg(am, resolveChordVoicings(am)[0], {
      ...DEFAULT_RENDER_CONFIG,
      theme: "transparent",
    });
    expect(svg).not.toContain("<rect ");
    expect(escapeXml(`<script>&"test"'`)).toBe("&lt;script&gt;&amp;&quot;test&quot;&apos;");
  });
});

describe("LruCache & buildRenderCacheKey", () => {
  it("evicts least recently used entry and tracks hit/miss stats", () => {
    const cache = new LruCache<string, number>(2);
    cache.set("a", 1);
    cache.set("b", 2);
    expect(cache.get("a")).toBe(1); // "a" becomes most recent
    cache.set("c", 3); // "b" evicted

    expect(cache.has("b")).toBe(false);
    expect(cache.get("a")).toBe(1);
    expect(cache.get("c")).toBe(3);
    expect(cache.get("missing")).toBeUndefined();
    expect(cache.stats).toEqual({ hits: 3, misses: 1, size: 2, maxEntries: 2 });
  });

  it("produces deterministic cache keys that change when config changes", () => {
    const c = parseChordSymbol("Am")!;
    const item = [{ chord: c, voicing: resolveChordVoicings(c)[0] }];
    const k1 = buildRenderCacheKey(item, DEFAULT_RENDER_CONFIG);
    const k2 = buildRenderCacheKey(item, DEFAULT_RENDER_CONFIG);
    const k3 = buildRenderCacheKey(item, { ...DEFAULT_RENDER_CONFIG, leftHanded: true });

    expect(k1).toBe(k2);
    expect(k1).not.toBe(k3);
  });
});
