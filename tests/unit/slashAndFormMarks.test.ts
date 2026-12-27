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
    expect(parseCellText("D.S. con rep.").marks?.leadingMarks).toEqual(["ds_con_rep"]);
    expect(parseCellText("D.C. con rep. al Fine").marks?.leadingMarks).toEqual(["dc_con_rep_al_fine"]);
    expect(parseCellText("D.C. al Fine").marks?.leadingMarks).toEqual(["dc_al_fine"]);
    expect(parseCellText("Fine").marks?.leadingMarks).toEqual(["fine"]);

    const dsConRepCell = parseCellText("G/B D.S. con rep.");
    expect(dsConRepCell.kind).toBe("single");
    expect(dsConRepCell.chords[0].displayName).toBe("G/B");
    expect(dsConRepCell.marks?.trailingMarks).toEqual(["ds_con_rep"]);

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
    expect(transposeCellText("G/B D.S. con rep.", 2)).toBe("A/C# D.S. con rep.");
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

    // D.S. con rep. badge renders cleanly alongside chord diagram
    const dsConRep = parseCellText("G/B D.S. con rep.");
    const dsSvg = renderCellDiagramsSvgWithMetrics(
      dsConRep.chords.map((chord) => ({ chord, voicing: resolveChordVoicings(chord)[0] })),
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG,
      dsConRep.marks
    );
    expect(dsSvg.svg).toContain(">D.S. con rep.</text>");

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

describe("Thumb (0) on 6th string & ergonomic G/slash fingerings", () => {
  it("uses thumb (0) on 6th string for D/F# ([0,0,0,1,3,2]) when enabled and switches cleanly when disabled", () => {
    const dfSharp = parseChordSymbol("D/F#")!;

    const withThumb = resolveChordVoicings(dfSharp, DEFAULT_INSTRUMENT_CONFIG, {
      useThumbOnSixthString: true,
    });
    expect(withThumb[0].frets).toEqual([2, 0, 0, 2, 3, 2]);
    expect(withThumb[0].fingers).toEqual([0, 0, 0, 1, 3, 2]);
    expect(withThumb[0].usesThumb).toBe(true);

    const svgThumb = renderCellDiagramsSvgWithMetrics(
      [{ chord: dfSharp, voicing: withThumb[0] }],
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG
    ).svg;
    expect(svgThumb).toContain(">0</text>");
    expect(svgThumb).toContain(">1</text>");
    expect(svgThumb).toContain(">3</text>");
    expect(svgThumb).toContain(">2</text>");

    const withoutThumb = resolveChordVoicings(dfSharp, DEFAULT_INSTRUMENT_CONFIG, {
      useThumbOnSixthString: false,
    });
    expect(withoutThumb[0].frets).toEqual([2, 0, 0, 2, 3, 2]);
    expect(withoutThumb[0].fingers).toEqual([1, 0, 0, 2, 4, 3]);
    expect(withoutThumb[0].usesThumb).toBeUndefined();

    const svgNoThumb = renderCellDiagramsSvgWithMetrics(
      [{ chord: dfSharp, voicing: withoutThumb[0] }],
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG
    ).svg;
    expect(svgNoThumb).not.toContain(">0</text>");

    // Render cache keys must distinguish thumb vs non-thumb on identical frets
    const keyThumb = buildRenderCacheKey(
      [{ chord: dfSharp, voicing: withThumb[0] }],
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG
    );
    const keyNoThumb = buildRenderCacheKey(
      [{ chord: dfSharp, voicing: withoutThumb[0] }],
      DEFAULT_RENDER_CONFIG,
      DEFAULT_INSTRUMENT_CONFIG
    );
    expect(keyThumb).not.toBe(keyNoThumb);
  });

  it("uses pinky (4) on 1st string for open G voicings (never finger 3 on 1st string)", () => {
    const g = parseChordSymbol("G")!;
    const voicings = resolveChordVoicings(g, DEFAULT_INSTRUMENT_CONFIG);
    // 3-finger open G (320003) uses 3-2-0-0-0-4
    expect(voicings[0].frets).toEqual([3, 2, 0, 0, 0, 3]);
    expect(voicings[0].fingers).toEqual([3, 2, 0, 0, 0, 4]);
    // 4-finger open G (320033) uses 2-1-0-0-3-4
    expect(voicings[1].frets).toEqual([3, 2, 0, 0, 3, 3]);
    expect(voicings[1].fingers).toEqual([2, 1, 0, 0, 3, 4]);
  });

  it("keeps D -> D/F# thumb transition effortlessly anchored on fingers 1, 3, 2", () => {
    const prog = parseCellText("D D/F#");
    const candsThumb = prog.chords.map((c) =>
      resolveChordVoicings(c, DEFAULT_INSTRUMENT_CONFIG, { useThumbOnSixthString: true })
    );
    const candsNoThumb = prog.chords.map((c) =>
      resolveChordVoicings(c, DEFAULT_INSTRUMENT_CONFIG, { useThumbOnSixthString: false })
    );
    const optThumb = optimizeProgression(candsThumb, { enabled: true, loopWeight: 0 });
    const optNoThumb = optimizeProgression(candsNoThumb, { enabled: true, loopWeight: 0 });

    expect(optThumb.stepTransitionCosts[0]).toBeLessThan(optNoThumb.stepTransitionCosts[0]);
    expect(optThumb.voicings[1].usesThumb).toBe(true);
    expect(optThumb.voicings[1].fingers).toEqual([0, 0, 0, 1, 3, 2]);
  });
});
