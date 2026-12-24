import { describe, expect, it } from "vitest";
import {
  ALL_INSTRUMENTS,
  computePianoKeyboardWindow,
  DEFAULT_RENDER_CONFIG,
  enforceOneHandPianoSpan,
  findTuningPreset,
  getChordIntervals,
  getDefaultInstrumentConfig,
  optimizeProgression,
  parseCellText,
  parseChordSymbol,
  PIANO_MAX_SPAN_SEMITONES,
  PIANO_WHITE_KEY_COUNT,
  renderCellDiagramsSvgWithMetrics,
  renderSingleChordSvg,
  resolveChordVoicings,
  SUPPORTED_QUALITY_KEYS,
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
            expect(v.midiNotes!.length).toBeLessThanOrEqual(5);
            const span = Math.max(...v.midiNotes!) - Math.min(...v.midiNotes!);
            expect(span).toBeLessThanOrEqual(PIANO_MAX_SPAN_SEMITONES);
            const win = computePianoKeyboardWindow(v.midiNotes!);
            expect(win.whiteCount).toBe(PIANO_WHITE_KEY_COUNT);
            for (const m of v.midiNotes!) {
              expect(m).toBeGreaterThanOrEqual(win.startMidi);
              expect(m).toBeLessThanOrEqual(win.endMidi);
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

  it("enforces 1-hand piano rules (<=5 notes, <=9th/14st), clean slash inversions, and floating C/F keyboard window", () => {
    const pianoCfg = getDefaultInstrumentConfig("piano");

    // 1. Audit ALL 12 roots x ALL supported qualities on piano: <= 5 notes, <= 14 semitones, fits floating C/F window
    const rootNames = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
    for (const r of rootNames) {
      for (const q of SUPPORTED_QUALITY_KEYS) {
        const token = q === "maj" ? r : `${r}${q}`;
        const ch = parseChordSymbol(token);
        if (!ch) continue;
        const voicings = resolveChordVoicings(ch, pianoCfg);
        expect(voicings.length, `No piano voicings for ${token}`).toBeGreaterThan(0);
        for (const v of voicings) {
          const notes = v.midiNotes!;
          expect(notes.length, `${token} > 5 notes`).toBeLessThanOrEqual(5);
          expect(
            notes[notes.length - 1] - notes[0],
            `${token} span > 14 semitones: [${notes.join(",")}]`
          ).toBeLessThanOrEqual(14);
          const win = computePianoKeyboardWindow(notes);
          expect(win.whiteCount).toBe(14);
          expect(win.startMidi % 12 === 0 || win.startMidi % 12 === 5).toBe(true);
          expect(notes[0]).toBeGreaterThanOrEqual(win.startMidi);
          expect(notes[notes.length - 1]).toBeLessThanOrEqual(win.endMidi);
        }
      }
    }

    // 2. Slash chords where bass IS in the chord: exact inversion, ZERO bass duplication!
    const pcs = (notes: number[]) => notes.map((m) => ((m % 12) + 12) % 12);

    const dOverFs = resolveChordVoicings(parseChordSymbol("D/F#")!, pianoCfg)[0].midiNotes!;
    expect(dOverFs).toHaveLength(3); // F#, A, D (no duplicated F#)
    expect(pcs(dOverFs)).toEqual([6, 9, 2]);
    expect(dOverFs[2] - dOverFs[0]).toBe(8);

    const cOverG = resolveChordVoicings(parseChordSymbol("C/G")!, pianoCfg)[0].midiNotes!;
    expect(cOverG).toHaveLength(3); // G, C, E (no duplicated G)
    expect(pcs(cOverG)).toEqual([7, 0, 4]);
    expect(cOverG[2] - cOverG[0]).toBe(9);

    const gOverB = resolveChordVoicings(parseChordSymbol("G/B")!, pianoCfg)[0].midiNotes!;
    expect(gOverB).toHaveLength(3); // B, D, G (no duplicated B)
    expect(pcs(gOverB)).toEqual([11, 2, 7]);
    expect(gOverB[2] - gOverB[0]).toBe(8);

    // 3. Slash chords where bass is NOT in the chord: closest upper inversion + bass at bottom, capped at 5 notes
    const amOverG = resolveChordVoicings(parseChordSymbol("Am/G")!, pianoCfg)[0].midiNotes!;
    expect(pcs(amOverG)).toEqual([7, 9, 0, 4]); // G + A-C-E
    expect(amOverG[amOverG.length - 1] - amOverG[0]).toBe(9);

    const cOverD = resolveChordVoicings(parseChordSymbol("C/D")!, pianoCfg)[0].midiNotes!;
    expect(pcs(cOverD)).toEqual([2, 4, 7, 0]); // D + E-G-C
    expect(cOverD[cOverD.length - 1] - cOverD[0]).toBe(10);

    const gOverFs = resolveChordVoicings(parseChordSymbol("G/F#")!, pianoCfg)[0].midiNotes!;
    expect(pcs(gOverFs)).toEqual([6, 7, 11, 2]); // F# + G-B-D
    expect(gOverFs[gOverFs.length - 1] - gOverFs[0]).toBe(8);

    const c9OverFs = resolveChordVoicings(parseChordSymbol("C9/F#")!, pianoCfg)[0].midiNotes!;
    expect(c9OverFs.length).toBeLessThanOrEqual(5);
    expect(c9OverFs[0] % 12).toBe(6); // F# strictly at bottom
    expect(c9OverFs[c9OverFs.length - 1] - c9OverFs[0]).toBeLessThanOrEqual(14);

    // 4. enforceOneHandPianoSpan folds notes > base + 14 down by an octave without altering lowest note
    const folded = enforceOneHandPianoSpan([60, 64, 67, 71, 77]); // C4..F5 (17 semitones)
    expect(folded[0]).toBe(60);
    expect(folded).toEqual([60, 64, 65, 67, 71]);
    expect(folded[folded.length - 1] - folded[0]).toBe(11);

    // 5. Floating keyboard window C/F anchor + white-key fallback (including preceding white key for black bottom note)
    expect(computePianoKeyboardWindow([59, 63, 66, 71, 73])).toEqual({
      startMidi: 53, // F3..E5 covers B3..C#5 cleanly without clipping black keys!
      endMidi: 76,
      whiteCount: 14,
    });
    // Synthetic wide 20-semitone chord overflowing F3..E5 (76) -> falls back to lowest white key A3 (57)
    expect(computePianoKeyboardWindow([57, 77])).toEqual({
      startMidi: 57,
      endMidi: 80 - 1, // 14 white keys starting at A3 -> G5 (79)
      whiteCount: 14,
    });
    // Synthetic wide chord starting on black key A#3 (58) -> falls back to preceding white key A3 (57)
    expect(computePianoKeyboardWindow([58, 78])).toEqual({
      startMidi: 57,
      endMidi: 79,
      whiteCount: 14,
    });

    // 6. SVG renders every pressed note of a high B9 chord on its F-anchored floating keyboard
    const b9 = parseChordSymbol("B9")!;
    const b9Voicing = resolveChordVoicings(b9, pianoCfg)[0];
    const b9Svg = renderSingleChordSvg(b9, b9Voicing, DEFAULT_RENDER_CONFIG, pianoCfg);
    const dotCount = (b9Svg.match(/<circle /g) ?? []).length;
    expect(dotCount).toBe(b9Voicing.midiNotes!.length);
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
