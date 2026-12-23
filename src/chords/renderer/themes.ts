import type { RenderThemeId } from "../types";

export interface ChordThemePalette {
  id: RenderThemeId;
  background: string | "none";
  titleColor: string;
  nutColor: string;
  fretColor: string;
  stringColor: string;
  markerColor: string;
  dotFill: string;
  rootDotFill: string;
  dotTextColor: string;
  barreFill: string;
  barreTextColor: string;
  fretLabelColor: string;
  dividerColor: string;
}

export const CHORD_THEMES: Record<RenderThemeId, ChordThemePalette> = {
  light: {
    id: "light",
    background: "#FFFFFF",
    titleColor: "#111827",
    nutColor: "#111827",
    fretColor: "#6B7280",
    stringColor: "#1F2937",
    markerColor: "#374151",
    dotFill: "#111827",
    rootDotFill: "#1A66F5",
    dotTextColor: "#FFFFFF",
    barreFill: "#111827",
    barreTextColor: "#FFFFFF",
    fretLabelColor: "#374151",
    dividerColor: "#D1D5DB",
  },
  "print-bw": {
    id: "print-bw",
    background: "#FFFFFF",
    titleColor: "#000000",
    nutColor: "#000000",
    fretColor: "#000000",
    stringColor: "#000000",
    markerColor: "#000000",
    dotFill: "#000000",
    rootDotFill: "#000000",
    dotTextColor: "#FFFFFF",
    barreFill: "#000000",
    barreTextColor: "#FFFFFF",
    fretLabelColor: "#000000",
    dividerColor: "#666666",
  },
  dark: {
    id: "dark",
    background: "#181B22",
    titleColor: "#F3F4F6",
    nutColor: "#F3F4F6",
    fretColor: "#6B7280",
    stringColor: "#D1D5DB",
    markerColor: "#D1D5DB",
    dotFill: "#E5E7EB",
    rootDotFill: "#3B82F6",
    dotTextColor: "#111827",
    barreFill: "#E5E7EB",
    barreTextColor: "#111827",
    fretLabelColor: "#D1D5DB",
    dividerColor: "#374151",
  },
  transparent: {
    id: "transparent",
    background: "none",
    titleColor: "#111827",
    nutColor: "#111827",
    fretColor: "#4B5563",
    stringColor: "#1F2937",
    markerColor: "#1F2937",
    dotFill: "#111827",
    rootDotFill: "#1A66F5",
    dotTextColor: "#FFFFFF",
    barreFill: "#111827",
    barreTextColor: "#FFFFFF",
    fretLabelColor: "#1F2937",
    dividerColor: "#9CA3AF",
  },
};
