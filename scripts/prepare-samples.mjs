/**
 * Downloads curated open-license (CC0-1.0 / CC-BY 4.0) studio multi-sample libraries,
 * trims leading silence for zero-latency rhythm accuracy, normalizes loudness,
 * encodes cross-platform 48 kHz MP3 files (compatible with Windows WebView2 & macOS WKWebView),
 * and emits compact `manifest.json` files under `assets/samples/<bankId>/`.
 *
 * Usage: node scripts/prepare-samples.mjs
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const OUT_ROOT = path.resolve("assets/samples");
const TMP_ROOT = path.join(os.tmpdir(), "xcd-sample-prep");

fs.mkdirSync(OUT_ROOT, { recursive: true });
fs.mkdirSync(TMP_ROOT, { recursive: true });

const NOTE_TO_PC = {
  C: 0,
  "C#": 1,
  CS: 1,
  DB: 1,
  D: 2,
  "D#": 3,
  DS: 3,
  EB: 3,
  E: 4,
  F: 5,
  "F#": 6,
  FS: 6,
  GB: 6,
  G: 7,
  "G#": 8,
  GS: 8,
  AB: 8,
  A: 9,
  "A#": 10,
  AS: 10,
  BB: 10,
  B: 11,
};

function noteNameToMidi(name) {
  const m = /^([A-Ga-g])([#bsS]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Invalid note name: ${name}`);
  const letter = m[1].toUpperCase();
  const acc = m[2].toUpperCase();
  const oct = Number(m[3]);
  const key = letter + acc;
  const pc = NOTE_TO_PC[key];
  if (pc === undefined) throw new Error(`Unknown pitch class: ${key}`);
  return (oct + 1) * 12 + pc;
}

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "excel-chord-diagrams-sample-builder" },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function fetchJson(url) {
  const buf = await fetchBuffer(url);
  return JSON.parse(buf.toString("utf8"));
}

/**
 * Converts any source audio file into a clean, trimmed, normalized 48 kHz MP3.
 *  - Trims leading silence (< -52 dB) so note attacks start at ~0ms.
 *  - Caps duration to `maxDurSec` with a smooth exponential tail fade-out.
 *  - Normalizes peak loudness to `-2 dBFS` (with gentle `maxGainDb` guard).
 */
function transcodeToMp3(inPath, outPath, opts = {}) {
  const maxDurSec = opts.maxDurSec ?? 3.0;
  const fadeDurSec = Math.min(0.45, maxDurSec * 0.25);
  const fadeStartSec = Math.max(0.05, maxDurSec - fadeDurSec);
  const bitrate = opts.bitrate ?? "128k";
  const channels = opts.channels ?? 1;
  const trimThresh = opts.trimThresh ?? "-52dB";
  const skipTrim = opts.skipTrim ?? false;

  const filters = [];
  if (!skipTrim) {
    filters.push(`silenceremove=start_periods=1:start_threshold=${trimThresh}:start_duration=0`);
  }
  if (opts.extraFilter) {
    filters.push(opts.extraFilter);
  }
  filters.push(`atrim=0:${maxDurSec.toFixed(3)}`);
  filters.push(`afade=t=out:st=${fadeStartSec.toFixed(3)}:d=${fadeDurSec.toFixed(3)}`);
  // Peak-safe volume normalization via loudnorm (single-pass EBU R128) or dynaudnorm?
  // For single notes, simple peak alignment to -2 dB preserves natural decay envelope without pumping!
  if (opts.gainDb !== undefined && opts.gainDb !== 0) {
    filters.push(`volume=${opts.gainDb}dB`);
  }

  // First measure max_volume so we normalize every sample consistently without altering its natural decay curve!
  const probeArgs = [
    "-v",
    "info",
    "-i",
    inPath,
    "-af",
    `${filters.join(",")},volumedetect`,
    "-f",
    "null",
    "-",
  ];
  let peakDb = -2;
  const probeRes = spawnSync("ffmpeg", probeArgs, { encoding: "utf8" });
  const peakMatch = /max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/.exec(probeRes.stderr || "");
  if (peakMatch) {
    peakDb = Number(peakMatch[1]);
  }
  const targetPeak = opts.targetPeakDb ?? -2.0;
  const adjustDb = Math.max(-18, Math.min(18, targetPeak - peakDb));
  const finalFilter = `${filters.join(",")},volume=${adjustDb.toFixed(2)}dB`;

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-v",
      "error",
      "-i",
      inPath,
      "-af",
      finalFilter,
      "-ar",
      "48000",
      "-ac",
      String(channels),
      "-c:a",
      "libmp3lame",
      "-b:a",
      bitrate,
      "-write_xing",
      "0",
      outPath,
    ],
    { stdio: "inherit" }
  );
}

