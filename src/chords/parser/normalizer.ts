const CYRILLIC_TO_LATIN_MAP: Record<string, string> = {
  А: "A",
  а: "a",
  В: "B",
  в: "b",
  С: "C",
  с: "c",
  Е: "E",
  е: "e",
  Н: "H",
  н: "h",
  К: "K",
  к: "k",
  М: "M",
  м: "m",
  О: "O",
  о: "o",
  Р: "P",
  р: "p",
  Т: "T",
  т: "t",
  Х: "X",
  х: "x",
};

const CYRILLIC_RE = /[\u0400-\u04FF]/;

/**
 * Strips invisible characters and normalizes whitespace & musical Unicode symbols.
 */
export function normalizeCellInput(raw: string): string {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/♭/g, "b")
    .replace(/♯/g, "#")
    .replace(/[−–—]/g, "-")
    .replace(/°7/g, "dim7")
    .replace(/°/g, "dim")
    .replace(/[øØ]7/g, "m7b5")
    .replace(/[øØ]/g, "m7b5")
    .replace(/[Δ△]7/g, "maj7")
    .replace(/[Δ△]/g, "maj7")
    .trim();
}

/**
 * Converts Cyrillic lookalike characters to Latin ONLY if every Cyrillic character
 * in the token has a chord-safe Latin homoglyph (prevents mangling real Ukrainian words
 * like "Приспів" or "Куплет").
 */
export function normalizeChordToken(token: string): string {
  let cleaned = normalizeCellInput(token);
  if (!CYRILLIC_RE.test(cleaned)) {
    return cleaned;
  }

  let mapped = "";
  for (const ch of cleaned) {
    if (CYRILLIC_RE.test(ch)) {
      const replacement = CYRILLIC_TO_LATIN_MAP[ch];
      if (!replacement) {
        // Contains non-homoglyph Cyrillic (e.g. П, р, и, і, ї, л, у) -> keep as-is so parser rejects it
        return cleaned;
      }
      mapped += replacement;
    } else {
      mapped += ch;
    }
  }
  return mapped;
}
