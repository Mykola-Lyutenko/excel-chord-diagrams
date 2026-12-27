import type { WavBitDepth } from "../types";

/**
 * Encodes stereo Float32 PCM buffers (`-1..+1`) into a standard RIFF/WAVE binary (`Uint8Array`).
 * Supports both 16-bit and 24-bit signed little-endian PCM at any sample rate (22.05..96 kHz).
 */
export function encodeStereoWav(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  bitDepth: WavBitDepth = 16
): Uint8Array {
  const numFrames = Math.min(left.length, right.length);
  const numChannels = 2;
  const bytesPerSample = bitDepth === 24 ? 3 : 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const totalSize = 44 + dataSize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // RIFF header
  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, "WAVE");

  // fmt chunk
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Format 1 = Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // data chunk
  writeAscii(view, 36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  if (bitDepth === 16) {
    for (let i = 0; i < numFrames; i++) {
      const l = clampSample(left[i]);
      const r = clampSample(right[i]);
      view.setInt16(offset, l < 0 ? Math.round(l * 0x8000) : Math.round(l * 0x7fff), true);
      offset += 2;
      view.setInt16(offset, r < 0 ? Math.round(r * 0x8000) : Math.round(r * 0x7fff), true);
      offset += 2;
    }
  } else {
    // 24-bit signed little-endian PCM
    for (let i = 0; i < numFrames; i++) {
      const l = clampSample(left[i]);
      const r = clampSample(right[i]);
      const li = l < 0 ? Math.round(l * 0x800000) : Math.round(l * 0x7fffff);
      const ri = r < 0 ? Math.round(r * 0x800000) : Math.round(r * 0x7fffff);
      bytes[offset++] = li & 0xff;
      bytes[offset++] = (li >> 8) & 0xff;
      bytes[offset++] = (li >> 16) & 0xff;
      bytes[offset++] = ri & 0xff;
      bytes[offset++] = (ri >> 8) & 0xff;
      bytes[offset++] = (ri >> 16) & 0xff;
    }
  }

  return bytes;
}

function clampSample(x: number): number {
  if (!Number.isFinite(x)) return 0;
  return x < -1 ? -1 : x > 1 ? 1 : x;
}

function writeAscii(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}
