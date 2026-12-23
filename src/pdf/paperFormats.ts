export type LengthUnit = "mm" | "cm" | "in" | "pt";

export type PaperStandardGroup =
  | "iso_a"
  | "iso_b"
  | "iso_c"
  | "iso_ra"
  | "us"
  | "ansi"
  | "arch";

export type PageOrientation = "portrait" | "landscape";

export interface StandardPaperFormat {
  id: string;
  name: string;
  group: PaperStandardGroup;
  /** Portrait width in millimeters */
  widthMm: number;
  /** Portrait height in millimeters */
  heightMm: number;
  /** Optional display hint (e.g. inches for US sizes) */
  hint?: string;
}

export const PAPER_GROUP_LABELS: Record<PaperStandardGroup, string> = {
  iso_a: "ISO 216 — Серія A",
  iso_b: "ISO 216 — Серія B",
  iso_c: "ISO 269 — Серія C",
  iso_ra: "ISO 217 — Необрізані (RA / SRA)",
  us: "Американські (US)",
  ansi: "ANSI (США інженерні)",
  arch: "ARCH (США архітектурні)",
};

export const MM_PER_INCH = 25.4;
export const PT_PER_INCH = 72;
export const PT_PER_MM = PT_PER_INCH / MM_PER_INCH;
export const PT_PER_CM = PT_PER_MM * 10;

export function toPoints(value: number, unit: LengthUnit): number {
  const v = Number.isFinite(value) ? value : 0;
  switch (unit) {
    case "mm":
      return v * PT_PER_MM;
    case "cm":
      return v * PT_PER_CM;
    case "in":
      return v * PT_PER_INCH;
    case "pt":
      return v;
  }
}

export function fromPoints(points: number, unit: LengthUnit): number {
  const pt = Number.isFinite(points) ? points : 0;
  switch (unit) {
    case "mm":
      return pt / PT_PER_MM;
    case "cm":
      return pt / PT_PER_CM;
    case "in":
      return pt / PT_PER_INCH;
    case "pt":
      return pt;
  }
}

export function formatLength(points: number, unit: LengthUnit): string {
  const v = fromPoints(points, unit);
  const decimals = unit === "mm" || unit === "pt" ? 1 : 2;
  const rounded = Number(v.toFixed(decimals));
  return `${rounded}`;
}

export function formatPageSizeLabel(widthPt: number, heightPt: number, unit: LengthUnit = "mm"): string {
  const uLabel = unit === "mm" ? "мм" : unit === "cm" ? "см" : unit;
  return `${formatLength(widthPt, unit)} × ${formatLength(heightPt, unit)} ${uLabel}`;
}

const IN = (inches: number) => Number((inches * MM_PER_INCH).toFixed(2));

