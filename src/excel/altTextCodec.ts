import type {
  ActiveInstrumentConfig,
  InstrumentId,
  NotationSystem,
} from "../chords/types";
import {
  detectTuningId,
  getDefaultInstrumentConfig,
  getInstrumentProfile,
  INSTRUMENT_PROFILES,
  isStandardSixStringGuitar,
} from "../chords/voicings/instruments";

export interface AltTextMetadata {
  schemaVersion: 1;
  rawText: string;
  voicingIndices: number[];
  notation: NotationSystem;
  optimized: boolean;
  /** Map of chordIndexInCell -> manually pinned voicing index */
  pinned?: Record<number, number>;
  /** Instrument & tuning used to render this diagram (omitted when default guitar-6 standard) */
  instrument?: ActiveInstrumentConfig;
  /** True when transparent top header padding was reserved to align with volta/coda/segno in the same row */
  reserveHeaderSpace?: boolean;
  /** Whether thumb (`0`) on 6th string was enabled when choosing voicingIndices */
  useThumb?: boolean;
}

const META_LINE_RE = /^\[xcd:v1\|([^\]]+)\]$/;

/**
 * Encodes human-readable chord text on line 1+ and compact machine metadata on the final line.
 * Example:
 *   Am | F | C | G
 *   [xcd:v1|v=0,0,0,0|n=intl|o=1|i=guitar-6|t=38,45,50,55,59,64]
 */
export function encodeAltText(meta: AltTextMetadata): string {
  const parts: string[] = [
    `v=${meta.voicingIndices.join(",")}`,
    `n=${meta.notation}`,
    `o=${meta.optimized ? "1" : "0"}`,
  ];

  if (meta.pinned && Object.keys(meta.pinned).length > 0) {
    const pinPairs = Object.entries(meta.pinned)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([k, v]) => `${k}:${v}`)
      .join(",");
    parts.push(`p=${pinPairs}`);
  }

  if (meta.instrument && !isStandardSixStringGuitar(meta.instrument)) {
    parts.push(`i=${meta.instrument.instrumentId}`);
    const defCfg = getDefaultInstrumentConfig(meta.instrument.instrumentId);
    const sameAsDefault =
      meta.instrument.tuningMidi.length === defCfg.tuningMidi.length &&
      meta.instrument.tuningMidi.every((m, idx) => m === defCfg.tuningMidi[idx]);
    if (!sameAsDefault && meta.instrument.tuningMidi.length > 0) {
      parts.push(`t=${meta.instrument.tuningMidi.join(",")}`);
    }
  }

  if (meta.reserveHeaderSpace) {
    parts.push("h=1");
  }

  if (meta.useThumb !== undefined) {
    parts.push(`th=${meta.useThumb ? "1" : "0"}`);
  }

  return `${meta.rawText}\n[xcd:v1|${parts.join("|")}]`;
}

/**
 * Decodes plugin metadata from a cell's `LocalImage.altText` string.
 * Returns null if the string was not produced by Excel Chord Diagrams.
 */
export function decodeAltText(altText: string | undefined): AltTextMetadata | null {
  if (!altText) return null;

  const normalized = altText.replace(/\r\n/g, "\n");
  const lastNewline = normalized.lastIndexOf("\n");
  if (lastNewline < 0) return null;

  const rawText = normalized.slice(0, lastNewline);
  const metaLine = normalized.slice(lastNewline + 1).trim();
  const match = META_LINE_RE.exec(metaLine);
  if (!match) return null;

  const kv = new Map<string, string>();
  for (const segment of match[1].split("|")) {
    const eq = segment.indexOf("=");
    if (eq > 0) {
      kv.set(segment.slice(0, eq), segment.slice(eq + 1));
    }
  }

  const vRaw = kv.get("v") ?? "";
  const voicingIndices = vRaw
    ? vRaw
        .split(",")
        .map((x) => Number(x))
        .filter((n) => Number.isInteger(n) && n >= 0)
    : [];

  const notation: NotationSystem = kv.get("n") === "eu_h" ? "eu_h" : "intl";
  const optimized = kv.get("o") !== "0";

  let pinned: Record<number, number> | undefined;
  const pRaw = kv.get("p");
  if (pRaw) {
    const parsedPins: Record<number, number> = {};
    for (const pair of pRaw.split(",")) {
      const [kStr, vStr] = pair.split(":");
      const k = Number(kStr);
      const v = Number(vStr);
      if (Number.isInteger(k) && k >= 0 && Number.isInteger(v) && v >= 0) {
        parsedPins[k] = v;
      }
    }
    if (Object.keys(parsedPins).length > 0) {
      pinned = parsedPins;
    }
  }

  let instrument: ActiveInstrumentConfig | undefined;
  const iRaw = kv.get("i");
  if (iRaw && iRaw in INSTRUMENT_PROFILES) {
    const instId = iRaw as InstrumentId;
    const profile = getInstrumentProfile(instId);
    const tRaw = kv.get("t");
    if (tRaw && profile.kind === "fretted") {
      const midi = tRaw
        .split(",")
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 12 && n <= 108);
      if (midi.length === profile.stringCount) {
        instrument = {
          instrumentId: instId,
          tuningId: detectTuningId(instId, midi),
          tuningMidi: midi,
        };
      } else {
        instrument = getDefaultInstrumentConfig(instId);
      }
    } else {
      instrument = getDefaultInstrumentConfig(instId);
    }
  }

  const reserveHeaderSpace = kv.get("h") === "1" ? true : undefined;
  const thRaw = kv.get("th");
  const useThumb = thRaw === "1" ? true : thRaw === "0" ? false : undefined;

  return {
    schemaVersion: 1,
    rawText,
    voicingIndices,
    notation,
    optimized,
    pinned,
    instrument,
    reserveHeaderSpace,
    useThumb,
  };
}

export interface LocalImageCellInfo {
  isLocalImage: boolean;
  altText?: string;
  cachedUid?: string;
  metadata: AltTextMetadata | null;
}

/**
 * Inspects a single cell payload from `Range.valuesAsJson` for `LocalImageCellValue`.
 */
export function extractLocalImageInfo(cellJson: unknown): LocalImageCellInfo {
  if (!cellJson || typeof cellJson !== "object") {
    return { isLocalImage: false, metadata: null };
  }
  const obj = cellJson as Record<string, unknown>;
  if (obj.type !== "LocalImage") {
    return { isLocalImage: false, metadata: null };
  }

  const altText = typeof obj.altText === "string" ? obj.altText : undefined;
  let cachedUid: string | undefined;
  if (obj.image && typeof obj.image === "object") {
    const imgObj = obj.image as Record<string, unknown>;
    if (typeof imgObj.cachedUid === "string") {
      cachedUid = imgObj.cachedUid;
    }
  }

  return {
    isLocalImage: true,
    altText,
    cachedUid,
    metadata: decodeAltText(altText),
  };
}
