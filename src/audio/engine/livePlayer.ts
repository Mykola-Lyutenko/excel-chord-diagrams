import type {
  AudioPlaybackSettings,
  CompiledAudioScore,
  LiveSampleRateMode,
  SampleBankId,
  SampleRateValue,
} from "../types";
import type { SampleBankLoader, SampleLoadProgress } from "./sampleLoader";
import {
  createMasterBus,
  scheduleEventsOnContext,
  type MasterBusNodes,
  type ScheduledVoiceHandle,
} from "./webAudioSampler";

export type PlaybackState = "stopped" | "loading" | "playing" | "paused";

export interface LiveAudioContextInfo {
  requestedMode: LiveSampleRateMode;
  requestedSampleRate: number | null;
  actualSampleRate: number;
  fellBackToSystem: boolean;
}

export interface PlaybackPositionUpdate {
  state: PlaybackState;
  currentSec: number;
  totalSec: number;
  activeMeasurePlayIndex: number;
  activeSlotIndex: number;
}

export interface AudioContextConstructorLike {
  new (options?: AudioContextOptions): AudioContext;
}

/**
 * Creates a Web Audio `AudioContext` honoring the 3 user-configurable sample-rate modes:
 *  1. `"auto"`: requests `48000 Hz` (1:1 match with base 48 kHz studio samples), falling back to OS system rate on error.
 *  2. `"system"`: uses OS native audio device rate (`new AudioContext()`).
 *  3. `"manual"`: requests user-chosen rate (`22050..96000 Hz`), falling back to OS system rate on error.
 */
export function createConfiguredAudioContext(
  mode: LiveSampleRateMode,
  manualRate: SampleRateValue,
  Ctor?: AudioContextConstructorLike
): { ctx: AudioContext; info: LiveAudioContextInfo } {
  const AudioCtx: AudioContextConstructorLike | undefined =
    Ctor ??
    (typeof window !== "undefined"
      ? ((window.AudioContext ||
          (window as unknown as { webkitAudioContext?: AudioContextConstructorLike })
            .webkitAudioContext) as AudioContextConstructorLike | undefined)
      : undefined);

  if (!AudioCtx) {
    throw new Error("Web Audio API is not available in this environment.");
  }

  if (mode === "system") {
    const ctx = new AudioCtx();
    return {
      ctx,
      info: {
        requestedMode: "system",
        requestedSampleRate: null,
        actualSampleRate: ctx.sampleRate,
        fellBackToSystem: false,
      },
    };
  }

  const targetRate = mode === "auto" ? 48000 : manualRate;
  try {
    const ctx = new AudioCtx({ sampleRate: targetRate });
    const matched = Math.abs(ctx.sampleRate - targetRate) < 1;
    return {
      ctx,
      info: {
        requestedMode: mode,
        requestedSampleRate: targetRate,
        actualSampleRate: ctx.sampleRate,
        fellBackToSystem: !matched,
      },
    };
  } catch {
    // Safe fallback to OS native system sample rate if audio driver rejects requested rate
    const ctx = new AudioCtx();
    return {
      ctx,
      info: {
        requestedMode: mode,
        requestedSampleRate: targetRate,
        actualSampleRate: ctx.sampleRate,
        fellBackToSystem: true,
      },
    };
  }
}

/**
 * Lookahead Web Audio live playback engine with instant Play/Pause/Stop/Seek/Loop,
 * live volume & reverb controls, and rAF playhead callbacks for UI timeline highlighting.
 */
export class LiveAudioPlayer {
  private ctx: AudioContext | null = null;
  private ctxInfo: LiveAudioContextInfo | null = null;
  private bus: MasterBusNodes | null = null;
  private fallbackCache = new Map<string, AudioBuffer>();

  private state: PlaybackState = "stopped";
  private currentScore: CompiledAudioScore | null = null;
  private currentSettings: AudioPlaybackSettings | null = null;

  private playbackBaseAudioTime = 0;
  private playbackOffsetSec = 0;
  private nextEventIdx = 0;
  private activeVoices: ScheduledVoiceHandle[] = [];

  private schedulerTimer: number | null = null;
  private rafId: number | null = null;
  private playSessionToken = 0;

  private readonly lookaheadSec = 0.28;
  private readonly schedulerIntervalMs = 25;

  constructor(
    private readonly sampleLoader: SampleBankLoader,
    private readonly onPosition?: (update: PlaybackPositionUpdate) => void,
    private readonly onLoadProgress?: (progress: SampleLoadProgress) => void,
    private readonly onContextInfo?: (info: LiveAudioContextInfo) => void
  ) {}

  getState(): PlaybackState {
    return this.state;
  }

  getContextInfo(): LiveAudioContextInfo | null {
    return this.ctxInfo;
  }

  getCurrentTimeSec(): number {
    if (!this.currentScore) return 0;
    if (this.state === "playing" && this.ctx) {
      const elapsed = Math.max(0, this.ctx.currentTime - this.playbackBaseAudioTime);
      return Math.min(this.currentScore.totalDurationSec, this.playbackOffsetSec + elapsed);
    }
    return this.playbackOffsetSec;
  }