export const STANDARD_PAPER_FORMATS: StandardPaperFormat[] = [
  // ISO 216 — A Series
  { id: "a0", name: "A0", group: "iso_a", widthMm: 841, heightMm: 1189 },
  { id: "a1", name: "A1", group: "iso_a", widthMm: 594, heightMm: 841 },
  { id: "a2", name: "A2", group: "iso_a", widthMm: 420, heightMm: 594 },
  { id: "a3", name: "A3", group: "iso_a", widthMm: 297, heightMm: 420 },
  { id: "a4", name: "A4", group: "iso_a", widthMm: 210, heightMm: 297 },
  { id: "a5", name: "A5", group: "iso_a", widthMm: 148, heightMm: 210 },
  { id: "a6", name: "A6", group: "iso_a", widthMm: 105, heightMm: 148 },
  { id: "a7", name: "A7", group: "iso_a", widthMm: 74, heightMm: 105 },
  { id: "a8", name: "A8", group: "iso_a", widthMm: 52, heightMm: 74 },
  { id: "a9", name: "A9", group: "iso_a", widthMm: 37, heightMm: 52 },
  { id: "a10", name: "A10", group: "iso_a", widthMm: 26, heightMm: 37 },

  // ISO 216 — B Series
  { id: "b0", name: "B0", group: "iso_b", widthMm: 1000, heightMm: 1414 },
  { id: "b1", name: "B1", group: "iso_b", widthMm: 707, heightMm: 1000 },
  { id: "b2", name: "B2", group: "iso_b", widthMm: 500, heightMm: 707 },
  { id: "b3", name: "B3", group: "iso_b", widthMm: 353, heightMm: 500 },
  { id: "b4", name: "B4", group: "iso_b", widthMm: 250, heightMm: 353 },
  { id: "b5", name: "B5", group: "iso_b", widthMm: 176, heightMm: 250 },
  { id: "b6", name: "B6", group: "iso_b", widthMm: 125, heightMm: 176 },
  { id: "b7", name: "B7", group: "iso_b", widthMm: 88, heightMm: 125 },
  { id: "b8", name: "B8", group: "iso_b", widthMm: 62, heightMm: 88 },
  { id: "b9", name: "B9", group: "iso_b", widthMm: 44, heightMm: 62 },
  { id: "b10", name: "B10", group: "iso_b", widthMm: 31, heightMm: 44 },

  // ISO 269 — C Series
  { id: "c0", name: "C0", group: "iso_c", widthMm: 917, heightMm: 1297 },
  { id: "c1", name: "C1", group: "iso_c", widthMm: 648, heightMm: 917 },
  { id: "c2", name: "C2", group: "iso_c", widthMm: 458, heightMm: 648 },
  { id: "c3", name: "C3", group: "iso_c", widthMm: 324, heightMm: 458 },
  { id: "c4", name: "C4", group: "iso_c", widthMm: 229, heightMm: 324 },
  { id: "c5", name: "C5", group: "iso_c", widthMm: 162, heightMm: 229 },
  { id: "c6", name: "C6", group: "iso_c", widthMm: 114, heightMm: 162 },
  { id: "c7", name: "C7", group: "iso_c", widthMm: 81, heightMm: 114 },
  { id: "c8", name: "C8", group: "iso_c", widthMm: 57, heightMm: 81 },
  { id: "c9", name: "C9", group: "iso_c", widthMm: 40, heightMm: 57 },
  { id: "c10", name: "C10", group: "iso_c", widthMm: 28, heightMm: 40 },

  // ISO 217 — RA / SRA Series
  { id: "ra0", name: "RA0", group: "iso_ra", widthMm: 860, heightMm: 1220 },
  { id: "ra1", name: "RA1", group: "iso_ra", widthMm: 610, heightMm: 860 },
  { id: "ra2", name: "RA2", group: "iso_ra", widthMm: 430, heightMm: 610 },
  { id: "ra3", name: "RA3", group: "iso_ra", widthMm: 305, heightMm: 430 },
  { id: "ra4", name: "RA4", group: "iso_ra", widthMm: 215, heightMm: 305 },
  { id: "sra0", name: "SRA0", group: "iso_ra", widthMm: 900, heightMm: 1280 },
  { id: "sra1", name: "SRA1", group: "iso_ra", widthMm: 640, heightMm: 900 },
  { id: "sra2", name: "SRA2", group: "iso_ra", widthMm: 450, heightMm: 640 },
  { id: "sra3", name: "SRA3", group: "iso_ra", widthMm: 320, heightMm: 450 },
  { id: "sra4", name: "SRA4", group: "iso_ra", widthMm: 225, heightMm: 320 },

  // North American / US Standard Sizes
  { id: "letter", name: "US Letter", group: "us", widthMm: IN(8.5), heightMm: IN(11), hint: "8.5×11 in" },
  { id: "legal", name: "US Legal", group: "us", widthMm: IN(8.5), heightMm: IN(14), hint: "8.5×14 in" },
  { id: "tabloid", name: "Tabloid / Ledger", group: "us", widthMm: IN(11), heightMm: IN(17), hint: "11×17 in" },
  { id: "half_letter", name: "Half Letter / Statement", group: "us", widthMm: IN(5.5), heightMm: IN(8.5), hint: "5.5×8.5 in" },
  { id: "junior_legal", name: "Junior Legal", group: "us", widthMm: IN(5), heightMm: IN(8), hint: "5×8 in" },
  { id: "executive", name: "Executive", group: "us", widthMm: IN(7.25), heightMm: IN(10.5), hint: "7.25×10.5 in" },
  { id: "gov_letter", name: "Government Letter", group: "us", widthMm: IN(8), heightMm: IN(10.5), hint: "8×10.5 in" },
  { id: "folio", name: "Folio / Foolscap", group: "us", widthMm: IN(8.5), heightMm: IN(13), hint: "8.5×13 in" },

  // ANSI Engineering Sizes
  { id: "ansi_a", name: "ANSI A", group: "ansi", widthMm: IN(8.5), heightMm: IN(11), hint: "8.5×11 in" },
  { id: "ansi_b", name: "ANSI B", group: "ansi", widthMm: IN(11), heightMm: IN(17), hint: "11×17 in" },
  { id: "ansi_c", name: "ANSI C", group: "ansi", widthMm: IN(17), heightMm: IN(22), hint: "17×22 in" },
  { id: "ansi_d", name: "ANSI D", group: "ansi", widthMm: IN(22), heightMm: IN(34), hint: "22×34 in" },
  { id: "ansi_e", name: "ANSI E", group: "ansi", widthMm: IN(34), heightMm: IN(44), hint: "34×44 in" },

  // ARCH Architectural Sizes
  { id: "arch_a", name: "ARCH A", group: "arch", widthMm: IN(9), heightMm: IN(12), hint: "9×12 in" },
  { id: "arch_b", name: "ARCH B", group: "arch", widthMm: IN(12), heightMm: IN(18), hint: "12×18 in" },
  { id: "arch_c", name: "ARCH C", group: "arch", widthMm: IN(18), heightMm: IN(24), hint: "18×24 in" },
  { id: "arch_d", name: "ARCH D", group: "arch", widthMm: IN(24), heightMm: IN(36), hint: "24×36 in" },
  { id: "arch_e", name: "ARCH E", group: "arch", widthMm: IN(36), heightMm: IN(48), hint: "36×48 in" },
  { id: "arch_e1", name: "ARCH E1", group: "arch", widthMm: IN(30), heightMm: IN(42), hint: "30×42 in" },
];

