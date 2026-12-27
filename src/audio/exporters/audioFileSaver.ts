import type { AudioExportFormat } from "../types";

export type AudioSaveOutcome = "saved_picker" | "downloaded" | "cancelled";

interface SavePickerAccept {
  description: string;
  accept: Record<string, string[]>;
}

export interface WritableFileHandleLike {
  name?: string;
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

interface WindowWithSavePicker {
  showSaveFilePicker?: (opts: {
    suggestedName: string;
    types?: SavePickerAccept[];
  }) => Promise<WritableFileHandleLike>;
}

const FORMAT_META: Record<
  AudioExportFormat,
  { mime: string; ext: string; desc: string }
> = {
  wav: { mime: "audio/wav", ext: ".wav", desc: "WAV Audio (Lossless PCM)" },
  mp3: { mime: "audio/mpeg", ext: ".mp3", desc: "MP3 Audio" },
  midi: { mime: "audio/midi", ext: ".mid", desc: "Standard MIDI File" },
};

const SPREADSHEET_EXT_RE = /\.(?:xlsx|xlsm|xlsb|xls|xltx|xltm|ods|csv)$/i;
const GENERIC_FIRST_SHEET_RE =
  /^(?:Sheet|Аркуш|Лист|Hoja|Feuil|Feuille|Tabelle|Foglio|Planilha|Blad|Arkusz|List|Sayfa|Φύλλο)\s*1$/i;

export function getAudioFormatExtension(format: AudioExportFormat): string {
  return FORMAT_META[format].ext;
}

/**
 * Extracts a clean workbook stem (without `.xlsx`/`.xlsm`/etc.) from Office.js
 * `workbook.name` and/or `Office.context.document.url` (supporting Windows paths & URLs).
 */
export function extractWorkbookBaseName(
  workbookName?: string | null,
  documentUrl?: string | null
): string {
  let raw = (workbookName ?? "").trim();

  if (!raw && documentUrl) {
    const withoutQuery = documentUrl.split(/[?#]/)[0].trim();
    const parts = withoutQuery.split(/[\\/]+/).filter(Boolean);
    const last = parts[parts.length - 1] ?? "";
    try {
      raw = decodeURIComponent(last).trim();
    } catch {
      raw = last.trim();
    }
  }

  if (!raw) return "";
  return raw.replace(SPREADSHEET_EXT_RE, "").trim();
}

/**
 * Builds the default automatic export stem combining Excel workbook name and sheet name.
 * - Single-sheet workbook with a generic first-sheet name (`Аркуш1`, `Sheet1`, `Лист1`, ...)
 *   -> clean workbook name (`Above All акорди`).
 * - Multi-sheet workbook or custom sheet name (`Приспів`, `Гітара`)
 *   -> `Above All акорди - Приспів`.
 */
export function buildDefaultAudioBaseName(
  workbookBaseName: string,
  sheetName?: string,
  sheetCount = 1
): string {
  const wb = workbookBaseName.trim();
  const sh = (sheetName ?? "").trim();

  if (wb && sh) {
    if (wb.toLowerCase() === sh.toLowerCase()) {
      return wb;
    }
    if (sheetCount <= 1 && GENERIC_FIRST_SHEET_RE.test(sh)) {
      return wb;
    }
    return `${wb} - ${sh}`;
  }
  return wb || sh || "chords";
}

export function sanitizeAudioFileName(baseName: string, format: AudioExportFormat): string {
  const meta = FORMAT_META[format];
  const withoutAudioExt = baseName
    .trim()
    .replace(/\.(?:wav|mp3|mid|midi)$/i, "");
  const cleaned = withoutAudioExt
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s.]+|[\s.]+$/g, "")
    .slice(0, 120)
    .replace(/[\s.]+$/, "");
  const stem = cleaned || "chords";
  return stem.toLowerCase().endsWith(meta.ext) ? stem : `${stem}${meta.ext}`;
}

export type PromptSaveHandleResult =
  | { status: "picked"; handle: WritableFileHandleLike; fileName: string }
  | { status: "cancelled"; fileName: string }
  | { status: "unsupported"; fileName: string };

/**
 * Opens the native OS "Save As" dialog (`window.showSaveFilePicker`) IMMEDIATELY on button click
 * while transient user activation is still fresh, before rendering/encoding starts.
 * Letting the user pick filename & folder upfront prevents 5-second gesture expiration in WebView2/Chromium
 * and allows instant cancellation without wasting rendering time.
 */
export async function promptAudioSaveHandle(
  suggestedBaseName: string,
  format: AudioExportFormat
): Promise<PromptSaveHandleResult> {
  const meta = FORMAT_META[format];
  const fileName = sanitizeAudioFileName(suggestedBaseName, format);
  const win = typeof window !== "undefined" ? (window as unknown as WindowWithSavePicker) : null;

  if (!win?.showSaveFilePicker) {
    return { status: "unsupported", fileName };
  }

  try {
    const handle = await win.showSaveFilePicker({
      suggestedName: fileName,
      types: [
        {
          description: meta.desc,
          accept: { [meta.mime]: [meta.ext] },
        },
      ],
    });
    const chosenName =
      typeof handle.name === "string" && handle.name.trim()
        ? handle.name.trim()
        : fileName;
    return { status: "picked", handle, fileName: chosenName };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { status: "cancelled", fileName };
    }
    // Host sandbox / WebView policy rejected showSaveFilePicker -> caller will fall back to `<a download>`
    return { status: "unsupported", fileName };
  }
}

/**
 * Writes rendered audio bytes either to a previously acquired `FileSystemFileHandle`
 * (chosen via native Save As dialog) or via standard Blob `<a download>` fallback.
 */
export async function writeAudioToHandleOrDownload(
  bytes: Uint8Array,
  preselectedHandle: WritableFileHandleLike | null,
  fallbackBaseName: string,
  format: AudioExportFormat
): Promise<{ outcome: AudioSaveOutcome; fileName: string }> {
  const meta = FORMAT_META[format];
  const fallbackName = sanitizeAudioFileName(fallbackBaseName, format);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: meta.mime });

  if (preselectedHandle) {
    const writable = await preselectedHandle.createWritable();
    await writable.write(blob);
    await writable.close();
    const chosenName =
      typeof preselectedHandle.name === "string" && preselectedHandle.name.trim()
        ? preselectedHandle.name.trim()
        : fallbackName;
    return { outcome: "saved_picker", fileName: chosenName };
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fallbackName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 4000);

  return { outcome: "downloaded", fileName: fallbackName };
}

/**
 * Convenience one-shot saver: prompts Save As when available and writes immediately.
 */
export async function saveAudioBytesToDisk(
  bytes: Uint8Array,
  suggestedBaseName: string,
  format: AudioExportFormat
): Promise<{ outcome: AudioSaveOutcome; fileName: string }> {
  const pick = await promptAudioSaveHandle(suggestedBaseName, format);
  if (pick.status === "cancelled") {
    return { outcome: "cancelled", fileName: pick.fileName };
  }
  return writeAudioToHandleOrDownload(
    bytes,
    pick.status === "picked" ? pick.handle : null,
    suggestedBaseName,
    format
  );
}
