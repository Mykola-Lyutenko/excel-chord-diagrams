import type { jsPDF } from "jspdf";
import { PDF_FONT_FAMILY, type PdfFontStyle } from "./pdfFonts";

interface Transform2D {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function unescapeXml(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&");
}

function parseHexColor(color: string | undefined): RgbColor | null {
  if (!color) return null;
  const trimmed = color.trim().toLowerCase();
  if (trimmed === "none" || trimmed === "transparent") return null;
  if (trimmed === "black") return { r: 0, g: 0, b: 0 };
  if (trimmed === "white") return { r: 255, g: 255, b: 255 };

  const hex = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return { r, g, b };
  }
  if (hex.length === 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
    return { r, g, b };
  }
  return null;
}

function parseAttrs(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(rawAttrs)) !== null) {
    attrs[m[1]] = m[2] !== undefined ? m[2] : (m[3] ?? "");
  }
  return attrs;
}

function numAttr(attrs: Record<string, string>, key: string, fallback = 0): number {
  const v = attrs[key];
  if (v === undefined) return fallback;
  const n = Number.parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

function composeTransform(parent: Transform2D, transformAttr: string | undefined): Transform2D {
  if (!transformAttr) return parent;
  let { tx, ty, sx, sy } = parent;

  const fnRe = /(translate|scale)\s*\(([^)]*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = fnRe.exec(transformAttr)) !== null) {
    const fn = m[1];
    const nums = m[2]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite);
    if (fn === "translate" && nums.length >= 1) {
      const dx = nums[0];
      const dy = nums[1] ?? 0;
      tx += dx * sx;
      ty += dy * sy;
    } else if (fn === "scale" && nums.length >= 1) {
      const fx = nums[0];
      const fy = nums[1] ?? fx;
      sx *= fx;
      sy *= fy;
    }
  }
  return { tx, ty, sx, sy };
}

function mapLineCap(cap: string | undefined): "butt" | "round" | "projecting" {
  if (cap === "round") return "round";
  if (cap === "square") return "projecting";
  return "butt";
}

function mapLineJoin(join: string | undefined): "miter" | "round" | "bevel" {
  if (join === "round") return "round";
  if (join === "bevel") return "bevel";
  return "miter";
}

function applyPaintState(
  doc: jsPDF,
  attrs: Record<string, string>,
  scale: number
): { style: "F" | "S" | "FD" | null; dashed: boolean } {
  const fillRgb = parseHexColor(attrs.fill);
  const strokeRgb = parseHexColor(attrs.stroke);

  if (fillRgb) {
    doc.setFillColor(fillRgb.r, fillRgb.g, fillRgb.b);
  }

  let dashed = false;
  if (strokeRgb) {
    doc.setDrawColor(strokeRgb.r, strokeRgb.g, strokeRgb.b);
    const sw = numAttr(attrs, "stroke-width", 1) * scale;
    doc.setLineWidth(Math.max(0.15, sw));
    doc.setLineCap(mapLineCap(attrs["stroke-linecap"]));
    doc.setLineJoin(mapLineJoin(attrs["stroke-linejoin"]));

    const dashAttr = attrs["stroke-dasharray"];
    if (dashAttr && dashAttr !== "none") {
      const dashNums = dashAttr
        .trim()
        .split(/[\s,]+/)
        .map((n) => Number.parseFloat(n) * scale)
        .filter((n) => Number.isFinite(n) && n > 0);
      if (dashNums.length > 0) {
        doc.setLineDashPattern(dashNums, 0);
        dashed = true;
      }
    }
  }

  const style: "F" | "S" | "FD" | null =
    fillRgb && strokeRgb ? "FD" : fillRgb ? "F" : strokeRgb ? "S" : null;
  return { style, dashed };
}

