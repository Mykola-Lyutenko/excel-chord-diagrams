import type { ActiveInstrumentConfig, ChordVoicing, InstrumentId } from "../chords/types";
import { getInstrumentProfile, isActiveTuningReentrant } from "../chords/voicings/instruments";
import type { SampleBankId, StringRole, TimbreSelection } from "./types";

export interface FrettedStringPitch {
  /** 0 = leftmost/topmost string on the fretboard, stringCount - 1 = rightmost/thinnest string */
  stringIndex: number;
  fret: number;
  midi: number;
}

export interface FrettedStringMap {
  stringCount: number;
  reentrant: boolean;
  /** Sounding strings in physical fretboard order (low index -> high index) for strumming ↓ / ↑ */
  physicalStrings: FrettedStringPitch[];
  /** Sounding strings sorted strictly by ascending acoustic MIDI pitch */
  acousticAsc: FrettedStringPitch[];
  /** Primary acoustic bass string (handles re-entrant High-G ukulele and 5-string banjo) */
  bassString: FrettedStringPitch | null;
  /** Secondary/alternate bass string */
  altBassString: FrettedStringPitch | null;
  /** Lowest 2-3 strings used for the `B` (bass strum) stroke */
  bassStrumStrings: FrettedStringPitch[];
  /** Role mapping (`B`, `B2`, `S1`..`S6`) gracefully adapted to any 3..8 string instrument */
  roleToString: Record<StringRole, FrettedStringPitch | null>;
}

/**
 * Extracts physical string pitches, acoustic pitch order, and musical fingerpicking roles
 * from a fretted `ChordVoicing` + `ActiveInstrumentConfig`.
 */
export function extractFrettedStringMap(
  voicing: ChordVoicing,
  instrument: ActiveInstrumentConfig
): FrettedStringMap {
  const profile = getInstrumentProfile(instrument.instrumentId);
  const stringCount = Math.max(voicing.frets.length, instrument.tuningMidi.length, profile.stringCount);
  const reentrant = isActiveTuningReentrant(instrument);

  const physicalStrings: FrettedStringPitch[] = [];
  for (let s = 0; s < voicing.frets.length; s++) {
    const f = voicing.frets[s];
    const openMidi = instrument.tuningMidi[s];
    if (typeof f === "number" && Number.isFinite(openMidi)) {
      physicalStrings.push({
        stringIndex: s,
        fret: f,
        midi: openMidi + f,
      });
    }
  }

  const acousticAsc = [...physicalStrings].sort((a, b) =>
    a.midi !== b.midi ? a.midi - b.midi : a.stringIndex - b.stringIndex
  );

  const bassString = acousticAsc[0] ?? null;

  // Alternate bass: prefer the next sounding string above bassString (in physical order if non-reentrant,
  // or next acoustic pitch above bassString). Falls back to bassString if only 1 string sounds.
  let altBassString: FrettedStringPitch | null = null;
  if (acousticAsc.length >= 2) {
    altBassString = acousticAsc[1];
  } else {
    altBassString = bassString;
  }

  // Bass strum subset (`B` stroke): 2-3 lowest acoustic strings (never more than half+1 of sounding strings)
  let bassStrumStrings: FrettedStringPitch[];
  if (physicalStrings.length <= 2) {
    bassStrumStrings = [...physicalStrings];
  } else {
    const bassCount = physicalStrings.length >= 5 ? 3 : 2;
    if (reentrant) {
      // For re-entrant instruments (High-G uke, 5-str banjo), pick lowest acoustic strings sorted physically
      bassStrumStrings = acousticAsc
        .slice(0, bassCount)
        .sort((a, b) => a.stringIndex - b.stringIndex);
    } else {
      bassStrumStrings = physicalStrings.slice(0, bassCount);
    }
  }

  // Build role map: S1 = thinnest/highest physical sounding string, S2 = next, etc.
  // For small string counts (3..4 strings), clamp higher role indices cleanly to available strings
  // so classic guitar fingerpicking presets (like B-3-2-1-2-3) always produce musical notes.
  const pickFromTop = (rank1Based: number): FrettedStringPitch | null => {
    if (physicalStrings.length === 0) return null;
    const idx = Math.max(0, physicalStrings.length - rank1Based);
    return physicalStrings[idx] ?? null;
  };

  const roleToString: Record<StringRole, FrettedStringPitch | null> = {
    B: bassString,
    B2: altBassString,
    S1: pickFromTop(1),
    S2: pickFromTop(2),
    S3: pickFromTop(3),
    S4: pickFromTop(4),
    S5: pickFromTop(5),
    S6: pickFromTop(6),
  };

  return {
    stringCount,
    reentrant,
    physicalStrings,
    acousticAsc,
    bassString,
    altBassString,
    bassStrumStrings,
    roleToString,
  };
}

/**
 * Extracts ascending MIDI notes from a piano `ChordVoicing`.
 */
export function extractPianoMidiNotes(voicing: ChordVoicing): number[] {
  if (!voicing.midiNotes || voicing.midiNotes.length === 0) {
    return [];
  }
  return Array.from(new Set(voicing.midiNotes)).sort((a, b) => a - b);
}

/**
 * Default sample bank mapping for all 15 supported instruments.
 */
export const INSTRUMENT_DEFAULT_BANK: Record<InstrumentId, SampleBankId> = {
  "guitar-6": "guitar-steel",
  "guitar-7-classic": "guitar-nylon",
  "guitar-7-elec": "guitar-electric",
  "guitar-8": "guitar-electric",
  guitalele: "guitar-nylon",
  ukulele: "ukulele",
  "ukulele-baritone": "ukulele",
  mandolin: "folk-plucked",
  "banjo-4": "banjo",
  "banjo-5": "banjo",
  "bass-4": "bass-electric",
  "bass-5": "bass-electric",
  "domra-3": "folk-plucked",
  "balalaika-3": "folk-plucked",
  piano: "piano-grand",
};

/**
 * Resolves the effective sample bank for an instrument + user timbre override.
 * Keeps piano and fretted families sensible if a sheet contains mixed instruments.
 */
export function resolveSampleBankForInstrument(
  instrumentId: InstrumentId,
  timbreOverride: TimbreSelection
): SampleBankId {
  if (timbreOverride === "auto") {
    return INSTRUMENT_DEFAULT_BANK[instrumentId] ?? "guitar-steel";
  }

  const profile = getInstrumentProfile(instrumentId);
  const isPianoBank = timbreOverride === "piano-grand" || timbreOverride === "piano-ep";

  // If the user explicitly picked a timbre matching the same family (or for single-instrument sheets), apply it
  if (profile.kind === "piano") {
    return isPianoBank ? timbreOverride : INSTRUMENT_DEFAULT_BANK.piano;
  }
  // For fretted instruments, allow any fretted bank override (e.g. nylon vs steel vs electric vs uke)
  return isPianoBank ? INSTRUMENT_DEFAULT_BANK[instrumentId] ?? "guitar-steel" : timbreOverride;
}
