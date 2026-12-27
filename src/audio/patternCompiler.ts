import { getInstrumentProfile } from "../chords/voicings/instruments";
import { unrollScoreForm } from "./formUnroller";
import {
  findFingerpickPatternById,
  findPianoBrokenPatternById,
  findStrumPatternById,
  fitFingerpickStepsToMeasure,
  fitPianoBrokenStepsToMeasure,
  fitStrumStepsToMeasure,
} from "./patternPresets";
import {
  applySwingToTick,
  arpeggioRhythmToTicks,
  deterministicJitter,
  durationIdToTicks,
  isCompoundMeter,
  measureDurationTicks,
  resolveMeasureSlotTimings,
  secondsToTicks,
  subdivisionStepTicks,
  ticksPerDenominatorBeat,
  ticksToSeconds,
} from "./timingEngine";
import {
  PPQN,
  resolveEffectiveMeasureSettings,
  type AudioPlaybackSettings,
  type CompiledAudioScore,
  type EffectiveMeasureSettings,
  type ExpandedMeasure,
  type MeasurePlaybackOverride,
  type PianoBrokenTarget,
  type SampleBankId,
  type ScheduledAudioEvent,
  type ScoreChordSlot,
  type ScoreMeasure,
  type StrumStroke,
  type TempoUnit,
  type TimeSignature,
} from "./types";
import {
  extractFrettedStringMap,
  extractPianoMidiNotes,
  resolveSampleBankForInstrument,
  type FrettedStringMap,
  type FrettedStringPitch,
} from "./voicingToPitches";

export interface CompileScoreOptions {
  includeMetronome?: boolean;
  includeCountIn?: boolean;
  repeatSongCount?: number;
}

interface InternalMutableEvent extends ScheduledAudioEvent {
  /** Internal sequence ID for deterministic ordering */
  _seq: number;
}

interface ActiveStringTracker {
  /** Last note event emitted on each physical string index within the current measure/song */
  byString: Map<string, InternalMutableEvent>;
  /** Last note event emitted per piano MIDI key */
  byPianoKey: Map<string, InternalMutableEvent>;
  /** All currently ringing fretted events (for chord-change & chuck/mute cutoff) */
  ringingFretted: InternalMutableEvent[];
  /** All currently ringing piano events (for chord-change auto-repedal cutoff) */
  ringingPiano: InternalMutableEvent[];
}

function clampVel(v: number): number {
  return Math.max(0.08, Math.min(1, Number(v.toFixed(4))));
}

function stringPan(stringIndex: number, stringCount: number): number {
  if (stringCount <= 1) return 0;
  const norm = stringIndex / (stringCount - 1); // 0..1
  return Number(((norm * 2 - 1) * 0.28).toFixed(3));
}

function pianoPan(midi: number): number {
  const norm = Math.max(0, Math.min(1, (midi - 36) / 48));
  return Number(((norm * 2 - 1) * 0.32).toFixed(3));
}

function chokeAllFretted(tracker: ActiveStringTracker, atSec: number, releaseTailSec = 0.025): void {
  const cutTime = Math.max(0, atSec + releaseTailSec);
  for (const ev of tracker.ringingFretted) {
    if (ev.startSec + ev.durationSec > cutTime) {
      ev.durationSec = Math.max(0.02, cutTime - ev.startSec);
    }
  }
  tracker.ringingFretted.length = 0;
  tracker.byString.clear();
}

function chokeAllPiano(tracker: ActiveStringTracker, atSec: number, releaseTailSec = 0.03): void {
  const cutTime = Math.max(0, atSec + releaseTailSec);
  for (const ev of tracker.ringingPiano) {
    if (ev.startSec + ev.durationSec > cutTime) {
      ev.durationSec = Math.max(0.025, cutTime - ev.startSec);
    }
  }
  tracker.ringingPiano.length = 0;
  tracker.byPianoKey.clear();
}

function emitMetronomeBar(
  events: InternalMutableEvent[],
  nextSeq: () => number,
  barStartTick: number,
  barStartSec: number,
  ts: TimeSignature,
  bpm: number,
  tempoUnit: TempoUnit,
  measurePlayIndex: number
): void {
  const useCompoundPulses =
    isCompoundMeter(ts) && tempoUnit === "dotted_quarter";
  const stepTicks = useCompoundPulses
    ? (PPQN * 3) / 2
    : ticksPerDenominatorBeat(ts);
  const barTicks = measureDurationTicks(ts);
  const clicks = Math.max(1, Math.round(barTicks / stepTicks));

  for (let b = 0; b < clicks; b++) {
    const localTick = b * stepTicks;
    const tick = barStartTick + localTick;
    const isAccent = b === 0;
    const startSec = barStartSec + ticksToSeconds(localTick, bpm, tempoUnit);
    events.push({
      _seq: nextSeq(),
      kind: "metronome",
      startTick: tick,
      durationTicks: Math.min(stepTicks, PPQN / 4),
      startSec,
      durationSec: 0.09,
      midi: isAccent ? 76 : 72,
      velocity: isAccent ? 0.85 : 0.55,
      bankId: "perc-chuck",
      instrumentKind: "metronome",
      pan: 0,
      measurePlayIndex,
      slotIndex: -1,
      isAccent,
    });
  }
}

/**
 * Compiles `ScoreMeasure[]` + playback settings + per-cell overrides into a complete
 * `CompiledAudioScore` ready for both live playback and offline WAV/MP3/MIDI export.
 */
