import {
  clampSampleRateForFormat,
  type AudioPlaybackSettings,
  type CompiledAudioScore,
  type SampleBankId,
  type SampleRateValue,
  type ScheduledAudioEvent,
} from "../types";
import {
  synthesizeFallbackPercPcm,
  synthesizeFallbackPianoPcm,
  synthesizeFallbackPluckPcm,
} from "./fallbackSynth";
import { getBankCatalogItem } from "./sampleCatalog";
import {
  pickSampleForNote,
  type LoadedSampleBank,
  type SampleBankLoader,
  type SampleLoadProgress,
} from "./sampleLoader";

export interface RenderedStereoPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: SampleRateValue;
  durationSec: number;
}

interface ExtractedSampleChannels {
  left: Float32Array;
  right: Float32Array | null;
}

const LEAD_IN_PAD_SEC = 0.02; // 20ms lead-in pad so attack transients at t=0 are never clipped
const YIELD_INTERVAL_MS = 24;

function yieldToUi(): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function getFallbackPcm(
  cache: Map<string, ExtractedSampleChannels>,
  ev: ScheduledAudioEvent,
  sampleRate: number
): ExtractedSampleChannels {
  const key = `${ev.bankId}:${ev.kind}:${ev.midi}:${ev.isAccent ? 1 : 0}`;
  const existing = cache.get(key);
  if (existing) return existing;

  let mono: Float32Array;
  if (ev.kind === "chuck") {
    mono = synthesizeFallbackPercPcm("chuck", sampleRate);
  } else if (ev.kind === "metronome") {
    mono = synthesizeFallbackPercPcm(ev.isAccent ? "click_hi" : "click_lo", sampleRate);
  } else if (ev.bankId === "piano-grand" || ev.bankId === "piano-ep") {
    mono = synthesizeFallbackPianoPcm(ev.midi, sampleRate, 2.5);
  } else {
    mono = synthesizeFallbackPluckPcm(ev.midi, sampleRate, 2.2);
  }

  const entry: ExtractedSampleChannels = { left: mono, right: null };
  cache.set(key, entry);
  return entry;
}

/**
 * Direct O(total sounding note samples) polyphonic stereo Float32 PCM mixer.
 * Replaces scheduling thousands of persistent Web Audio nodes in a single `OfflineAudioContext`
 * (which scaled quadratically O(N_notes * T_song) and took >10 minutes on 8-minute tracks),
 * rendering an 8-minute 48 kHz stereo song in ~1 second with identical studio samples,
 * pitch-shift interpolation, ADSR envelopes, and W3C equal-power stereo panning.
 */
