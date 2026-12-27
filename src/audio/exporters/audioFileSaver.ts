import type { AudioExportFormat } from "../types";

export type AudioSaveOutcome = "saved_picker" | "downloaded" | "cancelled";

interface SavePickerAccept {
  description: string;
  accept: Record<string, string[]>;
}

interface WindowWithSavePicker {
  showSaveFilePicker?: (opts: {
    suggestedName: string;
    types?: SavePickerAccept[];
  }) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

const FORMAT_META: Record<
  AudioExportFormat,
  { mime: string; ext: string; desc: string }
> = {
  wav: { mime: "audio/wav", ext: ".wav", desc: "WAV Audio (Lossless PCM)" },
  mp3: { mime: "audio/mpeg", ext: ".mp3", desc: "MP3 Audio" },
  midi: { mime: "audio/midi", ext: ".mid", desc: "Standard MIDI File" },
};

export function sanitizeAudioFileName(baseName: string, format: AudioExportFormat): string {
  const meta = FORMAT_META[format];
  const cleaned = baseName
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 64);
  const stem = cleaned || "chords";
  return stem.toLowerCase().endsWith(meta.ext) ? stem : `${stem}${meta.ext}`;
}

/**
 * Saves an exported audio binary to disk using File System Access API when supported,
 * with automatic fallback to standard Blob `<a download>` (works across Excel WebView2, WKWebView & Web).
 */
export async function saveAudioBytesToDisk(
  bytes: Uint8Array,
  suggestedBaseName: string,
  format: AudioExportFormat
): Promise<{ outcome: AudioSaveOutcome; fileName: string }> {
  const meta = FORMAT_META[format];
  const fileName = sanitizeAudioFileName(suggestedBaseName, format);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: meta.mime });

  const win = typeof window !== "undefined" ? (window as unknown as WindowWithSavePicker) : null;
  if (win?.showSaveFilePicker) {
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
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { outcome: "saved_picker", fileName };
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return { outcome: "cancelled", fileName };
      }
      // Fall through to anchor download if Office sandbox blocks showSaveFilePicker
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 4000);

  return { outcome: "downloaded", fileName };
}