export function compileAudioScore(
  sourceMeasures: ScoreMeasure[],
  settings: AudioPlaybackSettings,
  overrides: Record<string, MeasurePlaybackOverride> = {},
  options: CompileScoreOptions = {}
): CompiledAudioScore {
  const includeMetronome = options.includeMetronome ?? settings.metronome;
  const includeCountIn = options.includeCountIn ?? settings.countIn;
  const repeatSongCount = Math.max(1, Math.min(8, options.repeatSongCount ?? 1));

  if (sourceMeasures.length === 0) {
    return {
      measures: [],
      events: [],
      countInTicks: 0,
      countInSec: 0,
      totalTicks: 0,
      totalDurationSec: 0,
      bpm: settings.bpm,
      tempoUnit: settings.tempoUnit,
      usedBanks: [],
    };
  }

  // 1. Unroll musical form (reprises, voltas, Segno, Coda, D.S., D.C., Fine)
  const singlePassUnrolled = unrollScoreForm(sourceMeasures, settings.respectFormMarks);
  const unrolled = [];
  for (let rep = 0; rep < repeatSongCount; rep++) {
    for (const item of singlePassUnrolled) {
      unrolled.push(item);
    }
  }

  const firstEff = resolveEffectiveMeasureSettings(settings, overrides[unrolled[0].measure.id]);
  const countInTicks = includeCountIn ? measureDurationTicks(firstEff.timeSignature) : 0;
  const countInSec = ticksToSeconds(countInTicks, firstEff.bpm, firstEff.tempoUnit);

  const events: InternalMutableEvent[] = [];
  let seqCounter = 0;
  const nextSeq = () => seqCounter++;

  // Emit optional 1-bar count-in metronome using the opening bar's tempo & time signature
  if (includeCountIn) {
    emitMetronomeBar(
      events,
      nextSeq,
      0,
      0,
      firstEff.timeSignature,
      firstEff.bpm,
      firstEff.tempoUnit,
      -1
    );
  }

  // 2. Build ExpandedMeasures with exact PPQN ticks and cumulative per-measure seconds
  const expandedMeasures: ExpandedMeasure[] = [];
  const effectivePerPlayIndex: EffectiveMeasureSettings[] = [];
  let cursorTick = countInTicks;
  let cursorSec = countInSec;

  for (let playIndex = 0; playIndex < unrolled.length; playIndex++) {
    const { measure, sourceIndex } = unrolled[playIndex];
    const ov = overrides[measure.id];
    const eff = resolveEffectiveMeasureSettings(settings, ov);
    const durTicks = measureDurationTicks(eff.timeSignature);
    const durSec = ticksToSeconds(durTicks, eff.bpm, eff.tempoUnit);
    const rawSlotTimings = resolveMeasureSlotTimings(eff.timeSignature, measure.slots.length, ov);
    const slotTimings = rawSlotTimings.map((st) => ({
      ...st,
      startSec: cursorSec + ticksToSeconds(st.startTick, eff.bpm, eff.tempoUnit),
      durationSec: ticksToSeconds(st.durationTicks, eff.bpm, eff.tempoUnit),
    }));

    effectivePerPlayIndex.push(eff);
    expandedMeasures.push({
      measure,
      playIndex,
      sourceIndex,
      startTick: cursorTick,
      durationTicks: durTicks,
      startSec: cursorSec,
      durationSec: durSec,
      bpm: eff.bpm,
      tempoUnit: eff.tempoUnit,
      timeSignature: eff.timeSignature,
      slotTimings,
    });
    cursorTick += durTicks;
    cursorSec += durSec;
  }

  const totalTicks = cursorTick;
  const totalDurationSec = cursorSec;

  // 3. Compile note & rhythm events for every measure
  const tracker: ActiveStringTracker = {
    byString: new Map(),
    byPianoKey: new Map(),
    ringingFretted: [],
    ringingPiano: [],
  };
  const usedBanksSet = new Set<SampleBankId>();
  const humanizeScale = settings.humanizePercent / 100;

  const pushFrettedNote = (
    bankId: SampleBankId,
    sp: FrettedStringPitch,
    stringCount: number,
    startTick: number,
    startSec: number,
    maxEndSec: number,
    velocity: number,
    measurePlayIndex: number,
    slotIndex: number,
    isAccent = false
  ) => {
    const strKey = `${bankId}:${sp.stringIndex}`;
    const prevOnString = tracker.byString.get(strKey);
    if (prevOnString && prevOnString.startSec + prevOnString.durationSec > startSec) {
      prevOnString.durationSec = Math.max(0.02, startSec - prevOnString.startSec + 0.012);
    }

    const durSec = Math.max(0.04, maxEndSec - startSec);
    const mEff = expandedMeasures[measurePlayIndex];
    const durTicks = Math.max(
      1,
      Math.round(secondsToTicks(durSec, mEff?.bpm ?? settings.bpm, mEff?.tempoUnit ?? settings.tempoUnit))
    );

    const ev: InternalMutableEvent = {
      _seq: nextSeq(),
      kind: "note",
      startTick,
      durationTicks: durTicks,
      startSec: Math.max(0, startSec),
      durationSec: durSec,
      midi: sp.midi,
      velocity: clampVel(velocity),
      bankId,
      instrumentKind: "fretted",
      stringIndex: sp.stringIndex,
      pan: stringPan(sp.stringIndex, stringCount),
      measurePlayIndex,
      slotIndex,
      isAccent,
    };

    events.push(ev);
    tracker.byString.set(strKey, ev);
    tracker.ringingFretted.push(ev);
  };

  const pushPianoNote = (
    bankId: SampleBankId,
    midi: number,
    startTick: number,
    startSec: number,
    endSec: number,
    velocity: number,
    measurePlayIndex: number,
    slotIndex: number,
    sustain: boolean,
    isAccent = false
  ) => {
    const keyId = `${bankId}:${midi}`;
    const prevOnKey = tracker.byPianoKey.get(keyId);
    if (prevOnKey && prevOnKey.startSec + prevOnKey.durationSec > startSec) {
      prevOnKey.durationSec = Math.max(0.02, startSec - prevOnKey.startSec + 0.01);
    }

    const durSec = Math.max(0.04, endSec - startSec);
    const mEff = expandedMeasures[measurePlayIndex];
    const durTicks = Math.max(
      1,
      Math.round(secondsToTicks(durSec, mEff?.bpm ?? settings.bpm, mEff?.tempoUnit ?? settings.tempoUnit))
    );

    const ev: InternalMutableEvent = {
      _seq: nextSeq(),
      kind: "note",
      startTick,
      durationTicks: durTicks,
      startSec: Math.max(0, startSec),
      durationSec: durSec,
      midi,
      velocity: clampVel(velocity),
      bankId,
      instrumentKind: "piano",
      pan: pianoPan(midi),
      measurePlayIndex,
      slotIndex,
      sustain,
      isAccent,
    };

    events.push(ev);
    tracker.byPianoKey.set(keyId, ev);
    tracker.ringingPiano.push(ev);
  };

  const emitStrumGesture = (
    bankId: SampleBankId,
    strMap: FrettedStringMap,
    direction: "down" | "up",
    subset: FrettedStringPitch[],
    baseTick: number,
    baseSec: number,
    chordEndSec: number,
    baseVel: number,
    spreadMs: number,
    measurePlayIndex: number,
    slotIndex: number,
    isAccent: boolean,
    seedBase: number
  ) => {
    if (subset.length === 0) return;
    const ordered = direction === "up" ? [...subset].reverse() : subset;
    const availSec = Math.max(0.04, chordEndSec - baseSec);
    const maxSpreadSec = Math.min((spreadMs / 1000) * (direction === "up" ? 0.78 : 1), availSec * 0.35);
    const perStrDelay = ordered.length > 1 ? maxSpreadSec / (ordered.length - 1) : 0;

    for (let i = 0; i < ordered.length; i++) {
      const sp = ordered[i];
      const jitterTime = deterministicJitter(seedBase + i * 31) * 0.004 * humanizeScale;
      const jitterVel = deterministicJitter(seedBase + i * 73 + 7) * 0.06 * humanizeScale;
      const noteStart = Math.max(0, baseSec + i * perStrDelay + jitterTime);
      if (noteStart >= chordEndSec - 0.01) continue;
      // Slight natural decay across strummed strings
      const posFactor = 1 - i * 0.025;
      pushFrettedNote(
        bankId,
        sp,
        strMap.stringCount,
        baseTick,
        noteStart,
        chordEndSec,
        baseVel * posFactor + jitterVel,
        measurePlayIndex,
        slotIndex,
        isAccent && i === 0
      );
    }
  };

  const emitChuck = (
    tick: number,
    sec: number,
    vel: number,
    measurePlayIndex: number,
    slotIndex: number
  ) => {
    chokeAllFretted(tracker, sec, 0.015);
    events.push({
      _seq: nextSeq(),
      kind: "chuck",
      startTick: tick,
      durationTicks: PPQN / 8,
      startSec: Math.max(0, sec),
      durationSec: 0.14,
      midi: 60,
      velocity: clampVel(vel),
      bankId: "perc-chuck",
      instrumentKind: "fretted",
      pan: 0,
      measurePlayIndex,
      slotIndex,
      isAccent: false,
    });
  };

  for (let i = 0; i < expandedMeasures.length; i++) {
    const exp = expandedMeasures[i];
    const eff = effectivePerPlayIndex[i];
    const { measure, playIndex, startTick, startSec, timeSignature } = exp;
    const profile = getInstrumentProfile(measure.instrument.instrumentId);
    const bankId = resolveSampleBankForInstrument(
      measure.instrument.instrumentId,
      settings.timbreOverride
    );
    usedBanksSet.add(bankId);

    if (includeMetronome) {
      emitMetronomeBar(
        events,
        nextSeq,
        startTick,
        startSec,
        timeSignature,
        eff.bpm,
        eff.tempoUnit,
        playIndex
      );
    }

    if (profile.kind === "fretted") {
      compileFrettedMeasure(
        exp,
        eff,
        bankId,
        settings,
        tracker,
        emitStrumGesture,
        emitChuck,
        pushFrettedNote,
        humanizeScale
      );
    } else {
      compilePianoMeasure(
        exp,
        eff,
        bankId,
        settings,
        tracker,
        pushPianoNote,
        humanizeScale
      );
    }
  }

  // Sort strictly by startSec (breaking ties deterministically by _seq)
  events.sort((a, b) => (a.startSec !== b.startSec ? a.startSec - b.startSec : a._seq - b._seq));

  // Strip internal `_seq`
  const cleanEvents: ScheduledAudioEvent[] = events.map(({ _seq: _ignored, ...rest }) => rest);

  return {
    measures: expandedMeasures,
    events: cleanEvents,
    countInTicks,
    countInSec,
    totalTicks,
    totalDurationSec,
    bpm: firstEff.bpm,
    tempoUnit: firstEff.tempoUnit,
    usedBanks: Array.from(usedBanksSet),
  };
}

