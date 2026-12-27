import type {
  CellNotationMarks,
  NavMarkKind,
  RenderConfig,
  RepeatBarKind,
} from "../types";
import { DEFAULT_RENDER_CONFIG } from "../types";
import { CHORD_THEMES, type ChordThemePalette } from "./themes";

function escapeXmlLocal(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Draws an engraved repeat barline (`|:`, `:|`, or `:|:`) using pure vector SVG primitives
 * (no OS music font dependency).
 */
export function renderRepeatBarSvg(
  kind: RepeatBarKind,
  x: number,
  yTop: number,
  yBot: number,
  color: string
): { svg: string; width: number } {
  const h = yBot - yTop;
  const dotY1 = yTop + h * 0.37;
  const dotY2 = yTop + h * 0.63;
  const dotR = Math.max(3.2, Math.min(4.8, h * 0.024));
  const parts: string[] = [];

  if (kind === "start") {
    parts.push(`<rect x="${x}" y="${yTop}" width="5.5" height="${h}" rx="1" fill="${color}"/>`);
    parts.push(`<line x1="${x + 9.5}" y1="${yTop}" x2="${x + 9.5}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`);
    parts.push(`<circle cx="${x + 17.5}" cy="${dotY1}" r="${dotR}" fill="${color}"/>`);
    parts.push(`<circle cx="${x + 17.5}" cy="${dotY2}" r="${dotR}" fill="${color}"/>`);
    return { svg: parts.join(""), width: 22 };
  }

  if (kind === "end") {
    parts.push(`<circle cx="${x + 4.5}" cy="${dotY1}" r="${dotR}" fill="${color}"/>`);
    parts.push(`<circle cx="${x + 4.5}" cy="${dotY2}" r="${dotR}" fill="${color}"/>`);
    parts.push(`<line x1="${x + 12.5}" y1="${yTop}" x2="${x + 12.5}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`);
    parts.push(`<rect x="${x + 16.5}" y="${yTop}" width="5.5" height="${h}" rx="1" fill="${color}"/>`);
    return { svg: parts.join(""), width: 22 };
  }

  // "both" (`:|:`)
  parts.push(`<circle cx="${x + 4.5}" cy="${dotY1}" r="${dotR}" fill="${color}"/>`);
  parts.push(`<circle cx="${x + 4.5}" cy="${dotY2}" r="${dotR}" fill="${color}"/>`);
  parts.push(`<line x1="${x + 12}" y1="${yTop}" x2="${x + 12}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`);
  parts.push(`<rect x="${x + 15.5}" y="${yTop}" width="5.5" height="${h}" rx="1" fill="${color}"/>`);
  parts.push(`<line x1="${x + 24.5}" y1="${yTop}" x2="${x + 24.5}" y2="${yBot}" stroke="${color}" stroke-width="2"/>`);
  parts.push(`<circle cx="${x + 32}" cy="${dotY1}" r="${dotR}" fill="${color}"/>`);
  parts.push(`<circle cx="${x + 32}" cy="${dotY2}" r="${dotR}" fill="${color}"/>`);
  return { svg: parts.join(""), width: 36 };
}

/**
 * Draws an engraved Coda crosshair symbol (oval + protruding vertical & horizontal cross).
 */
export function renderCodaGlyphSvg(
  cx: number,
  cy: number,
  size: number,
  color: string
): string {
  const rx = size * 0.36;
  const ry = size * 0.46;
  const sw = Math.max(1.8, size * 0.095);
  const crossX = size * 0.54;
  const crossY = size * 0.64;
  return (
    `<g>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${sw.toFixed(2)}"/>` +
    `<line x1="${(cx - crossX).toFixed(1)}" y1="${cy}" x2="${(cx + crossX).toFixed(1)}" y2="${cy}" stroke="${color}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linecap="round"/>` +
    `<line x1="${cx}" y1="${(cy - crossY).toFixed(1)}" x2="${cx}" y2="${(cy + crossY).toFixed(1)}" stroke="${color}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linecap="round"/>` +
    `</g>`
  );
}

/**
 * Draws an engraved Segno symbol (stylized S + diagonal slash + two dots).
 */
export function renderSegnoGlyphSvg(
  cx: number,
  cy: number,
  size: number,
  color: string
): string {
  const s = size / 28;
  const tx = cx - 14 * s;
  const ty = cy - 14 * s;
  return (
    `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) scale(${s.toFixed(3)})">` +
    `<path d="M 19.5 6.5 C 18.5 3.5, 11 3, 9.5 6.5 C 8 10, 18.5 13, 18.5 19 C 18.5 23.5, 10 24.5, 8.5 21" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<circle cx="19.5" cy="6.8" r="1.8" fill="${color}"/>` +
    `<circle cx="8.5" cy="20.8" r="1.8" fill="${color}"/>` +
    `<line x1="6" y1="22.5" x2="22" y2="5.5" stroke="${color}" stroke-width="2" stroke-linecap="round"/>` +
    `<circle cx="7.5" cy="12.5" r="2" fill="${color}"/>` +
    `<circle cx="20.5" cy="15.5" r="2" fill="${color}"/>` +
    `</g>`
  );
}

/**
 * Draws an engraved Volta bracket (`┌─ 1. ──────┐` or open `┌─ 2. ──────`).
 */
export function renderVoltaBracketSvg(
  label: string,
  x1: number,
  x2: number,
  yTop: number,
  dropH: number,
  closedRight: boolean,
  color: string
): string {
  const path = closedRight
    ? `M ${x1},${yTop + dropH} L ${x1},${yTop} L ${x2},${yTop} L ${x2},${yTop + dropH}`
    : `M ${x1},${yTop + dropH} L ${x1},${yTop} L ${x2},${yTop}`;

  return (
    `<g>` +
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter"/>` +
    `<text x="${x1 + 7}" y="${yTop + 17}" font-family="Segoe UI, Arial, sans-serif" font-size="15.5" font-weight="700" fill="${color}">${escapeXmlLocal(label)}</text>` +
    `</g>`
  );
}

/**
 * Renders a compact inline navigation badge (used in header strips above chords).
 */
export function renderNavBadgeSvg(
  kind: NavMarkKind,
  x: number,
  cy: number,
  palette: ChordThemePalette,
  accentColor: string
): { svg: string; width: number } {
  const col = palette.titleColor;
  const glyphCol = accentColor;

  switch (kind) {
    case "segno":
      return {
        svg: renderSegnoGlyphSvg(x + 12, cy, 24, glyphCol),
        width: 26,
      };
    case "coda":
      return {
        svg:
          renderCodaGlyphSvg(x + 12, cy, 22, glyphCol) +
          `<text x="${x + 28}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="${col}">CODA</text>`,
        width: 72,
      };
    case "to_coda":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" font-style="italic" fill="${col}">To</text>` +
          renderCodaGlyphSvg(x + 30, cy, 20, glyphCol),
        width: 44,
      };
    case "ds":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" font-style="italic" fill="${col}">D.S.</text>` +
          renderSegnoGlyphSvg(x + 38, cy, 20, glyphCol),
        width: 52,
      };
    case "ds_con_rep":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" font-style="italic" fill="${col}">D.S. con rep.</text>`,
        width: 86,
      };
    case "ds_al_coda":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" font-style="italic" fill="${col}">D.S. al</text>` +
          renderCodaGlyphSvg(x + 56, cy, 20, glyphCol),
        width: 70,
      };
    case "ds_con_rep_al_coda":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="12.5" font-weight="700" font-style="italic" fill="${col}">D.S. con rep. al</text>` +
          renderCodaGlyphSvg(x + 110, cy, 19, glyphCol),
        width: 124,
      };
    case "ds_al_fine":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" font-style="italic" fill="${col}">D.S. al Fine</text>`,
        width: 78,
      };
    case "ds_con_rep_al_fine":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="12.5" font-weight="700" font-style="italic" fill="${col}">D.S. con rep. al Fine</text>`,
        width: 132,
      };
    case "dc":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" font-style="italic" fill="${col}">D.C.</text>`,
        width: 34,
      };
    case "dc_con_rep":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" font-style="italic" fill="${col}">D.C. con rep.</text>`,
        width: 88,
      };
    case "dc_al_coda":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" font-style="italic" fill="${col}">D.C. al</text>` +
          renderCodaGlyphSvg(x + 57, cy, 20, glyphCol),
        width: 72,
      };
    case "dc_con_rep_al_coda":
      return {
        svg:
          `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="12.5" font-weight="700" font-style="italic" fill="${col}">D.C. con rep. al</text>` +
          renderCodaGlyphSvg(x + 112, cy, 19, glyphCol),
        width: 126,
      };
    case "dc_al_fine":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" font-style="italic" fill="${col}">D.C. al Fine</text>`,
        width: 80,
      };
    case "dc_con_rep_al_fine":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="12.5" font-weight="700" font-style="italic" fill="${col}">D.C. con rep. al Fine</text>`,
        width: 134,
      };
    case "fine":
      return {
        svg: `<text x="${x}" y="${cy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="14.5" font-weight="700" font-style="italic" fill="${col}">Fine</text>`,
        width: 34,
      };
  }
}

