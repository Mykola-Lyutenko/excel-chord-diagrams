import type { Mp3BitrateKbps, Mp3SampleRateValue } from "../types";

export type Mp3EncodeProgressCallback = (fraction: number) => void;

type Mp3EncoderInstance = {
  configure: (params: {
    channels: 1 | 2;
    sampleRate: number;
    bitrate: Mp3BitrateKbps;
  }) => void;
  encode: (samples: readonly Float32Array[]) => Uint8Array;
  finalize: () => Uint8Array;
};

async function createFastWasmMp3Encoder(): Promise<Mp3EncoderInstance> {
  const { createMp3Encoder } = await import("wasm-media-encoders");
  return (await createMp3Encoder()) as unknown as Mp3EncoderInstance;
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Encodes stereo Float32 PCM (`-1..+1`) into a standard MPEG-1/2 Layer III MP3 binary (`Uint8Array`)
 * using the WebAssembly-compiled C `libmp3lame` codec (`wasm-media-encoders`, ~130 KB WASM).
 *
 * Processes audio in small chunks and yields periodically to the event loop so the UI stays
 * 100% responsive and reports live progress (`0..1`) even on 5–10 minute songs.
 */
export async function encodeStereoMp3(
  left: Float32Array,
  right: Float32Array,
  sampleRate: Mp3SampleRateValue,
  bitrateKbps: Mp3BitrateKbps = 192,
  onProgress?: Mp3EncodeProgressCallback
): Promise<Uint8Array> {
  const numFrames = Math.min(left.length, right.length);
  if (numFrames <= 0) {
    return new Uint8Array(0);
  }

  const encoder = await createFastWasmMp3Encoder();
  encoder.configure({
    channels: 2,
    sampleRate,
    bitrate: bitrateKbps,
  });

  // ~0.5 second per chunk (~6–12 ms of WASM work) keeps main thread smooth & responsive
  const chunkFrames = Math.max(11520, Math.round(sampleRate * 0.5));
  const chunks: Uint8Array[] = [];
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : 0;

  onProgress?.(0);

  for (let offset = 0; offset < numFrames; offset += chunkFrames) {
    const end = Math.min(numFrames, offset + chunkFrames);
    const lSlice = sanitizePcmSlice(left.subarray(offset, end));
    const rSlice = sanitizePcmSlice(right.subarray(offset, end));

    const encoded = encoder.encode([lSlice, rSlice]);
    if (encoded && encoded.length > 0) {
      // Must copy: WASM output buffer is reused across encode() calls!
      chunks.push(new Uint8Array(encoded));
    }

    const frac = Math.min(0.99, end / numFrames);
    onProgress?.(frac);

    const now = typeof performance !== "undefined" ? performance.now() : 0;
    if (end < numFrames && now - lastYieldAt >= 24) {
      await yieldToEventLoop();
      lastYieldAt = typeof performance !== "undefined" ? performance.now() : 0;
    }
  }

  const tail = encoder.finalize();
  if (tail && tail.length > 0) {
    chunks.push(new Uint8Array(tail));
  }

  let totalBytes = 0;
  for (const c of chunks) totalBytes += c.length;
  const out = new Uint8Array(totalBytes);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }

  onProgress?.(1);
  return out;
}

function sanitizePcmSlice(slice: Float32Array): Float32Array {
  // Fast scan: if all samples are already finite & in [-1, 1], return zero-copy subarray
  let needsClamp = false;
  for (let i = 0; i < slice.length; i++) {
    const v = slice[i];
    if (!Number.isFinite(v) || v < -1 || v > 1) {
      needsClamp = true;
      break;
    }
  }
  if (!needsClamp) return slice;

  const clean = new Float32Array(slice.length);
  for (let i = 0; i < slice.length; i++) {
    const v = slice[i];
    clean[i] = !Number.isFinite(v) ? 0 : v < -1 ? -1 : v > 1 ? 1 : v;
  }
  return clean;
}