const FORMAT_MAP = new Map<string, StandardPaperFormat>(
  STANDARD_PAPER_FORMATS.map((f) => [f.id, f])
);

export function getStandardPaperFormat(id: string): StandardPaperFormat {
  return FORMAT_MAP.get(id.toLowerCase()) ?? FORMAT_MAP.get("a4")!;
}

export type PaperSizeMode = "content" | "standard" | "custom" | "combined";

export type CombinedStrategy = "tile" | "join_horizontal" | "join_vertical" | "mix_axes";

export interface CombinedPaperSpec {
  strategy: CombinedStrategy;
  /** Primary standard format id (e.g. "a4", "letter") */
  primaryFormatId: string;
  primaryOrientation: PageOrientation;
  /** Used by `tile` (e.g. A4 × 2 cols × 1 row, or A4 × 3 rows — classic ISO/ДСТУ multiple formats) */
  cols: number;
  rows: number;
  /** Used by `join_horizontal`, `join_vertical`, and `mix_axes` */
  secondaryFormatId: string;
  secondaryOrientation: PageOrientation;
}

export interface PaperSizeSpec {
  mode: PaperSizeMode;
  /** Standard paper format id (when mode === "standard") */
  standardId: string;
  orientation: PageOrientation;
  /** Custom dimensions (when mode === "custom") */
  customWidth: number;
  customHeight: number;
  customUnit: LengthUnit;
  /** Combined format spec (when mode === "combined") */
  combined: CombinedPaperSpec;
}

export const DEFAULT_PAPER_SIZE_SPEC: PaperSizeSpec = {
  mode: "standard",
  standardId: "a4",
  orientation: "portrait",
  customWidth: 210,
  customHeight: 297,
  customUnit: "mm",
  combined: {
    strategy: "tile",
    primaryFormatId: "a4",
    primaryOrientation: "portrait",
    cols: 2,
    rows: 1,
    secondaryFormatId: "a5",
    secondaryOrientation: "portrait",
  },
};

export interface ResolvedPageDimensions {
  widthPt: number;
  heightPt: number;
  orientation: PageOrientation;
  label: string;
}

function getStandardOrientedPt(
  formatId: string,
  orientation: PageOrientation
): { widthPt: number; heightPt: number; name: string } {
  const fmt = getStandardPaperFormat(formatId);
  const wMm = orientation === "landscape" ? fmt.heightMm : fmt.widthMm;
  const hMm = orientation === "landscape" ? fmt.widthMm : fmt.heightMm;
  return {
    widthPt: wMm * PT_PER_MM,
    heightPt: hMm * PT_PER_MM,
    name: fmt.name,
  };
}

