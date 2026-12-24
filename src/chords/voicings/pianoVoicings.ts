import type { ChordSymbol, ChordVoicing, PitchClass } from "../types";
import { getChordIntervals } from "./chordFormulas";

/** Default 2-octave keyboard bounds used when empty (C3..B4) */
export const PIANO_MIN_MIDI = 48;
export const PIANO_MAX_MIDI = 71;

/** Fixed visual width of every piano chord diagram: 2 full octaves (14 white keys) */
export const PIANO_WHITE_KEY_COUNT = 14;

/** Maximum 1-hand playable span between outermost notes: major 9th (14 semitones) */
export const PIANO_MAX_SPAN_SEMITONES = 14;

const INVERSION_LABELS = [
  "Основний вид",
  "1-ше обернення",
  "2-ге обернення",
  "3-тє обернення",
  "4-те обернення",
];

const BLACK_PCS = new Set<number>([1, 3, 6, 8, 10]);

export function isBlackMidi(midi: number): boolean {
  const pc = ((midi % 12) + 12) % 12;
  return BLACK_PCS.has(pc);
}

/**
 * Returns the highest MIDI note covered by `whiteCount` consecutive white keys starting at white key `startMidi`.
 */
function computeWindowEndMidi(startMidi: number, whiteCount: number): number {
  let w = 0;
  let m = startMidi;
  let lastWhite = startMidi;
  while (w < whiteCount) {
    if (!isBlackMidi(m)) {
      lastWhite = m;
      w++;
    }
    m++;
  }
  return lastWhite;
}

export interface PianoKeyboardWindow {
  /** Guaranteed white-key starting MIDI note */
  startMidi: number;
  /** Highest white-key MIDI note included in the fixed-size window */
  endMidi: number;
  /** Always fixed to `PIANO_WHITE_KEY_COUNT` (14 white keys = 2 octaves) */
  whiteCount: number;
}

/**
 * Computes a floating, fixed-size (14 white keys) piano keyboard window for any chord voicing:
 * 1. Anchors the left edge at the nearest `C` or `F` at or below the chord's lowest note
 *    so 2-black-key and 3-black-key groups are never clipped at the frame border.
 * 2. Fallback: if a chord ever exceeds the upper bound of that C/F-anchored window,
 *    anchors at the chord's lowest white key (or the white key immediately below when the lowest note is black).
 */
export function computePianoKeyboardWindow(
  midiNotes: number[],
  whiteCount = PIANO_WHITE_KEY_COUNT
): PianoKeyboardWindow {
  if (midiNotes.length === 0) {
    return {
      startMidi: PIANO_MIN_MIDI,
      endMidi: computeWindowEndMidi(PIANO_MIN_MIDI, whiteCount),
      whiteCount,
    };
  }

  const minMidi = Math.min(...midiNotes);
  const maxMidi = Math.max(...midiNotes);

  // 1. Prefer C or F anchor at or below minMidi (natural gap without a black key on the left edge)
  const oct = Math.floor(minMidi / 12);
  const pc = ((minMidi % 12) + 12) % 12;
  const cfStart = pc < 5 ? oct * 12 : oct * 12 + 5;
  const cfEnd = computeWindowEndMidi(cfStart, whiteCount);

  if (maxMidi <= cfEnd) {
    return { startMidi: cfStart, endMidi: cfEnd, whiteCount };
  }

  // 2. Fallback: start on the lowest note if white, or immediately preceding white key if black
  const fallbackStart = isBlackMidi(minMidi) ? minMidi - 1 : minMidi;
  return {
    startMidi: fallbackStart,
    endMidi: computeWindowEndMidi(fallbackStart, whiteCount),
    whiteCount,
  };
}

/**
 * Guarantees a voicing is playable with 1 hand:
 * - Preserves the lowest note `notes[0]` strictly as the bottom note.
 * - Folds any upper note whose interval above `notes[0]` exceeds `maxSpan` (default 14 = major 9th)
 *   down by octaves (`-12`), which always remains strictly above `notes[0]` (`> +2` semitones).
 */
