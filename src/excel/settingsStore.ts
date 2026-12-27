import type {
  ActiveInstrumentConfig,
  NotationSystem,
  RenderConfig,
} from "../chords/types";
import {
  DEFAULT_AUDIO_PLAYBACK_SETTINGS,
  sanitizeAudioPlaybackSettings,
  sanitizeMeasureOverride,
  type AudioPlaybackSettings,
  type MeasurePlaybackOverride,
} from "../audio/types";
import { DEFAULT_RENDER_CONFIG } from "../chords/types";
import {
  DEFAULT_INSTRUMENT_CONFIG,
  detectTuningId,
  getDefaultInstrumentConfig,
  INSTRUMENT_PROFILES,
} from "../chords/voicings/instruments";
import {
  DEFAULT_PDF_EXPORT_OPTIONS,
  DEFAULT_PDF_MARGINS,
  type PdfExportOptions,
} from "../pdf/vectorPdfExporter";
import { DEFAULT_PAPER_SIZE_SPEC } from "../pdf/paperFormats";
import {
  DEFAULT_LANGUAGE_CONFIG,
  type LanguageConfig,
} from "../i18n/languages";

export type OutputModePreference =
  | "auto"
  | "local_image"
  | "ooxml_tunnel"
  | "xml_svg"
  | "shape_image";

export interface PluginSettings {
  instrument: ActiveInstrumentConfig;
  notation: NotationSystem;
  renderConfig: RenderConfig;
  optimizeProgression: boolean;
  /** Optimize chord transitions across the entire selected range in the active UI reading order */
  optimizeAcrossCells: boolean;
  /** Allow thumb (`0`) on the 6th string for ergonomic 6-string guitar voicings (e.g. D/F#) */
  useThumbOnSixthString: boolean;
  /** Optional explicit reading order override for Viterbi cell traversal ("ltr" | "rtl"); defaults to active UI language direction */
  readingDirection?: "ltr" | "rtl";
  loopWeight: number;
  autoResizeCells: boolean;
  targetRowHeightPt: number;
  preferFlatsOnTranspose: boolean;
  outputMode: OutputModePreference;
  pdfOptions: PdfExportOptions;
  audio: AudioPlaybackSettings;
  language: LanguageConfig;
  autoUpdate: boolean;
}

export const DEFAULT_PLUGIN_SETTINGS: PluginSettings = {
  instrument: {
    ...DEFAULT_INSTRUMENT_CONFIG,
    tuningMidi: [...DEFAULT_INSTRUMENT_CONFIG.tuningMidi],
  },
  notation: "intl",
  renderConfig: { ...DEFAULT_RENDER_CONFIG },
  optimizeProgression: true,
  optimizeAcrossCells: true,
  useThumbOnSixthString: true,
  loopWeight: 0.25,
  autoResizeCells: true,
  targetRowHeightPt: 78,
  preferFlatsOnTranspose: false,
  outputMode: "auto",
  pdfOptions: { ...DEFAULT_PDF_EXPORT_OPTIONS },
  audio: sanitizeAudioPlaybackSettings(DEFAULT_AUDIO_PLAYBACK_SETTINGS),
  language: { ...DEFAULT_LANGUAGE_CONFIG },
  autoUpdate: true,
};

const STORAGE_KEY = "excel-chord-diagrams:settings:v1";
const WORKBOOK_SETTING_KEY = "xcd_settings_v1";
const AUDIO_OVERRIDES_STORAGE_KEY = "excel-chord-diagrams:audio-overrides:v1";
const AUDIO_OVERRIDES_WORKBOOK_KEY = "xcd_audio_overrides_v1";

function sanitizeInstrument(
  raw: Partial<ActiveInstrumentConfig> | undefined
): ActiveInstrumentConfig {
  if (!raw || !raw.instrumentId || !(raw.instrumentId in INSTRUMENT_PROFILES)) {
    return {
      ...DEFAULT_INSTRUMENT_CONFIG,
      tuningMidi: [...DEFAULT_INSTRUMENT_CONFIG.tuningMidi],
    };
  }
  const def = getDefaultInstrumentConfig(raw.instrumentId);
  const profile = INSTRUMENT_PROFILES[raw.instrumentId];
  if (profile.kind === "piano") {
    return def;
  }
  const midi =
    Array.isArray(raw.tuningMidi) && raw.tuningMidi.length === profile.stringCount
      ? raw.tuningMidi.map((n) => Number(n))
      : [...def.tuningMidi];
  return {
    instrumentId: raw.instrumentId,
    tuningId: detectTuningId(raw.instrumentId, midi),
    tuningMidi: midi,
  };
}

function sanitizePdfOptions(raw: Partial<PdfExportOptions> | undefined): PdfExportOptions {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_PDF_EXPORT_OPTIONS,
      paper: {
        ...DEFAULT_PAPER_SIZE_SPEC,
        combined: { ...DEFAULT_PAPER_SIZE_SPEC.combined },
      },
      margins: { ...DEFAULT_PDF_MARGINS },
    };
  }
  return {
    ...DEFAULT_PDF_EXPORT_OPTIONS,
    ...raw,
    paper: {
      ...DEFAULT_PAPER_SIZE_SPEC,
      ...(raw.paper ?? {}),
      combined: {
        ...DEFAULT_PAPER_SIZE_SPEC.combined,
        ...(raw.paper?.combined ?? {}),
      },
    },
    margins: {
      ...DEFAULT_PDF_MARGINS,
      ...(raw.margins ?? {}),
    },
  };
}

