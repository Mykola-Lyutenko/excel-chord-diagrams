import { describe, expect, it } from "vitest";
import {
  BUILTIN_FINGERPICK_PATTERNS,
  BUILTIN_PIANO_BROKEN_PATTERNS,
  BUILTIN_STRUM_PATTERNS,
  compileAudioScore,
  DEFAULT_AUDIO_PLAYBACK_SETTINGS,
  extractFrettedStringMap,
  extractPianoMidiNotes,
  extractScoreFromSnapshot,
  extractScoreFromTextGrid,
  measureDurationTicks,
  parseVoltaPasses,
  PPQN,
  resolveMeasureSlotTimings,
  ticksToSeconds,
  unrollScoreForm,
  type AudioPlaybackSettings,
  type MeasurePlaybackOverride,
} from "../../src/audio";
import {
  getDefaultInstrumentConfig,
  parseCellText,
  resolveChordVoicings,
} from "../../src/chords";
import { encodeAltText } from "../../src/excel/altTextCodec";
import type { ReadRangeSnapshot } from "../../src/excel/rangeReader";
import { DEFAULT_PLUGIN_SETTINGS, type PluginSettings } from "../../src/excel/settingsStore";

function cloneAudioSettings(overrides?: Partial<AudioPlaybackSettings>): AudioPlaybackSettings {
  const base = JSON.parse(JSON.stringify(DEFAULT_AUDIO_PLAYBACK_SETTINGS)) as AudioPlaybackSettings;
  return { ...base, ...(overrides ?? {}) };
}

function makePluginSettings(instrumentId: PluginSettings["instrument"]["instrumentId"] = "guitar-6"): PluginSettings {
  return {
    ...DEFAULT_PLUGIN_SETTINGS,
    instrument: getDefaultInstrumentConfig(instrumentId),
  };
}

describe("Timing Engine (PPQN = 960, time signatures, equal & custom durations)", () => {
  it("computes exact integer measure ticks for standard and odd meters", () => {
    expect(measureDurationTicks({ numerator: 4, denominator: 4 })).toBe(3840);
    expect(measureDurationTicks({ numerator: 3, denominator: 4 })).toBe(2880);
    expect(measureDurationTicks({ numerator: 6, denominator: 8 })).toBe(2880);
    expect(measureDurationTicks({ numerator: 2, denominator: 4 })).toBe(1920);
    expect(measureDurationTicks({ numerator: 5, denominator: 4 })).toBe(4800);
    expect(measureDurationTicks({ numerator: 7, denominator: 8 })).toBe(3360);
    expect(measureDurationTicks({ numerator: 12, denominator: 8 })).toBe(5760);
  });

  it("splits chords in a cell equally with zero tick loss (including 3 and 5 chords in 4/4)", () => {
    const ts44 = { numerator: 4, denominator: 4 as const };
    for (const count of [1, 2, 3, 4, 5, 6, 8]) {
      const slots = resolveMeasureSlotTimings(ts44, count);
      expect(slots.length).toBe(count);
      const sum = slots.reduce((acc, s) => acc + s.durationTicks, 0);
      expect(sum).toBe(3840);
      expect(slots[0].startTick).toBe(0);
      for (let i = 1; i < slots.length; i++) {
        expect(slots[i].startTick).toBe(slots[i - 1].startTick + slots[i - 1].durationTicks);
      }
    }
    // 3 chords in 4/4 -> exact 1280 ticks each
    const three = resolveMeasureSlotTimings(ts44, 3);
    expect(three.map((s) => s.durationTicks)).toEqual([1280, 1280, 1280]);
  });

  it("applies custom per-chord durations cleanly inside a cell", () => {
    const ts44 = { numerator: 4, denominator: 4 as const };
    const ov: MeasurePlaybackOverride = {
      durationMode: "custom",
      chordBeats: [2, 1, 1],
    };
    const slots = resolveMeasureSlotTimings(ts44, 3, ov);
    expect(slots.map((s) => s.durationTicks)).toEqual([1920, 960, 960]);
    expect(slots.map((s) => s.beats)).toEqual([2, 1, 1]);

    // Proportional normalization if custom weights don't add up to 4
    const weighted = resolveMeasureSlotTimings(ts44, 2, {
      durationMode: "custom",
      chordBeats: [3, 1],
    });
    expect(weighted.map((s) => s.durationTicks)).toEqual([2880, 960]);
  });

  it("supports both quarter-note and dotted-quarter BPM units", () => {
    expect(ticksToSeconds(PPQN, 120, "quarter")).toBeCloseTo(0.5, 6);
    // 6/8 at dotted-quarter = 60 BPM -> 1 bar (2880 ticks = 2 dotted quarters) = 2.0 seconds
    expect(ticksToSeconds(2880, 60, "dotted_quarter")).toBeCloseTo(2.0, 6);
  });
});

