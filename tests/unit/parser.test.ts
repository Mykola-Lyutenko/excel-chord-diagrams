import { describe, expect, it } from "vitest";
import { parseChordSymbol } from "../../src/chords/parser/chordParser";
import { parseCellText } from "../../src/chords/parser/tokenizer";

describe("parseChordSymbol", () => {
  it("parses standard international chords and qualities", () => {
    const am = parseChordSymbol("Am");
    expect(am).not.toBeNull();
    expect(am?.root).toBe(9);
    expect(am?.quality).toBe("minor");
    expect(am?.qualityKey).toBe("m");
    expect(am?.canonicalKey).toBe("9:m");

    const fSharpHalfDim = parseChordSymbol("F#m7b5");
    expect(fSharpHalfDim?.root).toBe(6);
    expect(fSharpHalfDim?.qualityKey).toBe("m7b5");

    const c69 = parseChordSymbol("C6/9");
    expect(c69?.root).toBe(0);
    expect(c69?.bass).toBeUndefined();
    expect(c69?.qualityKey).toBe("6/9");

    const slash69 = parseChordSymbol("C6/9/G");
    expect(slash69?.root).toBe(0);
    expect(slash69?.qualityKey).toBe("6/9");
    expect(slash69?.bass).toBe(7);
  });

  it("handles musical Unicode symbols and aliases", () => {
    expect(parseChordSymbol("CΔ7")?.qualityKey).toBe("maj7");
    expect(parseChordSymbol("CΔ")?.qualityKey).toBe("maj7");
    expect(parseChordSymbol("Aø")?.qualityKey).toBe("m7b5");
    expect(parseChordSymbol("B°")?.qualityKey).toBe("dim");
    expect(parseChordSymbol("E♭m7")?.root).toBe(3);
    expect(parseChordSymbol("F♯7(b9)")?.qualityKey).toBe("7b9");
    expect(parseChordSymbol("Cm(maj7)")?.qualityKey).toBe("mMaj7");
    expect(parseChordSymbol("A-7")?.qualityKey).toBe("m7");
  });

  it("supports international (default) vs European H/B notation", () => {
    // International default: B = 11, Bb = 10, H = invalid
    expect(parseChordSymbol("B", "intl")?.root).toBe(11);
    expect(parseChordSymbol("Bb", "intl")?.root).toBe(10);
    expect(parseChordSymbol("Hm", "intl")).toBeNull();

    // European H/B: H = 11, B = 10
    expect(parseChordSymbol("H", "eu_h")?.root).toBe(11);
    expect(parseChordSymbol("Hm", "eu_h")?.root).toBe(11);
    expect(parseChordSymbol("B", "eu_h")?.root).toBe(10);
    expect(parseChordSymbol("Bm", "eu_h")?.root).toBe(10);
  });

  it("normalizes accidental Cyrillic homoglyphs in chords without mangling Ukrainian prose", () => {
    // Cyrillic А + м -> Am
    const cyrAm = parseChordSymbol("Ам");
    expect(cyrAm?.root).toBe(9);
    expect(cyrAm?.qualityKey).toBe("m");

    // Cyrillic С -> C, Е7 -> E7
    expect(parseChordSymbol("С")?.root).toBe(0);
    expect(parseChordSymbol("Е7")?.root).toBe(4);
    expect(parseChordSymbol("Е7")?.qualityKey).toBe("7");

    // Real Ukrainian words must return null
    expect(parseChordSymbol("Приспів")).toBeNull();
    expect(parseChordSymbol("Куплет")).toBeNull();
    expect(parseChordSymbol("Акорд")).toBeNull();
  });

  it("parses inline base fret hints and explicit fret brackets", () => {
    const hinted = parseChordSymbol("Am(5)");
    expect(hinted?.root).toBe(9);
    expect(hinted?.explicitBaseFret).toBe(5);

    const explicit = parseChordSymbol("C [x32010]");
    expect(explicit?.root).toBe(0);
    expect(explicit?.explicitFrets).toEqual(["x", 3, 2, 0, 1, 0]);

    const highFret = parseChordSymbol("A [x,12,14,14,14,12]");
    expect(highFret?.explicitFrets).toEqual(["x", 12, 14, 14, 14, 12]);
  });
});

describe("parseCellText", () => {
  it("classifies single chords and progressions cleanly", () => {
    const single = parseCellText("  F#m7  ");
    expect(single.kind).toBe("single");
    expect(single.chords).toHaveLength(1);
    expect(single.chords[0].displayName).toBe("F#m7");

    const prog = parseCellText("| Am | F | C | G |");
    expect(prog.kind).toBe("progression");
    expect(prog.chords.map((c) => c.displayName)).toEqual(["Am", "F", "C", "G"]);
    expect(prog.separators.every((s) => s.includes("|"))).toBe(true);

    const dashProg = parseCellText("Am - Dm7 - E7/G# - Am");
    expect(dashProg.kind).toBe("progression");
    expect(dashProg.chords.map((c) => c.displayName)).toEqual(["Am", "Dm7", "E7/G#", "Am"]);
  });

  it("ignores headings, lyrics, numbers, and empty cells", () => {
    expect(parseCellText("").kind).toBe("empty");
    expect(parseCellText("   ").kind).toBe("empty");
    expect(parseCellText("Приспів:").kind).toBe("ignored");
    expect(parseCellText("Куплет 1").kind).toBe("ignored");
    expect(parseCellText("BPM: 120").kind).toBe("ignored");
    expect(parseCellText("123.45").kind).toBe("ignored");
    expect(parseCellText("A song about C major").kind).toBe("ignored");
  });

  it("flags mistyped chords as invalid with specific invalidTokens", () => {
    const typoSingle = parseCellText("Am99");
    expect(typoSingle.kind).toBe("invalid");
    expect(typoSingle.invalidTokens).toEqual(["Am99"]);

    const typoInProg = parseCellText("Am F C99 G");
    expect(typoInProg.kind).toBe("invalid");
    expect(typoInProg.invalidTokens).toEqual(["C99"]);
  });
});
