import {
  clampSampleRateForFormat,
  type AudioPlaybackSettings,
  type CompiledAudioScore,
  type SampleBankId,
  type SampleRateValue,
} from "../types";
import type { SampleBankLoader, SampleLoadProgress } from "./sampleLoader";
import { scheduleEventsOnContext } from "./webAudioSampler";

export interface RenderedStereoPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: SampleRateValue;
  durationSec: number;
}

/**
 * Renders a `CompiledAudioScore` to stereo Float32 PCM using the browser's native
 * C++ `OfflineAudioContext` at any chosen sample rate (`22050..96000 Hz`, clamped to `48000 Hz` for MP3).
 * Appends a natural release/reverb tail and normalizes peak safely to `-1 dBFS` if needed.
 */
export async function renderScoreToStereoPcm(
  score: CompiledAudioScore,
  settings: AudioPlaybackSettings,
  sampleLoader: SampleBankLoader,
  onProgress?: (p: SampleLoadProgress) => void,
  onRenderStart?: () => void
): Promise<RenderedStereoPcm> {
  if (score.measures.length === 0 || score.totalDurationSec <= 0) {
    throw new Error("Cannot export empty audio score.");
  }

  const OfflineCtxCtor =
    typeof window !== "undefined"
      ? (window.OfflineAudioContext ||
          (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
            .webkitOfflineAudioContext)
      : undefined;

  if (!OfflineCtxCtor) {
    throw new Error("OfflineAudioContext is not available in this environment.");
  }

  const targetRate = clampSampleRateForFormat(
    settings.export.sampleRate,
    settings.export.format
  );

  // Add 2.4s tail so final chord decay & room reverb fade out naturally
  const tailSec = 2.4;
  const totalSec = score.totalDurationSec + tailSec;
  const totalFrames = Math.max(1, Math.ceil(totalSec * targetRate));

  const offlineCtx = new OfflineCtxCtor(2, totalFrames, targetRate);

  const neededBanks: Array<SampleBankId | "perc-chuck"> = [...score.usedBanks];
  if (score.events.some((e) => e.kind === "chuck" || e.kind === "metronome")) {
    neededBanks.push("perc-chuck");
  }

  const loadedBanks = await sampleLoader.loadBanksForContext(
    offlineCtx,
    neededBanks,
    onProgress
  );

  scheduleEventsOnContext(offlineCtx, score.events, loadedBanks, {
    baseAudioTime: 0.02, // tiny 20ms lead-in pad so attack transients are never clipped at frame 0
    songOffsetSec: 0,
    masterVolume: Math.max(0.25, settings.masterVolume),
    reverbWet: settings.reverbWet,
  });

  onRenderStart?.();
  await new Promise<void>((resolve) => setTimeout(resolve, 16));
  const rendered = await offlineCtx.startRendering();
  const left = new Float32Array(rendered.getChannelData(0));
  const right = new Float32Array(
    rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : rendered.getChannelData(0)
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
