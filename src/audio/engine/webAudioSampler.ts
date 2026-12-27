import type { SampleBankId, ScheduledAudioEvent } from "../types";
import { createFallbackAudioBuffer } from "./fallbackSynth";
import { getBankCatalogItem } from "./sampleCatalog";
import { pickSampleForNote, type LoadedSampleBank } from "./sampleLoader";

export interface MasterBusNodes {
  input: GainNode;
  dryGain: GainNode;
  wetGain: GainNode;
  masterGain: GainNode;
  compressor: DynamicsCompressorNode;
  convolver: ConvolverNode | null;
  /** Shared stereo panning buses keyed by quantized pan (-1.00..+1.00) so identical pan positions reuse one node */
  pannerCache: Map<number, StereoPannerNode>;
}

export interface ScheduleContextOptions {
  /** Base Web Audio time (`ctx.currentTime` offset for live, or `0` for offline) */
  baseAudioTime: number;
  /** Song-time offset corresponding to `baseAudioTime` (for seeking/chunk scheduling) */
  songOffsetSec?: number;
  masterVolume: number;
  reverbWet: number;
  /** Optional existing master bus to reuse across lookahead windows in live playback */
  existingBus?: MasterBusNodes;
  /** Active fallback buffer cache per BaseAudioContext */
  fallbackCache?: Map<string, AudioBuffer>;
}

export interface ScheduledVoiceHandle {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/**
 * Generates a natural stereo room reverb impulse response procedurally (~1.25s tail, 0 external files).
 */
export function createRoomImpulseResponse(
  ctx: BaseAudioContext,
  decaySec = 1.25
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.max(256, Math.floor(sr * decaySec));
  const ir = ctx.createBuffer(2, length, sr);

  let seed = 0x13579bdf;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    const preDelay = Math.floor(sr * (ch === 0 ? 0.008 : 0.011));
    for (let i = 0; i < length; i++) {
      if (i < preDelay) {
        data[i] = 0;
        continue;
      }
      const t = (i - preDelay) / (length - preDelay);
      const env = Math.pow(1 - t, 2.7);
      const white = nextRand();
      // Gently darken reverb tail like a warm wooden acoustic studio room
      lp = lp + (0.38 - 0.22 * t) * (white - lp);
      data[i] = lp * env * 0.65;
    }
  }
  return ir;
}

/**
 * Builds the shared Master Bus: Dry + Room Reverb Convolver -> Gentle Limiter -> Master Volume -> Destination.
 */
export function createMasterBus(
  ctx: BaseAudioContext,
  masterVolume: number,
  reverbWet: number
): MasterBusNodes {
  const input = ctx.createGain();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const masterGain = ctx.createGain();
  const compressor = ctx.createDynamicsCompressor();

  compressor.threshold.value = -8;
  compressor.knee.value = 12;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.14;

  const clampedWet = Math.max(0, Math.min(1, reverbWet));
  dryGain.gain.value = 1 - clampedWet * 0.25;
  wetGain.gain.value = clampedWet * 0.55;
  masterGain.gain.value = Math.max(0, Math.min(1.5, masterVolume));

  input.connect(dryGain);
  dryGain.connect(compressor);

  let convolver: ConvolverNode | null = null;
  if (typeof ctx.createConvolver === "function") {
    try {
      convolver = ctx.createConvolver();
      convolver.buffer = createRoomImpulseResponse(ctx, 1.25);
      input.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(compressor);
    } catch {
      convolver = null;
    }
  }

  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  return {
    input,
    dryGain,
    wetGain,
    masterGain,
    compressor,
    convolver,
    pannerCache: new Map<number, StereoPannerNode>(),
  };
}

/**
 * Schedules a batch of `ScheduledAudioEvent`s onto ANY `BaseAudioContext`
 * (`AudioContext` for live playback OR `OfflineAudioContext` for WAV/MP3 export).
 */
