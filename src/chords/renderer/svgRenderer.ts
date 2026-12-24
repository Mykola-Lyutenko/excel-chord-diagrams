import type {
  ActiveInstrumentConfig,
  CellNotationMarks,
  ChordDiagramItem,
  ChordSymbol,
  ChordVoicing,
  PitchClass,
  RenderConfig,
} from "../types";
import { DEFAULT_RENDER_CONFIG } from "../types";
import { pitchClassToName } from "../parser/chordParser";
import { STANDARD_GUITAR_TUNING_PC } from "../voicings/guitarDb";
import {
  DEFAULT_INSTRUMENT_CONFIG,
  getActiveTuningLabels,
  getInstrumentProfile,
  isActiveTuningReentrant,
  isStandardSixStringGuitar,
} from "../voicings/instruments";
import {
  computePianoKeyboardWindow,
  isBlackMidi,
} from "../voicings/pianoVoicings";
import { hasHeaderNotationMarks } from "../parser/notationMarks";
import {
  NOTATION_HEADER_H,
  renderNavBadgeSvg,
  renderRepeatBarSvg,
  renderStandaloneNotationSvgWithMetrics,
  renderVoltaBracketSvg,
} from "./notationSvg";
import { CHORD_THEMES } from "./themes";

export const FRETTED_CARD_H = 250;
export const PIANO_CARD_W = 264;
export const PIANO_CARD_H = 186;

export interface RenderedSvgResult {
  svg: string;
  width: number;
  height: number;
  /** Standard single-card body height (250 for fretted, 186 for piano) used for proportional Excel row sizing */
  baseCardHeight: number;
}

