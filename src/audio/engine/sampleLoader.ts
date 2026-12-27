import type { SampleBankId } from "../types";
import {
  resolveSampleAssetUrl,
  type SampleBankManifest,
  type SampleEntry,
} from "./sampleCatalog";

const CACHE_NAME = "xcd-audio-samples-v1";

export interface LoadedSampleBank {
  id: SampleBankId | "perc-chuck";
  manifest: SampleBankManifest;
  /** Decoded AudioBuffers keyed by `entry.file` */
  buffers: Map<string, AudioBuffer>;
}

export interface SampleLoadProgress {
  bankId: SampleBankId | "perc-chuck";
  loadedFiles: number;
  totalFiles: number;
}

interface RawBankCacheEntry {
  manifest: SampleBankManifest;
  rawFiles: Map<string, ArrayBuffer>;
}

async function fetchWithPersistentCache(url: string): Promise<ArrayBuffer> {
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        return await cached.arrayBuffer();
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      void cache.put(url, res.clone()).catch(() => undefined);
      return await res.arrayBuffer();
    } catch {
      // Fall through to direct fetch when Cache API is blocked in sandboxed WebView
    }
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
  return await res.arrayBuffer();
}

async function fetchJsonWithPersistentCache<T>(url: string): Promise<T> {
  const buf = await fetchWithPersistentCache(url);
  const text = new TextDecoder().decode(buf);
  return JSON.parse(text) as T;
}

async function runConcurrencyPool<T>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  const queue = [...items];
  const tasks = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      if (item !== undefined) {
        await worker(item);
      }
    }
  });
  await Promise.all(tasks);
}

/**
 * Lazy-loads studio MP3 sample banks, persists raw bytes in browser Cache API for offline reuse,
 * and decodes `AudioBuffer`s cleanly for any target `BaseAudioContext` (live `AudioContext`
 * or export `OfflineAudioContext` at any sample rate 22.05..96 kHz).
 */
export class SampleBankLoader {
  private readonly rawBanks = new Map<string, RawBankCacheEntry>();
  private readonly inflightRaw = new Map<string, Promise<RawBankCacheEntry>>();
  private readonly decodedByContext = new WeakMap<
    BaseAudioContext,
    Map<string, LoadedSampleBank>
  >();
  /** Lightweight 1-frame OfflineAudioContext decoder + decoded cache keyed by sample rate (for instant repeat exports) */
  private readonly decodeCtxByRate = new Map<number, BaseAudioContext>();
  private readonly decodedByRate = new Map<number, Map<string, LoadedSampleBank>>();

  async loadRawBank(
    bankId: SampleBankId | "perc-chuck",
    onProgress?: (p: SampleLoadProgress) => void
  ): Promise<RawBankCacheEntry> {
    const existing = this.rawBanks.get(bankId);
    if (existing) return existing;

    const inflight = this.inflightRaw.get(bankId);
    if (inflight) return inflight;

    const promise = (async (): Promise<RawBankCacheEntry> => {
      const manifestUrl = resolveSampleAssetUrl(bankId, "manifest.json");
      const manifest = await fetchJsonWithPersistentCache<SampleBankManifest>(manifestUrl);
      const uniqueFiles = Array.from(new Set(manifest.samples.map((s) => s.file)));
      const rawFiles = new Map<string, ArrayBuffer>();
      let loaded = 0;

      onProgress?.({ bankId, loadedFiles: 0, totalFiles: uniqueFiles.length });

      await runConcurrencyPool(uniqueFiles, 6, async (file) => {
        const url = resolveSampleAssetUrl(bankId, file);
        const bytes = await fetchWithPersistentCache(url);
        rawFiles.set(file, bytes);
        loaded++;
        onProgress?.({ bankId, loadedFiles: loaded, totalFiles: uniqueFiles.length });
      });

      const entry: RawBankCacheEntry = { manifest, rawFiles };
      this.rawBanks.set(bankId, entry);
      return entry;
    })();

    this.inflightRaw.set(bankId, promise);
    try {
      return await promise;
    } finally {
      this.inflightRaw.delete(bankId);
    }
  }