export async function mixEventsToStereoPcm(
  events: readonly ScheduledAudioEvent[],
  totalFrames: number,
  sampleRate: number,
  loadedBanks: Map<string, LoadedSampleBank>,
  onProgress?: (fraction: number) => void
): Promise<{ left: Float32Array; right: Float32Array }> {
  const outL = new Float32Array(totalFrames);
  const outR = new Float32Array(totalFrames);

  // Pre-extract Float32 channel arrays once so inner loops never touch Web Audio AudioBuffer getters
  const extractedMap = new Map<AudioBuffer, ExtractedSampleChannels>();
  for (const bank of loadedBanks.values()) {
    for (const buf of bank.buffers.values()) {
      if (!extractedMap.has(buf)) {
        const ch0 = buf.getChannelData(0);
        const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
        extractedMap.set(buf, { left: ch0, right: ch1 });
      }
    }
  }

  const fallbackCache = new Map<string, ExtractedSampleChannels>();
  const attackFrames = Math.max(1, Math.round(0.0025 * sampleRate));
  const invAttack = 1 / attackFrames;
  const minNoteFrames = Math.max(1, Math.round(0.03 * sampleRate));
  const halfPi = Math.PI * 0.5;

  const totalEvents = events.length;
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
  onProgress?.(0);

  for (let eIdx = 0; eIdx < totalEvents; eIdx++) {
    const ev = events[eIdx];
    const startSec = LEAD_IN_PAD_SEC + Math.max(0, ev.startSec);
    const startFrame = Math.round(startSec * sampleRate);
    if (startFrame >= totalFrames) continue;

    let channels: ExtractedSampleChannels | undefined;
    let playbackRate = 1.0;
    let gainTrim = 0.9;
    let releaseSec = 0.06;

    if (ev.kind === "chuck") {
      const percBank = loadedBanks.get("perc-chuck");
      const preferred = ev.midi === 64 ? "chuck_uke" : "chuck";
      if (percBank) {
        const picked = pickSampleForNote(percBank.manifest, ev.midi, ev.velocity, preferred);
        if (picked) {
          const buf = percBank.buffers.get(picked.entry.file);
          if (buf) channels = extractedMap.get(buf);
        }
      }
      gainTrim = 0.72;
      releaseSec = 0.03;
    } else if (ev.kind === "metronome") {
      const percBank = loadedBanks.get("perc-chuck");
      const preferred = ev.isAccent ? "click_hi" : "click_lo";
      if (percBank) {
        const picked = pickSampleForNote(percBank.manifest, ev.midi, ev.velocity, preferred);
        if (picked) {
          const buf = percBank.buffers.get(picked.entry.file);
          if (buf) channels = extractedMap.get(buf);
        }
      }
      gainTrim = 0.7;
      releaseSec = 0.02;
    } else {
      const melodicId = ev.bankId as SampleBankId;
      const cat = getBankCatalogItem(melodicId);
      gainTrim = cat.gainTrim;
      releaseSec = ev.sustain ? Math.max(cat.releaseSec, 0.16) : cat.releaseSec;

      const bank = loadedBanks.get(melodicId);
      if (bank) {
        const picked = pickSampleForNote(bank.manifest, ev.midi, ev.velocity);
        if (picked) {
          const buf = bank.buffers.get(picked.entry.file);
          if (buf) {
            channels = extractedMap.get(buf);
            playbackRate = picked.playbackRate;
          }
        }
      }
    }

    if (!channels) {
      channels = getFallbackPcm(fallbackCache, ev, sampleRate);
      playbackRate = 1.0;
    }

    const srcL = channels.left;
    const srcR = channels.right;
    const srcLen = srcL.length;
    if (srcLen < 2) continue;

    const peakGain = Math.max(0.02, Math.pow(ev.velocity, 1.35) * gainTrim * 0.68);
    const maxSrcFrames =
      playbackRate === 1.0
        ? srcLen
        : Math.floor((srcLen - 1.0001) / playbackRate);
    if (maxSrcFrames <= 0) continue;

    const maxPlayableEnd = Math.min(totalFrames, startFrame + maxSrcFrames);
    let stopFrame: number;
    let endFrame: number;
    let releaseFrames = 1;

    if (ev.kind === "note") {
      const durFrames = Math.max(minNoteFrames, Math.round(ev.durationSec * sampleRate));
      stopFrame = Math.min(maxPlayableEnd, startFrame + durFrames);
      releaseFrames = Math.max(1, Math.round(releaseSec * sampleRate));
      endFrame = Math.min(maxPlayableEnd, stopFrame + releaseFrames);
    } else {
      // Percussion / metronome rings to full sample end without early cutoff
      stopFrame = maxPlayableEnd;
      endFrame = maxPlayableEnd;
    }

    const pan = Math.max(-1, Math.min(1, ev.pan ?? 0));
    const attEnd = Math.min(endFrame, startFrame + attackFrames);
    const susEnd = Math.min(endFrame, stopFrame);
    const relMul = Math.pow(0.0001 / peakGain, 1 / releaseFrames);

    if (!srcR) {
      // Mono sample -> W3C equal-power stereo panning
      const x = (pan + 1) * 0.5;
      const gL = Math.cos(x * halfPi) * peakGain;
      const gR = Math.sin(x * halfPi) * peakGain;

      if (playbackRate === 1.0) {
        let sIdx = 0;
        let f = startFrame;
        for (; f < attEnd; f++, sIdx++) {
          const env = (f - startFrame + 1) * invAttack;
          const s = srcL[sIdx] * env;
          outL[f] += s * gL;
          outR[f] += s * gR;
        }
        for (; f < susEnd; f++, sIdx++) {
          const s = srcL[sIdx];
          outL[f] += s * gL;
          outR[f] += s * gR;
        }
        let env = 1.0;
        for (; f < endFrame; f++, sIdx++) {
          env *= relMul;
          const s = srcL[sIdx] * env;
          outL[f] += s * gL;
          outR[f] += s * gR;
        }
      } else {
        let pos = 0;
        let f = startFrame;
        for (; f < attEnd; f++) {
          const idx = pos | 0;
          const s = (srcL[idx] + (srcL[idx + 1] - srcL[idx]) * (pos - idx)) * ((f - startFrame + 1) * invAttack);
          outL[f] += s * gL;
          outR[f] += s * gR;
          pos += playbackRate;
        }
        for (; f < susEnd; f++) {
          const idx = pos | 0;
          const s = srcL[idx] + (srcL[idx + 1] - srcL[idx]) * (pos - idx);
          outL[f] += s * gL;
          outR[f] += s * gR;
          pos += playbackRate;
        }
        let env = 1.0;
        for (; f < endFrame; f++) {
          const idx = pos | 0;
          env *= relMul;
          const s = (srcL[idx] + (srcL[idx + 1] - srcL[idx]) * (pos - idx)) * env;
          outL[f] += s * gL;
          outR[f] += s * gR;
          pos += playbackRate;
        }
      }
    } else {
      // Stereo sample -> W3C StereoPannerNode equal-power stereo matrix:
      // pan <= 0: L' = L + R*cos((pan+1)*pi/2), R' = R*sin((pan+1)*pi/2)
      // pan >  0: L' = L*cos(pan*pi/2),         R' = R + L*sin(pan*pi/2)
      const mLL = (pan <= 0 ? 1 : Math.cos(pan * halfPi)) * peakGain;
      const mLR = (pan <= 0 ? Math.cos((pan + 1) * halfPi) : 0) * peakGain;
      const mRL = (pan > 0 ? Math.sin(pan * halfPi) : 0) * peakGain;
      const mRR = (pan <= 0 ? Math.sin((pan + 1) * halfPi) : 1) * peakGain;

      if (playbackRate === 1.0) {
        let sIdx = 0;
        let f = startFrame;
        for (; f < attEnd; f++, sIdx++) {
          const env = (f - startFrame + 1) * invAttack;
          const sL = srcL[sIdx] * env;
          const sR = srcR[sIdx] * env;
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
        }
        for (; f < susEnd; f++, sIdx++) {
          const sL = srcL[sIdx];
          const sR = srcR[sIdx];
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
        }
        let env = 1.0;
        for (; f < endFrame; f++, sIdx++) {
          env *= relMul;
          const sL = srcL[sIdx] * env;
          const sR = srcR[sIdx] * env;
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
        }
      } else {
        let pos = 0;
        let f = startFrame;
        for (; f < attEnd; f++) {
          const idx = pos | 0;
          const frac = pos - idx;
          const env = (f - startFrame + 1) * invAttack;
          const sL = (srcL[idx] + (srcL[idx + 1] - srcL[idx]) * frac) * env;
          const sR = (srcR[idx] + (srcR[idx + 1] - srcR[idx]) * frac) * env;
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
          pos += playbackRate;
        }
        for (; f < susEnd; f++) {
          const idx = pos | 0;
          const frac = pos - idx;
          const sL = srcL[idx] + (srcL[idx + 1] - srcL[idx]) * frac;
          const sR = srcR[idx] + (srcR[idx + 1] - srcR[idx]) * frac;
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
          pos += playbackRate;
        }
        let env = 1.0;
        for (; f < endFrame; f++) {
          const idx = pos | 0;
          const frac = pos - idx;
          env *= relMul;
          const sL = (srcL[idx] + (srcL[idx + 1] - srcL[idx]) * frac) * env;
          const sR = (srcR[idx] + (srcR[idx + 1] - srcR[idx]) * frac) * env;
          outL[f] += sL * mLL + sR * mLR;
          outR[f] += sL * mRL + sR * mRR;
          pos += playbackRate;
        }
      }
    }

    // Periodically yield so the browser/Excel UI paints live progress smoothly
    if ((eIdx & 31) === 31) {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (now - lastYieldAt >= YIELD_INTERVAL_MS) {
        onProgress?.((eIdx + 1) / totalEvents);
        await yieldToUi();
        lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
      }
    }
  }

  onProgress?.(1);
  return { left: outL, right: outR };
}

