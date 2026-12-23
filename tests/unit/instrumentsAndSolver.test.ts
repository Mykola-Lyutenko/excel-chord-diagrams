import { describe, expect, it } from "vitest";
import {
  ALL_INSTRUMENTS,
  DEFAULT_RENDER_CONFIG,
  findTuningPreset,
  getChordIntervals,
  getDefaultInstrumentConfig,
  optimizeProgression,
  parseCellText,
  parseChordSymbol,
  PIANO_MAX_MIDI,
  PIANO_MIN_MIDI,
  renderCellDiagramsSvgWithMetrics,
  renderSingleChordSvg,
  resolveChordVoicings,
  type ActiveInstrumentConfig,
} from "../../src/chords";
import { decodeAltText, encodeAltText } from "../../src/excel/altTextCodec";

describe("Multi-instrument & custom tuning CSP solver", () => {
  it("solves musically valid voicings across ALL 15 supported instruments", () => {
    const sampleChords = ["C", "Am", "D", "G", "F", "Em", "A7", "Dm7"].map(
      (s) => parseChordSymbol(s)!
    );

    for (const profile of ALL_INSTRUMENTS) {
      const cfg = getDefaultInstrumentConfig(profile.id);

      for (const chord of sampleChords) {
        const voicings = resolveChordVoicings(chord, cfg);
        expect(
          voicings.length,
          `Expected voicings for ${chord.displayName} on ${profile.id}`
        ).toBeGreaterThan(0);

        const formula = getChordIntervals(chord);

        if (profile.kind === "piano") {
          for (const v of voicings) {
            expect(v.frets).toHaveLength(0);
            expect(v.midiNotes && v.midiNotes.length).toBeGreaterThanOrEqual(3);
            for (const m of v.midiNotes!) {
              expect(m).toBeGreaterThanOrEqual(PIANO_MIN_MIDI);
              expect(m).toBeLessThanOrEqual(PIANO_MAX_MIDI);
              const iv = (((m - chord.root) % 12) + 12) % 12;
              expect(formula.allowed).toContain(iv);
            }
          }
        } else {
          const top = voicings[0];
          expect(top.frets).toHaveLength(profile.stringCount);
          expect(top.fingers).toHaveLength(profile.stringCount);

          // Every sounding string must produce a valid chord tone
          for (let s = 0; s < profile.stringCount; s++) {
            const f = top.frets[s];
            if (typeof f === "number") {
              const midi = cfg.tuningMidi[s] + f;
              const iv = (((midi - chord.root) % 12) + 12) % 12;
              expect(
                formula.allowed,
                `Invalid interval ${iv} on ${profile.id} ${chord.displayName} frets=[${top.frets.join(",")}]`
              ).toContain(iv);
            }
          }
        }
      }
    }
  });

  it("finds idiomatic open voicings for Drop D, Open G, 7-string Classic Open G, and Ukulele", () => {
    // 1. Guitar Drop D: D major should include iconic open 000232!
    const dropDPreset = findTuningPreset("guitar-6", "drop_d")!;
    const dropDCfg: ActiveInstrumentConfig = {
      instrumentId: "guitar-6",
      tuningId: "drop_d",
      tuningMidi: [...dropDPreset.midi],
    };
    const dInDropD = resolveChordVoicings(parseChordSymbol("D")!, dropDCfg);
    expect(dInDropD.some((v) => v.frets.join(",") === "0,0,0,2,3,2")).toBe(true);

    // 2. Guitar Open G (D G D G B D): G puts root G in bass (x00000), G/D is all-open (000000)!
    const openGPreset = findTuningPreset("guitar-6", "open_g")!;
    const openGCfg: ActiveInstrumentConfig = {
      instrumentId: "guitar-6",
      tuningId: "open_g",
      tuningMidi: [...openGPreset.midi],
    };
    const gInOpenG = resolveChordVoicings(parseChordSymbol("G")!, openGCfg);
    expect(gInOpenG[0].frets).toEqual(["x", 0, 0, 0, 0, 0]);
    const gOverDInOpenG = resolveChordVoicings(parseChordSymbol("G/D")!, openGCfg);
    expect(gOverDInOpenG[0].frets).toEqual([0, 0, 0, 0, 0, 0]);

    // 3. 7-string Classical Open G (D G B D G B D): G puts G in bass (x000000), G/D is all-open!
    const g7Cfg = getDefaultInstrumentConfig("guitar-7-classic");
    expect(resolveChordVoicings(parseChordSymbol("G")!, g7Cfg)[0].frets).toEqual([
      "x",
      0,
      0,
      0,
      0,
      0,
      0,
    ]);
    expect(resolveChordVoicings(parseChordSymbol("G/D")!, g7Cfg)[0].frets).toEqual([
      0,
      0,
      0,
      0,
      0,
      0,
      0,
    ]);

    // 4. Standard High-G Ukulele: C = 0003, Am = 2000
    const ukeCfg = getDefaultInstrumentConfig("ukulele");
    expect(resolveChordVoicings(parseChordSymbol("C")!, ukeCfg)[0].frets).toEqual([0, 0, 0, 3]);
    expect(resolveChordVoicings(parseChordSymbol("Am")!, ukeCfg)[0].frets).toEqual([2, 0, 0, 0]);
  });

  it("supports arbitrary custom user tunings and renders tuning labels under the fretboard", () => {
    const customCfg: ActiveInstrumentConfig = {
      instrumentId: "guitar-6",
      tuningId: "custom",
      tuningMidi: [36, 43, 50, 55, 59, 64], // C G D G B E
    };
    const cChord = parseChordSymbol("C")!;
    const voicings = resolveChordVoicings(cChord, customCfg);
    expect(voicings.length).toBeGreaterThan(0);

    const svg = renderSingleChordSvg(cChord, voicings[0], DEFAULT_RENDER_CONFIG, customCfg);
    expect(svg).toContain(">C</text>");
    expect(svg).toContain(">G</text>");
    expect(svg).toContain(">D</text>");
  });

  it("optimizes piano voice-leading via Viterbi DP and renders 2-octave keyboard SVG", () => {
    const pianoCfg = getDefaultInstrumentConfig("piano");
    const parsed = parseCellText("| C | Am | F | G |");
    const cands = parsed.chords.map((c) => resolveChordVoicings(c, pianoCfg));

    const optimal = optimizeProgression(cands, { enabled: true, loopWeight: 0.25 });
    const naive = optimizeProgression(cands, { enabled: false });
    expect(optimal.totalCost).toBeLessThanOrEqual(naive.totalCost);

    const rendered = renderCellDiagramsSvgWithMetrics(
      parsed.chords.map((chord, i) => ({
        chord,
        voicing: optimal.voicings[i],
        barBefore: i > 0,
      })),
      DEFAULT_RENDER_CONFIG,
      pianoCfg
    );
    expect(rendered.svg.startsWith("<svg ")).toBe(true);
    expect(rendered.svg).toContain(">Am</text>");
    expect(rendered.svg).toContain("<rect ");
    expect(rendered.svg).toContain("<circle ");
  });

  it("renders adaptive widths for 3-string, 4-string, 7-string, and 8-string instruments", () => {
    const c = parseChordSymbol("C")!;
    const w3 = renderCellDiagramsSvgWithMetrics(
      [{ chord: c, voicing: resolveChordVoicings(c, getDefaultInstrumentConfig("domra-3"))[0] }],
      DEFAULT_RENDER_CONFIG,
      getDefaultInstrumentConfig("domra-3")
    ).width;
    const w8 = renderCellDiagramsSvgWithMetrics(
      [{ chord: c, voicing: resolveChordVoicings(c, getDefaultInstrumentConfig("guitar-8"))[0] }],
      DEFAULT_RENDER_CONFIG,
      getDefaultInstrumentConfig("guitar-8")
    ).width;

    expect(w3).toBe(168);
    expect(w8).toBe(248);
  });

  it("round-trips instrument & custom tuning metadata in altTextCodec compactly", () => {
    // Default guitar-6 standard omits i= and t=
    const stdAlt = encodeAltText({
      schemaVersion: 1,
      rawText: "Am",
      voicingIndices: [0],
      notation: "intl",
      optimized: true,
      instrument: getDefaultInstrumentConfig("guitar-6"),
    });
    expect(stdAlt).not.toContain("|i=");

    // Drop D encodes i=guitar-6 and t=...
    const dropDPreset = findTuningPreset("guitar-6", "drop_d")!;
    const dropDAlt = encodeAltText({
      schemaVersion: 1,
      rawText: "D",
      voicingIndices: [0],
      notation: "intl",
      optimized: true,
      instrument: {
        instrumentId: "guitar-6",
        tuningId: "drop_d",
        tuningMidi: [...dropDPreset.midi],
      },
    });
    expect(dropDAlt).toContain("|i=guitar-6|t=38,45,50,55,59,64");
    const decodedDropD = decodeAltText(dropDAlt);
    expect(decodedDropD?.instrument?.instrumentId).toBe("guitar-6");
    expect(decodedDropD?.instrument?.tuningId).toBe("drop_d");
    expect(decodedDropD?.instrument?.tuningMidi).toEqual([38, 45, 50, 55, 59, 64]);

    // Piano encodes i=piano cleanly
    const pianoAlt = encodeAltText({
      schemaVersion: 1,
      rawText: "Cmaj7",
      voicingIndices: [1],
      notation: "intl",
      optimized: true,
      instrument: getDefaultInstrumentConfig("piano"),
    });
    expect(pianoAlt).toContain("|i=piano");
    expect(decodeAltText(pianoAlt)?.instrument?.instrumentId).toBe("piano");
  });
});