async function runPool(items, concurrency, fn) {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (next !== undefined) await fn(next);
    }
  });
  await Promise.all(workers);
}

async function downloadAndEncodeSample(url, outMp3Path, opts) {
  const ext = path.extname(new URL(url).pathname) || ".audio";
  const tmpFile = path.join(TMP_ROOT, `${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`);
  try {
    const buf = await fetchBuffer(url);
    fs.writeFileSync(tmpFile, buf);
    transcodeToMp3(tmpFile, outMp3Path, opts);
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

function selectClosestDistinct(items, targetMidis) {
  const chosen = [];
  const usedMidis = new Set();
  for (const target of targetMidis) {
    let best = null;
    let bestDist = Infinity;
    for (const item of items) {
      if (usedMidis.has(item.midi)) continue;
      const d = Math.abs(item.midi - target);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    if (best && bestDist <= 3) {
      usedMidis.add(best.midi);
      chosen.push(best);
    }
  }
  return chosen.sort((a, b) => a.midi - b.midi);
}

function parseMetaNoteFromFilename(file) {
  // e.g. INSGuitarSteel_StringA_Vel01_As2_01.wav or INSPiano_Vel02_Cs4_01.wav
  const m = /_([A-G][s]?\d)_\d+\.(?:wav|ogg)$/i.exec(file);
  if (!m) return null;
  return noteNameToMidi(m[1]);
}

async function buildMetaBank({
  bankId,
  metaFolder,
  displayName,
  targetMidis,
  layers,
  maxDurSec,
  channels = 1,
  bitrate = "112k",
}) {
  console.log(`\n=== Building ${bankId} (${metaFolder}) ===`);
  const baseUrl = `https://raw.githubusercontent.com/facebookincubator/Meta-open-sound/main/systems/instruments/${metaFolder}`;
  const metaManifest = await fetchJson(`${baseUrl}/manifest.json`);

  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const entries = [];
  for (const layer of layers) {
    const candidates = [];
    const seenMidi = new Set();
    for (const s of metaManifest.samples) {
      if (!layer.filter(s.file)) continue;
      const midi = parseMetaNoteFromFilename(s.file);
      if (midi === null || seenMidi.has(midi)) continue;
      seenMidi.add(midi);
      const oggName = s.file.replace(/\.wav$/i, ".ogg");
      candidates.push({
        midi,
        url: `${baseUrl}/ogg/${encodeURIComponent(oggName)}`,
        srcName: oggName,
      });
    }

    const picked = selectClosestDistinct(candidates, targetMidis);
    console.log(
      `  Layer "${layer.id}": selected ${picked.length} samples (MIDI ${picked[0]?.midi}..${picked[picked.length - 1]?.midi})`
    );

    await runPool(picked, 6, async (item) => {
      const fileName = `${layer.id}_${item.midi}.mp3`;
      const outPath = path.join(bankDir, fileName);
      await downloadAndEncodeSample(item.url, outPath, {
        maxDurSec,
        channels,
        bitrate,
        targetPeakDb: layer.targetPeakDb ?? -2.0,
      });
      entries.push({
        midi: item.midi,
        layer: layer.id,
        minVel: layer.minVel,
        maxVel: layer.maxVel,
        file: fileName,
      });
    });
    entries.sort((a, b) => (a.layer !== b.layer ? a.layer.localeCompare(b.layer) : a.midi - b.midi));
  }

  const manifest = {
    id: bankId,
    name: displayName,
    source: `Meta Open Sound (${metaFolder})`,
    license: "CC0-1.0",
    sampleRate: 48000,
    samples: entries,
  };
  fs.writeFileSync(path.join(bankDir, "manifest.json"), JSON.stringify(manifest, null, 2));
}

async function buildEmilyElectricGuitar() {
  const bankId = "guitar-electric";
  console.log(`\n=== Building ${bankId} (Karoryfer Emilyguitar) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const base = "https://raw.githubusercontent.com/sfzinstruments/karoryfer.emilyguitar/master/notes";
  const noteNames = [
    "db2", "e2", "gb2", "a2", "c3", "eb3", "gb3", "a3",
    "c4", "eb4", "gb4", "a4", "c5", "eb5", "gb5", "a5",
  ];
  const layers = [
    { id: "soft", suffix: "mp_rr1.wav", minVel: 0, maxVel: 0.65, targetPeakDb: -4.5 },
    { id: "loud", suffix: "f_rr1.wav", minVel: 0.65, maxVel: 1.0, targetPeakDb: -2.0 },
  ];

  const entries = [];
  for (const layer of layers) {
    for (const n of noteNames) {
      const midi = noteNameToMidi(n);
      const url = `${base}/${n}_${layer.suffix}`;
      const fileName = `${layer.id}_${midi}.mp3`;
      await downloadAndEncodeSample(url, path.join(bankDir, fileName), {
        maxDurSec: 2.8,
        channels: 1,
        bitrate: "112k",
        targetPeakDb: layer.targetPeakDb,
      });
      entries.push({
        midi,
        layer: layer.id,
        minVel: layer.minVel,
        maxVel: layer.maxVel,
        file: fileName,
      });
    }
  }

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Clean Electric Guitar (Emilyguitar)",
        source: "Karoryfer Samples — Emilyguitar (sfzinstruments)",
        license: "CC0-1.0",
        sampleRate: 48000,
        samples: entries,
      },
      null,
      2
    )
  );
}

async function buildUkulele() {
  const bankId = "ukulele";
  console.log(`\n=== Building ${bankId} (FreePats Ukulele 1) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const base = "https://raw.githubusercontent.com/freepats/ukulele1/master/samples";
  const files = [
    "C4.flac", "D4.flac", "E4.flac", "F#4.flac", "G4.flac",
    "A4.flac", "B4.flac", "C#5.flac", "D#5.flac", "F5.flac",
    "G5.flac", "A5.flac", "C6.flac",
  ];
  const entries = [];
  for (const f of files) {
    const note = f.replace(/\.flac$/i, "");
    const midi = noteNameToMidi(note);
    const fileName = `main_${midi}.mp3`;
    await downloadAndEncodeSample(`${base}/${encodeURIComponent(f)}`, path.join(bankDir, fileName), {
      maxDurSec: 2.2,
      channels: 1,
      bitrate: "112k",
      targetPeakDb: -2.0,
    });
    entries.push({ midi, layer: "main", minVel: 0, maxVel: 1.0, file: fileName });
  }

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Tenor Ukulele (FreePats Ukulele 1)",
        source: "FreePats Ukulele 1 (Mateusz Dąbrowski — Flight Fireball Tenor)",
        license: "CC0-1.0",
        sampleRate: 48000,
        samples: entries,
      },
      null,
      2
    )
  );
}

async function buildBanjo() {
  const bankId = "banjo";
  console.log(`\n=== Building ${bankId} (sfzinstruments/ganjo) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const base = "https://raw.githubusercontent.com/sfzinstruments/ganjo/master/Common";
  const picks = [
    ["D#3", "Banjo_Common - D#3.wav"],
    ["F#3", "Banjo_Common - F#3.wav"],
    ["A3", "Banjo_Common - A3.wav"],
    ["C#4", "Banjo_Common - C#4.wav"],
    ["E4", "Banjo_Common - E4.wav"],
    ["G4", "Banjo_Common - G4.wav"],
    ["A#4", "Banjo_Common - A#4.wav"],
    ["C#5", "Banjo_Common - C#5.wav"],
    ["D#5", "Banjo_Common - D#5.wav"],
    ["G5", "Banjo_Common - G5.wav"],
    ["A#5", "Banjo_Common - A#5.wav"],
    ["B5", "Banjo_Common - B5.wav"],
  ];

  const entries = [];
  for (const [note, fname] of picks) {
    const midi = noteNameToMidi(note);
    const fileName = `main_${midi}.mp3`;
    await downloadAndEncodeSample(`${base}/${encodeURIComponent(fname)}`, path.join(bankDir, fileName), {
      maxDurSec: 2.0,
      channels: 1,
      bitrate: "112k",
      targetPeakDb: -2.0,
    });
    entries.push({ midi, layer: "main", minVel: 0, maxVel: 1.0, file: fileName });
  }

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Acoustic Banjo (Ganjo)",
        source: "sfzinstruments/ganjo",
        license: "CC0-1.0",
        sampleRate: 48000,
        samples: entries,
      },
      null,
      2
    )
  );
}

async function buildFolkPlucked() {
  const bankId = "folk-plucked";
  console.log(`\n=== Building ${bankId} (VCSL Strumstick Finger) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const base =
    "https://raw.githubusercontent.com/sgossner/VCSL/master/Chordophones/Composite%20Chordophones/Strumstick/Finger";
  const picks = [
    ["D2", "Strumstick_Finger_Str1_Main_D2_vl2_rr1.wav"],
    ["F#2", "Strumstick_Finger_Str1_Main_F#2_vl2_rr1.wav"],
    ["A2", "Strumstick_Finger_Str2_Main_A2_vl2_rr1.wav"],
    ["C#3", "Strumstick_Finger_Str2_Main_C#3_vl2_rr1.wav"],
    ["E3", "Strumstick_Finger_Str3_Main_E3_vl2_rr1.wav"],
    ["G3", "Strumstick_Finger_Str3_Main_G3_vl2_rr1.wav"],
    ["A3", "Strumstick_Finger_Str3_Main_A3_vl2_rr1.wav"],
    ["B3", "Strumstick_Finger_Str3_Main_B3_vl2_rr1.wav"],
    ["C#4", "Strumstick_Finger_Str3_Main_C#4_vl2_rr1.wav"],
    ["E4", "Strumstick_Finger_Str3_Main_E4_vl2_rr1.wav"],
    ["F#4", "Strumstick_Finger_Str3_Main_F#4_vl2_rr1.wav"],
    ["A4", "Strumstick_Finger_Str3_Main_A4_vl2_rr1.wav"],
  ];

  const entries = [];
  for (const [note, fname] of picks) {
    const midi = noteNameToMidi(note);
    const fileName = `main_${midi}.mp3`;
    await downloadAndEncodeSample(`${base}/${encodeURIComponent(fname)}`, path.join(bankDir, fileName), {
      maxDurSec: 2.2,
      channels: 1,
      bitrate: "112k",
      targetPeakDb: -2.0,
    });
    entries.push({ midi, layer: "main", minVel: 0, maxVel: 1.0, file: fileName });
  }

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Folk Plucked Strings (VCSL Strumstick)",
        source: "Versilian Community Sample Library (VCSL — Strumstick)",
        license: "CC0-1.0",
        sampleRate: 48000,
        samples: entries,
      },
      null,
      2
    )
  );
}