  /**
   * Ensures an `AudioContext` exists matching the requested live sample rate mode.
   * Re-creates the context cleanly if the user changed sample rate mode/value.
   */
  async ensureContext(
    mode: LiveSampleRateMode,
    manualRate: SampleRateValue,
    masterVolume: number,
    reverbWet: number
  ): Promise<AudioContext> {
    const needsNew =
      !this.ctx ||
      this.ctx.state === "closed" ||
      !this.ctxInfo ||
      this.ctxInfo.requestedMode !== mode ||
      (mode === "manual" && this.ctxInfo.requestedSampleRate !== manualRate);

    if (needsNew) {
      await this.disposeContext();
      const { ctx, info } = createConfiguredAudioContext(mode, manualRate);
      this.ctx = ctx;
      this.ctxInfo = info;
      this.bus = createMasterBus(ctx, masterVolume, reverbWet);
      this.fallbackCache.clear();
      this.onContextInfo?.(info);
    }

    if (this.ctx!.state === "suspended") {
      await this.ctx!.resume();
    }
    return this.ctx!;
  }

  async play(
    score: CompiledAudioScore,
    settings: AudioPlaybackSettings,
    startAtSec?: number
  ): Promise<void> {
    if (score.measures.length === 0 || score.totalDurationSec <= 0) {
      this.stop();
      return;
    }

    const token = ++this.playSessionToken;
    this.stopScheduledNodesOnly();

    const targetSec =
      startAtSec !== undefined
        ? Math.max(0, Math.min(score.totalDurationSec, startAtSec))
        : this.state === "paused" && this.currentScore === score
          ? this.playbackOffsetSec
          : 0;

    this.currentScore = score;
    this.currentSettings = settings;
    this.state = "loading";
    this.emitPosition(targetSec);

    const ctx = await this.ensureContext(
      settings.liveSampleRateMode,
      settings.liveManualSampleRate,
      settings.masterVolume,
      settings.reverbWet
    );

    // Lazy-load needed studio MP3 banks (+ perc-chuck if chuck or metronome present)
    const neededBanks: Array<SampleBankId | "perc-chuck"> = [...score.usedBanks];
    if (score.events.some((e) => e.kind === "chuck" || e.kind === "metronome")) {
      neededBanks.push("perc-chuck");
    }

    const loadedBanks = await this.sampleLoader.loadBanksForContext(
      ctx,
      neededBanks,
      this.onLoadProgress
    );

    // Abort if user clicked Stop or started a newer play session while loading
    if (token !== this.playSessionToken) return;

    this.setVolume(settings.masterVolume);
    this.setReverb(settings.reverbWet);

    this.playbackOffsetSec = targetSec >= score.totalDurationSec - 0.02 ? 0 : targetSec;
    this.playbackBaseAudioTime = ctx.currentTime + 0.04;
    this.nextEventIdx = findFirstEventIndexAtOrAfter(score.events, this.playbackOffsetSec);
    this.state = "playing";

    // Run first lookahead immediately
    this.runLookaheadTick(loadedBanks);
    this.schedulerTimer = window.setInterval(
      () => this.runLookaheadTick(loadedBanks),
      this.schedulerIntervalMs
    );
    this.startRafLoop();
  }

  pause(): void {
    if (this.state !== "playing") return;
    this.playbackOffsetSec = this.getCurrentTimeSec();
    this.playSessionToken++;
    this.stopScheduledNodesOnly();
    this.state = "paused";
    this.emitPosition(this.playbackOffsetSec);
  }

  stop(): void {
    this.playSessionToken++;
    this.stopScheduledNodesOnly();
    this.playbackOffsetSec = 0;
    this.state = "stopped";
    this.emitPosition(0);
  }

  async seekToSec(
    sec: number,
    score: CompiledAudioScore,
    settings: AudioPlaybackSettings
  ): Promise<void> {
    const clamped = Math.max(0, Math.min(score.totalDurationSec, sec));
    const wasPlaying = this.state === "playing";
    this.currentScore = score;
    this.currentSettings = settings;
    this.playbackOffsetSec = clamped;

    if (wasPlaying) {
      await this.play(score, settings, clamped);
    } else {
      this.emitPosition(clamped);
    }
  }

