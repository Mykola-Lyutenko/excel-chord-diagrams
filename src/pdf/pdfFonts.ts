import type { jsPDF } from "jspdf";

export const PDF_FONT_FAMILY = "LiberationSans";

export type PdfFontStyle = "normal" | "bold" | "italic" | "bolditalic";

export interface PdfFontBundle {
  normal: string;
  bold: string;
  italic: string;
  bolditalic: string;
}

const FONT_FILES: Record<PdfFontStyle, string> = {
  normal: "LiberationSans-Regular.ttf",
  bold: "LiberationSans-Bold.ttf",
  italic: "LiberationSans-Italic.ttf",
  bolditalic: "LiberationSans-BoldItalic.ttf",
};

let cachedBundlePromise: Promise<PdfFontBundle> | null = null;

function bytesToBase64(bytes: Uint8Array): string {
  // Fast chunked conversion that works in both WebView2/Browser and Node
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
  }
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(""));
}

const PDF_FONTS_CACHE_NAME = "xcd-pdf-fonts-v1";

async function fetchFontAsBase64(url: string): Promise<string> {
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(PDF_FONTS_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        const buf = await cached.arrayBuffer();
        return bytesToBase64(new Uint8Array(buf));
      }
      const resp = await fetch(url);
      if (!resp.ok) {
        throw new Error(`Не вдалося завантажити PDF-шрифт ${url} (HTTP ${resp.status})`);
      }
      void cache.put(url, resp.clone()).catch(() => undefined);
      const buf = await resp.arrayBuffer();
      return bytesToBase64(new Uint8Array(buf));
    } catch {
      // Fall through to direct fetch if Cache API is blocked in sandboxed WebView
    }
  }
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Не вдалося завантажити PDF-шрифт ${url} (HTTP ${resp.status})`);
  }
  const buf = await resp.arrayBuffer();
  return bytesToBase64(new Uint8Array(buf));
}

function getDefaultFontsBaseUrl(): string {
  const base =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  return `${base.replace(/\/+$/, "")}/fonts`;
}

/**
 * Lazy-loads the 4 SIL OFL Liberation Sans TrueType fonts (full Ukrainian Cyrillic + Latin + musical symbols)
 * from `<BASE_URL>/fonts/` and caches them in memory for all subsequent PDF exports.
 */
export async function loadBrowserPdfFonts(
  baseUrl = getDefaultFontsBaseUrl()
): Promise<PdfFontBundle> {
  if (!cachedBundlePromise) {
    const prefix = baseUrl.replace(/\/+$/, "");
    cachedBundlePromise = Promise.all([
      fetchFontAsBase64(`${prefix}/${FONT_FILES.normal}`),
      fetchFontAsBase64(`${prefix}/${FONT_FILES.bold}`),
      fetchFontAsBase64(`${prefix}/${FONT_FILES.italic}`),
      fetchFontAsBase64(`${prefix}/${FONT_FILES.bolditalic}`),
    ])
      .then(([normal, bold, italic, bolditalic]) => ({
        normal,
        bold,
        italic,
        bolditalic,
      }))
      .catch((err) => {
        cachedBundlePromise = null;
        throw err;
      });
  }
  return cachedBundlePromise;
}

/**
 * Registers all 4 Liberation Sans Unicode TTF variants into a jsPDF document instance.
 */
export function registerPdfFonts(doc: jsPDF, bundle: PdfFontBundle): void {
  const styles: PdfFontStyle[] = ["normal", "bold", "italic", "bolditalic"];
  for (const style of styles) {
    const fileName = FONT_FILES[style];
    doc.addFileToVFS(fileName, bundle[style]);
    doc.addFont(fileName, PDF_FONT_FAMILY, style);
  }
  doc.setFont(PDF_FONT_FAMILY, "normal");
}