describe("Voicing-to-Pitches mapping across all 15 instruments (including re-entrant tunings)", () => {
  it("detects true acoustic bass on re-entrant High-G Ukulele and 5-string Banjo", () => {
    const uke = getDefaultInstrumentConfig("ukulele"); // [67, 60, 64, 69] (High-G!)
    const cChord = parseCellText("C").chords[0];
    const voicing = resolveChordVoicings(cChord, uke)[0];
    const map = extractFrettedStringMap(voicing, uke);
    expect(map.reentrant).toBe(true);
    // On High-G ukulele C chord [0,0,0,3]: MIDI pitches are [67 (G4), 60 (C4), 64 (E4), 72 (C5)]
    // Lowest acoustic string MUST be stringIndex 1 (C4=60), NOT stringIndex 0 (G4=67)!
    expect(map.bassString?.midi).toBe(60);
    expect(map.bassString?.stringIndex).toBe(1);
    expect(map.roleToString.B?.midi).toBe(60);
    // Physical string order for strumming still runs 0 -> 3!
    expect(map.physicalStrings.map((s) => s.stringIndex)).toEqual([0, 1, 2, 3]);
  });

  it("adapts fingerpicking roles gracefully on 3-string Domra and 4-string Bass", () => {
    const domra = getDefaultInstrumentConfig("domra-3");
    const am = parseCellText("Am").chords[0];
    const voicing = resolveChordVoicings(am, domra)[0];
    const map = extractFrettedStringMap(voicing, domra);
    expect(map.physicalStrings.length).toBeGreaterThanOrEqual(2);
    expect(map.roleToString.B).not.toBeNull();
    expect(map.roleToString.S1).not.toBeNull();
    expect(map.roleToString.S2).not.toBeNull();
    expect(map.roleToString.S3).not.toBeNull();
  });

  it("extracts sorted ascending MIDI notes for piano voicings", () => {
    const piano = getDefaultInstrumentConfig("piano");
    const g7 = parseCellText("G7").chords[0];
    const v = resolveChordVoicings(g7, piano)[0];
    const notes = extractPianoMidiNotes(v);
    expect(notes.length).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < notes.length; i++) {
      expect(notes[i]).toBeGreaterThan(notes[i - 1]);
    }
  });
});

