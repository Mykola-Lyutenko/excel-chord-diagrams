import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  COUNTRY_TO_LANGUAGE,
  EXCLUDED_LANGUAGE_CODES,
  parseLocaleTag,
  resolveLanguagePreference,
  SUPPORTED_LANGUAGES,
} from "../../src/i18n/languages";

const PLACEHOLDER_RE = /\{[a-zA-Z0-9_]+\}/g;

function extractPlaceholders(s: string): string[] {
  return [...(s.match(PLACEHOLDER_RE) ?? [])].sort();
}

describe("85-language localization catalog & exclusion policy", () => {
  it("contains 85 unique languages and strictly excludes all 10 forbidden languages", () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(85);
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(85);

    const forbidden = [
      "prs",
      "fa-af",
      "ky",
      "ku",
      "ckb",
      "kmr",
      "fa",
      "ps",
      "ru",
      "tg",
      "tk",
      "uz",
      "ur",
    ];
    for (const bad of forbidden) {
      expect(EXCLUDED_LANGUAGE_CODES.has(bad)).toBe(true);
      expect(codes.map((c) => c.toLowerCase())).not.toContain(bad);
      expect(Object.values(COUNTRY_TO_LANGUAGE).map((c) => c.toLowerCase())).not.toContain(bad);
    }

    // Also verify no forbidden locale or README file exists on disk
    const localesDir = path.resolve("src/i18n/locales");
    const readmeDir = path.resolve("docs/readme");
    for (const bad of forbidden) {
      expect(fs.existsSync(path.join(localesDir, `${bad}.json`))).toBe(false);
      expect(fs.existsSync(path.join(readmeDir, `README.${bad}.md`))).toBe(false);
    }
  });

  it("has a valid locale JSON with 100% key and placeholder parity for all 85 languages", () => {
    const localesDir = path.resolve("src/i18n/locales");
    const enDict = JSON.parse(
      fs.readFileSync(path.join(localesDir, "en.json"), "utf8")
    ) as Record<string, string>;
    const enKeys = Object.keys(enDict).sort();

    for (const lang of SUPPORTED_LANGUAGES) {
      const filePath = path.join(localesDir, `${lang.code}.json`);
      expect(fs.existsSync(filePath), `Missing locale JSON: ${lang.code}`).toBe(true);
      const dict = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, string>;
      expect(Object.keys(dict).sort(), `Key mismatch in ${lang.code}.json`).toEqual(enKeys);

      for (const key of enKeys) {
        expect(typeof dict[key], `Non-string value in ${lang.code}.${key}`).toBe("string");
        expect(dict[key].trim().length, `Empty value in ${lang.code}.${key}`).toBeGreaterThan(0);
        expect(
          extractPlaceholders(dict[key]),
          `Placeholder mismatch in ${lang.code}.${key}`
        ).toEqual(extractPlaceholders(enDict[key]));
      }
    }
  });

  it("has primary Ukrainian README.md and translated READMEs for all 84 other languages", () => {
    const rootReadme = fs.readFileSync(path.resolve("README.md"), "utf8");
    expect(rootReadme).toContain("Надбудова для Microsoft Excel");
    expect(rootReadme).toContain("docs/readme/README.en.md");

    for (const lang of SUPPORTED_LANGUAGES) {
      if (lang.code === "uk") continue;
      const p = path.resolve("docs/readme", `README.${lang.code}.md`);
      expect(fs.existsSync(p), `Missing README for ${lang.code}`).toBe(true);
      const text = fs.readFileSync(p, "utf8");
      expect(text.length, `README too short for ${lang.code}`).toBeGreaterThan(1500);
      expect(text, `Missing root link in README.${lang.code}.md`).toContain("../../README.md");
      expect(rootReadme, `Root README missing link to ${lang.code}`).toContain(
        `docs/readme/README.${lang.code}.md`
      );
    }
  });
});

