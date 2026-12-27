import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildDefaultAudioBaseName,
  clampSampleRateForFormat,
  compileAudioScore,
  createConfiguredAudioContext,
  DEFAULT_AUDIO_PLAYBACK_SETTINGS,
  encodeScoreToMidi,
  encodeStereoMp3,
  encodeStereoWav,
  extractScoreFromTextGrid,
  extractWorkbookBaseName,
  normalizeStereoPeak,
  pickSampleForNote,
  PPQN,
  promptAudioSaveHandle,
  renderScoreToStereoPcm,
  SAMPLE_BANK_CATALOG,
  SampleBankLoader,
  sanitizeAudioFileName,
  synthesizeFallbackPercPcm,
  synthesizeFallbackPianoPcm,
  synthesizeFallbackPluckPcm,
  writeAudioToHandleOrDownload,
  type AudioContextConstructorLike,
  type SampleBankManifest,
} from "../../src/audio";
import { getDefaultInstrumentConfig } from "../../src/chords";
import { DEFAULT_PLUGIN_SETTINGS } from "../../src/excel/settingsStore";

describe("Studio 48 kHz MP3 Sample Banks on Disk", () => {
  it("contains valid manifests and non-empty 48 kHz MP3 files for all 9 melodic banks + perc-chuck", () => {
    const root = path.resolve("assets/samples");
    expect(fs.existsSync(path.join(root, "LICENSES.md"))).toBe(true);

    const bankIds = [...SAMPLE_BANK_CATALOG.map((b) => b.id), "perc-chuck"];
    for (const id of bankIds) {
      const manifestPath = path.join(root, id, "manifest.json");
      expect(fs.existsSync(manifestPath), `Missing manifest: ${id}`).toBe(true);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as SampleBankManifest;
      expect(manifest.id).toBe(id);
      expect(manifest.sampleRate).toBe(48000);
      expect(manifest.samples.length).toBeGreaterThan(0);

      for (const s of manifest.samples) {
        const mp3Path = path.join(root, id, s.file);
        expect(fs.existsSync(mp3Path), `Missing MP3: ${id}/${s.file}`).toBe(true);
        expect(fs.statSync(mp3Path).size).toBeGreaterThan(500);
      }
    }
  });

  it("picks the matching velocity layer and exact pitch-shift ratio in pickSampleForNote", () => {
    const steelManifest = JSON.parse(
      fs.readFileSync(path.resolve("assets/samples/guitar-steel/manifest.json"), "utf8")
    ) as SampleBankManifest;

    const soft = pickSampleForNote(steelManifest, 41, 0.45);
    expect(soft?.entry.layer).toBe("soft");
    expect(soft?.entry.midi).toBe(40);
    expect(soft?.playbackRate).toBeCloseTo(Math.pow(2, 1 / 12), 5);

    const loud = pickSampleForNote(steelManifest, 64, 0.9);
    expect(loud?.entry.layer).toBe("loud");
    expect(loud?.entry.midi).toBe(64);
    expect(loud?.playbackRate).toBeCloseTo(1.0, 5);
  });
});