  /**
   * Loads & decodes the requested sample banks into `ctx`.
   * Gracefully skips any bank that fails to fetch (offline before first cache) so fallback synth can cover it.
   */
  async loadBanksForContext(
    ctx: BaseAudioContext,
    bankIds: Array<SampleBankId | "perc-chuck">,
    onProgress?: (p: SampleLoadProgress) => void
  ): Promise<Map<string, LoadedSampleBank>> {
    let ctxMap = this.decodedByContext.get(ctx);
    if (!ctxMap) {
      ctxMap = new Map();
      this.decodedByContext.set(ctx, ctxMap);
    }

    const uniqueIds = Array.from(new Set(bankIds));
    const result = new Map<string, LoadedSampleBank>();

    for (const bankId of uniqueIds) {
      const cachedDecoded = ctxMap.get(bankId);
      if (cachedDecoded) {
        result.set(bankId, cachedDecoded);
        continue;
      }

      try {
        const raw = await this.loadRawBank(bankId, onProgress);
        const buffers = new Map<string, AudioBuffer>();
        const entries = Array.from(raw.rawFiles.entries());

        await runConcurrencyPool(entries, 6, async ([file, arrayBuf]) => {
          // Always pass a sliced copy because `decodeAudioData` detaches the ArrayBuffer!
          const copy = arrayBuf.slice(0);
          const decoded = await ctx.decodeAudioData(copy);
          buffers.set(file, decoded);
        });

        const loadedBank: LoadedSampleBank = {
          id: bankId,
          manifest: raw.manifest,
          buffers,
        };
        ctxMap.set(bankId, loadedBank);
        result.set(bankId, loadedBank);
      } catch {
        // Offline or network error -> omit bank so WebAudioSampler seamlessly falls back to local synth
      }
    }

    return result;
  }

  /**
   * Loads & decodes the requested sample banks at `sampleRate` using a cached 1-frame
   * `OfflineAudioContext` decoder, reusing decoded `AudioBuffer`s across repeated exports.
   * Returns an empty map gracefully when `OfflineAudioContext` is unavailable (e.g. headless Node tests).
   */
  async loadBanksForSampleRate(
    sampleRate: number,
    bankIds: Array<SampleBankId | "perc-chuck">,
    onProgress?: (p: SampleLoadProgress) => void
  ): Promise<Map<string, LoadedSampleBank>> {
    const OfflineCtxCtor =
      typeof window !== "undefined"
        ? (window.OfflineAudioContext ||
            (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
              .webkitOfflineAudioContext)
        : undefined;

    if (!OfflineCtxCtor) {
      return new Map();
    }

    let rateCache = this.decodedByRate.get(sampleRate);
    if (!rateCache) {
      rateCache = new Map();
      this.decodedByRate.set(sampleRate, rateCache);
    }

    let decodeCtx = this.decodeCtxByRate.get(sampleRate);
    if (!decodeCtx) {
      decodeCtx = new OfflineCtxCtor(2, 1, sampleRate);
      this.decodeCtxByRate.set(sampleRate, decodeCtx);
    }

    const uniqueIds = Array.from(new Set(bankIds));
    const result = new Map<string, LoadedSampleBank>();

    for (const bankId of uniqueIds) {
      const cached = rateCache.get(bankId);
      if (cached) {
        result.set(bankId, cached);
        continue;
      }

      try {
        const raw = await this.loadRawBank(bankId, onProgress);
        const buffers = new Map<string, AudioBuffer>();
        const entries = Array.from(raw.rawFiles.entries());

        await runConcurrencyPool(entries, 6, async ([file, arrayBuf]) => {
          const copy = arrayBuf.slice(0);
          const decoded = await decodeCtx!.decodeAudioData(copy);
          buffers.set(file, decoded);
        });

        const loadedBank: LoadedSampleBank = {
          id: bankId,
          manifest: raw.manifest,
          buffers,
        };
        rateCache.set(bankId, loadedBank);
        result.set(bankId, loadedBank);
      } catch {
        // Offline or decode failure -> omit bank so renderer falls back to local synth cleanly
      }
    }

    return result;
  }

  hasCachedBank(bankId: SampleBankId | "perc-chuck"): boolean {
    return this.rawBanks.has(bankId);
  }
}

export interface PickedSample {
  entry: SampleEntry;
  playbackRate: number;
}

/**
 * Selects the best velocity layer & closest MIDI pitch sample from a bank manifest,
 * computing exact `playbackRate = 2^((targetMidi - sampleMidi) / 12)`.
 */
export function pickSampleForNote(
  manifest: SampleBankManifest,
  midi: number,
  velocity: number,
  preferredLayer?: string
): PickedSample | null {
  if (!manifest.samples || manifest.samples.length === 0) return null;

  let pool: SampleEntry[];
  if (preferredLayer) {
    const exact = manifest.samples.filter((s) => s.layer === preferredLayer);
    pool = exact.length > 0 ? exact : manifest.samples;
  } else {
    const velMatches = manifest.samples.filter(
      (s) => velocity >= s.minVel && velocity <= s.maxVel
    );
    pool = velMatches.length > 0 ? velMatches : manifest.samples;
  }

  let best = pool[0];
  let bestDist = Math.abs(best.midi - midi);
  for (let i = 1; i < pool.length; i++) {
    const d = Math.abs(pool[i].midi - midi);
    if (d < bestDist) {
      bestDist = d;
      best = pool[i];
    }
  }

  const playbackRate = Math.pow(2, (midi - best.midi) / 12);
  return { entry: best, playbackRate };
}