export function enforceOneHandPianoSpan(
  notes: number[],
  maxSpan = PIANO_MAX_SPAN_SEMITONES
): number[] {
  if (notes.length <= 1) return [...notes];
  const base = notes[0];
  const adjusted: number[] = [base];

  for (let i = 1; i < notes.length; i++) {
    let n = notes[i];
    while (n <= base) n += 12;
    while (n - base > maxSpan) n -= 12;
    adjusted.push(n);
  }

  return Array.from(new Set(adjusted)).sort((a, b) => a - b);
}

/**
 * Picks comfortable middle-register octave anchors (ordered closest to central piano range first)
 * so Viterbi voice-leading can smoothly follow progressions without artificial fixed-window clamping.
 */
function getRegisterAnchors(bassPc: PitchClass): number[] {
  // Middle register candidates around C3..B4 (e.g. 48+pc and 60+pc)
  const lowOct = 48 + bassPc; // C3..B3 (48..59)
  const highOct = 60 + bassPc; // C4..B4 (60..71)
  const targetCenter = 58; // ~Bb3 bottom -> chord centered cleanly around middle C4..G4
  return [lowOct, highOct].sort(
    (a, b) => Math.abs(a - targetCenter) - Math.abs(b - targetCenter)
  );
}

const TERTIAN_NINTH_QUALITIES = new Set<string>([
  "9",
  "m9",
  "maj9",
  "7b9",
  "7#9",
  "9sus4",
]);

/**
 * Generates idiomatic 1-hand piano voicings (<= 5 notes, outermost span <= major 9th / 14 semitones)
 * without fixed MIDI clamping (rendered on a floating 2-octave C/F-anchored keyboard):
 * - Regular chords: root position + all close inversions in comfortable middle registers for Viterbi.
 * - Slash chords (`C/G`, `D/F#`, `Am/G`, `C/D`):
 *   * If bass pitch class IS a chord tone: selects the exact inversion with that bass at the bottom (no bass duplication).
 *   * If bass pitch class is NOT a chord tone: selects the chord inversion whose first note is closest strictly above the bass,
 *     prepends the bass note (capping total notes to 5), and folds any upper note exceeding a 9th down by an octave.
 */
