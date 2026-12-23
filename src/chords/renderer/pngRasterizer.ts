export interface RasterizedPng {
  /** Pure Base64 PNG payload (without `data:image/png;base64,` prefix) */
  base64: string;
  /** Raw PNG bytes (for OOXML/JSZip fallback adapter) */
  bytes: Uint8Array;
  width: number;
  height: number;
}

/**
 * Rasterizes an SVG string into a Hi-DPI PNG in browser/WebView2 runtime using HTML5 Canvas.
 */
export async function rasterizeSvgToPng(
  svgXml: string,
  logicalWidth: number,
  logicalHeight: number,
  dprScale: number = 3
): Promise<RasterizedPng> {
  const width = Math.round(logicalWidth * dprScale);
  const height = Math.round(logicalHeight * dprScale);

  const blob = new Blob([svgXml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to decode SVG into HTMLImageElement"));
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not acquire 2D canvas context");
    }

    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/png");
    const prefix = "data:image/png;base64,";
    const base64 = dataUrl.startsWith(prefix) ? dataUrl.slice(prefix.length) : dataUrl;

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return { base64, bytes, width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}