describe("Live AudioContext 3-mode sample rate factory (auto 48kHz / system / manual + OS fallback)", () => {
  it("supports auto (48 kHz), system (OS), manual, and safe fallback when OS driver rejects requested rate", () => {
    const calls: Array<AudioContextOptions | undefined> = [];

    class MockSuccessCtx {
      sampleRate: number;
      constructor(opts?: AudioContextOptions) {
        calls.push(opts);
        this.sampleRate = opts?.sampleRate ?? 44100;
      }
    }

    // 1. Auto -> requests 48000 Hz
    const autoRes = createConfiguredAudioContext(
      "auto",
      96000,
      MockSuccessCtx as unknown as AudioContextConstructorLike
    );
    expect(autoRes.info).toEqual({
      requestedMode: "auto",
      requestedSampleRate: 48000,
      actualSampleRate: 48000,
      fellBackToSystem: false,
    });

    // 2. System -> omits sampleRate option, uses OS native (44100)
    const sysRes = createConfiguredAudioContext(
      "system",
      96000,
      MockSuccessCtx as unknown as AudioContextConstructorLike
    );
    expect(sysRes.info).toEqual({
      requestedMode: "system",
      requestedSampleRate: null,
      actualSampleRate: 44100,
      fellBackToSystem: false,
    });

    // 3. Manual -> requests exact chosen rate (96000)
    const manRes = createConfiguredAudioContext(
      "manual",
      96000,
      MockSuccessCtx as unknown as AudioContextConstructorLike
    );
    expect(manRes.info).toEqual({
      requestedMode: "manual",
      requestedSampleRate: 96000,
      actualSampleRate: 96000,
      fellBackToSystem: false,
    });

    // 4. Fallback when OS driver rejects requested rate (both auto and manual!)
    class MockStrictOsDriverCtx {
      sampleRate: number;
      constructor(opts?: AudioContextOptions) {
        if (opts?.sampleRate && opts.sampleRate !== 44100) {
          throw new DOMException("Unsupported sampleRate", "NotSupportedError");
        }
        this.sampleRate = 44100;
      }
    }

    const autoFb = createConfiguredAudioContext(
      "auto",
      48000,
      MockStrictOsDriverCtx as unknown as AudioContextConstructorLike
    );
    expect(autoFb.info.actualSampleRate).toBe(44100);
    expect(autoFb.info.fellBackToSystem).toBe(true);

    const manFb = createConfiguredAudioContext(
      "manual",
      96000,
      MockStrictOsDriverCtx as unknown as AudioContextConstructorLike
    );
    expect(manFb.info.actualSampleRate).toBe(44100);
    expect(manFb.info.fellBackToSystem).toBe(true);
  });

  it("clamps export sample rates above 48 kHz only for MP3 format", () => {
    expect(clampSampleRateForFormat(96000, "wav")).toBe(96000);
    expect(clampSampleRateForFormat(88200, "wav")).toBe(88200);
    expect(clampSampleRateForFormat(96000, "mp3")).toBe(48000);
    expect(clampSampleRateForFormat(88200, "mp3")).toBe(48000);
    expect(clampSampleRateForFormat(44100, "mp3")).toBe(44100);
  });
});