export function resolvePianoVoicings(chord: ChordSymbol): ChordVoicing[] {
  const formula = getChordIntervals(chord);

  // Deduplicated chord intervals prioritizing required tones first, capped at 5 notes
  const orderedUniqueIntervals: number[] = [];
  for (const iv of [...formula.required, ...formula.optional]) {
    const norm = ((iv % 12) + 12) % 12;
    if (!orderedUniqueIntervals.includes(norm)) {
      orderedUniqueIntervals.push(norm);
    }
    if (orderedUniqueIntervals.length >= 5) break;
  }

  const voicings: ChordVoicing[] = [];
  const seen = new Set<string>();

  const pushUnique = (
    midi: number[],
    label: string,
    difficulty: "open" | "easy" | "jazz"
  ) => {
    const oneHand = enforceOneHandPianoSpan(midi, PIANO_MAX_SPAN_SEMITONES);
    const sig = oneHand.join(",");
    if (seen.has(sig) || oneHand.length === 0) return;
    seen.add(sig);
    voicings.push({
      frets: [],
      fingers: [],
      baseFret: 1,
      barres: [],
      midiNotes: oneHand,
      label,
      difficulty,
      shapeFamily: "piano",
      positionIndex: voicings.length,
      source: "piano_inversion",
    });
  };

  // ============================================================================
  // 1. Slash chord mode (`chord.bass !== undefined && chord.bass !== chord.root`)
  // ============================================================================
  if (chord.bass !== undefined && chord.bass !== chord.root) {
    const bassPc = chord.bass;
    const chordPcsAsc = [...orderedUniqueIntervals]
      .sort((a, b) => a - b)
      .map((iv) => (((chord.root + iv) % 12) as PitchClass));

    const bassIdxInChord = chordPcsAsc.indexOf(bassPc);
    const registerAnchors = getRegisterAnchors(bassPc);

    if (bassIdxInChord >= 0) {
      // Case A: Bass note IS part of the chord -> pick the exact inversion with bass at the bottom (NO duplicate bass!)
      const invLabel = INVERSION_LABELS[bassIdxInChord] ?? `Обернення ${bassIdxInChord}`;
      for (let rIdx = 0; rIdx < registerAnchors.length; rIdx++) {
        const bassMidi = registerAnchors[rIdx];
        const notes: number[] = [bassMidi];
        for (const pc of chordPcsAsc) {
          if (pc === bassPc) continue;
          const delta = (pc - bassPc + 12) % 12;
          notes.push(bassMidi + delta);
        }
        notes.sort((a, b) => a - b);
        pushUnique(notes, invLabel, rIdx === 0 ? "open" : "easy");
      }
    } else {
      // Case B: Bass note is NOT in the chord ->
      // cap upper chord to <= 4 notes (so bass + upper <= 5 notes total),
      // pick inversion whose first note is closest strictly above bass, and prepend bass!
      const upperIntervals = orderedUniqueIntervals.slice(0, 4);
      const upperPcs = upperIntervals.map((iv) => (((chord.root + iv) % 12) as PitchClass));

      // Closest chord tone strictly above bassPc
      let firstPc = upperPcs[0];
      let minUpDist = 12;
      for (const pc of upperPcs) {
        const d = (pc - bassPc + 12) % 12;
        if (d > 0 && d < minUpDist) {
          minUpDist = d;
          firstPc = pc;
        }
      }

      const bassLabel = `Бас ${chord.bassName ?? ""}`.trim();
      for (let rIdx = 0; rIdx < registerAnchors.length; rIdx++) {
        const bassMidi = registerAnchors[rIdx];
        const firstMidi = bassMidi + minUpDist;
        const notes: number[] = [bassMidi, firstMidi];
        for (const pc of upperPcs) {
          if (pc === firstPc) continue;
          const deltaFromFirst = (pc - firstPc + 12) % 12;
          notes.push(firstMidi + deltaFromFirst);
        }
        notes.sort((a, b) => a - b);
        pushUnique(notes, bassLabel, rIdx === 0 ? "open" : "easy");
      }
    }

    if (voicings.length > 0) {
      return voicings;
    }
  }

  // ============================================================================
  // 2. Standard (non-slash) chords: root position + all inversions, <= 9th span
  // ============================================================================
  const sortedCloseIntervals = [...orderedUniqueIntervals].sort((a, b) => a - b);

  // For true 9th chords (9, m9, maj9, 7b9, 9sus4), stack the 9th cleanly at +13/+14 in root position
  // (exact 1-hand 9th) rather than crunching root-2nd-3rd, while enforceOneHandPianoSpan keeps <= 14!
  const rootPosOffsets: number[] = sortedCloseIntervals.map((iv) => {
    if (
      TERTIAN_NINTH_QUALITIES.has(chord.qualityKey) &&
      (iv === 1 || iv === 2) &&
      sortedCloseIntervals.length >= 4
    ) {
      return iv + 12;
    }
    return iv;
  }).sort((a, b) => a - b);

  for (let inv = 0; inv < sortedCloseIntervals.length; inv++) {
    const label = INVERSION_LABELS[inv] ?? `Обернення ${inv}`;
    const diff: "open" | "easy" | "jazz" = inv === 0 ? "open" : inv <= 2 ? "easy" : "jazz";

    const invBottomIv = sortedCloseIntervals[inv];
    const invBottomPc = (((chord.root + invBottomIv) % 12) as PitchClass);
    const anchors = getRegisterAnchors(invBottomPc);

    for (let rIdx = 0; rIdx < anchors.length; rIdx++) {
      const bottomMidi = anchors[rIdx];
      let notes: number[];
      if (inv === 0) {
        notes = rootPosOffsets.map((off) => bottomMidi + off);
      } else {
        notes = [bottomMidi];
        for (const iv of sortedCloseIntervals) {
          if (iv === invBottomIv) continue;
          const delta = (iv - invBottomIv + 12) % 12;
          notes.push(bottomMidi + delta);
        }
        notes.sort((a, b) => a - b);
      }
      pushUnique(notes, label, diff);
    }
  }

  return voicings;
}
