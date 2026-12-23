import { describe, expect, it } from "vitest";
import {
  buildRenderCacheKey,
  DEFAULT_INSTRUMENT_CONFIG,
  DEFAULT_RENDER_CONFIG,
  findTuningPreset,
  getDefaultInstrumentConfig,
  getLowestSoundingPitchClass,
  optimizeProgression,
  parseCellText,
  parseChordSymbol,
  renderCellDiagramsSvgWithMetrics,
  resolveChordVoicings,
  transposeCellText,
  type ActiveInstrumentConfig,
} from "../../src/chords";

describe("Strict slash-chord lowest-bass guarantee", () => {
  const slashChords = [
    "C/G",
    "C/B",
    "C/Bb",
    "D/F#",
    "D/C",
    "Am/G",
    "Am/F#",
    "Dm/C",
    "F/A",
    "Em/D",
    "G/F#",
    "A/G",
    "E/G#",
    "Bm/A",
    "F#m/E",
    "G/D",
  ];

  it("enforces lowest sounding pitch == slash bass as primary voicing on Standard Guitar", () => {
    for (const token of slashChords) {
      const chord = parseChordSymbol(token)!;
      const voicings = resolveChordVoicings(chord, DEFAULT_INSTRUMENT_CONFIG);
      expect(voicings.length, `No voicings for ${token}`).toBeGreaterThan(0);
      expect(
        getLowestSoundingPitchClass(voicings[0], DEFAULT_INSTRUMENT_CONFIG.tuningMidi),
        `Wrong bass for ${token}: frets=[${voicings[0].frets.join(",")}]`
      ).toBe(chord.bass);
    }
  });

  it("enforces lowest sounding pitch == slash bass on Drop D, Bass, Mandolin, Ukulele, and Piano", () => {
    const dropD: ActiveInstrumentConfig = {
      instrumentId: "guitar-6",
      tuningId: "drop_d",
      tuningMidi: [...findTuningPreset("guitar-6", "drop_d")!.midi],
    };
    const instruments: ActiveInstrumentConfig[] = [
      dropD,
      getDefaultInstrumentConfig("bass-4"),
      getDefaultInstrumentConfig("mandolin"),
      getDefaultInstrumentConfig("ukulele"),
      getDefaultInstrumentConfig("piano"),
    ];

    const testTokens = ["C/G", "D/F#", "Am/G", "G/B", "Dm/C", "F/A"];
    for (const inst of instruments) {
      for (const token of testTokens) {
        const chord = parseChordSymbol(token)!;
        const voicings = resolveChordVoicings(chord, inst);
        expect(voicings.length).toBeGreaterThan(0);

        // Primary voicing MUST have exact slash bass on the bottom
        expect(
          getLowestSoundingPitchClass(voicings[0], inst.tuningMidi),
          `Wrong bass for ${token} on ${inst.instrumentId}`
        ).toBe(chord.bass);

        // For piano, ALL inversions must preserve slash bass as lowest MIDI key
        if (inst.instrumentId === "piano") {
          for (const v of voicings) {
            expect(getLowestSoundingPitchClass(v)).toBe(chord.bass);
          }
        }
      }
    }
  });

  it("preserves exact walking-bass slash notes even after Viterbi global optimization", () => {
    const parsed = parseCellText("| C | C/B | Am | Am/G | F | C/E | Dm7 | G |");
    const cands = parsed.chords.map((c) => resolveChordVoicings(c, DEFAULT_INSTRUMENT_CONFIG));
    const opt = optimizeProgression(cands, { enabled: true, loopWeight: 0.25 });

    parsed.chords.forEach((chord, idx) => {
      if (chord.bass !== undefined) {
        expect(
          getLowestSoundingPitchClass(opt.voicings[idx], DEFAULT_INSTRUMENT_CONFIG.tuningMidi),
          `Viterbi dropped bass on ${chord.displayName}`
        ).toBe(chord.bass);
      }
    });
  });
});