describe("Audio Exporters (WAV 16/24-bit, MP3, MIDI) & Fallback Synth", () => {
  function makeTestSine(sampleRate: number, durationSec: number): [Float32Array, Float32Array] {
    const n = Math.floor(sampleRate * durationSec);
    const l = new Float32Array(n);
    const r = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sampleRate;
      l[i] = Math.sin(2 * Math.PI * 440 * t) * 0.5;
      r[i] = Math.sin(2 * Math.PI * 554.37 * t) * 0.5;
    }
    return [l, r];
  }

  it("encodes valid 16-bit and 24-bit stereo WAV files at configurable sample rates (22.05..96 kHz)", () => {
    for (const rate of [22050, 44100, 48000, 96000] as const) {
      const [l, r] = makeTestSine(rate, 0.1);
      for (const bits of [16, 24] as const) {
        const wav = encodeStereoWav(l, r, rate, bits);
        const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
        const riff = String.fromCharCode(wav[0], wav[1], wav[2], wav[3]);
        const wave = String.fromCharCode(wav[8], wav[9], wav[10], wav[11]);
        expect(riff).toBe("RIFF");
        expect(wave).toBe("WAVE");
        expect(view.getUint16(20, true)).toBe(1); // PCM
        expect(view.getUint16(22, true)).toBe(2); // Stereo
        expect(view.getUint32(24, true)).toBe(rate);
        expect(view.getUint16(34, true)).toBe(bits);
        const expectedDataBytes = l.length * 2 * (bits / 8);
        expect(view.getUint32(40, true)).toBe(expectedDataBytes);
        expect(wav.byteLength).toBe(44 + expectedDataBytes);
      }
    }
  });

  it("encodes valid MPEG Layer III MP3 streams via WebAssembly libmp3lame with live progress callbacks", async () => {
    const [l, r] = makeTestSine(48000, 1.2);
    const progressValues: number[] = [];
    const mp3 = await encodeStereoMp3(l, r, 48000, 192, (f) => progressValues.push(f));
    expect(mp3.byteLength).toBeGreaterThan(20000);
    // MPEG frame sync: 11 leading 1-bits (0xFF followed by 0xE0..0xFF)
    expect(mp3[0]).toBe(0xff);
    expect((mp3[1] & 0xe0) === 0xe0).toBe(true);
    expect(progressValues[0]).toBe(0);
    expect(progressValues[progressValues.length - 1]).toBe(1);
    expect(progressValues.length).toBeGreaterThanOrEqual(3);
  });

  it("encodes a valid multi-track Standard MIDI File (SMF Format 1, PPQN = 960)", () => {
    const pluginSettings = {
      ...DEFAULT_PLUGIN_SETTINGS,
      instrument: getDefaultInstrumentConfig("guitar-6"),
    };
    const measures = extractScoreFromTextGrid([["Am", "F", "C", "G"]], pluginSettings);
    const audioSettings = JSON.parse(JSON.stringify(DEFAULT_AUDIO_PLAYBACK_SETTINGS));
    audioSettings.fretted.mode = "strum_pattern";
    audioSettings.fretted.activeStrumPatternId = "strum_44_four"; // includes chuck -> percussion track!
    const compiled = compileAudioScore(measures, audioSettings);

    const mid = encodeScoreToMidi(compiled);
    const view = new DataView(mid.buffer, mid.byteOffset, mid.byteLength);
    expect(String.fromCharCode(mid[0], mid[1], mid[2], mid[3])).toBe("MThd");
    expect(view.getUint32(4, false)).toBe(6);
    expect(view.getUint16(8, false)).toBe(1); // Format 1
    expect(view.getUint16(10, false)).toBe(3); // Conductor + Guitar + Percussion
    expect(view.getUint16(12, false)).toBe(PPQN);
    expect(String.fromCharCode(mid[14], mid[15], mid[16], mid[17])).toBe("MTrk");
  });

  it("produces bounded non-silent fallback synth PCM and safe peak normalization", () => {
    const pluck = synthesizeFallbackPluckPcm(52, 48000, 0.4);
    const piano = synthesizeFallbackPianoPcm(60, 48000, 0.4);
    const chuck = synthesizeFallbackPercPcm("chuck", 48000);
    const click = synthesizeFallbackPercPcm("click_hi", 48000);

    for (const buf of [pluck, piano, chuck, click]) {
      let peak = 0;
      for (let i = 0; i < buf.length; i++) {
        expect(Number.isFinite(buf[i])).toBe(true);
        peak = Math.max(peak, Math.abs(buf[i]));
      }
      expect(peak).toBeGreaterThan(0.05);
      expect(peak).toBeLessThanOrEqual(1.0);
    }

    const loudL = new Float32Array([0.5, 1.5, -1.8]);
    const loudR = new Float32Array([0.2, -0.4, 0.9]);
    normalizeStereoPeak(loudL, loudR, 0.891);
    expect(Math.max(...Array.from(loudL).map(Math.abs))).toBeCloseTo(0.891, 3);
  });

  it("renders stereo PCM directly in O(N) Float32 mixer and includes audible 1-bar count-in when enabled", async () => {
    const pluginSettings = {
      ...DEFAULT_PLUGIN_SETTINGS,
      instrument: getDefaultInstrumentConfig("guitar-6"),
    };
    const measures = extractScoreFromTextGrid([["G", "D"]], pluginSettings);
    const audioSettings = JSON.parse(JSON.stringify(DEFAULT_AUDIO_PLAYBACK_SETTINGS));
    audioSettings.bpm = 120; // 1 bar (4/4) = exactly 2.0 seconds
    audioSettings.export.format = "wav";
    audioSettings.export.sampleRate = 22050;

    const scoreNoCountIn = compileAudioScore(measures, audioSettings, {}, {
      includeMetronome: false,
      includeCountIn: false,
    });
    const scoreWithCountIn = compileAudioScore(measures, audioSettings, {}, {
      includeMetronome: false,
      includeCountIn: true,
    });

    expect(scoreWithCountIn.countInSec).toBeCloseTo(2.0, 4);
    expect(scoreWithCountIn.totalDurationSec - scoreNoCountIn.totalDurationSec).toBeCloseTo(2.0, 4);

    const loader = new SampleBankLoader();
    const progress: number[] = [];
    const pcmNo = await renderScoreToStereoPcm(scoreNoCountIn, audioSettings, loader);
    const pcmYes = await renderScoreToStereoPcm(
      scoreWithCountIn,
      audioSettings,
      loader,
      undefined,
      (f) => progress.push(f)
    );

    expect(pcmYes.durationSec - pcmNo.durationSec).toBeGreaterThan(1.7);
    expect(progress[0]).toBe(0);
    expect(progress[progress.length - 1]).toBe(1);

    // Verify audible metronome click energy exists inside the count-in window [0.0..1.9s]
    const countInFrames = Math.floor(1.9 * pcmYes.sampleRate);
    let countInPeak = 0;
    for (let i = 0; i < countInFrames; i++) {
      const a = Math.max(Math.abs(pcmYes.left[i]), Math.abs(pcmYes.right[i]));
      if (a > countInPeak) countInPeak = a;
    }
    expect(countInPeak).toBeGreaterThan(0.05);

    // Verify MIDI with count-in emits time signature at tick 0 and percussion clicks
    const midWithCountIn = encodeScoreToMidi(scoreWithCountIn);
    expect(String.fromCharCode(midWithCountIn[0], midWithCountIn[1], midWithCountIn[2], midWithCountIn[3])).toBe("MThd");
    const view = new DataView(midWithCountIn.buffer, midWithCountIn.byteOffset, midWithCountIn.byteLength);
    expect(view.getUint16(10, false)).toBe(3); // Conductor + Guitar + Percussion (count-in clicks!)
  });

  it("extracts Excel workbook name, builds clean automatic audio filenames, and opens Save-As picker upfront", async () => {
    expect(extractWorkbookBaseName("Above All акорди.xlsx", undefined)).toBe("Above All акорди");
    expect(
      extractWorkbookBaseName("", "D:\\Mykol\\Downloads\\Above All акорди.xlsx")
    ).toBe("Above All акорди");
    expect(
      extractWorkbookBaseName(
        "",
        "https://contoso.sharepoint.com/docs/Above%20All%20%D0%B0%D0%BA%D0%BE%D1%80%D0%B4%D0%B8.xlsx?web=1"
      )
    ).toBe("Above All акорди");

    // Single-sheet workbook with generic Sheet1/Аркуш1 -> clean workbook name
    expect(buildDefaultAudioBaseName("Above All акорди", "Аркуш1", 1)).toBe("Above All акорди");
    expect(buildDefaultAudioBaseName("Above All акорди", "Sheet1", 1)).toBe("Above All акорди");
    // Custom sheet name or multi-sheet workbook -> "Workbook - Sheet"
    expect(buildDefaultAudioBaseName("Above All акорди", "Приспів", 1)).toBe(
      "Above All акорди - Приспів"
    );
    expect(buildDefaultAudioBaseName("Above All акорди", "Аркуш1", 2)).toBe(
      "Above All акорди - Аркуш1"
    );

    // Preserves clean readable spaces, strips forbidden chars
    expect(sanitizeAudioFileName("Above All: акорди?", "mp3")).toBe("Above All акорди.mp3");
    expect(sanitizeAudioFileName("My Song.mp3", "wav")).toBe("My Song.wav");

    // Verify Save-As picker handle flow (picked + written, and cancelled)
    let writtenBlob: Blob | null = null;
    let closed = false;
    const origWin = (globalThis as { window?: unknown }).window;
    try {
      let lastSuggested = "";
      (globalThis as { window?: unknown }).window = {
        showSaveFilePicker: async (opts: { suggestedName: string }) => {
          lastSuggested = opts.suggestedName;
          return {
            name: "Custom Path Name.mp3",
            createWritable: async () => ({
              write: async (blob: Blob) => {
                writtenBlob = blob;
              },
              close: async () => {
                closed = true;
              },
            }),
          };
        },
      };

      const pick = await promptAudioSaveHandle("Above All акорди", "mp3");
      expect(lastSuggested).toBe("Above All акорди.mp3");
      expect(pick.status).toBe("picked");
      if (pick.status === "picked") {
        const res = await writeAudioToHandleOrDownload(
          new Uint8Array([0xff, 0xfb, 0x90, 0x00]),
          pick.handle,
          "Above All акорди",
          "mp3"
        );
        expect(res.outcome).toBe("saved_picker");
        expect(res.fileName).toBe("Custom Path Name.mp3");
        expect(writtenBlob).not.toBeNull();
        expect(closed).toBe(true);
      }

      // Cancelled case -> immediate abort
      (globalThis as { window?: unknown }).window = {
        showSaveFilePicker: async () => {
          throw new DOMException("User cancelled", "AbortError");
        },
      };
      const cancelled = await promptAudioSaveHandle("Above All акорди", "mp3");
      expect(cancelled.status).toBe("cancelled");
    } finally {
      if (origWin === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = origWin;
      }
    }
  });
});