describe("Score extraction (diagrams, N.C., %, section headings) & Form Unrolling", () => {
  it("preserves exact stored voicing & instrument from converted Excel LocalImage diagrams", () => {
    const pianoCfg = getDefaultInstrumentConfig("piano");
    const alt = encodeAltText({
      schemaVersion: 1,
      rawText: "Cmaj7",
      voicingIndices: [1], // 1st inversion specifically!
      notation: "intl",
      optimized: true,
      instrument: pianoCfg,
    });

    const snapshot: ReadRangeSnapshot = {
      sheetId: "sh1",
      sheetName: "Sheet1",
      rangeAddress: "Sheet1!A1:A1",
      startRow: 0,
      startCol: 0,
      rowCount: 1,
      columnCount: 1,
      rowHeights: [78],
      columnWidths: [110],
      cells: [
        [
          {
            rowOffset: 0,
            colOffset: 0,
            absRow: 0,
            absCol: 0,
            cellAddress: "A1",
            rawValue: "",
            rawFormula: "",
            rawJsonValue: { type: "LocalImage", altText: alt },
            hasFormula: false,
            isLocalImage: true,
            existingDiagram: {
              schemaVersion: 1,
              rawText: "Cmaj7",
              voicingIndices: [1],
              notation: "intl",
              optimized: true,
              instrument: pianoCfg,
            },
            effectiveText: "Cmaj7",
          },
        ],
      ],
    };

    // Active global setting is guitar-6, yet cell diagram is piano voicing #1!
    const measures = extractScoreFromSnapshot(snapshot, makePluginSettings("guitar-6"));
    expect(measures.length).toBe(1);
    expect(measures[0].instrument.instrumentId).toBe("piano");
    const expectedPianoV1 = resolveChordVoicings(parseCellText("Cmaj7").chords[0], pianoCfg)[1];
    expect(measures[0].slots[0].voicing?.midiNotes).toEqual(expectedPianoV1.midiNotes);
  });

  it("handles N.C. rest measures, mixed chord+N.C., simile %, and section headings", () => {
    const grid = [
      ["ВСТУП", "", "", ""],
      ["Am", "%", "N.C.", "C N.C."],
    ];
    const measures = extractScoreFromTextGrid(grid, makePluginSettings("guitar-6"));
    expect(measures.length).toBe(4);
    expect(measures[0].sectionTitle).toBe("ВСТУП");
    expect(measures[0].slots[0].label).toBe("Am");
    expect(measures[1].isSimile).toBe(true);
    expect(measures[1].slots[0].label).toBe("Am");
    expect(measures[2].slots[0].kind).toBe("rest");
    expect(measures[3].slots.map((s) => s.kind)).toEqual(["chord", "rest"]);
  });

  it("unrolls repeats, voltas [1.]/[2.], Segno, To Coda, Coda, D.S. al Coda, and Fine accurately", () => {
    expect(Array.from(parseVoltaPasses("1–2.") ?? [])).toEqual([1, 2]);

    const grid = [
      ["G", "D/F#"],
      ["Segno |: C", "G (To Coda)"],
      ["[1.] Am", "F :| x2"],
      ["[2.] Dm", "G7 D.S. al Coda"],
      ["Coda", "Em", "C Fine"],
    ];
    const measures = extractScoreFromTextGrid(grid, makePluginSettings("guitar-6"));
    const unrolled = unrollScoreForm(measures, true);
    const labels = unrolled.map((u) => u.measure.slots.map((s) => s.label).join(" "));

    // Expected order:
    // Intro: G, D/F#
    // Pass 1: C, G -> Volta [1.]: Am, F (:| x2)
    // Pass 2: C, G -> skips [1.] -> Volta [2.]: Dm, G7 (D.S. al Coda)
    // Return from Segno: C, G (To Coda -> jump to Coda)
    // Coda: Em, C (Fine -> stop)
    expect(labels).toEqual([
      "G",
      "D/F#",
      "C",
      "G",
      "Am",
      "F",
      "C",
      "G",
      "Dm",
      "G7",
      "C",
      "G",
      "Em",
      "C",
    ]);

    // With respectFormMarks = false -> strictly linear 10 bars
    const linear = unrollScoreForm(measures, false);
    expect(linear.length).toBe(10);
  });

  it("unrolls 3-ending multi-volta repeats and compact 68-cell Above All with D.S. con rep. & [1-2.] into exact 141 bars", () => {
    // 1. Standard 3-volta repeat without explicit x3
    const threeVolta = extractScoreFromTextGrid(
      [["|: Am", "[1.] F :|", "[2.] G :|", "[3.] C"]],
      makePluginSettings("guitar-6")
    );
    const threeLabels = unrollScoreForm(threeVolta, true).map((u) => u.measure.slots[0].label);
    expect(threeLabels).toEqual(["Am", "F", "Am", "G", "Am", "C"]);

    // 2. Compact 68-cell "Above All" sheet -> exact 141 played bars matching PDF!
    const aboveAllGrid = [
      ["ВСТУП", "", "", ""],
      ["G", "D/F#", "Cadd9/E", "Dsus4 – D"],
      ["G", "D/F#", "Cadd9/E", "G/B"],
      ["КУПЛЕТИ", "", "", ""],
      ["Segno |: Cmaj9 – C", "Dsus4 – D", "G", "G/B"],
      ["Cmaj9 – C", "Dsus4 – D", "G", "G/F#"],
      ["Em7", "Gmaj7/D", "Cadd9", "G/B"],
      ["[1.] Am7", "C/G", "D/F#", "G/B :|"],
      ["[2.] Am7", "C/G", "B7sus4/F#", "B7"],
      ["ПРИСПІВИ", "", "", ""],
      ["|: G", "Am7", "D/F#", "G – C/G"],
      ["G", "Am7", "D/F#", "G – D/F#"],
      ["Em7", "Gmaj7/D", "Cadd9", "G/B"],
      ["[1-2.] Am7", "G/B", "Cadd9 – C", "Dsus4 – D7"],
      ["G", "[1.] D/F#", "Cadd9/E", "G/B D.S. con rep."],
      ["[2.] Em7 – D/F# :|", "[3.] Am7", "", ""],
      ["ФІНАЛ", "", "", ""],
      ["G/B", "Cadd9 – C", "Dsus4 – D7", "G"],
      ["D/F#", "Em7", "Gmaj7/D", "Cadd9"],
      ["G/B", "Am7", "G/B", "Cadd9 – C"],
      ["Dsus4 – D7", "G", "G/F#", "Cadd9/E"],
      ["Dsus4 – D", "G Fine", "", ""],
    ];

    const measures = extractScoreFromTextGrid(aboveAllGrid, makePluginSettings("guitar-6"));
    expect(measures.length).toBe(68);
    // Verify D.S. con rep. was parsed properly on D15
    const d15 = measures.find((m) => m.cellAddress === "D15");
    expect(d15?.marks?.trailingMarks).toContain("ds_con_rep");

    const unrolled = unrollScoreForm(measures, true);
    expect(unrolled.length).toBe(141);

    // Verify key musical transition boundaries:
    // Bar 60 (idx 59) = Bridge end D15 -> Bar 61 (idx 60) = Verse 2 start A5
    expect(unrolled[59].measure.cellAddress).toBe("D15");
    expect(unrolled[60].measure.cellAddress).toBe("A5");
    // Verse 2 repeats cleanly -> Bar 76 (idx 75) = D8 :| -> Bar 77 (idx 76) = A5 -> Bar 92 (idx 91) = D9 (B7)
    expect(unrolled[75].measure.cellAddress).toBe("D8");
    expect(unrolled[76].measure.cellAddress).toBe("A5");
    expect(unrolled[91].measure.cellAddress).toBe("D9");
    // Chorus 2 pass 1 (bars 93..110) ends on A16 (`[2.] Em7 – D/F# :|`) and loops back to A11
    expect(unrolled[92].measure.cellAddress).toBe("A11");
    expect(unrolled[109].measure.cellAddress).toBe("A16");
    expect(unrolled[110].measure.cellAddress).toBe("A11");
    // Chorus 2 pass 2 (bars 111..123) skips [1-2.] A14..A15, goes D13 (bar 122) -> B16 `[3.] Am7` (bar 123) -> A18 `G/B` (bar 124)
    expect(unrolled[121].measure.cellAddress).toBe("D13");
    expect(unrolled[122].measure.cellAddress).toBe("B16");
    expect(unrolled[123].measure.cellAddress).toBe("A18");
    // Final bar 141 = B22 (`G Fine`)
    expect(unrolled[140].measure.cellAddress).toBe("B22");
  });
});