/**
 * Applies warm wooden acoustic studio room reverb (stereo Schroeder/Freeverb with 4 damped
 * combs + 2 unity-gain all-pass diffusers per channel) + gentle soft-knee stereo limiter
 * (`-8 dBFS`, `4:1`, `4 ms` attack, `140 ms` release) + master volume IN-PLACE.
 */
export async function applyStudioMasterBus(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  masterVolume: number,
  reverbWet: number,
  onProgress?: (fraction: number) => void
): Promise<void> {
  const totalFrames = left.length;
  if (totalFrames === 0) return;

  const clampedWet = Math.max(0, Math.min(1, reverbWet));
  const useReverb = clampedWet > 0.005;
  const dryGain = 1 - clampedWet * 0.25;
  const wetGain = clampedWet * 0.28; // Calibrated to match warm acoustic studio room balance
  const master = Math.max(0, Math.min(1.5, masterVolume));

  // Scale Freeverb delay lines proportionally to sampleRate (constant physical room size at 22.05..96 kHz)
  const srScale = sampleRate / 44100;
  const stereoSpread = Math.max(1, Math.round(23 * srScale));
  const mkLen = (base: number, extra = 0) => Math.max(16, Math.round(base * srScale) + extra);

  const c0L = new Float32Array(mkLen(1116));
  const c1L = new Float32Array(mkLen(1277));
  const c2L = new Float32Array(mkLen(1422));
  const c3L = new Float32Array(mkLen(1617));
  const c0R = new Float32Array(mkLen(1116, stereoSpread));
  const c1R = new Float32Array(mkLen(1277, stereoSpread));
  const c2R = new Float32Array(mkLen(1422, stereoSpread));
  const c3R = new Float32Array(mkLen(1617, stereoSpread));

  const a0L = new Float32Array(mkLen(556));
  const a1L = new Float32Array(mkLen(341));
  const a0R = new Float32Array(mkLen(556, stereoSpread));
  const a1R = new Float32Array(mkLen(341, stereoSpread));

  const l0L = c0L.length, l1L = c1L.length, l2L = c2L.length, l3L = c3L.length;
  const l0R = c0R.length, l1R = c1R.length, l2R = c2R.length, l3R = c3R.length;
  const al0L = a0L.length, al1L = a1L.length, al0R = a0R.length, al1R = a1R.length;

  let i0L = 0, i1L = 0, i2L = 0, i3L = 0;
  let i0R = 0, i1R = 0, i2R = 0, i3R = 0;
  let f0L = 0, f1L = 0, f2L = 0, f3L = 0;
  let f0R = 0, f1R = 0, f2R = 0, f3R = 0;
  let ai0L = 0, ai1L = 0, ai0R = 0, ai1R = 0;

  // Room decay (~1.15s warm wooden room) & sample-rate-invariant 4.5 kHz damping LPF
  const fb = 0.78;
  const damp1 = Math.exp((-2 * Math.PI * 4500) / sampleRate);
  const damp2 = 1 - damp1;
  const apG = 0.5;

  // Gentle studio compressor (-8 dBFS threshold, 4:1 ratio, 4 ms attack, 140 ms release)
  let envComp = 0;
  const attCoef = Math.exp(-1 / (0.004 * sampleRate));
  const relCoef = Math.exp(-1 / (0.14 * sampleRate));
  const oneMinusAtt = 1 - attCoef;
  const oneMinusRel = 1 - relCoef;
  const thresh = Math.pow(10, -8 / 20); // ~0.3981

  const chunkFrames = 32768;
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
  onProgress?.(0);

  for (let start = 0; start < totalFrames; start += chunkFrames) {
    const end = Math.min(totalFrames, start + chunkFrames);

    if (useReverb) {
      for (let i = start; i < end; i++) {
        const inL = left[i];
        const inR = right[i];
        const mono = (inL + inR) * 0.25;

        const o0 = c0L[i0L]; f0L = o0 * damp2 + f0L * damp1; c0L[i0L] = mono + f0L * fb; if (++i0L === l0L) i0L = 0;
        const o1 = c1L[i1L]; f1L = o1 * damp2 + f1L * damp1; c1L[i1L] = mono + f1L * fb; if (++i1L === l1L) i1L = 0;
        const o2 = c2L[i2L]; f2L = o2 * damp2 + f2L * damp1; c2L[i2L] = mono + f2L * fb; if (++i2L === l2L) i2L = 0;
        const o3 = c3L[i3L]; f3L = o3 * damp2 + f3L * damp1; c3L[i3L] = mono + f3L * fb; if (++i3L === l3L) i3L = 0;
        let wL = o0 + o1 + o2 + o3;

        // Unity-gain Schroeder all-pass diffusers
        const d0L = a0L[ai0L]; const v0L = wL + apG * d0L; a0L[ai0L] = v0L; wL = d0L - apG * v0L; if (++ai0L === al0L) ai0L = 0;
        const d1L = a1L[ai1L]; const v1L = wL + apG * d1L; a1L[ai1L] = v1L; wL = d1L - apG * v1L; if (++ai1L === al1L) ai1L = 0;

        const r0 = c0R[i0R]; f0R = r0 * damp2 + f0R * damp1; c0R[i0R] = mono + f0R * fb; if (++i0R === l0R) i0R = 0;
        const r1 = c1R[i1R]; f1R = r1 * damp2 + f1R * damp1; c1R[i1R] = mono + f1R * fb; if (++i1R === l1R) i1R = 0;
        const r2 = c2R[i2R]; f2R = r2 * damp2 + f2R * damp1; c2R[i2R] = mono + f2R * fb; if (++i2R === l2R) i2R = 0;
        const r3 = c3R[i3R]; f3R = r3 * damp2 + f3R * damp1; c3R[i3R] = mono + f3R * fb; if (++i3R === l3R) i3R = 0;
        let wR = r0 + r1 + r2 + r3;

        const d0R = a0R[ai0R]; const v0R = wR + apG * d0R; a0R[ai0R] = v0R; wR = d0R - apG * v0R; if (++ai0R === al0R) ai0R = 0;
        const d1R = a1R[ai1R]; const v1R = wR + apG * d1R; a1R[ai1R] = v1R; wR = d1R - apG * v1R; if (++ai1R === al1R) ai1R = 0;

        let sL = inL * dryGain + wL * wetGain;
        let sR = inR * dryGain + wR * wetGain;

        const absL = sL < 0 ? -sL : sL;
        const absR = sR < 0 ? -sR : sR;
        const pk = absL > absR ? absL : absR;
        envComp = pk > envComp ? attCoef * envComp + oneMinusAtt * pk : relCoef * envComp + oneMinusRel * pk;
        if (envComp > thresh) {
          const g = (thresh + (envComp - thresh) * 0.25) / envComp;
          sL *= g;
          sR *= g;
        }
        left[i] = sL * master;
        right[i] = sR * master;
      }
    } else {
      for (let i = start; i < end; i++) {
        let sL = left[i];
        let sR = right[i];
        const absL = sL < 0 ? -sL : sL;
        const absR = sR < 0 ? -sR : sR;
        const pk = absL > absR ? absL : absR;
        envComp = pk > envComp ? attCoef * envComp + oneMinusAtt * pk : relCoef * envComp + oneMinusRel * pk;
        if (envComp > thresh) {
          const g = (thresh + (envComp - thresh) * 0.25) / envComp;
          sL *= g;
          sR *= g;
        }
        left[i] = sL * master;
        right[i] = sR * master;
      }
    }

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - lastYieldAt >= YIELD_INTERVAL_MS) {
      onProgress?.(end / totalFrames);
      await yieldToUi();
      lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    }
  }

  onProgress?.(1);
}