export interface RenderCellSvgOptions {
  /**
   * Reserves a transparent top band matching `NOTATION_HEADER_H` even when this cell has no
   * header signs of its own, keeping all chord grids in the same row identically sized & aligned.
   */
  reserveHeaderSpace?: boolean;
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getFrettedCardGeometry(stringCount: number): {
  cardW: number;
  gridX: number;
  gridW: number;
  dotR: number;
} {
  if (stringCount <= 3) return { cardW: 168, gridX: 42, gridW: 84, dotR: 11.5 };
  if (stringCount === 4) return { cardW: 180, gridX: 42, gridW: 96, dotR: 11 };
  if (stringCount === 5) return { cardW: 192, gridX: 40, gridW: 112, dotR: 11 };
  if (stringCount === 6) return { cardW: 200, gridX: 38, gridW: 128, dotR: 11 };
  if (stringCount === 7) return { cardW: 224, gridX: 38, gridW: 150, dotR: 10 };
  return { cardW: 248, gridX: 38, gridW: 175, dotR: 9.5 };
}

function getStringNotePitchClass(
  stringIndex: number,
  fret: number,
  tuningMidi: number[]
): PitchClass {
  const base =
    tuningMidi[stringIndex] !== undefined
      ? tuningMidi[stringIndex]
      : STANDARD_GUITAR_TUNING_PC[stringIndex] ?? 40;
  return (((base + fret) % 12) + 12) % 12 as PitchClass;
}

/**
 * Renders the inner `<g>` SVG markup of a fretted instrument chord diagram (3..8 strings).
 */
function renderFrettedChordGroup(
  chord: ChordSymbol,
  voicing: ChordVoicing,
  config: RenderConfig,
  instrument: ActiveInstrumentConfig,
  offsetX: number,
  offsetY: number
): string {
  const palette = CHORD_THEMES[config.theme] ?? CHORD_THEMES.light;
  const sCount = Math.max(3, voicing.frets.length || instrument.tuningMidi.length || 6);
  const { cardW, gridX, gridW, dotR } = getFrettedCardGeometry(sCount);

  const showTuning =
    config.showTuningLabels === "always" ||
    (config.showTuningLabels === "auto" && !isStandardSixStringGuitar(instrument));

  const gridY = 66;
  const gridH = showTuning ? 148 : 156;

  const positiveFrets = voicing.frets.filter((f): f is number => typeof f === "number" && f > 0);
  const maxRelFret = positiveFrets.length
    ? Math.max(...positiveFrets.map((f) => f - voicing.baseFret + 1))
    : 1;
  const fretCount = Math.max(config.visibleFrets, Math.min(5, maxRelFret));

  const strGap = gridW / (sCount - 1);
  const fretGap = gridH / fretCount;

  const stringX = (sIdx: number): number => {
    const visualIndex = config.leftHanded ? sCount - 1 - sIdx : sIdx;
    return gridX + visualIndex * strGap;
  };

  const parts: string[] = [];
  parts.push(`<g transform="translate(${offsetX},${offsetY})">`);

  // 1. Chord title
  const titleLen = chord.displayName.length;
  const titleFontSize = titleLen <= 4 ? 30 : titleLen <= 7 ? 24 : 19;
  parts.push(
    `<text x="${cardW / 2}" y="34" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${titleFontSize}" font-weight="700" fill="${palette.titleColor}">${escapeXml(chord.displayName)}</text>`
  );

  // 2. Open (o) and muted (x) markers
  for (let s = 0; s < sCount; s++) {
    const fret = voicing.frets[s];
    const cx = stringX(s);
    const cy = gridY - 14;
    if (fret === "x") {
      parts.push(
        `<line x1="${cx - 4.8}" y1="${cy - 4.8}" x2="${cx + 4.8}" y2="${cy + 4.8}" stroke="${palette.markerColor}" stroke-width="2.3" stroke-linecap="round"/>`
      );
      parts.push(
        `<line x1="${cx + 4.8}" y1="${cy - 4.8}" x2="${cx - 4.8}" y2="${cy + 4.8}" stroke="${palette.markerColor}" stroke-width="2.3" stroke-linecap="round"/>`
      );
    } else if (fret === 0) {
      const isRoot =
        config.highlightRoot &&
        getStringNotePitchClass(s, 0, instrument.tuningMidi) === chord.root;
      const stroke =
        isRoot && config.theme !== "print-bw" ? palette.rootDotFill : palette.markerColor;
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="5.2" fill="none" stroke="${stroke}" stroke-width="${isRoot ? 2.7 : 2.0}"/>`
      );
    }
  }

  // 3. Base fret indicator (when baseFret > 1)
  if (voicing.baseFret > 1) {
    const labelX = config.leftHanded ? gridX + gridW + 14 : gridX - 14;
    const anchor = config.leftHanded ? "start" : "end";
    const labelY = gridY + fretGap * 0.5 + 5;
    parts.push(
      `<text x="${labelX}" y="${labelY}" text-anchor="${anchor}" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" font-weight="700" fill="${palette.fretLabelColor}">${voicing.baseFret}fr</text>`
    );
  }

  // 4. Horizontal fret lines
  for (let f = 0; f <= fretCount; f++) {
    const y = gridY + f * fretGap;
    const isNut = f === 0 && voicing.baseFret === 1;
    const stroke = isNut ? palette.nutColor : palette.fretColor;
    const sw = isNut ? 6 : 2;
    parts.push(
      `<line x1="${gridX - 1}" y1="${y}" x2="${gridX + gridW + 1}" y2="${y}" stroke="${stroke}" stroke-width="${sw}"/>`
    );
  }

  // 5. Vertical string lines (gauge tapers from bass to treble; thin string 0 for re-entrant)
  const reentrant = isActiveTuningReentrant(instrument);
  for (let s = 0; s < sCount; s++) {
    const x = stringX(s);
    const ratio = reentrant && s === 0 ? 0.85 : s / Math.max(1, sCount - 1);
    const sw = (2.7 - ratio * 1.2).toFixed(2);
    parts.push(
      `<line x1="${x}" y1="${gridY}" x2="${x}" y2="${gridY + gridH}" stroke="${palette.stringColor}" stroke-width="${sw}"/>`
    );
  }

  // 6. Barres
  const barreKeys = new Set<string>();
  const barH = Math.round(dotR * 1.75);
  for (const barre of voicing.barres) {
    const relFret = barre.fret - voicing.baseFret + 1;
    if (relFret < 1 || relFret > fretCount) continue;
    if (barre.fromString < 0 || barre.toString >= sCount) continue;

    const x1 = Math.min(stringX(barre.fromString), stringX(barre.toString));
    const x2 = Math.max(stringX(barre.fromString), stringX(barre.toString));
    const cy = gridY + (relFret - 0.5) * fretGap;

    parts.push(
      `<rect x="${x1 - dotR * 0.85}" y="${cy - barH / 2}" width="${x2 - x1 + dotR * 1.7}" height="${barH}" rx="${barH / 2}" fill="${palette.barreFill}"/>`
    );

    for (let s = barre.fromString; s <= barre.toString; s++) {
      if (voicing.frets[s] === barre.fret) {
        barreKeys.add(`${s}:${barre.fret}`);
      }
    }

    if (config.showFingers && barre.finger > 0 && !config.showNoteNames) {
      parts.push(
        `<text x="${(x1 + x2) / 2}" y="${cy + 4.3}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="${palette.barreTextColor}">${barre.finger}</text>`
      );
    }
  }

  // 7. Individual fretted dots
  for (let s = 0; s < sCount; s++) {
    const fret = voicing.frets[s];
    if (typeof fret !== "number" || fret <= 0) continue;

    const relFret = fret - voicing.baseFret + 1;
    if (relFret < 1 || relFret > fretCount) continue;

    const pc = getStringNotePitchClass(s, fret, instrument.tuningMidi);
    const isRoot = config.highlightRoot && pc === chord.root;
    const isUnderBarre = barreKeys.has(`${s}:${fret}`);

    if (isUnderBarre && !isRoot && !config.showNoteNames) {
      continue;
    }

    const cx = stringX(s);
    const cy = gridY + (relFret - 0.5) * fretGap;
    const fill = isRoot ? palette.rootDotFill : palette.dotFill;
    const radius = isUnderBarre ? dotR - 1.5 : dotR;

    parts.push(`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${fill}"/>`);

    let innerLabel = "";
    if (config.showNoteNames) {
      innerLabel = pitchClassToName(pc, chord.rootName.includes("b"));
    } else if (config.showFingers) {
      const fNum = voicing.fingers[s] ?? 0;
      if (fNum > 0) {
        innerLabel = String(fNum);
      } else if (s === 0 && voicing.usesThumb) {
        // Thumb on the 6th string is labeled "0"
        innerLabel = "0";
      }
    }

    if (innerLabel) {
      const textFill = isRoot && config.theme === "dark" ? "#FFFFFF" : palette.dotTextColor;
      const fs = innerLabel.length > 1 ? Math.max(9, dotR - 1) : Math.max(10.5, dotR + 1.5);
      parts.push(
        `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${fs}" font-weight="700" fill="${textFill}">${escapeXml(innerLabel)}</text>`
      );
    }
  }

  // 8. Optional tuning labels footer beneath strings (auto-shown for non-standard tunings)
  if (showTuning) {
    const labels = getActiveTuningLabels(instrument);
    const labelY = gridY + gridH + 20;
    const fontSize = sCount >= 7 ? 10.5 : 12;
    for (let s = 0; s < sCount; s++) {
      const lbl = labels[s] ?? "";
      if (!lbl) continue;
      parts.push(
        `<text x="${stringX(s)}" y="${labelY}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${fontSize}" font-weight="600" fill="${palette.fretLabelColor}">${escapeXml(lbl)}</text>`
      );
    }
  }

  parts.push(`</g>`);
  return parts.join("");
}

/**
 * Renders a crisp floating 2-octave piano keyboard chord diagram (fixed 14 white keys,
 * anchored at C or F — or lowest white key fallback — so no chord is ever squashed).
 */
function renderPianoChordGroup(
  chord: ChordSymbol,
  voicing: ChordVoicing,
  config: RenderConfig,
  offsetX: number,
  offsetY: number
): string {
  const palette = CHORD_THEMES[config.theme] ?? CHORD_THEMES.light;
  const midiList = voicing.midiNotes ?? [];
  const activeMidi = new Set(midiList);
  const preferFlats = chord.rootName.includes("b");
  const { startMidi, whiteCount } = computePianoKeyboardWindow(midiList);

  const padX = 14;
  const kbY = 58;
  const kbW = PIANO_CARD_W - padX * 2;
  const whiteW = kbW / whiteCount;
  const whiteH = 108;
  const blackW = whiteW * 0.62;
  const blackH = 66;

  // Build ordered key descriptors for the floating 14-white-key window starting at `startMidi`
  const whiteKeys: Array<{ midi: number; pc: PitchClass; x: number }> = [];
  const blackKeys: Array<{ midi: number; pc: PitchClass; x: number }> = [];

  let wIdx = 0;
  let m = startMidi;
  while (wIdx < whiteCount) {
    const pc = (((m % 12) + 12) % 12) as PitchClass;
    if (!isBlackMidi(m)) {
      whiteKeys.push({ midi: m, pc, x: padX + wIdx * whiteW });
      wIdx++;
    } else if (wIdx > 0 && wIdx < whiteCount) {
      // Positioned cleanly straddling the gap between previous white key (wIdx - 1) and next (wIdx)
      const boundaryX = padX + wIdx * whiteW;
      blackKeys.push({ midi: m, pc, x: boundaryX - blackW / 2 });
    }
    m++;
  }

  const parts: string[] = [];
  parts.push(`<g transform="translate(${offsetX},${offsetY})">`);

  // Chord title
  const titleLen = chord.displayName.length;
  const titleFontSize = titleLen <= 5 ? 28 : titleLen <= 8 ? 23 : 19;
  parts.push(
    `<text x="${PIANO_CARD_W / 2}" y="34" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${titleFontSize}" font-weight="700" fill="${palette.titleColor}">${escapeXml(chord.displayName)}</text>`
  );

  // Subtle inversion subtitle
  if (voicing.label) {
    parts.push(
      `<text x="${PIANO_CARD_W / 2}" y="50" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="500" fill="${palette.fretLabelColor}">${escapeXml(voicing.label)}</text>`
    );
  }

  const whiteDefaultFill = config.theme === "dark" ? "#F3F4F6" : "#FFFFFF";
  const whiteActiveFill =
    config.theme === "print-bw" ? "#D4D4D4" : config.theme === "dark" ? "#BFDBFE" : "#DBEAFE";
  const whiteRootFill =
    config.theme === "print-bw" ? "#BDBDBD" : config.theme === "dark" ? "#93C5FD" : "#BFDBFE";
  const keyBorder = config.theme === "dark" ? "#374151" : "#374151";

  // 1. White keys
  for (const wk of whiteKeys) {
    const pressed = activeMidi.has(wk.midi);
    const isRoot = pressed && config.highlightRoot && wk.pc === chord.root;
    const fill = !pressed ? whiteDefaultFill : isRoot ? whiteRootFill : whiteActiveFill;

    parts.push(
      `<rect x="${wk.x.toFixed(2)}" y="${kbY}" width="${whiteW.toFixed(2)}" height="${whiteH}" rx="2" fill="${fill}" stroke="${keyBorder}" stroke-width="1.2"/>`
    );

    if (pressed) {
      const cx = wk.x + whiteW / 2;
      const cy = kbY + whiteH - 16;
      const dotFill = isRoot ? palette.rootDotFill : palette.dotFill;
      parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy}" r="6.2" fill="${dotFill}"/>`);

      if (config.showNoteNames) {
        const lbl = pitchClassToName(wk.pc, preferFlats);
        const textFill = isRoot && config.theme === "dark" ? "#FFFFFF" : palette.dotTextColor;
        parts.push(
          `<text x="${cx.toFixed(2)}" y="${cy + 3.2}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="8.5" font-weight="700" fill="${textFill}">${escapeXml(lbl)}</text>`
        );
      }
    }
  }