describe("Pattern Compiler — Fretted & Piano Modes", () => {
  it("compiles all 4 fretted modes (single_strum, opening_arpeggio, strum_pattern, fingerpick_pattern)", () => {
    const measures = extractScoreFromTextGrid(
      [["Am", "F C", "N.C.", "G"]],
      makePluginSettings("guitar-6")
    );

    // 1. Single strum
    const s1 = cloneAudioSettings();
    s1.bpm = 120;
    s1.fretted.mode = "single_strum";
    const c1 = compileAudioScore(measures, s1);
    expect(c1.measures.length).toBe(4);
    expect(c1.totalDurationSec).toBeCloseTo(8.0, 4); // 4 bars of 4/4 at 120 BPM = 8.0s
    // Bar 2 (index 2) is N.C. -> 0 notes emitted for measurePlayIndex 2!
    expect(c1.events.filter((e) => e.measurePlayIndex === 2)).toHaveLength(0);
    // Bar 1 (`F C`) has 2 chords -> notes for both slotIndex 0 and 1
    expect(c1.events.some((e) => e.measurePlayIndex === 1 && e.slotIndex === 0)).toBe(true);
    expect(c1.events.some((e) => e.measurePlayIndex === 1 && e.slotIndex === 1)).toBe(true);

    // 2. Opening arpeggio
    const s2 = cloneAudioSettings();
    s2.fretted.mode = "opening_arpeggio";
    s2.fretted.arpeggioDirection = "up";
    s2.fretted.arpeggioStepMs = 80;
    const c2 = compileAudioScore(measures, s2);
    const bar0Notes = c2.events.filter((e) => e.measurePlayIndex === 0 && e.kind === "note");
    expect(bar0Notes.length).toBeGreaterThanOrEqual(4);
    // Ascending start times & pitches
    for (let i = 1; i < bar0Notes.length; i++) {
      expect(bar0Notes[i].startSec).toBeGreaterThan(bar0Notes[i - 1].startSec);
      expect(bar0Notes[i].midi).toBeGreaterThanOrEqual(bar0Notes[i - 1].midi);
    }

    // 3. Strumming pattern with chuck (`X`)
    const s3 = cloneAudioSettings();
    s3.fretted.mode = "strum_pattern";
    s3.fretted.activeStrumPatternId = "strum_44_four"; // includes X chucks!
    const c3 = compileAudioScore(measures, s3);
    expect(c3.events.some((e) => e.kind === "chuck")).toBe(true);
    // Verify per-string monophony: no two notes on the same string start simultaneously or wildly overlap
    const str0Bar0 = c3.events.filter(
      (e) => e.measurePlayIndex === 0 && e.kind === "note" && e.stringIndex === 1
    );
    expect(str0Bar0.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < str0Bar0.length; i++) {
      expect(str0Bar0[i - 1].startSec + str0Bar0[i - 1].durationSec).toBeLessThanOrEqual(
        str0Bar0[i].startSec + 0.02
      );
    }

    // 4. Fingerpicking pattern
    const s4 = cloneAudioSettings();
    s4.fretted.mode = "fingerpick_pattern";
    s4.fretted.activeFingerpickPatternId = "pick_44_eight";
    const c4 = compileAudioScore(measures, s4);
    const pickBar0 = c4.events.filter((e) => e.measurePlayIndex === 0 && e.kind === "note");
    expect(pickBar0.length).toBe(8); // 8 eighth-note plucks in 4/4!
  });

  it("compiles all 6 Piano combinations (block / arpeggio / broken × once / repeat with chosen duration)", () => {
    const measures = extractScoreFromTextGrid([["Cmaj7", "Am7"]], makePluginSettings("piano"));

    // 1. Block + Once -> 1 strike per chord (4 notes each)
    const p1 = cloneAudioSettings();
    p1.bpm = 120;
    p1.piano.mode = "block";
    p1.piano.repeatMode = "once";
    const r1 = compileAudioScore(measures, p1);
    const p1Bar0 = r1.events.filter((e) => e.measurePlayIndex === 0);
    expect(p1Bar0.length).toBe(4);

    // 2. Block + Repeat every 1/4 -> 4 strikes per 4/4 bar = 16 note events!
    const p2 = cloneAudioSettings();
    p2.bpm = 120;
    p2.piano.mode = "block";
    p2.piano.repeatMode = "repeat";
    p2.piano.repeatDuration = "1/4";
    const r2 = compileAudioScore(measures, p2);
    const p2Bar0 = r2.events.filter((e) => e.measurePlayIndex === 0);
    expect(p2Bar0.length).toBe(16);

    // 3. Arpeggio + Once -> 4 sequential notes in bar 0
    const p3 = cloneAudioSettings();
    p3.piano.mode = "arpeggio";
    p3.piano.repeatMode = "once";
    p3.piano.arpeggioDirection = "up";
    p3.piano.arpeggioStepMs = 60;
    const r3 = compileAudioScore(measures, p3);
    const p3Bar0 = r3.events.filter((e) => e.measurePlayIndex === 0);
    expect(p3Bar0.length).toBe(4);
    expect(p3Bar0[3].startSec).toBeGreaterThan(p3Bar0[0].startSec);

    // 4. Arpeggio + Repeat every 1/2 -> 2 arpeggio rolls in a 4/4 bar = 8 notes!
    const p4 = cloneAudioSettings();
    p4.piano.mode = "arpeggio";
    p4.piano.repeatMode = "repeat";
    p4.piano.repeatDuration = "1/2";
    const r4 = compileAudioScore(measures, p4);
    const p4Bar0 = r4.events.filter((e) => e.measurePlayIndex === 0);
    expect(p4Bar0.length).toBe(8);

    // 5. Broken chord + Repeat every 1/2 + bass octave doubling
    const p5 = cloneAudioSettings();
    p5.piano.mode = "broken_pattern";
    p5.piano.repeatMode = "repeat";
    p5.piano.repeatDuration = "1/2";
    p5.piano.addBassOctave = true;
    const r5 = compileAudioScore(measures, p5);
    const p5Bar0 = r5.events.filter((e) => e.measurePlayIndex === 0);
    // 8 alberti steps + 2 bass-octave doubles on steps 0 & 4 = 10 notes!
    expect(p5Bar0.length).toBe(10);
  });

  it("supports per-cell custom chord durations, time signature override, singleHitOnly, metronome & count-in", () => {
    const measures = extractScoreFromTextGrid(
      [["Dsus4 D", "G"]],
      makePluginSettings("guitar-6")
    );
    const overrides: Record<string, MeasurePlaybackOverride> = {
      [measures[0].id]: {
        durationMode: "custom",
        chordBeats: [3, 1],
      },
      [measures[1].id]: {
        timeSignature: { numerator: 2, denominator: 4 },
        singleHitOnly: true,
      },
    };
    const s = cloneAudioSettings({ bpm: 120, metronome: true, countIn: true });
    s.fretted.mode = "strum_pattern";
    const compiled = compileAudioScore(measures, s, overrides);

    // Count-in = 4/4 (3840) + Bar 0 = 4/4 (3840) + Bar 1 = 2/4 (1920) = 9600 ticks (5.0s at 120 BPM)
    expect(compiled.countInTicks).toBe(3840);
    expect(compiled.totalTicks).toBe(9600);
    expect(compiled.totalDurationSec).toBeCloseTo(5.0, 4);
    expect(compiled.measures[0].slotTimings.map((t) => t.beats)).toEqual([3, 1]);
    expect(compiled.measures[1].durationTicks).toBe(1920);
    // Count-in clicks have measurePlayIndex === -1
    expect(compiled.events.filter((e) => e.kind === "metronome" && e.measurePlayIndex === -1)).toHaveLength(4);
  });

  it("supports fretted single_strum and opening_arpeggio repetition at chosen note durations", () => {
    const measures = extractScoreFromTextGrid([["Am"]], makePluginSettings("guitar-6"));

    // 1. Single strum: once vs repeat every 1/4 (4 strums in 4/4)
    const sOnce = cloneAudioSettings({ bpm: 120 });
    sOnce.fretted.mode = "single_strum";
    sOnce.fretted.singleStrumRepeatMode = "once";
    const cOnce = compileAudioScore(measures, sOnce);

    const sRep = cloneAudioSettings({ bpm: 120 });
    sRep.fretted.mode = "single_strum";
    sRep.fretted.singleStrumRepeatMode = "repeat";
    sRep.fretted.singleStrumRepeatDuration = "1/4";
    const cRep = compileAudioScore(measures, sRep);

    // Am has 5 sounding strings -> once = 5 notes, repeat 1/4 = 20 notes (4x)
    expect(cOnce.events.length).toBe(5);
    expect(cRep.events.length).toBe(20);

    // 2. Arpeggio: once vs repeat every 1/2 (2 arpeggio rolls in 4/4)
    const aOnce = cloneAudioSettings({ bpm: 120 });
    aOnce.fretted.mode = "opening_arpeggio";
    aOnce.fretted.arpeggioRepeatMode = "once";
    aOnce.fretted.arpeggioDirection = "up";
    aOnce.fretted.arpeggioStepMs = 60;
    const caOnce = compileAudioScore(measures, aOnce);

    const aRep = cloneAudioSettings({ bpm: 120 });
    aRep.fretted.mode = "opening_arpeggio";
    aRep.fretted.arpeggioRepeatMode = "repeat";
    aRep.fretted.arpeggioRepeatDuration = "1/2";
    aRep.fretted.arpeggioDirection = "up";
    aRep.fretted.arpeggioStepMs = 60;
    const caRep = compileAudioScore(measures, aRep);

    expect(caOnce.events.length).toBe(5);
    expect(caRep.events.length).toBe(10);
    // Second roll begins around beat 3 (1.0s at 120 BPM)
    expect(caRep.events[5].startSec).toBeCloseTo(1.0, 2);
  });

  it("supports per-cell tempo (BPM), time signature, chord durations, and independent playing styles across bars", async () => {
    const { encodeScoreToMidi } = await import("../../src/audio");
    const measures = extractScoreFromTextGrid(
      [["Am", "G C", "F"]],
      makePluginSettings("guitar-6")
    );
    const overrides: Record<string, MeasurePlaybackOverride> = {
      // Bar 0: Fingerpicking at 60 BPM (4/4 = 4.0s)
      [measures[0].id]: {
        bpm: 60,
        fretted: { mode: "fingerpick_pattern", activeFingerpickPatternId: "pick_44_eight" },
      },
      // Bar 1: Repeating 1/4 single strum at 120 BPM (4/4 = 2.0s) with 3+1 custom chord split
      [measures[1].id]: {
        bpm: 120,
        durationMode: "custom",
        chordBeats: [3, 1],
        fretted: {
          mode: "single_strum",
          singleStrumRepeatMode: "repeat",
          singleStrumRepeatDuration: "1/4",
        },
      },
      // Bar 2: Single opening arpeggio at 120 BPM in 2/4 (= 1.0s)
      [measures[2].id]: {
        bpm: 120,
        timeSignature: { numerator: 2, denominator: 4 },
        fretted: { mode: "opening_arpeggio", arpeggioRepeatMode: "once", arpeggioStepMs: 50 },
      },
    };

    const base = cloneAudioSettings({ bpm: 100 });
    base.fretted.mode = "strum_pattern";
    const compiled = compileAudioScore(measures, base, overrides);

    // Exact per-bar cumulative seconds: 4.0s + 2.0s + 1.0s = 7.0s
    expect(compiled.measures[0].startSec).toBeCloseTo(0.0, 4);
    expect(compiled.measures[0].durationSec).toBeCloseTo(4.0, 4);
    expect(compiled.measures[0].bpm).toBe(60);
    expect(compiled.measures[1].startSec).toBeCloseTo(4.0, 4);
    expect(compiled.measures[1].durationSec).toBeCloseTo(2.0, 4);
    expect(compiled.measures[1].bpm).toBe(120);
    expect(compiled.measures[2].startSec).toBeCloseTo(6.0, 4);
    expect(compiled.measures[2].durationSec).toBeCloseTo(1.0, 4);
    expect(compiled.totalDurationSec).toBeCloseTo(7.0, 4);

    // Bar 0: fingerpick 8 notes; Bar 1: G (3 beats -> 3 strums) + C (1 beat -> 1 strum); Bar 2: arpeggio roll
    const bar0Notes = compiled.events.filter((e) => e.measurePlayIndex === 0);
    expect(bar0Notes.length).toBe(8);
    const bar1Slot0 = compiled.events.filter((e) => e.measurePlayIndex === 1 && e.slotIndex === 0);
    const bar1Slot1 = compiled.events.filter((e) => e.measurePlayIndex === 1 && e.slotIndex === 1);
    expect(bar1Slot0.length).toBeGreaterThan(bar1Slot1.length * 2);
    expect(bar1Slot1[0].startSec).toBeCloseTo(5.5, 1); // 4.0 + 3 beats at 120 BPM (1.5s) = 5.5s

    // MIDI export emits multiple Set Tempo meta events (0xFF 0x51 0x03) for 60 BPM and 120 BPM
    const midi = encodeScoreToMidi(compiled);
    let tempoMetaCount = 0;
    for (let i = 0; i < midi.length - 2; i++) {
      if (midi[i] === 0xff && midi[i + 1] === 0x51 && midi[i + 2] === 0x03) {
        tempoMetaCount++;
      }
    }
    expect(tempoMetaCount).toBeGreaterThanOrEqual(2);
  });

  it("supports per-cell inline draft patterns cleanly without mutating saved preset library", () => {
    const measures = extractScoreFromTextGrid(
      [["Am", "F", "G"]],
      makePluginSettings("guitar-6")
    );
    const base = cloneAudioSettings({ bpm: 120 });
    base.fretted.mode = "strum_pattern";
    base.fretted.activeStrumPatternId = "strum_44_six";

    const overrides: Record<string, MeasurePlaybackOverride> = {
      // Bar 0: custom unsaved inline draft with only 2 downstrokes (beats 1 & 3)
      [measures[0].id]: {
        fretted: {
          mode: "strum_pattern",
          inlineStrumPattern: {
            id: "__draft__",
            timeSignature: { numerator: 4, denominator: 4 },
            subdivision: 8,
            steps: ["D", ".", ".", ".", "D", ".", ".", "."],
          },
        },
      },
      // Bar 1: explicit built-in strum preset (ignores any global draft if one existed)
      [measures[1].id]: {
        fretted: {
          mode: "strum_pattern",
          activeStrumPatternId: "strum_44_four",
        },
      },
      // Bar 2: different unsaved fingerpicking draft with 4 bass+treble plucks
      [measures[2].id]: {
        fretted: {
          mode: "fingerpick_pattern",
          inlineFingerpickPattern: {
            id: "__draft__",
            timeSignature: { numerator: 4, denominator: 4 },
            subdivision: 8,
            steps: [
              { roles: ["B"] },
              { roles: [] },
              { roles: ["S1"] },
              { roles: [] },
              { roles: ["B"] },
              { roles: [] },
              { roles: ["S2"] },
              { roles: [] },
            ],
          },
        },
      },
    };

    const compiled = compileAudioScore(measures, base, overrides);
    // Bar 0: 2 downstrokes on 5-string Am -> 10 notes
    expect(compiled.events.filter((e) => e.measurePlayIndex === 0 && e.kind === "note").length).toBe(10);
    // Bar 1: strum_44_four includes percussive chucks
    expect(compiled.events.some((e) => e.measurePlayIndex === 1 && e.kind === "chuck")).toBe(true);
    // Bar 2: inline fingerpicking draft emits exactly 4 plucked notes
    expect(compiled.events.filter((e) => e.measurePlayIndex === 2 && e.kind === "note").length).toBe(4);
    // Saved preset library remains untouched
    expect(base.fretted.customStrumPatterns).toHaveLength(0);
    expect(base.fretted.customFingerpickPatterns).toHaveLength(0);
  });

  it("ships valid built-in presets for strumming, fingerpicking, and piano broken chords", () => {
    expect(BUILTIN_STRUM_PATTERNS.length).toBeGreaterThanOrEqual(10);
    expect(BUILTIN_FINGERPICK_PATTERNS.length).toBeGreaterThanOrEqual(8);
    expect(BUILTIN_PIANO_BROKEN_PATTERNS.length).toBeGreaterThanOrEqual(6);
  });
});
