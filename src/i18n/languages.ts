export type LanguageSourceMode = "excel" | "os" | "manual";

export interface LanguageSpec {
  code: string;
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
}

export interface LanguageConfig {
  mode: LanguageSourceMode;
  manualCode: string;
  /** Remembered choice when OS/Excel reported Russian (`ru`) */
  russianChoice?: string;
}

export const DEFAULT_LANGUAGE_CONFIG: LanguageConfig = {
  mode: "excel",
  manualCode: "uk",
};

/**
 * Explicitly excluded languages (must NEVER appear in UI locales, READMEs, or country suggestions):
 * Dari (prs / fa-af), Kyrgyz (ky), Kurdish (ku / ckb / kmr), Persian (fa), Pashto (ps),
 * Russian (ru), Tajik (tg), Turkmen (tk), Uzbek (uz), Urdu (ur).
 */
export const EXCLUDED_LANGUAGE_CODES = new Set<string>([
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
]);

/**
 * 85 major world & national languages supported in UI and README documentation
 * (strictly excluding all 10 languages in `EXCLUDED_LANGUAGE_CODES`).
 */
export const SUPPORTED_LANGUAGES: LanguageSpec[] = [
  // Primary & Europe
  { code: "uk", nativeName: "Українська", englishName: "Ukrainian", dir: "ltr" },
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr" },
  { code: "pl", nativeName: "Polski", englishName: "Polish", dir: "ltr" },
  { code: "de", nativeName: "Deutsch", englishName: "German", dir: "ltr" },
  { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr" },
  { code: "es", nativeName: "Español", englishName: "Spanish", dir: "ltr" },
  { code: "it", nativeName: "Italiano", englishName: "Italian", dir: "ltr" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", dir: "ltr" },
  { code: "nl", nativeName: "Nederlands", englishName: "Dutch", dir: "ltr" },
  { code: "cs", nativeName: "Čeština", englishName: "Czech", dir: "ltr" },
  { code: "sk", nativeName: "Slovenčina", englishName: "Slovak", dir: "ltr" },
  { code: "ro", nativeName: "Română", englishName: "Romanian", dir: "ltr" },
  { code: "hu", nativeName: "Magyar", englishName: "Hungarian", dir: "ltr" },
  { code: "bg", nativeName: "Български", englishName: "Bulgarian", dir: "ltr" },
  { code: "hr", nativeName: "Hrvatski", englishName: "Croatian", dir: "ltr" },
  { code: "sr", nativeName: "Српски", englishName: "Serbian", dir: "ltr" },
  { code: "sl", nativeName: "Slovenščina", englishName: "Slovenian", dir: "ltr" },
  { code: "bs", nativeName: "Bosanski", englishName: "Bosnian", dir: "ltr" },
  { code: "mk", nativeName: "Македонски", englishName: "Macedonian", dir: "ltr" },
  { code: "sq", nativeName: "Shqip", englishName: "Albanian", dir: "ltr" },
  { code: "el", nativeName: "Ελληνικά", englishName: "Greek", dir: "ltr" },
  { code: "lt", nativeName: "Lietuvių", englishName: "Lithuanian", dir: "ltr" },
  { code: "lv", nativeName: "Latviešu", englishName: "Latvian", dir: "ltr" },
  { code: "et", nativeName: "Eesti", englishName: "Estonian", dir: "ltr" },
  { code: "fi", nativeName: "Suomi", englishName: "Finnish", dir: "ltr" },
  { code: "sv", nativeName: "Svenska", englishName: "Swedish", dir: "ltr" },
  { code: "nb", nativeName: "Norsk", englishName: "Norwegian", dir: "ltr" },
  { code: "da", nativeName: "Dansk", englishName: "Danish", dir: "ltr" },
  { code: "is", nativeName: "Íslenska", englishName: "Icelandic", dir: "ltr" },
  { code: "ga", nativeName: "Gaeilge", englishName: "Irish", dir: "ltr" },
  { code: "cy", nativeName: "Cymraeg", englishName: "Welsh", dir: "ltr" },
  { code: "ca", nativeName: "Català", englishName: "Catalan", dir: "ltr" },
  { code: "eu", nativeName: "Euskara", englishName: "Basque", dir: "ltr" },
  { code: "gl", nativeName: "Galego", englishName: "Galician", dir: "ltr" },
  { code: "mt", nativeName: "Malti", englishName: "Maltese", dir: "ltr" },
  { code: "lb", nativeName: "Lëtzebuergesch", englishName: "Luxembourgish", dir: "ltr" },
  { code: "be", nativeName: "Беларуская", englishName: "Belarusian", dir: "ltr" },

  // Caucasus, Central & West Asia
  { code: "ka", nativeName: "ქართული", englishName: "Georgian", dir: "ltr" },
  { code: "hy", nativeName: "Հայերեն", englishName: "Armenian", dir: "ltr" },
  { code: "az", nativeName: "Azərbaycan", englishName: "Azerbaijani", dir: "ltr" },
  { code: "kk", nativeName: "Қазақша", englishName: "Kazakh", dir: "ltr" },
  { code: "mn", nativeName: "Монгол", englishName: "Mongolian", dir: "ltr" },
  { code: "tr", nativeName: "Türkçe", englishName: "Turkish", dir: "ltr" },
  { code: "he", nativeName: "עברית", englishName: "Hebrew", dir: "rtl" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", dir: "rtl" },

  // South, Southeast & East Asia
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", dir: "ltr" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", dir: "ltr" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", dir: "ltr" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", dir: "ltr" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", dir: "ltr" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", dir: "ltr" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", dir: "ltr" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", dir: "ltr" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam", dir: "ltr" },
  { code: "or", nativeName: "ଓଡ଼ିଆ", englishName: "Odia", dir: "ltr" },
  { code: "as", nativeName: "অসমীয়া", englishName: "Assamese", dir: "ltr" },
  { code: "si", nativeName: "සිංහල", englishName: "Sinhala", dir: "ltr" },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali", dir: "ltr" },
  { code: "th", nativeName: "ไทย", englishName: "Thai", dir: "ltr" },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese", dir: "ltr" },
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", dir: "ltr" },
  { code: "ms", nativeName: "Bahasa Melayu", englishName: "Malay", dir: "ltr" },
  { code: "fil", nativeName: "Filipino", englishName: "Filipino", dir: "ltr" },
  { code: "my", nativeName: "မြန်မာ", englishName: "Burmese", dir: "ltr" },
  { code: "km", nativeName: "ខ្មែរ", englishName: "Khmer", dir: "ltr" },
  { code: "lo", nativeName: "ລາວ", englishName: "Lao", dir: "ltr" },
  { code: "zh-Hans", nativeName: "简体中文", englishName: "Chinese (Simplified)", dir: "ltr" },
  { code: "zh-Hant", nativeName: "繁體中文", englishName: "Chinese (Traditional)", dir: "ltr" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", dir: "ltr" },
  { code: "ko", nativeName: "한국어", englishName: "Korean", dir: "ltr" },

  // Africa, Americas & Oceania
  { code: "sw", nativeName: "Kiswahili", englishName: "Swahili", dir: "ltr" },
  { code: "am", nativeName: "አማርኛ", englishName: "Amharic", dir: "ltr" },
  { code: "af", nativeName: "Afrikaans", englishName: "Afrikaans", dir: "ltr" },
  { code: "zu", nativeName: "isiZulu", englishName: "Zulu", dir: "ltr" },
  { code: "xh", nativeName: "isiXhosa", englishName: "Xhosa", dir: "ltr" },
  { code: "yo", nativeName: "Yorùbá", englishName: "Yoruba", dir: "ltr" },
  { code: "ig", nativeName: "Igbo", englishName: "Igbo", dir: "ltr" },
  { code: "ha", nativeName: "Hausa", englishName: "Hausa", dir: "ltr" },
  { code: "so", nativeName: "Soomaali", englishName: "Somali", dir: "ltr" },
  { code: "mg", nativeName: "Malagasy", englishName: "Malagasy", dir: "ltr" },
  { code: "rw", nativeName: "Kinyarwanda", englishName: "Kinyarwanda", dir: "ltr" },
  { code: "mi", nativeName: "Te Reo Māori", englishName: "Maori", dir: "ltr" },
  { code: "ht", nativeName: "Kreyòl Ayisyen", englishName: "Haitian Creole", dir: "ltr" },
  { code: "qu", nativeName: "Runasimi", englishName: "Quechua", dir: "ltr" },
  { code: "gn", nativeName: "Avañe'ẽ", englishName: "Guarani", dir: "ltr" },
];

const SUPPORTED_BY_CODE = new Map<string, LanguageSpec>(
  SUPPORTED_LANGUAGES.map((l) => [l.code.toLowerCase(), l])
);

export function getLanguageSpec(code: string): LanguageSpec | undefined {
  return SUPPORTED_BY_CODE.get(code.toLowerCase());
}

export function isSupportedLanguageCode(code: string): boolean {
  return SUPPORTED_BY_CODE.has(code.toLowerCase());
}

/**
 * Country ISO-3166-1 alpha-2 -> primary supported language code.
 * Countries whose primary language is in EXCLUDED_LANGUAGE_CODES are intentionally omitted.
 */
export const COUNTRY_TO_LANGUAGE: Record<string, string> = {
  UA: "uk",
  US: "en", GB: "en", CA: "en", AU: "en", NZ: "en", SG: "en",
  PL: "pl",
  DE: "de", AT: "de", CH: "de", LI: "de",
  FR: "fr", BE: "fr", MC: "fr",
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es", UY: "es", CR: "es", PA: "es", DO: "es", GT: "es", BO: "es",
  IT: "it", SM: "it",
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt",
  NL: "nl", SR: "nl",
  CZ: "cs",
  SK: "sk",
  RO: "ro", MD: "ro",
  HU: "hu",
  BG: "bg",
  HR: "hr",
  RS: "sr", ME: "sr",
  SI: "sl",
  BA: "bs",
  MK: "mk",
  AL: "sq", XK: "sq",
  GR: "el", CY: "el",
  LT: "lt",
  LV: "lv",
  EE: "et",
  FI: "fi",
  SE: "sv",
  NO: "nb",
  DK: "da",
  IS: "is",
  IE: "ga",
  MT: "mt",
  LU: "lb",
  BY: "be",
  GE: "ka",
  AM: "hy",
  AZ: "az",
  KZ: "kk",
  MN: "mn",
  TR: "tr",
  IL: "he",
  SA: "ar", AE: "ar", EG: "ar", MA: "ar", DZ: "ar", TN: "ar", JO: "ar", LB: "ar", IQ: "ar", KW: "ar", QA: "ar", OM: "ar", BH: "ar",
  IN: "hi",
  BD: "bn",
  LK: "si",
  NP: "ne",
  TH: "th",
  VN: "vi",
  ID: "id",
  MY: "ms", BN: "ms",
  PH: "fil",
  MM: "my",
  KH: "km",
  LA: "lo",
  CN: "zh-Hans",
  TW: "zh-Hant", HK: "zh-Hant", MO: "zh-Hant",
  JP: "ja",
  KR: "ko",
  KE: "sw", TZ: "sw", UG: "sw",
  ET: "am",
  ZA: "af", NA: "af",
  NG: "yo",
  SO: "so",
  MG: "mg",
  RW: "rw",
  HT: "ht",
  PY: "gn",
};

/**
 * Offline privacy-preserving IANA Timezone -> ISO country code lookup
 * used when Russian locale is detected (`ru` / `ru-RU`) to determine the user's country language.
 */
export const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Europe/Kyiv": "UA", "Europe/Kiev": "UA", "Europe/Uzhgorod": "UA", "Europe/Zaporozhye": "UA",
  "Europe/Warsaw": "PL",
  "Europe/Berlin": "DE", "Europe/Busingen": "DE",
  "Europe/Vienna": "AT",
  "Europe/Zurich": "CH",
  "Europe/Paris": "FR",
  "Europe/Brussels": "BE",
  "Europe/Madrid": "ES", "Atlantic/Canary": "ES",
  "Europe/Rome": "IT",
  "Europe/Lisbon": "PT", "Atlantic/Azores": "PT",
  "Europe/Amsterdam": "NL",
  "Europe/Prague": "CZ",
  "Europe/Bratislava": "SK",
  "Europe/Bucharest": "RO",
  "Europe/Chisinau": "MD",
  "Europe/Budapest": "HU",
  "Europe/Sofia": "BG",
  "Europe/Zagreb": "HR",
  "Europe/Belgrade": "RS",
  "Europe/Podgorica": "ME",
  "Europe/Ljubljana": "SI",
  "Europe/Sarajevo": "BA",
  "Europe/Skopje": "MK",
  "Europe/Tirane": "AL",
  "Europe/Athens": "GR",
  "Asia/Nicosia": "CY", "Europe/Nicosia": "CY",
  "Europe/Vilnius": "LT",
  "Europe/Riga": "LV",
  "Europe/Tallinn": "EE",
  "Europe/Helsinki": "FI",
  "Europe/Stockholm": "SE",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Atlantic/Reykjavik": "IS",
  "Europe/Dublin": "IE",
  "Europe/London": "GB",
  "Europe/Malta": "MT",
  "Europe/Luxembourg": "LU",
  "Europe/Minsk": "BY",
  "Asia/Tbilisi": "GE",
  "Asia/Yerevan": "AM",
  "Asia/Baku": "AZ",
  "Asia/Almaty": "KZ", "Asia/Qyzylorda": "KZ", "Asia/Qostanay": "KZ", "Asia/Aqtobe": "KZ", "Asia/Aqtau": "KZ", "Asia/Atyrau": "KZ", "Asia/Oral": "KZ",
  "Asia/Ulaanbaatar": "MN", "Asia/Hovd": "MN", "Asia/Choibalsan": "MN",
  "Europe/Istanbul": "TR", "Asia/Istanbul": "TR",
  "Asia/Jerusalem": "IL", "Asia/Tel_Aviv": "IL",
  "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Africa/Cairo": "EG", "Africa/Casablanca": "MA", "Asia/Amman": "JO", "Asia/Beirut": "LB", "Asia/Qatar": "QA", "Asia/Kuwait": "KW",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
  "Asia/Dhaka": "BD",
  "Asia/Colombo": "LK",
  "Asia/Kathmandu": "NP",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN",
  "Asia/Jakarta": "ID", "Asia/Makassar": "ID", "Asia/Jayapura": "ID",
  "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY",
  "Asia/Manila": "PH",
  "Asia/Yangon": "MM", "Asia/Rangoon": "MM",
  "Asia/Phnom_Penh": "KH",
  "Asia/Vientiane": "LA",
  "Asia/Shanghai": "CN", "Asia/Chongqing": "CN", "Asia/Urumqi": "CN",
  "Asia/Taipei": "TW", "Asia/Hong_Kong": "HK", "Asia/Macau": "MO",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Singapore": "SG",
  "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU", "Australia/Perth": "AU",
  "Pacific/Auckland": "NZ",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US",
  "America/Toronto": "CA", "America/Vancouver": "CA", "America/Montreal": "CA", "America/Edmonton": "CA",
  "America/Mexico_City": "MX",
  "America/Sao_Paulo": "BR", "America/Fortaleza": "BR", "America/Manaus": "BR",
  "America/Argentina/Buenos_Aires": "AR", "America/Buenos_Aires": "AR",
  "America/Bogota": "CO", "America/Santiago": "CL", "America/Lima": "PE",
  "America/Port-au-Prince": "HT", "America/Asuncion": "PY",
  "Africa/Nairobi": "KE", "Africa/Dar_es_Salaam": "TZ", "Africa/Addis_Ababa": "ET", "Africa/Johannesburg": "ZA", "Africa/Lagos": "NG", "Africa/Mogadishu": "SO", "Indian/Antananarivo": "MG", "Africa/Kigali": "RW",
};

/**
 * Normalizes a BCP-47 locale tag (e.g. `uk-UA`, `zh-TW`, `no-NO`, `tl-PH`, `ru-KZ`)
 * into `{ langKey, region }` while detecting excluded languages and Chinese script variants.
 */
export function parseLocaleTag(rawTag: string | undefined): {
  langKey: string;
  region?: string;
} {
  if (!rawTag) return { langKey: "" };
  const cleaned = rawTag.trim().replace(/_/g, "-");
  if (!cleaned) return { langKey: "" };

  const parts = cleaned.split("-").filter(Boolean);
  const base = parts[0].toLowerCase();
  const rest = parts.slice(1);

  let region: string | undefined;
  let script: string | undefined;
  for (const p of rest) {
    if (/^[A-Za-z]{4}$/.test(p)) {
      script = p[0].toUpperCase() + p.slice(1).toLowerCase();
    } else if (/^[A-Za-z]{2}$/.test(p)) {
      region = p.toUpperCase();
    }
  }

  // Handle Dari (fa-AF -> prs, excluded)
  if (base === "fa" && region === "AF") {
    return { langKey: "prs", region };
  }

  // Handle Chinese Simplified vs Traditional
  if (base === "zh") {
    if (script === "Hant" || region === "TW" || region === "HK" || region === "MO") {
      return { langKey: "zh-Hant", region };
    }
    return { langKey: "zh-Hans", region };
  }

  // Legacy / alias normalizations
  const ALIASES: Record<string, string> = {
    no: "nb",
    nn: "nb",
    tl: "fil",
    iw: "he",
    in: "id",
    mo: "ro",
    sh: "hr",
    jv: "id",
  };

  return {
    langKey: ALIASES[base] ?? base,
    region,
  };
}

export interface LanguageResolutionEnv {
  osLocale?: string;
  excelLocale?: string;
  timeZone?: string;
}

export interface LanguageResolutionResult {
  /** Resolved active language code guaranteed to be in SUPPORTED_LANGUAGES */
  language: string;
  /** True when OS/Excel reported Russian and the user has not yet chosen an alternative */
  promptRussianChoice: boolean;
  /** Choices offered in the Russian-locale prompt: ["uk", "en"] + optional country language */
  offeredLanguages: string[];
  detectedCountry?: string;
}

/**
 * Resolves the active UI language strictly according to user rules:
 * 1. `manual`: uses `manualCode` if supported, otherwise `"en"`.
 * 2. `excel` / `os`: reads `excelLocale` or `osLocale`:
 *    - If Russian (`ru`): prompts user to pick between Ukrainian (`uk`), English (`en`),
 *      or the language of the user's country (from locale region or timezone) if supported.
 *      If the user already saved `russianChoice`, applies it directly.
 *    - If in `SUPPORTED_LANGUAGES`: uses that language.
 *    - Otherwise (including the other 9 excluded languages): falls back to English (`en`).
 */
export function resolveLanguagePreference(
  config: LanguageConfig,
  env: LanguageResolutionEnv
): LanguageResolutionResult {
  if (config.mode === "manual") {
    const spec = getLanguageSpec(config.manualCode);
    return {
      language: spec ? spec.code : "en",
      promptRussianChoice: false,
      offeredLanguages: [],
    };
  }

  const rawLocale =
    config.mode === "excel"
      ? env.excelLocale || env.osLocale
      : env.osLocale || env.excelLocale;

  const { langKey, region } = parseLocaleTag(rawLocale);

  // Special Russian handling: offer Ukrainian, English, or country language (if supported)
  if (langKey === "ru") {
    // Prefer non-RU explicit region subtag (e.g. ru-KZ, ru-PL), otherwise offline IANA timezone
    const tzCountry = env.timeZone ? TIMEZONE_TO_COUNTRY[env.timeZone] : undefined;
    const country = region && region !== "RU" ? region : tzCountry;
    const countryLang = country ? COUNTRY_TO_LANGUAGE[country] : undefined;

    const offered: string[] = ["uk", "en"];
    if (
      countryLang &&
      countryLang !== "uk" &&
      countryLang !== "en" &&
      isSupportedLanguageCode(countryLang) &&
      !EXCLUDED_LANGUAGE_CODES.has(countryLang.toLowerCase())
    ) {
      offered.push(countryLang);
    }

    if (config.russianChoice && isSupportedLanguageCode(config.russianChoice)) {
      const chosen = getLanguageSpec(config.russianChoice)!;
      return {
        language: chosen.code,
        promptRussianChoice: false,
        offeredLanguages: offered,
        detectedCountry: country,
      };
    }

    return {
      language: "uk",
      promptRussianChoice: true,
      offeredLanguages: offered,
      detectedCountry: country,
    };
  }

  // Excluded languages (Dari, Kyrgyz, Kurdish, Persian, Pashto, Tajik, Turkmen, Uzbek, Urdu) -> English
  if (!langKey || EXCLUDED_LANGUAGE_CODES.has(langKey.toLowerCase())) {
    return {
      language: "en",
      promptRussianChoice: false,
      offeredLanguages: [],
    };
  }

  const matched = getLanguageSpec(langKey);
  if (matched) {
    return {
      language: matched.code,
      promptRussianChoice: false,
      offeredLanguages: [],
    };
  }

  // Unsupported language -> English fallback
  return {
    language: "en",
    promptRussianChoice: false,
    offeredLanguages: [],
  };
}
