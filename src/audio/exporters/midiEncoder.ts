import {
  PPQN,
  type CompiledAudioScore,
  type SampleBankId,
  type TimeSignature,
} from "../types";

/**
 * General MIDI Program Numbers (0-based) so exported `.mid` files open
 * with authentic instruments in MuseScore Studio, Guitar Pro, DAWs, etc.
 */
const BANK_TO_GM_PROGRAM: Record<SampleBankId, number> = {
  "piano-grand": 0,     // Acoustic Grand Piano
  "piano-ep": 4,        // Electric Piano 1
  "guitar-nylon": 24,   // Acoustic Guitar (nylon)
  "guitar-steel": 25,   // Acoustic Guitar (steel)
  "guitar-electric": 27,// Electric Guitar (clean)
  "bass-electric": 33,  // Electric Bass (finger)
  ukulele: 24,          // Acoustic Guitar (nylon) — standard GM mapping for ukulele
  banjo: 105,           // Banjo
  "folk-plucked": 25,   // Plucked steel / mandolin family
};

interface RawMidiEvent {
  tick: number;
  priority: number; // Ensures meta/program/note-off fire in clean musical order at equal ticks
  bytes: number[];
}

function writeVlq(out: number[], value: number): void {
  let v = Math.max(0, Math.floor(value));
  const stack = [v & 0x7f];
  while ((v >>= 7) > 0) {
    stack.push((v & 0x7f) | 0x80);
  }
  while (stack.length > 0) {
    out.push(stack.pop()!);
  }
}

function writeUint32BE(out: number[], v: number): void {
  out.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
}

function writeUint16BE(out: number[], v: number): void {
  out.push((v >>> 8) & 0xff, v & 0xff);
}

function writeAsciiBytes(out: number[], s: string): void {
  for (let i = 0; i < s.length; i++) {
    out.push(s.charCodeAt(i) & 0x7f);
  }
}

function encodeTrack(events: RawMidiEvent[]): number[] {
  events.sort((a, b) => (a.tick !== b.tick ? a.tick - b.tick : a.priority - b.priority));

  const data: number[] = [];
  let prevTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = Math.max(prevTick, ev.tick);
    writeVlq(data, delta);
    for (const b of ev.bytes) data.push(b);
  }

  // End of Track meta-event
  writeVlq(data, 0);
  data.push(0xff, 0x2f, 0x00);

  const chunk: number[] = [];
  writeAsciiBytes(chunk, "MTrk");
  writeUint32BE(chunk, data.length);
  for (const b of data) chunk.push(b);
  return chunk;
}

function makeTimeSigMeta(ts: TimeSignature): number[] {
  const denPow = Math.round(Math.log2(ts.denominator));
  const clocksPerClick = ts.denominator === 8 && ts.numerator % 3 === 0 ? 36 : 24;
  return [0xff, 0x58, 0x04, ts.numerator & 0xff, denPow & 0xff, clocksPerClick, 8];
}

function makeMetaText(metaType: number, text: string): number[] {
  const utf8 = new TextEncoder().encode(text);
  const bytes = [0xff, metaType, ...encodeVlqArray(utf8.length)];
  for (const b of utf8) bytes.push(b);
  return bytes;
}

function encodeVlqArray(value: number): number[] {
  const arr: number[] = [];
  writeVlq(arr, value);
  return arr;
}

/**
 * Encodes a `CompiledAudioScore` into a Standard MIDI File (`.mid`, SMF Format 1, PPQN = 960).
 * Includes:
 *  - Tempo track with exact BPM, per-measure time signatures, and chord marker annotations.
 *  - Separate instrument track per used sample bank with GM Program Change + sustain pedal CC64.
 *  - Percussion track (GM Channel 10) for guitar chuck hits and optional metronome clicks.
 */