function sanitizeLanguage(raw: Partial<LanguageConfig> | undefined): LanguageConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_LANGUAGE_CONFIG };
  }
  const mode = raw.mode === "os" || raw.mode === "manual" ? raw.mode : "excel";
  return {
    mode,
    manualCode: typeof raw.manualCode === "string" && raw.manualCode ? raw.manualCode : "uk",
    russianChoice: typeof raw.russianChoice === "string" ? raw.russianChoice : undefined,
  };
}

function mergeSettings(partial: Partial<PluginSettings> | null | undefined): PluginSettings {
  if (!partial || typeof partial !== "object") {
    return {
      ...DEFAULT_PLUGIN_SETTINGS,
      instrument: sanitizeInstrument(undefined),
      renderConfig: { ...DEFAULT_RENDER_CONFIG },
      pdfOptions: sanitizePdfOptions(undefined),
      audio: sanitizeAudioPlaybackSettings(undefined),
      language: sanitizeLanguage(undefined),
    };
  }
  return {
    ...DEFAULT_PLUGIN_SETTINGS,
    ...partial,
    instrument: sanitizeInstrument(partial.instrument),
    renderConfig: {
      ...DEFAULT_RENDER_CONFIG,
      ...(partial.renderConfig ?? {}),
    },
    pdfOptions: sanitizePdfOptions(partial.pdfOptions),
    audio: sanitizeAudioPlaybackSettings(partial.audio),
    language: sanitizeLanguage(partial.language),
    useThumbOnSixthString: partial.useThumbOnSixthString !== false,
    autoUpdate: partial.autoUpdate !== false,
  };
}

export function loadLocalSettings(): PluginSettings {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return mergeSettings(null);
    return mergeSettings(JSON.parse(raw) as Partial<PluginSettings>);
  } catch {
    return mergeSettings(null);
  }
}

export function saveLocalSettings(settings: PluginSettings): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / sandbox restrictions
  }
}

/**
 * Loads workbook-scoped settings if saved in the `.xlsx`, falling back to `localStorage` defaults.
 */
export async function loadEffectiveSettings(): Promise<PluginSettings> {
  const local = loadLocalSettings();
  if (typeof Excel === "undefined" || !Excel.run) {
    return local;
  }

  try {
    return await Excel.run(async (context) => {
      const setting = context.workbook.settings.getItemOrNullObject(WORKBOOK_SETTING_KEY);
      setting.load(["isNullObject", "value"]);
      await context.sync();

      if (setting.isNullObject || typeof setting.value !== "string") {
        return local;
      }
      return mergeSettings(JSON.parse(setting.value) as Partial<PluginSettings>);
    });
  } catch {
    return local;
  }
}

/**
 * Saves settings both to `localStorage` and inside the current `.xlsx` workbook (`Workbook.settings`).
 */
export async function persistSettings(settings: PluginSettings): Promise<void> {
  saveLocalSettings(settings);
  if (typeof Excel === "undefined" || !Excel.run) {
    return;
  }
  try {
    await Excel.run(async (context) => {
      context.workbook.settings.add(WORKBOOK_SETTING_KEY, JSON.stringify(settings));
      await context.sync();
    });
  } catch {
    // Non-fatal if workbook is read-only
  }
}

function sanitizeOverridesMap(raw: unknown): Record<string, MeasurePlaybackOverride> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, MeasurePlaybackOverride> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const clean = sanitizeMeasureOverride(val);
    if (clean) out[key] = clean;
  }
  return out;
}

export function loadLocalAudioOverrides(): Record<string, MeasurePlaybackOverride> {
  try {
    const raw = globalThis.localStorage?.getItem(AUDIO_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeOverridesMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

export async function loadEffectiveAudioOverrides(): Promise<
  Record<string, MeasurePlaybackOverride>
> {
  const local = loadLocalAudioOverrides();
  if (typeof Excel === "undefined" || !Excel.run) {
    return local;
  }
  try {
    return await Excel.run(async (context) => {
      const item = context.workbook.settings.getItemOrNullObject(AUDIO_OVERRIDES_WORKBOOK_KEY);
      item.load(["isNullObject", "value"]);
      await context.sync();
      if (item.isNullObject || typeof item.value !== "string") {
        return local;
      }
      return sanitizeOverridesMap(JSON.parse(item.value));
    });
  } catch {
    return local;
  }
}

export async function persistAudioOverrides(
  overrides: Record<string, MeasurePlaybackOverride>
): Promise<void> {
  try {
    globalThis.localStorage?.setItem(AUDIO_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota error
  }
  if (typeof Excel === "undefined" || !Excel.run) {
    return;
  }
  try {
    await Excel.run(async (context) => {
      context.workbook.settings.add(AUDIO_OVERRIDES_WORKBOOK_KEY, JSON.stringify(overrides));
      await context.sync();
    });
  } catch {
    // Non-fatal if workbook is read-only
  }
}
