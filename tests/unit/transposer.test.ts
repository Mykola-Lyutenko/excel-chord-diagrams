import { describe, expect, it } from "vitest";
import { parseChordSymbol } from "../../src/chords/parser/chordParser";
import {
  transposeCellText,
  transposeChordSymbol,
} from "../../src/chords/transpose/transposer";

describe("transposer", () => {
  it("transposes single chords and slash chords accurately", () => {
    const cg = parseChordSymbol("C/G")!;
    const da = transposeChordSymbol(cg, 2);
    expect(da.displayName).toBe("D/A");
    expect(da.root).toBe(2);
    expect(da.bass).toBe(9);

    const am = parseChordSymbol("Am")!;
    expect(transposeChordSymbol(am, 1, { preferFlats: true }).displayName).toBe("Bbm");
    expect(transposeChordSymbol(am, 1, { preferFlats: false }).displayName).toBe("A#m");
    expect(transposeChordSymbol(am, -2).displayName).toBe("Gm");
  });

  it("respects European H/B notation when requested", () => {
    const a = parseChordSymbol("Am", "eu_h")!;
    expect(transposeChordSymbol(a, 2, { notation: "eu_h" }).displayName).toBe("Hm");
    expect(transposeChordSymbol(a, 1, { notation: "eu_h" }).displayName).toBe("Bm");
  });

  it("transposes full cell progressions while preserving separators", () => {
    expect(transposeCellText("| Am | F | C | G |", 2)).toBe("| Bm | G | D | A |");
    expect(transposeCellText("Am - Dm7 - E7", -2)).toBe("Gm - Cm7 - D7");
    expect(transposeCellText("Приспів:", 3)).toBe("Приспів:");
  });
});