  // 2. Black keys (drawn on top of white keys)
  for (const bk of blackKeys) {
    const pressed = activeMidi.has(bk.midi);
    const isRoot = pressed && config.highlightRoot && bk.pc === chord.root;
    const baseFill = config.theme === "dark" ? "#111827" : "#1F2937";
    const pressedFill = isRoot
      ? palette.rootDotFill
      : config.theme === "print-bw"
        ? "#000000"
        : "#2563EB";

    parts.push(
      `<rect x="${bk.x.toFixed(2)}" y="${kbY}" width="${blackW.toFixed(2)}" height="${blackH}" rx="2" fill="${pressed ? pressedFill : baseFill}" stroke="${keyBorder}" stroke-width="1"/>`
    );

    if (pressed) {
      const cx = bk.x + blackW / 2;
      const cy = kbY + blackH - 12;
      parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy}" r="4.1" fill="#FFFFFF"/>`);
    }
  }

  // Crisp outer keyboard frame
  parts.push(
    `<rect x="${padX}" y="${kbY}" width="${kbW}" height="${whiteH}" rx="3" fill="none" stroke="${palette.nutColor}" stroke-width="1.8"/>`
  );

  parts.push(`</g>`);
  return parts.join("");
}

/**
 * Renders one chord, a progression strip of chords (optionally framed by repeat bars,
 * volta brackets, codas, segno, D.S./D.C./Fine), or a standalone musical notation mark cell.
 */
