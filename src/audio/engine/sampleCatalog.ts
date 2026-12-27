import type { SampleBankId } from "../types";

export interface SampleEntry {
  midi: number;
  layer: string;
  minVel: number;
  maxVel: number;
  file: string;
}

export interface SampleBankManifest {
  id: SampleBankId | "perc-chuck";
  name: string;
  source: string;
  license: string;
  sampleRate: number;
  samples: SampleEntry[];
}

export interface SampleBankCatalogItem {
  id: SampleBankId;
  family: "fretted" | "piano";
  nameKey: string;
  fallbackName: string;
  /** Default gain trim multiplier so all banks sit at matching musical loudness */
  gainTrim: number;
  /** Default fade-out release time in seconds when a note is choked/released */
  releaseSec: number;
}

export const SAMPLE_BANK_CATALOG: readonly SampleBankCatalogItem[] = [
  {
    id: "guitar-steel",
    family: "fretted",
    nameKey: "audio.timbre.guitarSteel",
    fallbackName: "Акустична гітара (сталь)",
    gainTrim: 0.92,
    releaseSec: 0.055,
  },
  {
    id: "guitar-nylon",
    family: "fretted",
    nameKey: "audio.timbre.guitarNylon",
    fallbackName: "Класична гітара (нейлон)",
    gainTrim: 0.95,
    releaseSec: 0.06,
  },
  {
    id: "guitar-electric",
    family: "fretted",
    nameKey: "audio.timbre.guitarElectric",
    fallbackName: "Електрогітара (Clean)",
    gainTrim: 0.85,
    releaseSec: 0.05,
  },
  {
    id: "bass-electric",
    family: "fretted",
    nameKey: "audio.timbre.bassElectric",
    fallbackName: "Бас-гітара (Fender Jazz)",
    gainTrim: 1.05,
    releaseSec: 0.045,
  },
  {
    id: "ukulele",
    family: "fretted",
    nameKey: "audio.timbre.ukulele",
    fallbackName: "Укулеле",
    gainTrim: 0.9,
    releaseSec: 0.045,
  },
  {
    id: "banjo",
    family: "fretted",
    nameKey: "audio.timbre.banjo",
    fallbackName: "Банджо",
    gainTrim: 0.85,
    releaseSec: 0.04,
  },
  {
    id: "folk-plucked",
    family: "fretted",
    nameKey: "audio.timbre.folkPlucked",
    fallbackName: "Народні щипкові (Мандоліна / Домра)",
    gainTrim: 0.9,
    releaseSec: 0.045,
  },
  {
    id: "piano-grand",
    family: "piano",
    nameKey: "audio.timbre.pianoGrand",
    fallbackName: "Акустичне фортепіано",
    gainTrim: 0.92,
    releaseSec: 0.14,
  },
  {
    id: "piano-ep",
    family: "piano",
    nameKey: "audio.timbre.pianoEp",
    fallbackName: "Електропіано (Rhodes)",
    gainTrim: 0.88,
    releaseSec: 0.12,
  },
] as const;

export function getBankCatalogItem(id: SampleBankId): SampleBankCatalogItem {
  return SAMPLE_BANK_CATALOG.find((b) => b.id === id) ?? SAMPLE_BANK_CATALOG[0];
}

/**
 * Resolves the asset URL for a file inside `assets/samples/<bankId>/<file>`,
 * respecting Vite `BASE_URL` for both localhost dev and GitHub Pages subpaths.
 */
export function resolveSampleAssetUrl(bankId: string, fileName: string): string {
  const baseEnv =
    (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
  const normalizedBase = baseEnv.endsWith("/") ? baseEnv : `${baseEnv}/`;
  if (typeof window !== "undefined" && window.location?.origin) {
    return new URL(`${normalizedBase}samples/${bankId}/${fileName}`, window.location.origin).href;
  }
  return `${normalizedBase}samples/${bankId}/${fileName}`;
}
