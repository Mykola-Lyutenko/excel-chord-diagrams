import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter: None
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", idat),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function roundedRectSdf(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
}

function blendPixel(dst, idx, r, g, b, a) {
  if (a <= 0) return;
  const srcA = clamp01(a);
  const dstA = dst[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  dst[idx] = Math.round((r * srcA + dst[idx] * dstA * (1 - srcA)) / outA);
  dst[idx + 1] = Math.round((g * srcA + dst[idx + 1] * dstA * (1 - srcA)) / outA);
  dst[idx + 2] = Math.round((b * srcA + dst[idx + 2] * dstA * (1 - srcA)) / outA);
  dst[idx + 3] = Math.round(outA * 255);
}

/**
 * Renders a crisp anti-aliased Chord Diagrams app icon (blue gradient rounded square + white chord grid).
 */
function renderChordIcon(size, { maskable = false, squareBg = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const ss = 2; // 2x2 supersampling
  const scale = maskable ? 0.68 : 0.82;
  const pad = (1 - scale) / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let accR = 0;
      let accG = 0;
      let accB = 0;
      let accA = 0;

      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const u = (x + (sx + 0.5) / ss) / size;
          const v = (y + (sy + 0.5) / ss) / size;

          // Background gradient (#2563EB -> #1D4ED8 -> #1E40AF)
          const t = clamp01((u * 0.45 + v * 0.75));
          const bgR = 37 * (1 - t) + 23 * t;
          const bgG = 109 * (1 - t) + 64 * t;
          const bgB = 246 * (1 - t) + 186 * t;

          let bgAlpha = 1;
          if (!maskable && !squareBg) {
            const d = roundedRectSdf(u, v, 0.5, 0.5, 0.46, 0.46, 0.14);
            bgAlpha = clamp01(0.5 - d * size);
          }

          let pr = bgR;
          let pg = bgG;
          let pb = bgB;
          let pa = bgAlpha;

          // Inner chord grid coordinates normalized to [0, 1] inside safe zone
          const gx = (u - pad) / scale;
          const gy = (v - pad) / scale;

          // White rounded card inside the blue icon
          const cardD = roundedRectSdf(gx, gy, 0.5, 0.52, 0.38, 0.40, 0.08);
          if (cardD < 1 / size) {
            const ca = clamp01(0.5 - cardD * size * scale) * 0.98;
            // Subtle shadow/white fill
            pr = pr * (1 - ca) + 255 * ca;
            pg = pg * (1 - ca) + 255 * ca;
            pb = pb * (1 - ca) + 255 * ca;
            pa = Math.max(pa, ca * bgAlpha);

            // Fretboard bounds inside card: x in [0.24, 0.76], y in [0.26, 0.80]
            const left = 0.25;
            const right = 0.75;
            const top = 0.28;
            const bottom = 0.79;
            const cols = 4; // 5 vertical strings
            const rows = 3; // 4 horizontal frets

            // Thick top nut bar
            const nutD = roundedRectSdf(gx, gy, 0.5, top, (right - left) / 2 + 0.015, 0.024, 0.01);
            if (nutD < 0.01) {
              const na = clamp01(0.5 - nutD * size * scale);
              pr = pr * (1 - na) + 27 * na;
              pg = pg * (1 - na) + 31 * na;
              pb = pb * (1 - na) + 38 * na;
            }

            // Grid lines (strings & frets)
            let onLine = 0;
            if (gy >= top && gy <= bottom && gx >= left - 0.02 && gx <= right + 0.02) {
              for (let c = 0; c <= cols; c++) {
                const sxPos = left + ((right - left) * c) / cols;
                const dLine = Math.abs(gx - sxPos) - 0.011;
                onLine = Math.max(onLine, clamp01(0.5 - dLine * size * scale));
              }
            }
            if (gx >= left && gx <= right && gy >= top && gy <= bottom + 0.02) {
              for (let r = 1; r <= rows; r++) {
                const syPos = top + ((bottom - top) * r) / rows;
                const dLine = Math.abs(gy - syPos) - 0.010;
                onLine = Math.max(onLine, clamp01(0.5 - dLine * size * scale));
              }
            }
            if (onLine > 0) {
              pr = pr * (1 - onLine) + 55 * onLine;
              pg = pg * (1 - onLine) + 65 * onLine;
              pb = pb * (1 - onLine) + 81 * onLine;
            }

            // Open string circle above nut (string 1 & 5)
            const openCircles = [
              { cx: left, cy: top - 0.075 },
              { cx: right, cy: top - 0.075 },
            ];
            for (const oc of openCircles) {
              const dist = Math.abs(Math.hypot(gx - oc.cx, gy - oc.cy) - 0.032) - 0.010;
              const oa = clamp01(0.5 - dist * size * scale);
              if (oa > 0) {
                pr = pr * (1 - oa) + 26 * oa;
                pg = pg * (1 - oa) + 102 * oa;
                pb = pb * (1 - oa) + 245 * oa;
              }
            }

            // 3 Iconic chord finger dots (Am / C triangle shape)
            const fretStep = (bottom - top) / rows;
            const strStep = (right - left) / cols;
            const dots = [
              { cx: left + strStep * 1, cy: top + fretStep * 1.5, root: true },
              { cx: left + strStep * 2, cy: top + fretStep * 1.5, root: false },
              { cx: left + strStep * 3, cy: top + fretStep * 0.5, root: false },
            ];
            for (const dot of dots) {
              const dist = Math.hypot(gx - dot.cx, gy - dot.cy) - 0.052;
              const da = clamp01(0.5 - dist * size * scale);
              if (da > 0) {
                const dr = dot.root ? 26 : 17;
                const dg = dot.root ? 102 : 24;
                const db = dot.root ? 245 : 39;
                pr = pr * (1 - da) + dr * da;
                pg = pg * (1 - da) + dg * da;
                pb = pb * (1 - da) + db * da;
              }
            }
          }

          accR += pr * pa;
          accG += pg * pa;
          accB += pb * pa;
          accA += pa;
        }
      }

      const samples = ss * ss;
      const outA = accA / samples;
      const idx = (y * size + x) * 4;
      if (outA > 0) {
        blendPixel(
          rgba,
          idx,
          accR / accA,
          accG / accA,
          accB / accA,
          outA
        );
      }
    }
  }

  return encodePngRgba(size, size, rgba);
}

const outDir = path.resolve("assets/icons");
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(path.join(outDir, "icon-192.png"), renderChordIcon(192));
fs.writeFileSync(path.join(outDir, "icon-512.png"), renderChordIcon(512));
fs.writeFileSync(
  path.join(outDir, "icon-maskable-512.png"),
  renderChordIcon(512, { maskable: true })
);
fs.writeFileSync(
  path.join(outDir, "apple-touch-icon-180.png"),
  renderChordIcon(180, { squareBg: true })
);

console.log("Generated crisp PWA icons in assets/icons/");