describe("Reprises, Voltas, Codas, Segno, D.S., D.C., Fine", () => {
  it("parses repeat signs, repeat counts, inline repeats, voltas, and navigation marks with chords", () => {
    const rep = parseCellText("|: Am | F | C | G :| x2");
    expect(rep.kind).toBe("progression");
    expect(rep.chords.map((c) => c.displayName)).toEqual(["Am", "F", "C", "G"]);
    expect(rep.marks?.repeatStart).toBe(true);
    expect(rep.marks?.repeatEnd).toBe(true);
    expect(rep.marks?.repeatCount).toBe(2);

    const inlineRep = parseCellText("Am F :|: C G");
    expect(inlineRep.kind).toBe("progression");
    expect(inlineRep.marks?.innerRepeats).toEqual({ 2: "both" });

    const volta1 = parseCellText("[1.] Dm E7 :|");
    expect(volta1.kind).toBe("progression");
    expect(volta1.marks?.volta).toBe("1.");
    expect(volta1.marks?.repeatEnd).toBe(true);

    const volta2 = parseCellText("2. Am (Fine)");
    expect(volta2.kind).toBe("single");
    expect(volta2.marks?.volta).toBe("2.");
    expect(volta2.marks?.trailingMarks).toEqual(["fine"]);

    const segnoToCoda = parseCellText("𝄋 |: Am F C G :| To Coda");
    expect(segnoToCoda.kind).toBe("progression");
    expect(segnoToCoda.marks?.leadingMarks).toEqual(["segno"]);
    expect(segnoToCoda.marks?.repeatStart).toBe(true);
    expect(segnoToCoda.marks?.repeatEnd).toBe(true);
    expect(segnoToCoda.marks?.trailingMarks).toEqual(["to_coda"]);

    const codaWithChords = parseCellText("Coda: Am F C G");
    expect(codaWithChords.kind).toBe("progression");
    expect(codaWithChords.marks?.leadingMarks).toEqual(["coda"]);
  });

  it("parses standalone repeat, volta, coda, segno, D.S./D.C., and Fine cells as kind='notation'", () => {
    expect(parseCellText("|:").kind).toBe("notation");
    expect(parseCellText("|:").marks?.repeatStart).toBe(true);

    const endRep = parseCellText(":| x3");
    expect(endRep.kind).toBe("notation");
    expect(endRep.marks?.repeatEnd).toBe(true);
    expect(endRep.marks?.repeatCount).toBe(3);

    const dblRep = parseCellText(":|:");
    expect(dblRep.kind).toBe("notation");
    expect(dblRep.marks?.repeatStart).toBe(true);
    expect(dblRep.marks?.repeatEnd).toBe(true);

    expect(parseCellText("[1.]").kind).toBe("notation");
    expect(parseCellText("[1.]").marks?.volta).toBe("1.");
    expect(parseCellText("[2.]").marks?.volta).toBe("2.");

    expect(parseCellText("Coda").marks?.leadingMarks).toEqual(["coda"]);
    expect(parseCellText("Segno").marks?.leadingMarks).toEqual(["segno"]);
    expect(parseCellText("To Coda").marks?.leadingMarks).toEqual(["to_coda"]);
    expect(parseCellText("D.S. al Coda").marks?.leadingMarks).toEqual(["ds_al_coda"]);
    expect(parseCellText("D.C. al Fine").marks?.leadingMarks).toEqual(["dc_al_fine"]);
    expect(parseCellText("Fine").marks?.leadingMarks).toEqual(["fine"]);

    // Ukrainian section labels & ordinary prose remain safely ignored
    expect(parseCellText("Кода").kind).toBe("ignored");
    expect(parseCellText("Сеньйо").kind).toBe("ignored");
    expect(parseCellText("Фінал").kind).toBe("ignored");
    expect(parseCellText("До коди").kind).toBe("ignored");
    expect(parseCellText("1. вольта").kind).toBe("ignored");
    expect(parseCellText("1. Вступ").kind).toBe("ignored");
    expect(parseCellText("Приспів:").kind).toBe("ignored");
    expect(parseCellText("Куплет 1").kind).toBe("ignored");
  });

  it("preserves reprises, voltas, and codas intact during transposition", () => {
    expect(transposeCellText("|: Am | F | C | G :| x2", 2)).toBe("|: Bm | G | D | A :| x2");
    expect(transposeCellText("[1.] Dm E7 :|", 2)).toBe("[1.] Em F#7 :|");
    expect(transposeCellText("Coda: Am F (To Coda)", -2, { preferFlats: true })).toBe(
      "Coda: Gm Eb (To Coda)"
    );
    expect(transposeCellText("D.S. al Coda", 3)).toBe("D.S. al Coda");
  });

  it("renders crisp pure-vector SVG for chord+marks and standalone notation cells with distinct cache keys", () => {
    const parsed = parseCellText("[1.] |: Am F :| x2");
    const items = parsed.chords.map((chord) => ({
      chord,
      voicing: resolveChordVoicings(chord)[0],
    }));

    const rendered = renderCellDiagramsSvgWithMetrics(
      items,
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG,
      parsed.marks
    );
    expect(rendered.svg.startsWith("<svg ")).toBe(true);
    expect(rendered.svg).toContain(">1.</text>");
    expect(rendered.svg).toContain(">×2</text>");
    expect(rendered.svg).toContain("<path "); // volta bracket

    // Standalone Coda, Segno, and Repeat render valid pure-vector SVG
    for (const token of ["Coda", "Segno", "D.S. al Coda", "|: ", ":| x2", "[2.]"]) {
      const p = parseCellText(token);
      expect(p.kind).toBe("notation");
      const out = renderCellDiagramsSvgWithMetrics(
        [],
        DEFAULT_RENDER_CONFIG,
        DEFAULT_INSTRUMENT_CONFIG,
        p.marks
      );
      expect(out.svg.startsWith("<svg ")).toBe(true);
      expect(out.width).toBeGreaterThan(100);
    }

    // Cache keys distinguish plain Am from |: Am :|
    const am = parseChordSymbol("Am")!;
    const amItem = [{ chord: am, voicing: resolveChordVoicings(am)[0] }];
    const kPlain = buildRenderCacheKey(amItem, DEFAULT_RENDER_CONFIG, DEFAULT_INSTRUMENT_CONFIG);
    const kRepeat = buildRenderCacheKey(
      amItem,
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG,
      { repeatStart: true, repeatEnd: true }
    );
    expect(kPlain).not.toBe(kRepeat);
  });
});