  setVolume(volume: number): void {
    if (!this.bus || !this.ctx) return;
    const v = Math.max(0, Math.min(1.5, volume));
    this.bus.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.015);
  }

  setReverb(wet: number): void {
    if (!this.bus || !this.ctx) return;
    const w = Math.max(0, Math.min(1, wet));
    this.bus.dryGain.gain.setTargetAtTime(1 - w * 0.25, this.ctx.currentTime, 0.02);
    this.bus.wetGain.gain.setTargetAtTime(w * 0.55, this.ctx.currentTime, 0.02);
  }

  setLoop(loop: boolean): void {
    if (this.currentSettings) {
      this.currentSettings = { ...this.currentSettings, loop };
    }
  }

  async disposeContext(): Promise<void> {
    this.stop();
    if (this.ctx && this.ctx.state !== "closed") {
      try {
        await this.ctx.close();
      } catch {
        // Ignore close error
      }
    }
    this.ctx = null;
    this.bus = null;
    this.ctxInfo = null;
    this.fallbackCache.clear();
  }

  private runLookaheadTick(loadedBanks: Map<string, import("./sampleLoader").LoadedSampleBank>): void {
    if (this.state !== "playing" || !this.ctx || !this.bus || !this.currentScore || !this.currentSettings) {
      return;
    }

    const score = this.currentScore;
    const now = this.ctx.currentTime;
    const songNow = this.playbackOffsetSec + (now - this.playbackBaseAudioTime);
    const horizonSongSec = songNow + this.lookaheadSec;

    const batch = [];
    while (
      this.nextEventIdx < score.events.length &&
      score.events[this.nextEventIdx].startSec <= horizonSongSec
    ) {
      batch.push(score.events[this.nextEventIdx]);
      this.nextEventIdx++;
    }

    if (batch.length > 0) {
      const { voices } = scheduleEventsOnContext(this.ctx, batch, loadedBanks, {
        baseAudioTime: this.playbackBaseAudioTime,
        songOffsetSec: this.playbackOffsetSec,
        masterVolume: this.currentSettings.masterVolume,
        reverbWet: this.currentSettings.reverbWet,
        existingBus: this.bus,
        fallbackCache: this.fallbackCache,
      });
      this.activeVoices.push(...voices);
      // Prune finished voice handles periodically
      if (this.activeVoices.length > 240) {
        this.activeVoices = this.activeVoices.slice(-120);
      }
    }

    // End of song detection
    if (songNow >= score.totalDurationSec + 0.06) {
      if (this.currentSettings.loop) {
        // Loop cleanly starting right after count-in (music bar 0)
        const loopStartSec = score.countInSec;
        this.playbackOffsetSec = loopStartSec;
        this.playbackBaseAudioTime = this.ctx.currentTime + 0.03;
        this.nextEventIdx = findFirstEventIndexAtOrAfter(score.events, loopStartSec);
      } else {
        this.stop();
      }
    }
  }

  private stopScheduledNodesOnly(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.ctx) {
      const now = this.ctx.currentTime;
      for (const v of this.activeVoices) {
        try {
          v.gain.gain.cancelScheduledValues(now);
          v.gain.gain.setTargetAtTime(0.0001, now, 0.012);
          v.source.stop(now + 0.05);
        } catch {
          // Ignore already stopped nodes
        }
      }
    }
    this.activeVoices = [];
  }

  private startRafLoop(): void {
    const tick = () => {
      if (this.state !== "playing") return;
      this.emitPosition(this.getCurrentTimeSec());
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private emitPosition(currentSec: number): void {
    if (!this.onPosition) return;
    const score = this.currentScore;
    if (!score || score.measures.length === 0) {
      this.onPosition({
        state: this.state,
        currentSec: 0,
        totalSec: 0,
        activeMeasurePlayIndex: -1,
        activeSlotIndex: -1,
      });
      return;
    }

    let activeMeasure = -1;
    let activeSlot = -1;

    if (currentSec >= score.countInSec && score.totalDurationSec > 0) {
      for (let i = 0; i < score.measures.length; i++) {
        const m = score.measures[i];
        const mStart = Number.isFinite(m.startSec)
          ? m.startSec
          : (m.startTick / Math.max(1, score.totalTicks)) * score.totalDurationSec;
        const mDur = Number.isFinite(m.durationSec)
          ? m.durationSec
          : (m.durationTicks / Math.max(1, score.totalTicks)) * score.totalDurationSec;
        if (currentSec >= mStart && currentSec < mStart + mDur) {
          activeMeasure = m.playIndex;
          for (const st of m.slotTimings) {
            const sStart = Number.isFinite(st.startSec)
              ? st.startSec!
              : mStart + (st.startTick / Math.max(1, m.durationTicks)) * mDur;
            const sDur = Number.isFinite(st.durationSec)
              ? st.durationSec!
              : (st.durationTicks / Math.max(1, m.durationTicks)) * mDur;
            if (currentSec >= sStart && currentSec < sStart + sDur) {
              activeSlot = st.slotIndex;
              break;
            }
          }
          break;
        }
      }
    }

    this.onPosition({
      state: this.state,
      currentSec,
      totalSec: score.totalDurationSec,
      activeMeasurePlayIndex: activeMeasure,
      activeSlotIndex: activeSlot,
    });
  }
}

function findFirstEventIndexAtOrAfter(
  events: readonly { startSec: number }[],
  targetSec: number
): number {
  let lo = 0;
  let hi = events.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (events[mid].startSec < targetSec - 0.004) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}