describe("Language resolution rules (Excel / OS / Manual / Russian prompt / Fallback)", () => {
  it("parses BCP-47 tags including Chinese scripts, Dari, and legacy aliases", () => {
    expect(parseLocaleTag("uk-UA")).toEqual({ langKey: "uk", region: "UA" });
    expect(parseLocaleTag("zh-TW")).toEqual({ langKey: "zh-Hant", region: "TW" });
    expect(parseLocaleTag("zh-CN")).toEqual({ langKey: "zh-Hans", region: "CN" });
    expect(parseLocaleTag("zh-Hant-HK")).toEqual({ langKey: "zh-Hant", region: "HK" });
    expect(parseLocaleTag("fa-AF")).toEqual({ langKey: "prs", region: "AF" });
    expect(parseLocaleTag("no-NO")).toEqual({ langKey: "nb", region: "NO" });
    expect(parseLocaleTag("tl-PH")).toEqual({ langKey: "fil", region: "PH" });
  });

  it("selects matching Excel or OS language when supported", () => {
    const excelPl = resolveLanguagePreference(
      { mode: "excel", manualCode: "uk" },
      { excelLocale: "pl-PL", osLocale: "de-DE" }
    );
    expect(excelPl).toMatchObject({ language: "pl", promptRussianChoice: false });

    const osDe = resolveLanguagePreference(
      { mode: "os", manualCode: "uk" },
      { excelLocale: "pl-PL", osLocale: "de-DE" }
    );
    expect(osDe).toMatchObject({ language: "de", promptRussianChoice: false });

    const manualJa = resolveLanguagePreference(
      { mode: "manual", manualCode: "ja" },
      { excelLocale: "ru-RU", osLocale: "ru-RU" }
    );
    expect(manualJa).toMatchObject({ language: "ja", promptRussianChoice: false });
  });

  it("falls back to English for unsupported or non-Russian excluded languages", () => {
    const cases = [
      "fa-IR",
      "fa-AF",
      "prs",
      "ky-KG",
      "ku",
      "ckb",
      "ps-AF",
      "tg-TJ",
      "tk-TM",
      "uz-UZ",
      "ur-PK",
      "xx-XX",
    ];
    for (const locale of cases) {
      const rExcel = resolveLanguagePreference(
        { mode: "excel", manualCode: "uk" },
        { excelLocale: locale }
      );
      expect(rExcel, `Excel locale ${locale}`).toEqual({
        language: "en",
        promptRussianChoice: false,
        offeredLanguages: [],
      });

      const rOs = resolveLanguagePreference(
        { mode: "os", manualCode: "uk" },
        { osLocale: locale }
      );
      expect(rOs, `OS locale ${locale}`).toEqual({
        language: "en",
        promptRussianChoice: false,
        offeredLanguages: [],
      });
    }
  });

  it("prompts Ukrainian, English, or user country language (if supported) when Russian is detected", () => {
    // Russian Excel in Kazakhstan -> offers uk, en, kk
    const inKz = resolveLanguagePreference(
      { mode: "excel", manualCode: "uk" },
      { excelLocale: "ru-KZ", timeZone: "Asia/Almaty" }
    );
    expect(inKz.promptRussianChoice).toBe(true);
    expect(inKz.offeredLanguages).toEqual(["uk", "en", "kk"]);

    // Russian OS in Poland (ru-RU locale, Warsaw timezone) -> offers uk, en, pl
    const inPl = resolveLanguagePreference(
      { mode: "os", manualCode: "uk" },
      { osLocale: "ru-RU", timeZone: "Europe/Warsaw" }
    );
    expect(inPl.promptRussianChoice).toBe(true);
    expect(inPl.offeredLanguages).toEqual(["uk", "en", "pl"]);

    // Russian OS in Ukraine -> offers uk, en (no duplicate uk)
    const inUa = resolveLanguagePreference(
      { mode: "os", manualCode: "uk" },
      { osLocale: "ru-UA", timeZone: "Europe/Kyiv" }
    );
    expect(inUa.promptRussianChoice).toBe(true);
    expect(inUa.offeredLanguages).toEqual(["uk", "en"]);

    // Russian OS in Moscow or Tashkent -> offers only uk, en (no excluded language offered)
    const inRu = resolveLanguagePreference(
      { mode: "os", manualCode: "uk" },
      { osLocale: "ru-RU", timeZone: "Europe/Moscow" }
    );
    expect(inRu.promptRussianChoice).toBe(true);
    expect(inRu.offeredLanguages).toEqual(["uk", "en"]);

    const inUz = resolveLanguagePreference(
      { mode: "os", manualCode: "uk" },
      { osLocale: "ru-UZ", timeZone: "Asia/Tashkent" }
    );
    expect(inUz.promptRussianChoice).toBe(true);
    expect(inUz.offeredLanguages).toEqual(["uk", "en"]);

    // Once user chooses an option, prompt closes and chosen language applies
    const chosen = resolveLanguagePreference(
      { mode: "excel", manualCode: "uk", russianChoice: "pl" },
      { excelLocale: "ru-RU", timeZone: "Europe/Warsaw" }
    );
    expect(chosen.promptRussianChoice).toBe(false);
    expect(chosen.language).toBe("pl");
  });
});