function compileFrettedMeasure(
  exp: ExpandedMeasure,
  eff: EffectiveMeasureSettings,
  bankId: SampleBankId,
  settings: AudioPlaybackSettings,
  tracker: ActiveStringTracker,
  emitStrumGesture: (
    bankId: SampleBankId,
    strMap: FrettedStringMap,
    direction: "down" | "up",
    subset: FrettedStringPitch[],
    baseTick: number,
    baseSec: number,
    chordEndSec: number,
    baseVel: number,
    spreadMs: number,
    measurePlayIndex: number,
    slotIndex: number,
    isAccent: boolean,
    seedBase: number
  ) => void,
  emitChuck: (tick: number, sec: number, vel: number, measurePlayIndex: number, slotIndex: number) => void,
  pushFrettedNote: (
    bankId: SampleBankId,
    sp: FrettedStringPitch,
    stringCount: number,
    startTick: number,
    startSec: number,
    maxEndSec: number,
    velocity: number,
    measurePlayIndex: number,
    slotIndex: number,
    isAccent?: boolean
  ) => void,
  humanizeScale: number
): void {
  const { measure, playIndex, startTick, startSec: barStartSec, timeSignature, slotTimings } = exp;
  const fCfg = eff.fretted;
  const effectiveMode = fCfg.mode;
  const localTickToSec = (localTick: number) =>
    barStartSec + ticksToSeconds(localTick, eff.bpm, eff.tempoUnit);

  // Precompute string maps per slot
  const slotMaps: Array<FrettedStringMap | null> = measure.slots.map((slot) =>
    slot.kind === "chord" && slot.voicing
      ? extractFrettedStringMap(slot.voicing, measure.instrument)
      : null
  );

  // --- Mode 1 & 2: Single strum & Arpeggio (once at onset OR repeating at chosen duration) ---
  if (effectiveMode === "single_strum" || effectiveMode === "opening_arpeggio") {
    for (let sIdx = 0; sIdx < slotTimings.length; sIdx++) {
      const timing = slotTimings[sIdx];
      const slot = measure.slots[sIdx];
      const absSlotStartTick = startTick + timing.startTick;
      const slotStartSec = localTickToSec(timing.startTick);
      const slotEndSec = localTickToSec(timing.startTick + timing.durationTicks);

      chokeAllFretted(tracker, slotStartSec, 0.025);
      const strMap = slotMaps[sIdx];
      if (!slot || slot.kind === "rest" || !strMap || strMap.physicalStrings.length === 0) {
        continue;
      }

      const isRepeat =
        effectiveMode === "single_strum"
          ? fCfg.singleStrumRepeatMode === "repeat"
          : fCfg.arpeggioRepeatMode === "repeat";
      const repeatDurId =
        effectiveMode === "single_strum"
          ? fCfg.singleStrumRepeatDuration
          : fCfg.arpeggioRepeatDuration;
      const repTicks = isRepeat
        ? Math.max(PPQN / 4, durationIdToTicks(repeatDurId))
        : timing.durationTicks;

      const windows: Array<{ localInSlot: number; windowTicks: number; repIndex: number }> = [];
      if (!isRepeat) {
        windows.push({ localInSlot: 0, windowTicks: timing.durationTicks, repIndex: 0 });
      } else {
        let cur = 0;
        let repIdx = 0;
        while (cur < timing.durationTicks) {
          const swungCur = applySwingToTick(cur, repTicks, settings.swingPercent);
          if (swungCur >= timing.durationTicks) break;
          const nextCur = cur + repTicks;
          const nextSwung =
            nextCur < timing.durationTicks
              ? Math.min(timing.durationTicks, applySwingToTick(nextCur, repTicks, settings.swingPercent))
              : timing.durationTicks;
          const w = Math.max(1, nextSwung - swungCur);
          windows.push({ localInSlot: swungCur, windowTicks: w, repIndex: repIdx });
          cur = nextCur;
          repIdx++;
        }
      }

      if (effectiveMode === "single_strum") {
        for (const win of windows) {
          const absTick = absSlotStartTick + win.localInSlot;
          const winStartSec = localTickToSec(timing.startTick + win.localInSlot);
          const winEndSec = localTickToSec(timing.startTick + win.localInSlot + win.windowTicks);
          const isAccent = sIdx === 0 && win.repIndex === 0;
          const vel = win.repIndex === 0 ? 0.86 : 0.75;
          emitStrumGesture(
            bankId,
            strMap,
            fCfg.singleStrumDirection,
            strMap.physicalStrings,
            absTick,
            winStartSec,
            Math.min(slotEndSec, winEndSec + 0.02),
            vel,
            fCfg.strumSpreadMs,
            playIndex,
            sIdx,
            isAccent,
            playIndex * 1009 + sIdx * 97 + win.repIndex * 29
          );
        }
      } else {
        // Arpeggio: sequential roll once at onset OR repeating at chosen interval
        let seq: FrettedStringPitch[];
        if (fCfg.arpeggioDirection === "down") {
          seq = [...strMap.acousticAsc].reverse();
        } else if (fCfg.arpeggioDirection === "up_down") {
          const up = [...strMap.acousticAsc];
          const down = up.length > 2 ? [...up].slice(0, -1).reverse() : [];
          seq = [...up, ...down];
        } else {
          seq = [...strMap.acousticAsc];
        }

        const rawStepSec =
          fCfg.arpeggioSpeedMode === "rhythmic"
            ? ticksToSeconds(
                arpeggioRhythmToTicks(fCfg.arpeggioRhythm),
                eff.bpm,
                eff.tempoUnit
              )
            : fCfg.arpeggioStepMs / 1000;

        for (const win of windows) {
          const absTick = absSlotStartTick + win.localInSlot;
          const winStartSec = localTickToSec(timing.startTick + win.localInSlot);
          const winEndSec = localTickToSec(timing.startTick + win.localInSlot + win.windowTicks);
          const winDurSec = Math.max(0.03, winEndSec - winStartSec);

          const stepSec =
            isRepeat &&
            fCfg.arpeggioSpeedMode === "ms" &&
            seq.length > 1 &&
            rawStepSec * (seq.length - 1) > winDurSec * 0.75
              ? (winDurSec * 0.75) / (seq.length - 1)
              : rawStepSec;

          for (let n = 0; n < seq.length; n++) {
            const noteStart = winStartSec + n * stepSec;
            if (noteStart >= winEndSec - 0.012) break;
            const jitterVel =
              deterministicJitter(playIndex * 701 + sIdx * 53 + win.repIndex * 37 + n * 19) *
              0.05 *
              humanizeScale;
            const noteTick =
              absTick +
              Math.round(((n * stepSec) / Math.max(0.001, winDurSec)) * win.windowTicks);
            const baseVel = win.repIndex === 0 ? (n === 0 ? 0.85 : 0.74) : n === 0 ? 0.78 : 0.68;
            pushFrettedNote(
              bankId,
              seq[n],
              strMap.stringCount,
              noteTick,
              noteStart,
              Math.min(slotEndSec, winEndSec + 0.025),
              baseVel + jitterVel,
              playIndex,
              sIdx,
              win.repIndex === 0 && n === 0
            );
          }
        }
      }
    }
    return;
  }

  // --- Mode 3: Strumming Pattern (`strum_pattern`) ---
  if (effectiveMode === "strum_pattern") {
    const pattern =
      fCfg.inlineStrumPattern ??
      findStrumPatternById(fCfg.activeStrumPatternId, fCfg.customStrumPatterns);
    const barSteps = fitStrumStepsToMeasure(pattern, timeSignature);
    const stepTicks = subdivisionStepTicks(pattern.subdivision);

    const runStrumStroke = (
      stroke: StrumStroke,
      strMap: FrettedStringMap,
      absTick: number,
      sec: number,
      slotEndSec: number,
      slotIndex: number,
      isAccent: boolean,
      seed: number
    ) => {
      if (stroke === ".") return;
      if (stroke === "R") {
        chokeAllFretted(tracker, sec, 0.015);
        return;
      }
      if (stroke === "X") {
        emitChuck(absTick, sec, isAccent ? 0.82 : 0.7, playIndex, slotIndex);
        return;
      }
      if (stroke === "B") {
        emitStrumGesture(
          bankId,
          strMap,
          "down",
          strMap.bassStrumStrings,
          absTick,
          sec,
          slotEndSec,
          isAccent ? 0.88 : 0.8,
          Math.max(10, fCfg.strumSpreadMs * 0.65),
          playIndex,
          slotIndex,
          isAccent,
          seed
        );
        return;
      }

      const isUp = stroke === "U" || stroke === "u";
      const isSoft = stroke === "d" || stroke === "u";
      const subset =
        isUp && strMap.physicalStrings.length > 4
          ? strMap.physicalStrings.slice(strMap.physicalStrings.length - 4)
          : isSoft && strMap.physicalStrings.length > 4
            ? strMap.physicalStrings.slice(strMap.physicalStrings.length - 4)
            : strMap.physicalStrings;

      const baseVel = isSoft ? (isAccent ? 0.65 : 0.56) : isAccent ? 0.9 : 0.78;
      emitStrumGesture(
        bankId,
        strMap,
        isUp ? "up" : "down",
        subset,
        absTick,
        sec,
        slotEndSec,
        baseVel,
        fCfg.strumSpreadMs,
        playIndex,
        slotIndex,
        isAccent,
        seed
      );
    };

    for (let sIdx = 0; sIdx < slotTimings.length; sIdx++) {
      const timing = slotTimings[sIdx];
      const slot = measure.slots[sIdx];
      const slotStartSec = localTickToSec(timing.startTick);
      const slotEndSec = localTickToSec(timing.startTick + timing.durationTicks);

      chokeAllFretted(tracker, slotStartSec, 0.022);
      const strMap = slotMaps[sIdx];
      if (!slot || slot.kind === "rest" || !strMap || strMap.physicalStrings.length === 0) {
        continue;
      }

      let attackedSlot = false;

      if (fCfg.patternAlignment === "chord") {
        // Restart pattern from step 0 at the onset of each chord
        const stepsInSlot = Math.max(1, Math.ceil(timing.durationTicks / stepTicks));
        for (let k = 0; k < stepsInSlot; k++) {
          const localInSlot = k * stepTicks;
          if (localInSlot >= timing.durationTicks) break;
          const swung = applySwingToTick(localInSlot, stepTicks, settings.swingPercent);
          if (swung >= timing.durationTicks) break;
          const absTick = startTick + timing.startTick + swung;
          const sec = localTickToSec(timing.startTick + swung);
          let stroke = barSteps[k % barSteps.length];
          if (k === 0 && stroke === "." && fCfg.attackOnChordChange) {
            stroke = "D";
          }
          const isAccent = Boolean(pattern.accentSteps?.includes(k % barSteps.length)) || k === 0;
          runStrumStroke(stroke, strMap, absTick, sec, slotEndSec, sIdx, isAccent, playIndex * 1301 + sIdx * 97 + k * 13);
          if (stroke !== "." && stroke !== "R") attackedSlot = true;
        }
      } else {
        // Measure-aligned groove: keep pattern locked to the measure's beat grid
        const slotEndLocal = timing.startTick + timing.durationTicks;
        let firstStepInSlot = true;

        for (let k = 0; k < barSteps.length; k++) {
          const baseLocal = k * stepTicks;
          if (baseLocal < timing.startTick || baseLocal >= slotEndLocal) continue;

          const swungLocal = applySwingToTick(baseLocal, stepTicks, settings.swingPercent);
          const absTick = startTick + swungLocal;
          const sec = localTickToSec(swungLocal);
          let stroke = barSteps[k];

          if (firstStepInSlot) {
            firstStepInSlot = false;
            // If the chord started BEFORE the first grid step inside this slot (e.g. triplet 3 chords in 4/4)
            // and attackOnChordChange is enabled, emit an onset attack right at chord start!
            if (baseLocal > timing.startTick && fCfg.attackOnChordChange) {
              runStrumStroke(
                "D",
                strMap,
                startTick + timing.startTick,
                slotStartSec,
                slotEndSec,
                sIdx,
                true,
                playIndex * 1301 + sIdx * 97 + 999
              );
              attackedSlot = true;
            } else if (stroke === "." && fCfg.attackOnChordChange) {
              stroke = "D";
            }
          }

          const isAccent = Boolean(pattern.accentSteps?.includes(k));
          runStrumStroke(
            stroke,
            strMap,
            absTick,
            sec,
            slotEndSec,
            sIdx,
            isAccent,
            playIndex * 1301 + sIdx * 97 + k * 17
          );
          if (stroke !== "." && stroke !== "R") attackedSlot = true;
        }

        // Edge case: very short chord slot fell completely between two grid steps -> still sound it!
        if (!attackedSlot && fCfg.attackOnChordChange) {
          runStrumStroke(
            "D",
            strMap,
            startTick + timing.startTick,
            slotStartSec,
            slotEndSec,
            sIdx,
            true,
            playIndex * 1301 + sIdx * 97 + 777
          );
        }
      }
    }
    return;
  }

  // --- Mode 4: Fingerpicking Pattern (`fingerpick_pattern`) ---
  const pickPattern =
    fCfg.inlineFingerpickPattern ??
    findFingerpickPatternById(
      fCfg.activeFingerpickPatternId,
      fCfg.customFingerpickPatterns
    );
  const pickSteps = fitFingerpickStepsToMeasure(pickPattern, timeSignature);
  const stepTicks = subdivisionStepTicks(pickPattern.subdivision);

  const emitPickStep = (
    roles: readonly string[],
    mute: boolean | undefined,
    accent: boolean | undefined,
    strMap: FrettedStringMap,
    absTick: number,
    sec: number,
    slotEndSec: number,
    slotIndex: number,
    seed: number
  ) => {
    if (mute) {
      chokeAllFretted(tracker, sec, 0.015);
      return;
    }
    if (roles.length === 0) return;

    const seenStringIndices = new Set<number>();
    let n = 0;
    for (const role of roles) {
      const sp = strMap.roleToString[role as keyof FrettedStringMap["roleToString"]];
      if (!sp || seenStringIndices.has(sp.stringIndex)) continue;
      seenStringIndices.add(sp.stringIndex);

      const jitterTime = deterministicJitter(seed + n * 29) * 0.005 * humanizeScale;
      const jitterVel = deterministicJitter(seed + n * 61 + 5) * 0.06 * humanizeScale;
      const isBass = role === "B" || role === "B2";
      const baseVel = accent ? 0.88 : isBass ? 0.82 : 0.74;
      pushFrettedNote(
        bankId,
        sp,
        strMap.stringCount,
        absTick,
        Math.max(0, sec + jitterTime),
        slotEndSec,
        baseVel + jitterVel,
        playIndex,
        slotIndex,
        Boolean(accent)
      );
      n++;
    }
  };

  for (let sIdx = 0; sIdx < slotTimings.length; sIdx++) {
    const timing = slotTimings[sIdx];
    const slot = measure.slots[sIdx];
    const slotStartSec = localTickToSec(timing.startTick);
    const slotEndSec = localTickToSec(timing.startTick + timing.durationTicks);

    chokeAllFretted(tracker, slotStartSec, 0.022);
    const strMap = slotMaps[sIdx];
    if (!slot || slot.kind === "rest" || !strMap || strMap.physicalStrings.length === 0) {
      continue;
    }

    let pluckedSlot = false;

    if (fCfg.patternAlignment === "chord") {
      const stepsInSlot = Math.max(1, Math.ceil(timing.durationTicks / stepTicks));
      for (let k = 0; k < stepsInSlot; k++) {
        const localInSlot = k * stepTicks;
        if (localInSlot >= timing.durationTicks) break;
        const swung = applySwingToTick(localInSlot, stepTicks, settings.swingPercent);
        if (swung >= timing.durationTicks) break;
        const absTick = startTick + timing.startTick + swung;
        const sec = localTickToSec(timing.startTick + swung);
        const step = pickSteps[k % pickSteps.length];
        const roles = k === 0 && step.roles.length === 0 && !step.mute && fCfg.attackOnChordChange
          ? ["B"]
          : step.roles;
        emitPickStep(roles, step.mute, step.accent || k === 0, strMap, absTick, sec, slotEndSec, sIdx, playIndex * 1499 + sIdx * 83 + k * 19);
        if (roles.length > 0) pluckedSlot = true;
      }
    } else {
      const slotEndLocal = timing.startTick + timing.durationTicks;
      let firstStepInSlot = true;
      for (let k = 0; k < pickSteps.length; k++) {
        const baseLocal = k * stepTicks;
        if (baseLocal < timing.startTick || baseLocal >= slotEndLocal) continue;
        const swungLocal = applySwingToTick(baseLocal, stepTicks, settings.swingPercent);
        const absTick = startTick + swungLocal;
        const sec = localTickToSec(swungLocal);
        const step = pickSteps[k];
        let roles = step.roles;

        if (firstStepInSlot) {
          firstStepInSlot = false;
          if (baseLocal > timing.startTick && fCfg.attackOnChordChange) {
            emitPickStep(
              ["B"],
              false,
              true,
              strMap,
              startTick + timing.startTick,
              slotStartSec,
              slotEndSec,
              sIdx,
              playIndex * 1499 + sIdx * 83 + 555
            );
            pluckedSlot = true;
          } else if (roles.length === 0 && !step.mute && fCfg.attackOnChordChange) {
            roles = ["B"];
          }
        }

        emitPickStep(roles, step.mute, step.accent, strMap, absTick, sec, slotEndSec, sIdx, playIndex * 1499 + sIdx * 83 + k * 23);
        if (roles.length > 0) pluckedSlot = true;
      }

      if (!pluckedSlot && fCfg.attackOnChordChange) {
        emitPickStep(
          ["B"],
          false,
          true,
          strMap,
          startTick + timing.startTick,
          slotStartSec,
          slotEndSec,
          sIdx,
          playIndex * 1499 + sIdx * 83 + 777
        );
      }
    }
  }
}