/**
 * Renders a `CompiledAudioScore` to stereo Float32 PCM at any chosen sample rate
 * (`22050..96000 Hz`, clamped to `48000 Hz` for MP3) using our fast O(N) direct Float32
 * polyphonic mixer + warm stereo studio room reverb + gentle limiter + `-1 dBFS` peak normalization.
 */
export async function renderScoreToStereoPcm(
  score: CompiledAudioScore,
  settings: AudioPlaybackSettings,
  sampleLoader: SampleBankLoader,
  onSampleProgress?: (p: SampleLoadProgress) => void,
  onRenderProgress?: (fraction: number) => void
): Promise<RenderedStereoPcm> {
  if (score.measures.length === 0 || score.totalDurationSec <= 0) {
    throw new Error("Cannot export empty audio score.");
  }

  const targetRate = clampSampleRateForFormat(
    settings.export.sampleRate,
    settings.export.format
  );

  // Add 2.4s tail so final chord decay & room reverb fade out naturally
  const tailSec = 2.4;
  const totalSec = score.totalDurationSec + tailSec;
  const totalFrames = Math.max(1, Math.ceil(totalSec * targetRate));

  const neededBanks: Array<SampleBankId | "perc-chuck"> = [...score.usedBanks];
  if (score.events.some((e) => e.kind === "chuck" || e.kind === "metronome")) {
    neededBanks.push("perc-chuck");
  }

  const loadedBanks = await sampleLoader.loadBanksForSampleRate(
    targetRate,
    neededBanks,
    onSampleProgress
  );

  onRenderProgress?.(0);
  await yieldToUi();

  // Stage 1 (0..0.65): Direct polyphonic sample mixing
  const { left, right } = await mixEventsToStereoPcm(
    score.events,
    totalFrames,
    targetRate,
    loadedBanks,
    (frac) => onRenderProgress?.(frac * 0.65)
  );

  // Stage 2 (0.65..0.98): Warm acoustic room reverb + gentle stereo compressor (in-place)
  await applyStudioMasterBus(
    left,
    right,
    targetRate,
    Math.max(0.25, settings.masterVolume),
    settings.reverbWet,
    (frac) => onRenderProgress?.(0.65 + frac * 0.33)
  );

  // Trim trailing digital silence beyond 0.25s after last audible audio while preserving full song length
  const trimmedLen = trimTrailingSilenceLength(
    left,
    right,
    Math.ceil((score.totalDurationSec + 0.35) * targetRate),
    targetRate
  );
  const finalLeft = left.subarray(0, trimmedLen);
  const finalRight = right.subarray(0, trimmedLen);

  // Peak-safe normalization (only scales cleanly to -1.0 dBFS ceiling = 0.891 without over-amplifying silence)
  normalizeStereoPeak(finalLeft, finalRight, 0.891);
  onRenderProgress?.(1);

  return {
    left: finalLeft,
    right: finalRight,
    sampleRate: targetRate,
    durationSec: trimmedLen / targetRate,
  };
}