function drawSvgPath(
  doc: jsPDF,
  d: string,
  tr: Transform2D,
  style: "F" | "S" | "FD"
): void {
  const tokenRe = /[MmLlHhVvCcZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
  const tokens = d.match(tokenRe);
  if (!tokens || tokens.length === 0) return;

  const ops: Array<{ op: string; c: number[] }> = [];
  let i = 0;
  let cmd = "";
  let curX = 0;
  let curY = 0;
  let startX = 0;
  let startY = 0;

  const isCmd = (tok: string) => /^[A-Za-z]$/.test(tok);
  const nextNum = () => Number.parseFloat(tokens[i++] ?? "0");
  const px = (x: number) => tr.tx + x * tr.sx;
  const py = (y: number) => tr.ty + y * tr.sy;

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    } else if (!cmd) {
      break;
    }

    switch (cmd) {
      case "M":
      case "m": {
        const x = nextNum();
        const y = nextNum();
        curX = cmd === "m" ? curX + x : x;
        curY = cmd === "m" ? curY + y : y;
        startX = curX;
        startY = curY;
        ops.push({ op: "m", c: [px(curX), py(curY)] });
        // Subsequent coordinate pairs after M/m are implicit L/l
        cmd = cmd === "m" ? "l" : "L";
        break;
      }
      case "L":
      case "l": {
        const x = nextNum();
        const y = nextNum();
        curX = cmd === "l" ? curX + x : x;
        curY = cmd === "l" ? curY + y : y;
        ops.push({ op: "l", c: [px(curX), py(curY)] });
        break;
      }
      case "H":
      case "h": {
        const x = nextNum();
        curX = cmd === "h" ? curX + x : x;
        ops.push({ op: "l", c: [px(curX), py(curY)] });
        break;
      }
      case "V":
      case "v": {
        const y = nextNum();
        curY = cmd === "v" ? curY + y : y;
        ops.push({ op: "l", c: [px(curX), py(curY)] });
        break;
      }
      case "C":
      case "c": {
        const x1 = nextNum();
        const y1 = nextNum();
        const x2 = nextNum();
        const y2 = nextNum();
        const x3 = nextNum();
        const y3 = nextNum();
        const ax1 = cmd === "c" ? curX + x1 : x1;
        const ay1 = cmd === "c" ? curY + y1 : y1;
        const ax2 = cmd === "c" ? curX + x2 : x2;
        const ay2 = cmd === "c" ? curY + y2 : y2;
        const ax3 = cmd === "c" ? curX + x3 : x3;
        const ay3 = cmd === "c" ? curY + y3 : y3;
        ops.push({
          op: "c",
          c: [px(ax1), py(ay1), px(ax2), py(ay2), px(ax3), py(ay3)],
        });
        curX = ax3;
        curY = ay3;
        break;
      }
      case "Z":
      case "z": {
        ops.push({ op: "h", c: [] });
        curX = startX;
        curY = startY;
        break;
      }
      default:
        // Unsupported command: advance to avoid infinite loop
        i++;
        break;
    }
  }

  if (ops.length === 0) return;

  doc.path(ops);
  if (style === "FD") {
    doc.fillStroke();
  } else if (style === "F") {
    doc.fill();
  } else {
    doc.stroke();
  }
}

function resolveFontStyle(attrs: Record<string, string>): PdfFontStyle {
  const weightRaw = attrs["font-weight"] ?? "";
  const weightNum = Number.parseInt(weightRaw, 10);
  const isBold =
    weightRaw === "bold" ||
    weightRaw === "bolder" ||
    (Number.isFinite(weightNum) && weightNum >= 600);
  const isItalic = attrs["font-style"] === "italic" || attrs["font-style"] === "oblique";

  if (isBold && isItalic) return "bolditalic";
  if (isBold) return "bold";
  if (isItalic) return "italic";
  return "normal";
}

/**
 * Renders a chord diagram SVG directly onto a `jsPDF` page as 100% pure PDF vector graphics
 * (paths, rounded rectangles, circles, ellipses, lines, and Unicode TrueType font glyphs).
 *
 * Zero rasterization, zero JPEG artifacts, zero browser DOM dependency.
 */
