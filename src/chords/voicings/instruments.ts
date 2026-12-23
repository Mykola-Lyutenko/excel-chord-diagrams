import type {
  ActiveInstrumentConfig,
  InstrumentId,
  InstrumentProfile,
  PitchClass,
  TuningPreset,
} from "../types";

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;

/**
 * Formats a MIDI note number to note name without octave (e.g. 40 -> "E", 39 -> "Eb" or "D#").
 */
export function midiToNoteLabel(midi: number, preferFlats = false): string {
  const pc = (((midi % 12) + 12) % 12) as PitchClass;
  return preferFlats ? FLAT_NAMES[pc] : SHARP_NAMES[pc];
}

/**
 * Formats a MIDI note number with octave (e.g. 40 -> "E2", 60 -> "C4").
 */
export function midiToScientificName(midi: number, preferFlats = false): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${midiToNoteLabel(midi, preferFlats)}${octave}`;
}

export const INSTRUMENT_PROFILES: Record<InstrumentId, InstrumentProfile> = {
  "guitar-6": {
    id: "guitar-6",
    name: "Гітара (6 струн)",
    category: "guitar",
    kind: "fretted",
    stringCount: 6,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (E A D G B E)", midi: [40, 45, 50, 55, 59, 64], labels: ["E", "A", "D", "G", "B", "E"] },
      { id: "eb_standard", name: "Eb / -½ тону (Eb Ab Db Gb Bb Eb)", midi: [39, 44, 49, 54, 58, 63], labels: ["Eb", "Ab", "Db", "Gb", "Bb", "Eb"] },
      { id: "d_standard", name: "D Standard / -1 тон (D G C F A D)", midi: [38, 43, 48, 53, 57, 62], labels: ["D", "G", "C", "F", "A", "D"] },
      { id: "drop_d", name: "Drop D (D A D G B E)", midi: [38, 45, 50, 55, 59, 64], labels: ["D", "A", "D", "G", "B", "E"] },
      { id: "double_drop_d", name: "Double Drop D (D A D G B D)", midi: [38, 45, 50, 55, 59, 62], labels: ["D", "A", "D", "G", "B", "D"] },
      { id: "drop_c", name: "Drop C (C G C F A D)", midi: [36, 43, 48, 53, 57, 62], labels: ["C", "G", "C", "F", "A", "D"] },
      { id: "dadgad", name: "DADGAD (D A D G A D)", midi: [38, 45, 50, 55, 57, 62], labels: ["D", "A", "D", "G", "A", "D"] },
      { id: "open_g", name: "Open G (D G D G B D)", midi: [38, 43, 50, 55, 59, 62], labels: ["D", "G", "D", "G", "B", "D"] },
      { id: "open_d", name: "Open D (D A D F# A D)", midi: [38, 45, 50, 54, 57, 62], labels: ["D", "A", "D", "F#", "A", "D"] },
      { id: "open_e", name: "Open E (E B E G# B E)", midi: [40, 47, 52, 56, 59, 64], labels: ["E", "B", "E", "G#", "B", "E"] },
    ],
  },
  ukulele: {
    id: "ukulele",
    name: "Укулеле (Soprano / Concert / Tenor)",
    category: "folk_small",
    kind: "fretted",
    stringCount: 4,
    maxFretSpan: 5,
    defaultTuningId: "high_g",
    tunings: [
      { id: "high_g", name: "Standard High-G (G C E A)", midi: [67, 60, 64, 69], labels: ["G", "C", "E", "A"], reentrant: true },
      { id: "low_g", name: "Low-G (G3 C E A)", midi: [55, 60, 64, 69], labels: ["G", "C", "E", "A"] },
      { id: "d_tuning", name: "D-Tuning (A D F# B)", midi: [69, 62, 66, 71], labels: ["A", "D", "F#", "B"], reentrant: true },
    ],
  },
  "ukulele-baritone": {
    id: "ukulele-baritone",
    name: "Укулеле баритон (4 струни)",
    category: "folk_small",
    kind: "fretted",
    stringCount: 4,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (D G B E)", midi: [50, 55, 59, 64], labels: ["D", "G", "B", "E"] },
    ],
  },
  mandolin: {
    id: "mandolin",
    name: "Мандоліна / Домра 4-стр.",
    category: "folk_small",
    kind: "fretted",
    stringCount: 4,
    maxFretSpan: 5,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Квінтовий (G D A E)", midi: [55, 62, 69, 76], labels: ["G", "D", "A", "E"] },
      { id: "gdad", name: "GDAD (G D A D)", midi: [55, 62, 69, 74], labels: ["G", "D", "A", "D"] },
    ],
  },
  "banjo-4": {
    id: "banjo-4",
    name: "Тенор-банджо / Ірландський бузукі",
    category: "folk_small",
    kind: "fretted",
    stringCount: 4,
    maxFretSpan: 5,
    defaultTuningId: "tenor",
    tunings: [
      { id: "tenor", name: "Tenor Standard (C G D A)", midi: [48, 55, 62, 69], labels: ["C", "G", "D", "A"] },
      { id: "irish", name: "Irish Tenor / Bouzouki (G D A E)", midi: [43, 50, 57, 64], labels: ["G", "D", "A", "E"] },
      { id: "chicago", name: "Chicago (D G B E)", midi: [50, 55, 59, 64], labels: ["D", "G", "B", "E"] },
    ],
  },
  "banjo-5": {
    id: "banjo-5",
    name: "Банджо (5 струн)",
    category: "folk_small",
    kind: "fretted",
    stringCount: 5,
    maxFretSpan: 4,
    defaultTuningId: "open_g",
    tunings: [
      { id: "open_g", name: "Open G (g D G B D)", midi: [67, 50, 55, 59, 62], labels: ["g", "D", "G", "B", "D"], reentrant: true },
      { id: "double_c", name: "Double C (g C G C D)", midi: [67, 48, 55, 60, 62], labels: ["g", "C", "G", "C", "D"], reentrant: true },
    ],
  },
  "bass-4": {
    id: "bass-4",
    name: "Бас-гітара (4 струни)",
    category: "bass",
    kind: "fretted",
    stringCount: 4,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (E A D G)", midi: [28, 33, 38, 43], labels: ["E", "A", "D", "G"] },
      { id: "drop_d", name: "Drop D (D A D G)", midi: [26, 33, 38, 43], labels: ["D", "A", "D", "G"] },
      { id: "eb_standard", name: "Eb / -½ тону (Eb Ab Db Gb)", midi: [27, 32, 37, 42], labels: ["Eb", "Ab", "Db", "Gb"] },
    ],
  },
  "bass-5": {
    id: "bass-5",
    name: "Бас-гітара (5 струн)",
    category: "bass",
    kind: "fretted",
    stringCount: 5,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (B E A D G)", midi: [23, 28, 33, 38, 43], labels: ["B", "E", "A", "D", "G"] },
      { id: "high_c", name: "Tenor / High-C (E A D G C)", midi: [28, 33, 38, 43, 48], labels: ["E", "A", "D", "G", "C"] },
    ],
  },
  "guitar-7-classic": {
    id: "guitar-7-classic",
    name: "Гітара 7-струнна (класична Open G)",
    category: "guitar",
    kind: "fretted",
    stringCount: 7,
    maxFretSpan: 4,
    defaultTuningId: "open_g_7",
    tunings: [
      { id: "open_g_7", name: "Класичний Open G (D G B D G B D)", midi: [38, 43, 47, 50, 55, 59, 62], labels: ["D", "G", "B", "D", "G", "B", "D"] },
      { id: "open_g_alt", name: "Знижений C (C G B D G B D)", midi: [36, 43, 47, 50, 55, 59, 62], labels: ["C", "G", "B", "D", "G", "B", "D"] },
    ],
  },
  "guitar-7-elec": {
    id: "guitar-7-elec",
    name: "Гітара 7-струнна (електро)",
    category: "guitar",
    kind: "fretted",
    stringCount: 7,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (B E A D G B E)", midi: [35, 40, 45, 50, 55, 59, 64], labels: ["B", "E", "A", "D", "G", "B", "E"] },
      { id: "drop_a", name: "Drop A (A E A D G B E)", midi: [33, 40, 45, 50, 55, 59, 64], labels: ["A", "E", "A", "D", "G", "B", "E"] },
    ],
  },
  "guitar-8": {
    id: "guitar-8",
    name: "Гітара 8-струнна",
    category: "guitar",
    kind: "fretted",
    stringCount: 8,
    maxFretSpan: 4,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (F# B E A D G B E)", midi: [30, 35, 40, 45, 50, 55, 59, 64], labels: ["F#", "B", "E", "A", "D", "G", "B", "E"] },
      { id: "drop_e", name: "Drop E (E B E A D G B E)", midi: [28, 35, 40, 45, 50, 55, 59, 64], labels: ["E", "B", "E", "A", "D", "G", "B", "E"] },
    ],
  },
  guitalele: {
    id: "guitalele",
    name: "Гіталеле (6 струн)",
    category: "guitar",
    kind: "fretted",
    stringCount: 6,
    maxFretSpan: 5,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Standard (A D G C E A)", midi: [45, 50, 55, 60, 64, 69], labels: ["A", "D", "G", "C", "E", "A"] },
    ],
  },
  "domra-3": {
    id: "domra-3",
    name: "Домра (3 струни)",
    category: "folk_small",
    kind: "fretted",
    stringCount: 3,
    maxFretSpan: 5,
    defaultTuningId: "standard",
    tunings: [
      { id: "standard", name: "Квартовий (E A D)", midi: [64, 69, 74], labels: ["E", "A", "D"] },
    ],
  },
  "balalaika-3": {
    id: "balalaika-3",
    name: "Балалайка (3 струни)",
    category: "folk_small",
    kind: "fretted",
    stringCount: 3,
    maxFretSpan: 5,
    defaultTuningId: "academic",
    tunings: [
      { id: "academic", name: "Академічний (E E A)", midi: [64, 64, 69], labels: ["E", "E", "A"] },
      { id: "folk", name: "Народний (C E G)", midi: [60, 64, 67], labels: ["C", "E", "G"] },
    ],
  },
  piano: {
    id: "piano",
    name: "Фортепіано / Клавішні",
    category: "keys",
    kind: "piano",
    stringCount: 0,
    maxFretSpan: 0,
    defaultTuningId: "standard",
    tunings: [{ id: "standard", name: "Стандартна клавіатура (2 октави)", midi: [], labels: [] }],
  },
};

export const ALL_INSTRUMENTS: InstrumentProfile[] = Object.values(INSTRUMENT_PROFILES);

export const DEFAULT_INSTRUMENT_CONFIG: ActiveInstrumentConfig = {
  instrumentId: "guitar-6",
  tuningId: "standard",
  tuningMidi: [40, 45, 50, 55, 59, 64],
};

export function getInstrumentProfile(id: InstrumentId): InstrumentProfile {
  return INSTRUMENT_PROFILES[id] ?? INSTRUMENT_PROFILES["guitar-6"];
}

export function getDefaultInstrumentConfig(id: InstrumentId): ActiveInstrumentConfig {
  const profile = getInstrumentProfile(id);
  const preset = profile.tunings[0];
  return {
    instrumentId: profile.id,
    tuningId: preset.id,
    tuningMidi: [...preset.midi],
  };
}

export function findTuningPreset(
  instrumentId: InstrumentId,
  tuningId: string
): TuningPreset | undefined {
  const profile = getInstrumentProfile(instrumentId);
  return profile.tunings.find((t) => t.id === tuningId);
}

/**
 * Matches a MIDI array against known presets for an instrument, returning the preset id or "custom".
 */
export function detectTuningId(instrumentId: InstrumentId, tuningMidi: number[]): string {
  const profile = getInstrumentProfile(instrumentId);
  for (const preset of profile.tunings) {
    if (
      preset.midi.length === tuningMidi.length &&
      preset.midi.every((m, idx) => m === tuningMidi[idx])
    ) {
      return preset.id;
    }
  }
  return "custom";
}

export function isStandardSixStringGuitar(config: ActiveInstrumentConfig): boolean {
  if (config.instrumentId !== "guitar-6") return false;
  const std = [40, 45, 50, 55, 59, 64];
  return (
    config.tuningMidi.length === 6 &&
    config.tuningMidi.every((m, idx) => m === std[idx])
  );
}

export function isStandardHighGUkulele(config: ActiveInstrumentConfig): boolean {
  if (config.instrumentId !== "ukulele") return false;
  const std = [67, 60, 64, 69];
  return (
    config.tuningMidi.length === 4 &&
    config.tuningMidi.every((m, idx) => m === std[idx])
  );
}

/**
 * Returns display note labels for the active tuning (preset labels if matched, else computed from MIDI).
 */
export function getActiveTuningLabels(config: ActiveInstrumentConfig): string[] {
  const profile = getInstrumentProfile(config.instrumentId);
  if (profile.kind === "piano") return [];

  const preset = profile.tunings.find(
    (t) =>
      t.midi.length === config.tuningMidi.length &&
      t.midi.every((m, idx) => m === config.tuningMidi[idx])
  );
  if (preset) return [...preset.labels];

  const preferFlats = config.tuningMidi.some((m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12));
  return config.tuningMidi.map((m) => midiToNoteLabel(m, preferFlats));
}

export function isActiveTuningReentrant(config: ActiveInstrumentConfig): boolean {
  const profile = getInstrumentProfile(config.instrumentId);
  if (profile.kind === "piano" || config.tuningMidi.length < 2) return false;
  // Detect re-entrant automatically if string 0 is higher in pitch than string 1!
  return config.tuningMidi[0] > config.tuningMidi[1];
}