async function buildRhodesEP() {
  const bankId = "piano-ep";
  console.log(`\n=== Building ${bankId} (jRhodes3c 1977 Fender Rhodes) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  const html = await (
    await fetch("https://github.com/sfzinstruments/jlearman.jRhodes3c/tree/master/jRhodes3c-looped-flac-sfz")
  ).text();
  const allStereo = [...new Set(html.match(/As_\d+__[A-G]#?\d+_\d+-stereo\.flac/g) || [])];

  // Group by MIDI number and pick mid-layer (~index 2 of 5 layers) for warm classic Rhodes tone
  const byMidi = new Map();
  for (const fname of allStereo) {
    const m = /^As_(\d+)__/.exec(fname);
    if (!m) continue;
    const midi = Number(m[1]);
    const list = byMidi.get(midi) ?? [];
    list.push(fname);
    byMidi.set(midi, list);
  }

  const base =
    "https://raw.githubusercontent.com/sfzinstruments/jlearman.jRhodes3c/master/jRhodes3c-looped-flac-sfz";
  const entries = [];
  const sortedMidis = [...byMidi.keys()].filter((m) => m >= 35 && m <= 88).sort((a, b) => a - b);

  for (const midi of sortedMidis) {
    const files = byMidi.get(midi).sort((a, b) => {
      const na = Number(/_(\d+)-stereo\.flac$/.exec(a)?.[1] ?? 0);
      const nb = Number(/_(\d+)-stereo\.flac$/.exec(b)?.[1] ?? 0);
      return na - nb;
    });
    const pickFile = files[Math.min(2, files.length - 1)];
    const fileName = `main_${midi}.mp3`;
    await downloadAndEncodeSample(`${base}/${encodeURIComponent(pickFile)}`, path.join(bankDir, fileName), {
      maxDurSec: 2.8,
      channels: 2,
      bitrate: "128k",
      targetPeakDb: -2.5,
    });
    entries.push({ midi, layer: "main", minVel: 0, maxVel: 1.0, file: fileName });
  }

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Electric Piano (1977 Fender Rhodes — jRhodes3c)",
        source: "jlearman.jRhodes3c (Jeff Learman)",
        license: "CC-BY-4.0",
        sampleRate: 48000,
        samples: entries,
      },
      null,
      2
    )
  );
}

async function buildPercChuckAndMetronome() {
  const bankId = "perc-chuck";
  console.log(`\n=== Building ${bankId} (Real Chucks & Metronome) ===`);
  const bankDir = path.join(OUT_ROOT, bankId);
  fs.mkdirSync(bankDir, { recursive: true });

  // 1. Real guitar muted chuck (Emilyguitar CC0)
  await downloadAndEncodeSample(
    "https://raw.githubusercontent.com/sfzinstruments/karoryfer.emilyguitar/master/noises/muted1_rr1.wav",
    path.join(bankDir, "chuck_guitar.mp3"),
    { maxDurSec: 0.28, channels: 1, bitrate: "112k", targetPeakDb: -2.0 }
  );

  // 2. Real ukulele chuck (FreePats Ukulele 1 CC0)
  await downloadAndEncodeSample(
    "https://raw.githubusercontent.com/freepats/ukulele1/master/samples/chuck.wav",
    path.join(bankDir, "chuck_uke.mp3"),
    { maxDurSec: 0.25, channels: 1, bitrate: "112k", targetPeakDb: -2.0 }
  );

  // 3. Crisp woodblock metronome clicks (synthesized cleanly at 48 kHz -> MP3)
  const makeWoodblock = (freqHz, outPath) => {
    const filter = `aevalsrc='(sin(2*PI*${freqHz}*t)+0.45*sin(2*PI*${freqHz * 2.71}*t))*exp(-58*t)':s=48000:d=0.09`;
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-v",
        "error",
        "-f",
        "lavfi",
        "-i",
        filter,
        "-ar",
        "48000",
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "112k",
        "-write_xing",
        "0",
        outPath,
      ],
      { stdio: "inherit" }
    );
  };
  makeWoodblock(1380, path.join(bankDir, "click_hi.mp3"));
  makeWoodblock(920, path.join(bankDir, "click_lo.mp3"));

  fs.writeFileSync(
    path.join(bankDir, "manifest.json"),
    JSON.stringify(
      {
        id: bankId,
        name: "Guitar/Ukulele Chuck & Metronome",
        source: "Karoryfer Emilyguitar + FreePats Ukulele 1",
        license: "CC0-1.0",
        sampleRate: 48000,
        samples: [
          { midi: 60, layer: "chuck", minVel: 0, maxVel: 1.0, file: "chuck_guitar.mp3" },
          { midi: 64, layer: "chuck_uke", minVel: 0, maxVel: 1.0, file: "chuck_uke.mp3" },
          { midi: 76, layer: "click_hi", minVel: 0, maxVel: 1.0, file: "click_hi.mp3" },
          { midi: 72, layer: "click_lo", minVel: 0, maxVel: 1.0, file: "click_lo.mp3" },
        ],
      },
      null,
      2
    )
  );
}

function writeLicensesDoc() {
  const md = `# Audio Sample Libraries & Licenses

All audio sample banks under \`assets/samples/\` are derived from free, openly licensed studio sample libraries and encoded to 48 kHz MP3 for cross-platform compatibility (Windows WebView2, macOS WKWebView, and web browsers).

| Bank | Instrument | Source Library | License |
| --- | --- | --- | --- |
| \`guitar-steel\` | Steel-String Acoustic Guitar | [Meta Open Sound — \`meta-steel-guitar\`](https://github.com/facebookincubator/Meta-open-sound) | **CC0 1.0 Universal** (Public Domain) |
| \`guitar-nylon\` | Nylon-String Classical Guitar | [Meta Open Sound — \`meta-nylon-guitar\`](https://github.com/facebookincubator/Meta-open-sound) | **CC0 1.0 Universal** (Public Domain) |
| \`bass-electric\` | Electric Bass (Fender Jazz Bass) | [Meta Open Sound — \`meta-electric-bass\`](https://github.com/facebookincubator/Meta-open-sound) | **CC0 1.0 Universal** (Public Domain) |
| \`piano-grand\` | Studio Acoustic Piano | [Meta Open Sound — \`meta-piano\`](https://github.com/facebookincubator/Meta-open-sound) | **CC0 1.0 Universal** (Public Domain) |
| \`guitar-electric\` | Clean Electric Guitar | [Karoryfer Samples — Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar) | **CC0 1.0 Universal** (Public Domain) |
| \`ukulele\` | Tenor Ukulele (Flight Fireball) | [FreePats — Ukulele 1](https://github.com/freepats/ukulele1) (Mateusz Dąbrowski) | **CC0 1.0 Universal** (Public Domain) |
| \`banjo\` | Acoustic Banjo | [sfzinstruments — Ganjo](https://github.com/sfzinstruments/ganjo) | **CC0 1.0 Universal** (Public Domain) |
| \`folk-plucked\` | Folk Plucked Strings (Mandolin/Domra/Balalaika) | [Versilian Community Sample Library — VCSL Strumstick](https://github.com/sgossner/VCSL) | **CC0 1.0 Universal** (Public Domain) |
| \`perc-chuck\` | Muted Guitar/Uke Chucks & Metronome | Karoryfer Emilyguitar + FreePats Ukulele 1 | **CC0 1.0 Universal** (Public Domain) |
| \`piano-ep\` | 1977 Fender Rhodes Mark I Stage 73 | [jlearman.jRhodes3c](https://github.com/sfzinstruments/jlearman.jRhodes3c) by Jeff Learman | **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/) |
`;
  fs.writeFileSync(path.join(OUT_ROOT, "LICENSES.md"), md, "utf8");
}

async function main() {
  // 1. Meta Steel Guitar (CC0, 2 velocity layers)
  await buildMetaBank({
    bankId: "guitar-steel",
    metaFolder: "meta-steel-guitar",
    displayName: "Acoustic Steel Guitar (Meta Open Sound)",
    targetMidis: [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 80],
    layers: [
      { id: "soft", filter: (f) => f.includes("_Vel01_"), minVel: 0, maxVel: 0.65, targetPeakDb: -4.5 },
      { id: "loud", filter: (f) => f.includes("_Vel03_"), minVel: 0.65, maxVel: 1.0, targetPeakDb: -2.0 },
    ],
    maxDurSec: 3.0,
    channels: 1,
    bitrate: "112k",
  });

  // 2. Meta Nylon Guitar (CC0, finger + pick layers)
  await buildMetaBank({
    bankId: "guitar-nylon",
    metaFolder: "meta-nylon-guitar",
    displayName: "Classical Nylon Guitar (Meta Open Sound)",
    targetMidis: [40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 76, 79],
    layers: [
      { id: "soft", filter: (f) => f.includes("Vel01"), minVel: 0, maxVel: 0.65, targetPeakDb: -4.5 },
      { id: "loud", filter: (f) => f.includes("Vel03") || f.includes("Vel02"), minVel: 0.65, maxVel: 1.0, targetPeakDb: -2.0 },
    ],
    maxDurSec: 2.8,
    channels: 1,
    bitrate: "112k",
  });

  // 3. Meta Electric Bass — Fender Jazz Bass Finger (CC0)
  await buildMetaBank({
    bankId: "bass-electric",
    metaFolder: "meta-electric-bass",
    displayName: "Electric Bass — Fender Jazz (Meta Open Sound)",
    targetMidis: [28, 31, 34, 37, 40, 43, 46, 49, 52, 55],
    layers: [
      { id: "main", filter: (f) => f.includes("_Finger_"), minVel: 0, maxVel: 1.0, targetPeakDb: -2.0 },
    ],
    maxDurSec: 2.6,
    channels: 1,
    bitrate: "112k",
  });

  // 4. Meta Piano — 88-key Studio Piano (CC0, 2 stereo velocity layers)
  await buildMetaBank({
    bankId: "piano-grand",
    metaFolder: "meta-piano",
    displayName: "Studio Acoustic Piano (Meta Open Sound)",
    targetMidis: [36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 84],
    layers: [
      { id: "soft", filter: (f) => f.includes("_Vel02_"), minVel: 0, maxVel: 0.65, targetPeakDb: -5.0 },
      { id: "loud", filter: (f) => f.includes("_Vel04_"), minVel: 0.65, maxVel: 1.0, targetPeakDb: -2.0 },
    ],
    maxDurSec: 3.2,
    channels: 2,
    bitrate: "128k",
  });

  // 5..10 Remaining curated banks
  await buildEmilyElectricGuitar();
  await buildUkulele();
  await buildBanjo();
  await buildFolkPlucked();
  await buildRhodesEP();
  await buildPercChuckAndMetronome();
  writeLicensesDoc();

  // Print size report
  let grandTotal = 0;
  console.log("\n=== Sample Bank Size Summary ===");
  for (const dir of fs.readdirSync(OUT_ROOT)) {
    const full = path.join(OUT_ROOT, dir);
    if (!fs.statSync(full).isDirectory()) continue;
    let sz = 0;
    let cnt = 0;
    for (const f of fs.readdirSync(full)) {
      sz += fs.statSync(path.join(full, f)).size;
      if (f.endsWith(".mp3")) cnt++;
    }
    grandTotal += sz;
    console.log(`  ${dir.padEnd(18)} ${String(cnt).padStart(3)} MP3s  ${(sz / 1024).toFixed(0).padStart(5)} KB`);
  }
  console.log(`  TOTAL: ${(grandTotal / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