export function encodeScoreToMidi(score: CompiledAudioScore): Uint8Array {
  const tracks: number[][] = [];

  // Calculate quarter-note BPM for MIDI tempo meta event (microseconds per quarter note)
  const quarterBpm =
    score.tempoUnit === "dotted_quarter" ? score.bpm * 1.5 : score.bpm;
  const usPerQuarter = Math.max(100000, Math.round(60_000_000 / Math.max(20, quarterBpm)));

  // --- Track 0: Conductor / Tempo / Time Signatures / Markers ---
  const conductor: RawMidiEvent[] = [
    { tick: 0, priority: 0, bytes: makeMetaText(0x03, "Excel Chord Diagrams") },
    {
      tick: 0,
      priority: 1,
      bytes: [
        0xff,
        0x51,
        0x03,
        (usPerQuarter >> 16) & 0xff,
        (usPerQuarter >> 8) & 0xff,
        usPerQuarter & 0xff,
      ],
    },
  ];

  let lastTsSig = "";
  for (const exp of score.measures) {
    const sig = `${exp.timeSignature.numerator}/${exp.timeSignature.denominator}`;
    if (sig !== lastTsSig) {
      conductor.push({
        tick: Math.round(exp.startTick),
        priority: 2,
        bytes: makeTimeSigMeta(exp.timeSignature),
      });
      lastTsSig = sig;
    }
    const label = exp.measure.slots.map((s) => s.label).join(" ");
    if (label) {
      conductor.push({
        tick: Math.round(exp.startTick),
        priority: 3,
        bytes: makeMetaText(0x06, label),
      });
    }
  }
  tracks.push(encodeTrack(conductor));

  // Helper to convert seconds -> MIDI ticks accurately
  const secPerTick =
    score.totalTicks > 0 ? score.totalDurationSec / score.totalTicks : 60 / (quarterBpm * PPQN);
  const secToTick = (sec: number) => Math.max(0, Math.round(sec / Math.max(1e-9, secPerTick)));

  // --- Melodic instrument tracks (1 track per unique SampleBankId) ---
  const melodicByBank = new Map<SampleBankId, RawMidiEvent[]>();
  const percEvents: RawMidiEvent[] = [];

  // Assign MIDI channels skipping channel 9 (GM percussion)
  const bankChannels = new Map<SampleBankId, number>();
  let nextChan = 0;
  for (const bankId of score.usedBanks) {
    if (nextChan === 9) nextChan = 10;
    const ch = nextChan % 16;
    bankChannels.set(bankId, ch);
    nextChan++;

    const prog = BANK_TO_GM_PROGRAM[bankId] ?? 25;
    melodicByBank.set(bankId, [
      { tick: 0, priority: 0, bytes: makeMetaText(0x03, bankId) },
      { tick: 0, priority: 1, bytes: [0xc0 | ch, prog & 0x7f] },
    ]);
  }

  for (const ev of score.events) {
    const onTick = secToTick(ev.startSec);
    const offTick = Math.max(onTick + 12, secToTick(ev.startSec + ev.durationSec));
    const vel = Math.max(1, Math.min(127, Math.round(ev.velocity * 127)));

    if (ev.kind === "chuck" || ev.kind === "metronome") {
      // GM Channel 10 (index 9): 76 = Hi Woodblock, 77 = Low Woodblock, 37 = Side Stick / Chuck
      const note = ev.kind === "chuck" ? 37 : ev.isAccent ? 76 : 77;
      percEvents.push({ tick: onTick, priority: 20, bytes: [0x99, note, vel] });
      percEvents.push({ tick: offTick, priority: 10, bytes: [0x89, note, 0] });
    } else if (ev.kind === "note" && ev.bankId !== "perc-chuck") {
      const ch = bankChannels.get(ev.bankId) ?? 0;
      const list = melodicByBank.get(ev.bankId);
      if (!list) continue;
      const midiNote = Math.max(0, Math.min(127, Math.round(ev.midi)));
      list.push({ tick: onTick, priority: 20, bytes: [0x90 | ch, midiNote, vel] });
      list.push({ tick: offTick, priority: 10, bytes: [0x80 | ch, midiNote, 0] });
    }
  }

  for (const list of melodicByBank.values()) {
    if (list.length > 2) {
      tracks.push(encodeTrack(list));
    }
  }

  if (percEvents.length > 0) {
    percEvents.unshift({ tick: 0, priority: 0, bytes: makeMetaText(0x03, "Percussion / Metronome") });
    tracks.push(encodeTrack(percEvents));
  }

  // Assemble SMF header + tracks
  const file: number[] = [];
  writeAsciiBytes(file, "MThd");
  writeUint32BE(file, 6);
  writeUint16BE(file, 1); // Format 1 (multi-track)
  writeUint16BE(file, tracks.length);
  writeUint16BE(file, PPQN);

  for (const trk of tracks) {
    for (const b of trk) file.push(b);
  }

  return new Uint8Array(file);
}
