import type { SampleBankId } from "../types";

/**
 * Lightweight, zero-dependency pure-TS synthesizer used ONLY as a transparent fallback
 * when studio MP3 samples are unavailable (e.g., first launch offline before Cache API populates)
 * or inside Node.js unit tests.
 */

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Synthesizes a plucked string tone using fractional-delay Extended Karplus-Strong.
 */
export function synthesizeFallbackPluckPcm(
  midi: number,
  sampleRate: number,
  durationSec: number,
  brightness = 0.52,
  damping = 0.9965
): Float32Array {
  const freq = Math.max(25, Math.min(4000, midiToFrequency(midi)));
  const len = Math.max(128, Math.ceil(durationSec * sampleRate));
  const out = new Float32Array(len);

  const exactDelay = sampleRate / freq;
  const delayInt = Math.max(2, Math.floor(exactDelay));
  const frac = exactDelay - delayInt;
  const ring = new Float32Array(delayInt + 2);

  // Deterministic burst excitation with pick-position comb shaping
  let seed = (midi * 2654435761) >>> 0;
  const pickPos = Math.max(1, Math.round(delayInt * 0.22));
  for (let i = 0; i < delayInt; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    ring[i] = white;
  }
  for (let i = delayInt - 1; i >= pickPos; i--) {
    ring[i] -= ring[i - pickPos] * 0.45;
  }

  let idx = 0;
  let prev = 0;
  let lp = 0;
  const lpAlpha = Math.max(0.15, Math.min(0.88, brightness));
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.04), Math.floor(len * 0.2));

  for (let n = 0; n < len; n++) {
    const nextIdx = (idx + 1) % delayInt;
    const sample = ring[idx] * (1 - frac) + ring[nextIdx] * frac;
    const avg = 0.5 * (sample + prev) * damping;
    prev = sample;
    lp = lp + lpAlpha * (avg - lp);
    ring[idx] = lp;
    idx = nextIdx;

    let env = 1;
    if (n < 64) env = n / 64;
    else if (n > len - fadeSamples) env = (len - n) / Math.max(1, fadeSamples);
    out[n] = sample * env * 0.55;
  }

  return out;
}

/**
 * Synthesizes a warm multi-partial piano tone with inharmonicity & hammer attack.
 */
export function synthesizeFallbackPianoPcm(
  midi: number,
  sampleRate: number,
  durationSec: number,
  isElectric = false
): Float32Array {
  const freq = Math.max(25, Math.min(4200, midiToFrequency(midi)));
  const len = Math.max(128, Math.ceil(durationSec * sampleRate));
  const out = new Float32Array(len);

  const partials = isElectric
    ? [
        { k: 1, amp: 1.0, decay: 2.1 },
        { k: 2, amp: 0.35, decay: 1.4 },
        { k: 3, amp: 0.14, decay: 0.9 },
        { k: 7, amp: 0.09, decay: 0.16 }, // Rhodes bell tine
      ]
    : [
        { k: 1, amp: 1.0, decay: 2.6 },
        { k: 2, amp: 0.48, decay: 1.8 },
        { k: 3, amp: 0.25, decay: 1.2 },
        { k: 4, amp: 0.14, decay: 0.85 },
        { k: 5, amp: 0.08, decay: 0.55 },
        { k: 6, amp: 0.04, decay: 0.35 },
      ];
  const inharmB = isElectric ? 0.00005 : 0.00022;
  const twoPi = Math.PI * 2;
  const attackSamples = Math.max(1, Math.round(sampleRate * 0.004));

  for (let n = 0; n < len; n++) {
    const t = n / sampleRate;
    let sum = 0;
    for (const p of partials) {
      const f = freq * p.k * Math.sqrt(1 + inharmB * p.k * p.k);
      if (f >= sampleRate * 0.45) continue;
      sum += p.amp * Math.sin(twoPi * f * t) * Math.exp(-t / p.decay);
    }
    const attack = n < attackSamples ? n / attackSamples : 1;
    out[n] = sum * attack * 0.34;
  }

  return out;
}

/**
 * Synthesizes a percussive guitar chuck (`X`) or crisp woodblock metronome click.
 */
export function synthesizeFallbackPercPcm(
  kind: "chuck" | "click_hi" | "click_lo",
  sampleRate: number
): Float32Array {
  if (kind === "chuck") {
    const len = Math.ceil(sampleRate * 0.14);
    const out = new Float32Array(len);
    let seed = 0x51a7b3c9;
    let bp1 = 0;
    let bp2 = 0;
    for (let n = 0; n < len; n++) {
      const t = n / sampleRate;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = (seed / 0xffffffff) * 2 - 1;
      bp1 += 0.22 * (noise - bp1);
      bp2 += 0.06 * (bp1 - bp2);
      const band = bp1 - bp2;
      const thud = Math.sin(2 * Math.PI * 165 * t) * Math.exp(-42 * t) * 0.45;
      out[n] = (band * Math.exp(-34 * t) * 1.4 + thud) * 0.65;
    }
    return out;
  }

  const freq = kind === "click_hi" ? 1380 : 920;
  const len = Math.ceil(sampleRate * 0.08);
  const out = new Float32Array(len);
  for (let n = 0; n < len; n++) {
    const t = n / sampleRate;
    const tone =
      Math.sin(2 * Math.PI * freq * t) + 0.42 * Math.sin(2 * Math.PI * freq * 2.71 * t);
    out[n] = tone * Math.exp(-56 * t) * 0.48;
  }
  return out;
}

export function createFallbackAudioBuffer(
  ctx: BaseAudioContext,
  bankId: SampleBankId | "perc-chuck",
  midi: number,
  kind: "note" | "chuck" | "metronome",
  isAccent = false
): AudioBuffer {
  const sr = ctx.sampleRate;
  let pcm: Float32Array;

  if (kind === "chuck") {
    pcm = synthesizeFallbackPercPcm("chuck", sr);
  } else if (kind === "metronome") {
    pcm = synthesizeFallbackPercPcm(isAccent ? "click_hi" : "click_lo", sr);
  } else if (bankId === "piano-grand" || bankId === "piano-ep") {
    pcm = synthesizeFallbackPianoPcm(midi, sr, 2.6, bankId === "piano-ep");
  } else {
    const brightness =
      bankId === "bass-electric"
        ? 0.26
        : bankId === "guitar-nylon"
          ? 0.42
          : bankId === "banjo" || bankId === "folk-plucked"
            ? 0.72
            : 0.56;
    const damping = bankId === "ukulele" || bankId === "banjo" ? 0.994 : 0.9968;
    pcm = synthesizeFallbackPluckPcm(midi, sr, 2.4, brightness, damping);
  }

  const buf = ctx.createBuffer(1, pcm.length, sr);
  buf.getChannelData(0).set(pcm);
  return buf;
}