export function scheduleEventsOnContext(
  ctx: BaseAudioContext,
  events: readonly ScheduledAudioEvent[],
  loadedBanks: Map<string, LoadedSampleBank>,
  options: ScheduleContextOptions
): { bus: MasterBusNodes; voices: ScheduledVoiceHandle[] } {
  const bus =
    options.existingBus ?? createMasterBus(ctx, options.masterVolume, options.reverbWet);
  const songOffset = options.songOffsetSec ?? 0;
  const fallbackCache = options.fallbackCache ?? new Map<string, AudioBuffer>();
  const voices: ScheduledVoiceHandle[] = [];

  for (const ev of events) {
    const relSec = ev.startSec - songOffset;
    if (relSec < -0.005) continue;
    const when = Math.max(0, options.baseAudioTime + Math.max(0, relSec));

    let buffer: AudioBuffer | undefined;
    let playbackRate = 1.0;
    let gainTrim = 0.9;
    let releaseSec = 0.06;

    if (ev.kind === "chuck") {
      const percBank = loadedBanks.get("perc-chuck");
      const preferred = ev.midi === 64 ? "chuck_uke" : "chuck";
      if (percBank) {
        const picked = pickSampleForNote(percBank.manifest, ev.midi, ev.velocity, preferred);
        if (picked) buffer = percBank.buffers.get(picked.entry.file);
      }
      gainTrim = 0.72;
      releaseSec = 0.03;
    } else if (ev.kind === "metronome") {
      const percBank = loadedBanks.get("perc-chuck");
      const preferred = ev.isAccent ? "click_hi" : "click_lo";
      if (percBank) {
        const picked = pickSampleForNote(percBank.manifest, ev.midi, ev.velocity, preferred);
        if (picked) buffer = percBank.buffers.get(picked.entry.file);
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
          buffer = bank.buffers.get(picked.entry.file);
          playbackRate = picked.playbackRate;
        }
      }
    }

    // Transparent offline fallback synthesis if studio MP3 bank isn't loaded yet
    if (!buffer) {
      const fbKey = `${ev.bankId}:${ev.kind}:${ev.midi}:${ev.isAccent ? 1 : 0}`;
      buffer = fallbackCache.get(fbKey);
      if (!buffer) {
        buffer = createFallbackAudioBuffer(ctx, ev.bankId, ev.midi, ev.kind, ev.isAccent);
        fallbackCache.set(fbKey, buffer);
      }
      playbackRate = 1.0;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.setValueAtTime(playbackRate, when);

    const envGain = ctx.createGain();
    // Velocity curve (slightly musical exponential scaling)
    const peakGain = Math.max(0.02, Math.pow(ev.velocity, 1.35) * gainTrim * 0.68);

    // Anti-click 2ms attack + clean release at note end
    envGain.gain.setValueAtTime(0.0001, when);
    envGain.gain.linearRampToValueAtTime(peakGain, when + 0.0025);

    const stopAt = when + Math.max(0.03, ev.durationSec);
    const fadeEnd = stopAt + releaseSec;

    if (ev.kind === "note") {
      envGain.gain.setValueAtTime(peakGain, stopAt);
      envGain.gain.exponentialRampToValueAtTime(0.0001, fadeEnd);
    }

    // Shared stereo panner bus per quantized pan position (preserves exact stereo image with ~6 nodes instead of thousands)
    if (
      typeof ctx.createStereoPanner === "function" &&
      ev.pan !== undefined &&
      Math.abs(ev.pan) > 0.005
    ) {
      const qPan = Math.round(Math.max(-1, Math.min(1, ev.pan)) * 100) / 100;
      let panner = bus.pannerCache.get(qPan);
      if (!panner) {
        panner = ctx.createStereoPanner();
        panner.pan.value = qPan;
        panner.connect(bus.input);
        bus.pannerCache.set(qPan, panner);
      }
      src.connect(envGain);
      envGain.connect(panner);
    } else {
      src.connect(envGain);
      envGain.connect(bus.input);
    }

    src.start(when);
    if (ev.kind === "note") {
      src.stop(fadeEnd + 0.015);
    }

    voices.push({ source: src, gain: envGain });
  }

  return { bus, voices };
}