export function renderSvgToJsPdfVector(
  doc: jsPDF,
  svgXml: string,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number
): void {
  // Parse root SVG viewBox / width / height
  const svgOpenMatch = /<svg\b([^>]*)>/i.exec(svgXml);
  if (!svgOpenMatch) return;

  const svgAttrs = parseAttrs(svgOpenMatch[1]);
  let vbX = 0;
  let vbY = 0;
  let vbW = numAttr(svgAttrs, "width", 200);
  let vbH = numAttr(svgAttrs, "height", 250);

  if (svgAttrs.viewBox) {
    const vb = svgAttrs.viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      [vbX, vbY, vbW, vbH] = vb;
    }
  }

  if (vbW <= 0 || vbH <= 0 || destWidth <= 0 || destHeight <= 0) return;

  const scale = Math.min(destWidth / vbW, destHeight / vbH);
  const rootTransform: Transform2D = {
    tx: destX - vbX * scale,
    ty: destY - vbY * scale,
    sx: scale,
    sy: scale,
  };

  const stack: Transform2D[] = [rootTransform];
  const tagRe =
    /<text\b([^>]*)>([\s\S]*?)<\/text>|<(\/)?(g|rect|line|circle|ellipse|path)\b([^>]*?)(\/?)>/g;

  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(svgXml)) !== null) {
    const tr = stack[stack.length - 1];
    const avgScale = (Math.abs(tr.sx) + Math.abs(tr.sy)) / 2;

    // 1. <text ...>content</text>
    if (m[1] !== undefined) {
      const attrs = parseAttrs(m[1]);
      const content = unescapeXml(m[2] ?? "");
      if (!content) continue;

      const fillRgb = parseHexColor(attrs.fill) ?? { r: 0, g: 0, b: 0 };
      const x = tr.tx + numAttr(attrs, "x", 0) * tr.sx;
      const y = tr.ty + numAttr(attrs, "y", 0) * tr.sy;
      const fontSize = numAttr(attrs, "font-size", 14) * Math.abs(tr.sy);
      const fontStyle = resolveFontStyle(attrs);
      const anchor = attrs["text-anchor"] ?? "start";
      const align: "left" | "center" | "right" =
        anchor === "middle" ? "center" : anchor === "end" ? "right" : "left";
      const letterSpacing = numAttr(attrs, "letter-spacing", 0) * Math.abs(tr.sx);

      doc.setFont(PDF_FONT_FAMILY, fontStyle);
      doc.setFontSize(Math.max(2, fontSize));
      doc.setTextColor(fillRgb.r, fillRgb.g, fillRgb.b);

      doc.text(content, x, y, {
        align,
        baseline: "alphabetic",
        charSpace: letterSpacing > 0 ? letterSpacing : undefined,
      });
      continue;
    }

    const isClose = m[3] === "/";
    const tag = m[4];
    const rawAttrs = m[5] ?? "";
    const isSelfClosing = m[6] === "/";

    if (tag === "g") {
      if (isClose) {
        if (stack.length > 1) stack.pop();
      } else if (!isSelfClosing) {
        const attrs = parseAttrs(rawAttrs);
        stack.push(composeTransform(tr, attrs.transform));
      }
      continue;
    }

    if (isClose) continue;
    const attrs = parseAttrs(rawAttrs);

    if (tag === "rect") {
      const { style, dashed } = applyPaintState(doc, attrs, avgScale);
      if (!style) continue;
      const x = tr.tx + numAttr(attrs, "x", 0) * tr.sx;
      const y = tr.ty + numAttr(attrs, "y", 0) * tr.sy;
      const w = numAttr(attrs, "width", 0) * tr.sx;
      const h = numAttr(attrs, "height", 0) * tr.sy;
      const rx = numAttr(attrs, "rx", 0) * tr.sx;
      const ry = numAttr(attrs, "ry", rx / Math.max(1e-6, tr.sx)) * tr.sy;

      if (w > 0 && h > 0) {
        if (rx > 0 || ry > 0) {
          const clampedRx = Math.min(rx, w / 2);
          const clampedRy = Math.min(ry || rx, h / 2);
          doc.roundedRect(x, y, w, h, clampedRx, clampedRy, style);
        } else {
          doc.rect(x, y, w, h, style);
        }
      }
      if (dashed) doc.setLineDashPattern([], 0);
      continue;
    }

    if (tag === "line") {
      const { style, dashed } = applyPaintState(doc, attrs, avgScale);
      if (!style) continue;
      const x1 = tr.tx + numAttr(attrs, "x1", 0) * tr.sx;
      const y1 = tr.ty + numAttr(attrs, "y1", 0) * tr.sy;
      const x2 = tr.tx + numAttr(attrs, "x2", 0) * tr.sx;
      const y2 = tr.ty + numAttr(attrs, "y2", 0) * tr.sy;
      doc.line(x1, y1, x2, y2, "S");
      if (dashed) doc.setLineDashPattern([], 0);
      continue;
    }

    if (tag === "circle") {
      const { style, dashed } = applyPaintState(doc, attrs, avgScale);
      if (!style) continue;
      const cx = tr.tx + numAttr(attrs, "cx", 0) * tr.sx;
      const cy = tr.ty + numAttr(attrs, "cy", 0) * tr.sy;
      const r = numAttr(attrs, "r", 0) * avgScale;
      if (r > 0) {
        doc.circle(cx, cy, r, style);
      }
      if (dashed) doc.setLineDashPattern([], 0);
      continue;
    }

    if (tag === "ellipse") {
      const { style, dashed } = applyPaintState(doc, attrs, avgScale);
      if (!style) continue;
      const cx = tr.tx + numAttr(attrs, "cx", 0) * tr.sx;
      const cy = tr.ty + numAttr(attrs, "cy", 0) * tr.sy;
      const rx = numAttr(attrs, "rx", 0) * Math.abs(tr.sx);
      const ry = numAttr(attrs, "ry", 0) * Math.abs(tr.sy);
      if (rx > 0 && ry > 0) {
        doc.ellipse(cx, cy, rx, ry, style);
      }
      if (dashed) doc.setLineDashPattern([], 0);
      continue;
    }

    if (tag === "path") {
      const { style, dashed } = applyPaintState(doc, attrs, avgScale);
      if (!style || !attrs.d) continue;
      drawSvgPath(doc, attrs.d, tr, style);
      if (dashed) doc.setLineDashPattern([], 0);
    }
  }

  // Always restore clean default dash & line caps for subsequent drawings
  doc.setLineDashPattern([], 0);
  doc.setLineCap("butt");
  doc.setLineJoin("miter");
}