function trimTrailingSilenceLength(
  left: Float32Array,
  right: Float32Array,
  minFrames: number,
  sampleRate: number
): number {
  const threshold = 0.0004; // ~ -68 dBFS
  let lastAudible = Math.min(left.length - 1, Math.max(0, minFrames));
  for (let i = left.length - 1; i >= minFrames; i--) {
    if (Math.abs(left[i]) > threshold || Math.abs(right[i]) > threshold) {
      lastAudible = i;
      break;
    }
  }
  const pad = Math.floor(sampleRate * 0.15);
  return Math.min(left.length, lastAudible + pad);
}

export function normalizeStereoPeak(
  left: Float32Array,
  right: Float32Array,
  targetPeak = 0.891
): void {
  let maxAbs = 0;
  for (let i = 0; i < left.length; i++) {
    const a = Math.abs(left[i]);
    const b = Math.abs(right[i]);
    if (a > maxAbs) maxAbs = a;
    if (b > maxAbs) maxAbs = b;
  }
  if (maxAbs < 1e-5) return;

  // Limit peaks > targetPeak, and gently lift very quiet renders (up to +9 dB max)
  const desiredGain = maxAbs > targetPeak ? targetPeak / maxAbs : Math.min(2.8, targetPeak / maxAbs);
  if (Math.abs(desiredGain - 1) < 0.01) return;

  for (let i = 0; i < left.length; i++) {
    left[i] *= desiredGain;
    right[i] *= desiredGain;
  }
}