function resolvePianoBrokenTargets(
  targets: PianoBrokenTarget[],
  notes: number[]
): number[] {
  if (notes.length === 0) return [];
  const out: number[] = [];
  for (const t of targets) {
    if (t === "all") {
      for (const m of notes) out.push(m);
    } else if (t === "upper") {
      if (notes.length <= 1) {
        out.push(notes[0]);
      } else {
        for (let i = 1; i < notes.length; i++) out.push(notes[i]);
      }
    } else if (typeof t === "number") {
      const clampedIdx = Math.max(0, Math.min(notes.length - 1, t));
      out.push(notes[clampedIdx]);
    }
  }
  return Array.from(new Set(out));
}

function compilePianoMeasure(
  exp: ExpandedMeasure,
  eff: EffectiveMeasureSettings,
  bankId: SampleBankId,
  settings: AudioPlaybackSettings,
  tracker: ActiveStringTracker,
  pushPianoNote: (
    bankId: SampleBankId,
    midi: number,
    startTick: number,
    startSec: number,
    endSec: number,
    velocity: number,
    measurePlayIndex: number,
    slotIndex: number,
    sustain: boolean,
    isAccent?: boolean
  ) => void,
  humanizeScale: number
): void {
  const { measure, playIndex, startTick, startSec: barStartSec, timeSignature, slotTimings } = exp;
  const pCfg = eff.piano;
  const effectiveMode = pCfg.mode;
  const effectiveRepeat = pCfg.repeatMode;
  const sustain = pCfg.sustainPedal;
  const localTickToSec = (localTick: number) =>
    barStartSec + ticksToSeconds(localTick, eff.bpm, eff.tempoUnit);

  const brokenPattern =
    effectiveMode === "broken_pattern"
      ? pCfg.inlineBrokenPattern ??
        findPianoBrokenPatternById(pCfg.activeBrokenPatternId, pCfg.customBrokenPatterns)
      : null;
  const brokenSteps = brokenPattern
    ? fitPianoBrokenStepsToMeasure(brokenPattern, timeSignature)
    : [];
  const brokenStepTicks = brokenPattern ? subdivisionStepTicks(brokenPattern.subdivision) : PPQN / 2;

  const emitWithOptionalBassOctave = (
    notesToPlay: number[],
    lowestChordMidi: number,
    tick: number,
    sec: number,
    endSec: number,
    baseVel: number,
    slotIndex: number,
    isAccent: boolean,
    seed: number,
    staggerSec = 0
  ) => {
    const includesLowest = notesToPlay.includes(lowestChordMidi);
    const ordered = [...notesToPlay].sort((a, b) => a - b);

    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i];
      const jitterTime = deterministicJitter(seed + i * 37) * 0.004 * humanizeScale;
      const jitterVel = deterministicJitter(seed + i * 79 + 3) * 0.05 * humanizeScale;
      const noteStart = Math.max(0, sec + i * staggerSec + jitterTime);
      if (noteStart >= endSec - 0.01) continue;
      pushPianoNote(
        bankId,
        m,
        tick,
        noteStart,
        endSec,
        baseVel + jitterVel,
        playIndex,
        slotIndex,
        sustain,
        isAccent && i === 0
      );
    }

    if (pCfg.addBassOctave && includesLowest && lowestChordMidi >= 36) {
      const bassOct = lowestChordMidi - 12;
      pushPianoNote(
        bankId,
        bassOct,
        tick,
        Math.max(0, sec),
        endSec,
        baseVel * 0.72,
        playIndex,
        slotIndex,
        sustain,
        isAccent
      );
    }
  };

  for (let sIdx = 0; sIdx < slotTimings.length; sIdx++) {
    const timing = slotTimings[sIdx];
    const slot: ScoreChordSlot | undefined = measure.slots[sIdx];
    const absSlotStart = startTick + timing.startTick;
    const slotStartSec = localTickToSec(timing.startTick);
    const slotEndSec = localTickToSec(timing.startTick + timing.durationTicks);

    // Cleanly release sustain pedal at chord change
    chokeAllPiano(tracker, slotStartSec, 0.03);

    if (!slot || slot.kind === "rest" || !slot.voicing) continue;
    const chordNotes = extractPianoMidiNotes(slot.voicing);
    if (chordNotes.length === 0) continue;
    const lowestMidi = chordNotes[0];

    // Determine repetition windows across the chord duration
    const repTicks =
      effectiveRepeat === "repeat"
        ? Math.max(PPQN / 4, durationIdToTicks(pCfg.repeatDuration))
        : timing.durationTicks;

    const windows: Array<{ localTick: number; windowTicks: number; repIndex: number }> = [];
    if (effectiveRepeat === "once") {
      windows.push({ localTick: 0, windowTicks: timing.durationTicks, repIndex: 0 });
    } else {
      let cur = 0;
      let repIdx = 0;
      while (cur < timing.durationTicks) {
        const w = Math.min(repTicks, timing.durationTicks - cur);
        windows.push({ localTick: cur, windowTicks: w, repIndex: repIdx });
        cur += repTicks;
        repIdx++;
      }
    }

    // --- Mode A: Simultaneous Block Chord (`block`) ---
    if (effectiveMode === "block") {
      for (const win of windows) {
        const absTick = absSlotStart + win.localTick;
        const sec = localTickToSec(timing.startTick + win.localTick);
        const winEndSec = localTickToSec(timing.startTick + win.localTick + win.windowTicks);
        const noteEndSec = sustain ? Math.min(slotEndSec, winEndSec + 0.04) : sec + (winEndSec - sec) * 0.9;
        const isAccent = win.repIndex === 0;
        const vel = isAccent ? 0.84 : 0.72;
        emitWithOptionalBassOctave(
          chordNotes,
          lowestMidi,
          absTick,
          sec,
          noteEndSec,
          vel,
          sIdx,
          isAccent,
          playIndex * 2003 + sIdx * 101 + win.repIndex * 29,
          0.003 * humanizeScale
        );
      }
      continue;
    }

    // --- Mode B: Arpeggio (`arpeggio`) ---
    if (effectiveMode === "arpeggio") {
      let arpSeq: number[];
      if (pCfg.arpeggioDirection === "down") {
        arpSeq = [...chordNotes].reverse();
      } else if (pCfg.arpeggioDirection === "up_down") {
        const down = chordNotes.length > 2 ? chordNotes.slice(0, -1).reverse() : [];
        arpSeq = [...chordNotes, ...down];
      } else if (pCfg.arpeggioDirection === "down_up") {
        const rev = [...chordNotes].reverse();
        const up = rev.length > 2 ? rev.slice(0, -1).reverse() : [];
        arpSeq = [...rev, ...up];
      } else {
        arpSeq = [...chordNotes];
      }

      const rawStepSec =
        pCfg.arpeggioSpeedMode === "rhythmic"
          ? ticksToSeconds(
              arpeggioRhythmToTicks(pCfg.arpeggioRhythm),
              eff.bpm,
              eff.tempoUnit
            )
          : pCfg.arpeggioStepMs / 1000;

      for (const win of windows) {
        const absTick = absSlotStart + win.localTick;
        const winStartSec = localTickToSec(timing.startTick + win.localTick);
        const winEndSec = localTickToSec(timing.startTick + win.localTick + win.windowTicks);
        const winDurSec = Math.max(0.03, winEndSec - winStartSec);

        // If repeating fast and arpeggio is ms-based, gently cap spacing so the full roll fits inside the repeat interval
        const stepSec =
          effectiveRepeat === "repeat" &&
          pCfg.arpeggioSpeedMode === "ms" &&
          arpSeq.length > 1 &&
          rawStepSec * (arpSeq.length - 1) > winDurSec * 0.75
            ? (winDurSec * 0.75) / (arpSeq.length - 1)
            : rawStepSec;

        for (let n = 0; n < arpSeq.length; n++) {
          const noteStart = winStartSec + n * stepSec;
          if (noteStart >= winEndSec - 0.012) break;
          const noteEnd = sustain
            ? Math.min(slotEndSec, winEndSec + 0.03)
            : Math.min(winEndSec, noteStart + Math.max(stepSec * 1.15, 0.12));
          const isAccent = win.repIndex === 0 && n === 0;
          const vel = isAccent ? 0.84 : n === 0 ? 0.76 : 0.7;
          const noteTick =
            absTick + Math.round(((noteStart - winStartSec) / Math.max(0.001, winDurSec)) * win.windowTicks);

          emitWithOptionalBassOctave(
            [arpSeq[n]],
            lowestMidi,
            noteTick,
            noteStart,
            noteEnd,
            vel,
            sIdx,
            isAccent,
            playIndex * 2309 + sIdx * 113 + win.repIndex * 41 + n * 13
          );
        }
      }
      continue;
    }

    // --- Mode C: Broken Chord Pattern (`broken_pattern`) ---
    for (const win of windows) {
      const winLocalStart = timing.startTick + win.localTick;
      const winLocalEnd = winLocalStart + win.windowTicks;
      const winStartTick = absSlotStart + win.localTick;
      const winEndSec = localTickToSec(winLocalEnd);

      // Inside each window, run brokenSteps starting from step 0 until window ends (or 1 pattern cycle if `once`)
      const maxSteps =
        effectiveRepeat === "once"
          ? Math.min(brokenSteps.length, Math.max(1, Math.ceil(win.windowTicks / brokenStepTicks)))
          : Math.max(1, Math.ceil(win.windowTicks / brokenStepTicks));

      for (let k = 0; k < maxSteps; k++) {
        const localInWin = k * brokenStepTicks;
        if (localInWin >= win.windowTicks) break;
        const swung = applySwingToTick(localInWin, brokenStepTicks, settings.swingPercent);
        if (swung >= win.windowTicks) break;

        const absTick = winStartTick + swung;
        const sec = localTickToSec(winLocalStart + swung);
        const step = brokenSteps[k % brokenSteps.length];

        if (step.mute) {
          chokeAllPiano(tracker, sec, 0.02);
          continue;
        }
        if (step.targets.length === 0) continue;

        const notesToPlay = resolvePianoBrokenTargets(step.targets, chordNotes);
        const nextStepSec = localTickToSec(Math.min(winLocalEnd, winLocalStart + swung + brokenStepTicks));
        const noteEnd = sustain ? Math.min(slotEndSec, winEndSec) : Math.max(sec + 0.06, nextStepSec * 0.94);
        const isAccent = Boolean(step.accent) && win.repIndex === 0;
        const vel = isAccent ? 0.85 : step.accent ? 0.78 : 0.7;

        emitWithOptionalBassOctave(
          notesToPlay,
          lowestMidi,
          absTick,
          sec,
          noteEnd,
          vel,
          sIdx,
          isAccent,
          playIndex * 2609 + sIdx * 127 + win.repIndex * 53 + k * 19
        );
      }
    }
  }
}
