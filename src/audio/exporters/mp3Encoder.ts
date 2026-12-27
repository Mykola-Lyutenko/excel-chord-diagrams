import type { Mp3BitrateKbps, Mp3SampleRateValue } from "../types";

/**
 * Lazily loads `@breezystack/lamejs` and encodes stereo Float32 PCM (`-1..+1`)
 * into a standard MPEG-1/2 Layer III MP3 binary (`Uint8Array`).
 * Supports sample rates `22050 | 32000 | 44100 | 48000 Hz` and bitrates `128 | 192 | 320 kbps`.
 */
export async function encodeStereoMp3(
  left: Float32Array,
  right: Float32Array,
  sampleRate: Mp3SampleRateValue,
  bitrateKbps: Mp3BitrateKbps = 192
): Promise<Uint8Array> {
  const lameMod = await import("@breezystack/lamejs");
  const Mp3Encoder =
    lameMod.Mp3Encoder ??
    (lameMod as unknown as { default?: { Mp3Encoder?: typeof lameMod.Mp3Encoder } }).default
      ?.Mp3Encoder;

  if (!Mp3Encoder) {
    throw new Error("MP3 encoder module failed to initialize.");
  }

  const numFrames = Math.min(left.length, right.length);
  const leftInt16 = floatToInt16(left, numFrames);
  const rightInt16 = floatToInt16(right, numFrames);

  const encoder = new Mp3Encoder(2, sampleRate, bitrateKbps);
  const chunks: Uint8Array[] = [];
  const blockSize = 1152;

  for (let i = 0; i < numFrames; i += blockSize) {
    const end = Math.min(numFrames, i + blockSize);
    const lChunk = leftInt16.subarray(i, end);
    const rChunk = rightInt16.subarray(i, end);
    const encoded = encoder.encodeBuffer(lChunk, rChunk);
    if (encoded && encoded.length > 0) {
      chunks.push(new Uint8Array(encoded));
    }
  }

  const tail = encoder.flush();
  if (tail && tail.length > 0) {
    chunks.push(new Uint8Array(tail));
  }

  let totalBytes = 0;
  for (const c of chunks) totalBytes += c.length;
  const out = new Uint8Array(totalBytes);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

function floatToInt16(src: Float32Array, len: number): Int16Array {
  const dst = new Int16Array(len);
  for (let i = 0; i < len; i++) {
    const s = src[i];
    const clamped = !Number.isFinite(s) ? 0 : s < -1 ? -1 : s > 1 ? 1 : s;
    dst[i] = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }
  return dst;
}