export function renderCellDiagramsSvgWithMetrics(
  items: ChordDiagramItem[],
  config: RenderConfig = DEFAULT_RENDER_CONFIG,
  instrument: ActiveInstrumentConfig = DEFAULT_INSTRUMENT_CONFIG,
  marks?: CellNotationMarks,
  options?: RenderCellSvgOptions
): RenderedSvgResult {
  const profile = getInstrumentProfile(instrument.instrumentId);
  const isPianoProfile = profile.kind === "piano";
  const defaultCardH = isPianoProfile ? PIANO_CARD_H : FRETTED_CARD_H;

  if (items.length === 0) {
    if (marks) {
      const standalone = renderStandaloneNotationSvgWithMetrics(marks, config, {
        reserveHeaderSpace: options?.reserveHeaderSpace,
        baseBodyH: defaultCardH,
      });
      return { ...standalone, baseCardHeight: defaultCardH };
    }
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" width="1" height="1"></svg>`,
      width: 1,
      height: 1,
      baseCardHeight: defaultCardH,
    };
  }

  const isPiano = isPianoProfile || items[0].voicing.shapeFamily === "piano";

  let cardW: number;
  let cardH: number;
  if (isPiano) {
    cardW = PIANO_CARD_W;
    cardH = PIANO_CARD_H;
  } else {
    const sCount = Math.max(
      3,
      items[0].voicing.frets.length || instrument.tuningMidi.length || 6
    );
    cardW = getFrettedCardGeometry(sCount).cardW;
    cardH = FRETTED_CARD_H;
  }

  const palette = CHORD_THEMES[config.theme] ?? CHORD_THEMES.light;
  const accent = config.theme === "print-bw" ? palette.titleColor : palette.rootDotFill;
  const maxPerRow = Math.max(
    1,
    isPiano ? Math.min(config.maxChordsPerRow, 3) : config.maxChordsPerRow
  );
  const cols = Math.min(items.length, maxPerRow);
  const rows = Math.ceil(items.length / maxPerRow);

  const hasInnerRepeat = items.some((it) => Boolean(it.repeatBefore));
  const gapX = items.length > 1 ? (hasInnerRepeat ? 40 : 12) : 0;
  const gapY = rows > 1 ? 12 : 0;
  const padX = items.length > 1 || marks ? 8 : 0;
  // Keep vertical body padding = 0 so `Am`, `|: Am`, and `Am F C G` all share the exact same `cardH`!
  const padY = 0;

  const leftRepeatMargin = marks?.repeatStart ? 28 : 0;
  const rightRepeatMargin = marks?.repeatEnd ? 28 : 0;

  const hasOwnHeader = hasHeaderNotationMarks(marks);
  const reserveHeader = hasOwnHeader || Boolean(options?.reserveHeaderSpace);
  const headerH = reserveHeader ? NOTATION_HEADER_H : 0;

  const contentW = cols * cardW + (cols - 1) * gapX;
  const totalW = padX * 2 + leftRepeatMargin + contentW + rightRepeatMargin;
  const bodyH = rows * cardH + (rows - 1) * gapY;
  const totalH = padY * 2 + headerH + bodyH;

  const body: string[] = [];

  if (palette.background !== "none") {
    // Keep the reserved top header area genuinely transparent on sibling cells without their own signs
    const bgY = hasOwnHeader ? 0 : headerH;
    const bgH = totalH - bgY;
    body.push(
      `<rect x="0" y="${bgY}" width="${totalW}" height="${bgH}" rx="12" fill="${palette.background}"/>`
    );
  }

  const contentX0 = padX + leftRepeatMargin;
  const contentY0 = padY + headerH;

  // 1. Header Strip (Volta bracket, Segno/Coda leading marks, To Coda/D.S./Fine/×2 trailing marks)
  if (hasOwnHeader && marks) {
    const headerCy = padY + NOTATION_HEADER_H / 2;
    let leftCursor = padX + 4;

    if (marks.leadingMarks) {
      for (const mk of marks.leadingMarks) {
        const rendered = renderNavBadgeSvg(mk, leftCursor, headerCy, palette, accent);
        body.push(rendered.svg);
        leftCursor += rendered.width + 8;
      }
    }

    const trailingParts: Array<{ svg: string; width: number }> = [];
    if (marks.repeatCount && marks.repeatCount >= 2) {
      const txt = `×${marks.repeatCount}`;
      const w = txt.length * 10 + 12;
      trailingParts.push({
        svg: `<text x="0" y="${headerCy + 5}" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="${accent}">${txt}</text>`,
        width: w,
      });
    }
    if (marks.trailingMarks) {
      for (const mk of marks.trailingMarks) {
        trailingParts.push(renderNavBadgeSvg(mk, 0, headerCy, palette, accent));
      }
    }

    let rightEdge = totalW - padX - 4;
    for (let i = trailingParts.length - 1; i >= 0; i--) {
      const part = trailingParts[i];
      rightEdge -= part.width;
      body.push(`<g transform="translate(${rightEdge},0)">${part.svg}</g>`);
      rightEdge -= 6;
    }

    if (marks.volta) {
      const vx1 = Math.max(contentX0, leftCursor);
      const vx2 = Math.max(vx1 + 60, rightEdge);
      body.push(
        renderVoltaBracketSvg(
          marks.volta,
          vx1,
          vx2,
          padY + 5,
          24,
          Boolean(marks.repeatEnd),
          palette.titleColor
        )
      );
    }
  }

  // 2. Outer Start & End Repeat Barlines (`|:` on left, `:|` on right)
  const barTop = contentY0 + (isPiano ? 48 : 54);
  const barBot = contentY0 + bodyH - 18;
  if (marks?.repeatStart) {
    body.push(renderRepeatBarSvg("start", padX + 2, barTop, barBot, palette.nutColor).svg);
  }
  if (marks?.repeatEnd) {
    body.push(
      renderRepeatBarSvg(
        "end",
        totalW - padX - rightRepeatMargin + 4,
        barTop,
        barBot,
        palette.nutColor
      ).svg
    );
  }

  // 3. Chord Diagrams + Inline Barlines / Inline Repeat Barlines
  items.forEach((item, index) => {
    const row = Math.floor(index / maxPerRow);
    const col = index % maxPerRow;
    const ox = contentX0 + col * (cardW + gapX);
    const oy = contentY0 + row * (cardH + gapY);

    if (col > 0) {
      if (item.repeatBefore) {
        const rw = item.repeatBefore === "both" ? 36 : 22;
        const repX = ox - gapX / 2 - rw / 2;
        body.push(
          renderRepeatBarSvg(
            item.repeatBefore,
            repX,
            oy + (isPiano ? 48 : 54),
            oy + cardH - 18,
            palette.nutColor
          ).svg
        );
      } else if (config.showBarDividers && item.barBefore) {
        const divX = ox - gapX / 2;
        body.push(
          `<line x1="${divX}" y1="${oy + 22}" x2="${divX}" y2="${oy + cardH - 16}" stroke="${palette.dividerColor}" stroke-width="2" stroke-dasharray="5 4"/>`
        );
      }
    }

    if (isPiano) {
      body.push(renderPianoChordGroup(item.chord, item.voicing, config, ox, oy));
    } else {
      body.push(
        renderFrettedChordGroup(item.chord, item.voicing, config, instrument, ox, oy)
      );
    }
  });

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">` +
    body.join("") +
    `</svg>`;

  return { svg, width: totalW, height: totalH, baseCardHeight: cardH };
}

/**
 * Convenience wrapper returning only the SVG string.
 */
export function renderCellDiagramsSvg(
  items: ChordDiagramItem[],
  config: RenderConfig = DEFAULT_RENDER_CONFIG,
  instrument: ActiveInstrumentConfig = DEFAULT_INSTRUMENT_CONFIG,
  marks?: CellNotationMarks,
  options?: RenderCellSvgOptions
): string {
  return renderCellDiagramsSvgWithMetrics(items, config, instrument, marks, options).svg;
}

/**
 * Convenience wrapper for rendering a single chord diagram SVG.
 */
export function renderSingleChordSvg(
  chord: ChordSymbol,
  voicing: ChordVoicing,
  config: RenderConfig = DEFAULT_RENDER_CONFIG,
  instrument: ActiveInstrumentConfig = DEFAULT_INSTRUMENT_CONFIG
): string {
  return renderCellDiagramsSvg([{ chord, voicing }], config, instrument);
}
