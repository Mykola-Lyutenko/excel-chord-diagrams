import type {
  ActiveInstrumentConfig,
  CellNotationMarks,
  ChordDiagramItem,
  RenderConfig,
} from "../types";
import { DEFAULT_INSTRUMENT_CONFIG } from "../voicings/instruments";

/**
 * Deterministic cache key for a rendered cell diagram (single chord, progression strip,
 * or standalone musical notation mark) combined with render configuration and instrument/tuning.
 */
export function buildRenderCacheKey(
  items: ChordDiagramItem[],
  config: RenderConfig,
  instrument: ActiveInstrumentConfig = DEFAULT_INSTRUMENT_CONFIG,
  marks?: CellNotationMarks,
  reserveHeaderSpace = false
): string {
  const instSig = `${instrument.instrumentId}:${instrument.tuningMidi.join(",")}`;
  const itemsSig = items
    .map((it) => {
      const shapeSig =
        it.voicing.frets.length > 0
          ? `${it.voicing.frets.join(",")}|${it.voicing.fingers.join(",")}|${it.voicing.usesThumb ? 1 : 0}|${it.voicing.baseFret}`
          : `piano:${(it.voicing.midiNotes ?? []).join(",")}`;
      return `${it.chord.displayName}|${it.chord.root}|${shapeSig}|${it.barBefore ? 1 : 0}|${it.repeatBefore ?? ""}`;
    })
    .join(";");
  const marksSig = marks ? JSON.stringify(marks) : "";
  const cfgSig = [
    config.theme,
    config.dprScale,
    config.showFingers ? 1 : 0,
    config.showNoteNames ? 1 : 0,
    config.highlightRoot ? 1 : 0,
    config.leftHanded ? 1 : 0,
    config.visibleFrets,
    config.maxChordsPerRow,
    config.showBarDividers ? 1 : 0,
    config.showTuningLabels,
    reserveHeaderSpace ? 1 : 0,
  ].join(":");
  return `${instSig}::${cfgSig}::${marksSig}::${itemsSig}`;
}

/**
 * Simple O(1) Least-Recently-Used cache backed by JS Map insertion order.
 */
export class LruCache<K, V> {
  private readonly store = new Map<K, V>();
  private readonly maxEntries: number;
  private hits = 0;
  private misses = 0;

  constructor(maxEntries = 300) {
    if (maxEntries < 1) {
      throw new Error("maxEntries must be >= 1");
    }
    this.maxEntries = maxEntries;
  }

  get(key: K): V | undefined {
    const val = this.store.get(key);
    if (val === undefined) {
      this.misses++;
      return undefined;
    }
    this.store.delete(key);
    this.store.set(key, val);
    this.hits++;
    return val;
  }

  set(key: K, value: V): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, value);
  }

  has(key: K): boolean {
    return this.store.has(key);
  }

  get size(): number {
    return this.store.size;
  }

  get stats(): { hits: number; misses: number; size: number; maxEntries: number } {
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.store.size,
      maxEntries: this.maxEntries,
    };
  }

  clear(): void {
    this.store.clear();
    this.hits = 0;
    this.misses = 0;
  }
}