/**
 * Resolves any `PaperSizeSpec` (standard, custom, combined, or content-fitted)
 * into concrete PDF page dimensions in points (`1 pt = 1/72 in`).
 */
export function resolvePaperDimensionsPt(
  spec: PaperSizeSpec,
  contentBoundsPt?: { widthPt: number; heightPt: number },
  marginsPt?: { top: number; right: number; bottom: number; left: number }
): ResolvedPageDimensions {
  if (spec.mode === "content") {
    const cw = Math.max(40, contentBoundsPt?.widthPt ?? 400);
    const ch = Math.max(40, contentBoundsPt?.heightPt ?? 300);
    const m = marginsPt ?? { top: 0, right: 0, bottom: 0, left: 0 };
    const widthPt = Math.max(72, Math.min(14400, cw + m.left + m.right));
    const heightPt = Math.max(72, Math.min(14400, ch + m.top + m.bottom));
    return {
      widthPt,
      heightPt,
      orientation: widthPt > heightPt ? "landscape" : "portrait",
      label: `За виділенням (${formatPageSizeLabel(widthPt, heightPt, "mm")})`,
    };
  }

  if (spec.mode === "custom") {
    const rawW = Math.max(20, toPoints(spec.customWidth || 210, spec.customUnit));
    const rawH = Math.max(20, toPoints(spec.customHeight || 297, spec.customUnit));
    const widthPt = Math.min(14400, rawW);
    const heightPt = Math.min(14400, rawH);
    return {
      widthPt,
      heightPt,
      orientation: widthPt > heightPt ? "landscape" : "portrait",
      label: `Власний (${formatPageSizeLabel(widthPt, heightPt, spec.customUnit)})`,
    };
  }

  if (spec.mode === "combined") {
    const c = spec.combined;
    const p1 = getStandardOrientedPt(c.primaryFormatId, c.primaryOrientation);
    const p2 = getStandardOrientedPt(c.secondaryFormatId, c.secondaryOrientation);
    let widthPt = p1.widthPt;
    let heightPt = p1.heightPt;
    let shortName = p1.name;

    if (c.strategy === "tile") {
      const cols = Math.max(1, Math.min(8, Math.round(c.cols || 1)));
      const rows = Math.max(1, Math.min(8, Math.round(c.rows || 1)));
      widthPt = p1.widthPt * cols;
      heightPt = p1.heightPt * rows;
      shortName =
        cols > 1 && rows > 1
          ? `${p1.name} (${cols}×${rows})`
          : `${p1.name}×${Math.max(cols, rows)}`;
    } else if (c.strategy === "join_horizontal") {
      widthPt = p1.widthPt + p2.widthPt;
      heightPt = Math.max(p1.heightPt, p2.heightPt);
      shortName = `${p1.name} + ${p2.name} (гориз.)`;
    } else if (c.strategy === "join_vertical") {
      widthPt = Math.max(p1.widthPt, p2.widthPt);
      heightPt = p1.heightPt + p2.heightPt;
      shortName = `${p1.name} + ${p2.name} (верт.)`;
    } else {
      // mix_axes: width from primary, height from secondary
      widthPt = p1.widthPt;
      heightPt = p2.heightPt;
      shortName = `Ш:${p1.name} × В:${p2.name}`;
    }

    // Clamp to PDF 1.7 max user-unit page limit (200 in = 14400 pt)
    widthPt = Math.max(72, Math.min(14400, widthPt));
    heightPt = Math.max(72, Math.min(14400, heightPt));
    return {
      widthPt,
      heightPt,
      orientation: widthPt > heightPt ? "landscape" : "portrait",
      label: `${shortName} (${formatPageSizeLabel(widthPt, heightPt, "mm")})`,
    };
  }

  // Standard ISO / US / ANSI / ARCH
  const p = getStandardOrientedPt(spec.standardId, spec.orientation);
  const orientUa = spec.orientation === "landscape" ? "Альб." : "Книж.";
  return {
    widthPt: p.widthPt,
    heightPt: p.heightPt,
    orientation: spec.orientation,
    label: `${p.name} ${orientUa} (${formatPageSizeLabel(p.widthPt, p.heightPt, "mm")})`,
  };
}
