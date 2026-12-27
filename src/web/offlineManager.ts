import { SAMPLE_BANK_CATALOG, resolveSampleAssetUrl } from "../audio/engine/sampleCatalog";

export const AUDIO_SAMPLES_CACHE_NAME = "xcd-audio-samples-v1";
export const PDF_FONTS_CACHE_NAME = "xcd-pdf-fonts-v1";

const PDF_FONT_FILES = [
  "LiberationSans-Regular.ttf",
  "LiberationSans-Bold.ttf",
  "LiberationSans-Italic.ttf",
  "LiberationSans-BoldItalic.ttf",
];

export interface OfflineCacheProgress {
  loaded: number;
  total: number;
  phase: "fonts" | "samples" | "done";
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function getBaseUrl(): string {
  const raw =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  return raw.endsWith("/") ? raw : `${raw}/`;
}

export function isRunningAsInstalledPwa(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as unknown as { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
    nav.standalone === true
  );
}

export function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && (navigator.maxTouchPoints ?? 0) > 1);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isSafari;
}

/**
 * Registers the PWA Service Worker strictly for the standalone Web/PWA entry (`index.html`).
 * Never registered inside `taskpane.html` or `pdf-studio.html` so Office WebView2 add-ins remain untouched.
 */
export async function registerPwaServiceWorker(
  onUpdateReady?: (applyUpdate: () => void) => void
): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  const isDev = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  if (isDev) return null;

  const swUrl = `${getBaseUrl()}sw.js`;

  try {
    const reg = await navigator.serviceWorker.register(swUrl, {
      scope: getBaseUrl(),
    });

    const wireInstalling = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          onUpdateReady?.(() => {
            worker.postMessage({ type: "SKIP_WAITING" });
          });
        }
      });
    };

    if (reg.waiting && navigator.serviceWorker.controller) {
      onUpdateReady?.(() => {
        reg.waiting?.postMessage({ type: "SKIP_WAITING" });
      });
    }

    reg.addEventListener("updatefound", () => {
      wireInstalling(reg.installing);
    });

    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });

    return reg;
  } catch {
    return null;
  }
}

/**
 * Checks how many audio sample files & PDF fonts are already cached locally for offline playback/export.
 */
export async function inspectOfflineCacheStatus(): Promise<{
  supported: boolean;
  cachedFonts: number;
  totalFonts: number;
  cachedSampleEntries: number;
}> {
  if (typeof caches === "undefined") {
    return {
      supported: false,
      cachedFonts: 0,
      totalFonts: PDF_FONT_FILES.length,
      cachedSampleEntries: 0,
    };
  }
  try {
    const [fontCache, sampleCache] = await Promise.all([
      caches.open(PDF_FONTS_CACHE_NAME),
      caches.open(AUDIO_SAMPLES_CACHE_NAME),
    ]);
    const [fontKeys, sampleKeys] = await Promise.all([fontCache.keys(), sampleCache.keys()]);
    return {
      supported: true,
      cachedFonts: fontKeys.length,
      totalFonts: PDF_FONT_FILES.length,
      cachedSampleEntries: sampleKeys.length,
    };
  } catch {
    return {
      supported: false,
      cachedFonts: 0,
      totalFonts: PDF_FONT_FILES.length,
      cachedSampleEntries: 0,
    };
  }
}

/**
 * Pre-downloads all 4 Liberation Sans TrueType PDF fonts + all 10 studio 48 kHz audio sample banks
 * into browser Cache API so the PWA works 100% offline (stage/rehearsal ready!).
 */
export async function prefetchAllOfflineAssets(
  onProgress?: (p: OfflineCacheProgress) => void
): Promise<{ cachedCount: number; failedCount: number }> {
  if (typeof caches === "undefined") {
    throw new Error("Cache API недоступний у цьому браузері.");
  }

  const base = getBaseUrl();
  const fontUrls = PDF_FONT_FILES.map((f) => new URL(`${base}fonts/${f}`, window.location.origin).href);

  // Discover all sample files from each bank's manifest.json
  const bankIds: string[] = [...SAMPLE_BANK_CATALOG.map((b) => b.id), "perc-chuck"];
  const sampleUrls: string[] = [];
  const sampleCache = await caches.open(AUDIO_SAMPLES_CACHE_NAME);
  const fontCache = await caches.open(PDF_FONTS_CACHE_NAME);

  for (const bankId of bankIds) {
    const manifestUrl = resolveSampleAssetUrl(bankId, "manifest.json");
    sampleUrls.push(manifestUrl);
    try {
      let resp = await sampleCache.match(manifestUrl);
      if (!resp) {
        resp = await fetch(manifestUrl);
        if (resp.ok) {
          await sampleCache.put(manifestUrl, resp.clone());
        }
      }
      if (resp && resp.ok) {
        const json = (await resp.json()) as { samples?: Array<{ file: string }> };
        const files = Array.from(new Set((json.samples ?? []).map((s) => s.file)));
        for (const f of files) {
          sampleUrls.push(resolveSampleAssetUrl(bankId, f));
        }
      }
    } catch {
      // Skip unreachable bank
    }
  }

  const total = fontUrls.length + sampleUrls.length;
  let loaded = 0;
  let failedCount = 0;

  // 1. Cache PDF Fonts
  onProgress?.({ loaded, total, phase: "fonts" });
  for (const url of fontUrls) {
    try {
      const existing = await fontCache.match(url);
      if (!existing) {
        const res = await fetch(url);
        if (res.ok) await fontCache.put(url, res.clone());
        else failedCount++;
      }
    } catch {
      failedCount++;
    }
    loaded++;
    onProgress?.({ loaded, total, phase: "fonts" });
  }

  // 2. Cache Audio Samples (concurrency pool of 6)
  onProgress?.({ loaded, total, phase: "samples" });
  const queue = [...sampleUrls];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length > 0) {
      const url = queue.shift();
      if (!url) continue;
      try {
        const existing = await sampleCache.match(url);
        if (!existing) {
          const res = await fetch(url);
          if (res.ok) await sampleCache.put(url, res.clone());
          else failedCount++;
        }
      } catch {
        failedCount++;
      }
      loaded++;
      onProgress?.({ loaded, total, phase: "samples" });
    }
  });
  await Promise.all(workers);

  onProgress?.({ loaded: total, total, phase: "done" });
  return { cachedCount: total - failedCount, failedCount };
}