export const NOTATION_HEADER_H = 38;

/**
 * Renders a standalone musical notation cell (`|:`, `:| x2`, `:|:`, `[1.]`, `Coda`, `Segno`, `D.S. al Coda`, `Fine`).
 * Matches the standard card body height (`baseBodyH`, default 250) and optionally reserves
 * a transparent top header strip (`reserveHeaderSpace`) so standalone signs align seamlessly with chord grids in the same row.
 */
export function renderStandaloneNotationSvgWithMetrics(
  marks: CellNotationMarks,
  config: RenderConfig = DEFAULT_RENDER_CONFIG,
  options?: { reserveHeaderSpace?: boolean; baseBodyH?: number }
): { svg: string; width: number; height: number } {
  const palette = CHORD_THEMES[config.theme] ?? CHORD_THEMES.light;
  const accent = config.theme === "print-bw" ? palette.titleColor : palette.rootDotFill;

  const width = 200;
  const bodyH = options?.baseBodyH ?? 250;
  const headerH = options?.reserveHeaderSpace ? NOTATION_HEADER_H : 0;
  const height = headerH + bodyH;
  const body: string[] = [];

  if (palette.background !== "none") {
    body.push(
      `<rect x="0" y="${headerH}" width="${width}" height="${bodyH}" rx="12" fill="${palette.background}"/>`
    );
  }

  const allNavs = [...(marks.leadingMarks ?? []), ...(marks.trailingMarks ?? [])];
  const innerParts: string[] = [];

  // Case 1: Volta standalone cell (e.g. `[1.]`, `[2.]`, `[1.] :|`)
  if (marks.volta) {
    innerParts.push(
      renderVoltaBracketSvg(marks.volta, 22, width - 22, 46, 36, Boolean(marks.repeatEnd), palette.titleColor)
    );
    if (marks.repeatStart || marks.repeatEnd) {
      const kind: RepeatBarKind =
        marks.repeatStart && marks.repeatEnd ? "both" : marks.repeatStart ? "start" : "end";
      const rw = kind === "both" ? 36 : 22;
      innerParts.push(renderRepeatBarSvg(kind, (width - rw) / 2, 92, bodyH - 36, palette.nutColor).svg);
    }
    if (marks.repeatCount && marks.repeatCount >= 2) {
      innerParts.push(
        `<text x="${width - 24}" y="${bodyH - 40}" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="${accent}">×${marks.repeatCount}</text>`
      );
    }
  } else if ((marks.repeatStart || marks.repeatEnd) && allNavs.length === 0) {
    // Case 2: Standalone repeat barline (`|:`, `:|`, `:|:`, `:| x2`)
    const kind: RepeatBarKind =
      marks.repeatStart && marks.repeatEnd ? "both" : marks.repeatStart ? "start" : "end";
    const rw = kind === "both" ? 36 : 22;
    const barX = marks.repeatCount ? (width - rw) / 2 - 22 : (width - rw) / 2;
    innerParts.push(renderRepeatBarSvg(kind, barX, 54, bodyH - 28, palette.nutColor).svg);

    if (marks.repeatCount && marks.repeatCount >= 2) {
      innerParts.push(
        `<text x="${barX + rw + 14}" y="${bodyH / 2 + 18}" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="${accent}">×${marks.repeatCount}</text>`
      );
    }
  } else if (allNavs.length > 0) {
    // Case 3: Standalone Coda / Segno / D.S. / D.C. / Fine
    const primary = allNavs[0];
    const cy = bodyH / 2;
    if (primary === "coda") {
      innerParts.push(renderCodaGlyphSvg(width / 2, cy - 22, 66, accent));
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 62}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="${palette.titleColor}">CODA</text>`
      );
    } else if (primary === "segno") {
      innerParts.push(renderSegnoGlyphSvg(width / 2, cy - 22, 72, accent));
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 62}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" font-style="italic" fill="${palette.titleColor}">Segno</text>`
      );
    } else if (primary === "to_coda") {
      innerParts.push(renderCodaGlyphSvg(width / 2, cy - 24, 56, accent));
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 56}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" font-style="italic" fill="${palette.titleColor}">To Coda</text>`
      );
    } else if (primary === "ds_al_coda" || primary === "dc_al_coda") {
      const prefix = primary === "ds_al_coda" ? "D.S." : "D.C.";
      innerParts.push(renderCodaGlyphSvg(width / 2, cy - 30, 48, accent));
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 50}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" font-style="italic" fill="${palette.titleColor}">${prefix} al Coda</text>`
      );
    } else if (primary === "ds_al_fine" || primary === "dc_al_fine") {
      const prefix = primary === "ds_al_fine" ? "D.S." : "D.C.";
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 10}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="700" font-style="italic" fill="${palette.titleColor}">${prefix} al Fine</text>`
      );
    } else if (primary === "ds") {
      innerParts.push(renderSegnoGlyphSvg(width / 2, cy - 26, 58, accent));
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 54}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" font-style="italic" fill="${palette.titleColor}">D.S.</text>`
      );
    } else if (primary === "dc") {
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 12}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="700" font-style="italic" fill="${palette.titleColor}">D.C.</text>`
      );
    } else if (primary === "fine") {
      innerParts.push(
        `<text x="${width / 2}" y="${cy + 12}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" font-style="italic" fill="${palette.titleColor}">Fine</text>`
      );
    }
  }

  body.push(
    headerH > 0
      ? `<g transform="translate(0,${headerH})">${innerParts.join("")}</g>`
      : innerParts.join("")
  );

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
    body.join("") +
    `</svg>`;
  return { svg, width, height };
}
