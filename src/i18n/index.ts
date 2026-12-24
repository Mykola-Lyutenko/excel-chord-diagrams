import ukMessages from "./locales/uk.json";
import enMessages from "./locales/en.json";
import {
  getLanguageSpec,
  SUPPORTED_LANGUAGES,
  type LanguageSpec,
} from "./languages";

export type TranslationKey = keyof typeof ukMessages;
export type TranslationDict = Record<string, string>;

// Lazy loaders for all 85 locale JSONs so non-active languages don't bloat startup bundle
const localeLoaders = import.meta.glob("./locales/*.json") as Record<
  string,
  () => Promise<{ default: TranslationDict }>
>;

const loadedCache = new Map<string, TranslationDict>([
  ["uk", ukMessages as TranslationDict],
  ["en", enMessages as TranslationDict],
]);

let activeLangCode = "uk";
let activeDict: TranslationDict = ukMessages as TranslationDict;

export async function loadLocaleDict(code: string): Promise<TranslationDict> {
  const spec = getLanguageSpec(code);
  const canonical = spec ? spec.code : "en";
  const cached = loadedCache.get(canonical);
  if (cached) return cached;

  const loaderKey = `./locales/${canonical}.json`;
  const loader = localeLoaders[loaderKey];
  if (loader) {
    try {
      const mod = await loader();
      const dict = (mod.default ?? mod) as TranslationDict;
      loadedCache.set(canonical, dict);
      return dict;
    } catch {
      // Fallback to English if chunk load fails offline
    }
  }
  return enMessages as TranslationDict;
}

export async function setActiveLanguage(code: string): Promise<LanguageSpec> {
  const spec = getLanguageSpec(code) ?? getLanguageSpec("en")!;
  activeDict = await loadLocaleDict(spec.code);
  activeLangCode = spec.code;

  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = spec.code;
    document.documentElement.dir = spec.dir;
  }
  return spec;
}

export function getActiveLanguageCode(): string {
  return activeLangCode;
}

export function getActiveReadingDirection(): "ltr" | "rtl" {
  return getLanguageSpec(activeLangCode)?.dir ?? "ltr";
}

/**
 * Translates a UI key with optional `{placeholder}` interpolation.
 * Falls back cleanly to English, then Ukrainian, then the raw key.
 */
export function t(
  key: TranslationKey | string,
  vars?: Record<string, string | number>
): string {
  let template =
    activeDict[key] ??
    (enMessages as TranslationDict)[key] ??
    (ukMessages as TranslationDict)[key] ??
    key;

  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return template;
}

/**
 * Applies `data-i18n`, `data-i18n-title`, `data-i18n-placeholder`, and `data-i18n-aria`
 * attributes across a DOM subtree.
 */
export function applyDomTranslations(root: ParentNode = document): void {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-i18n]"))) {
    const key = el.dataset.i18n;
    if (key) {
      el.textContent = t(key);
    }
  }
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-i18n-title]"))) {
    const key = el.dataset.i18nTitle;
    if (key) {
      el.title = t(key);
    }
  }
  for (const el of Array.from(root.querySelectorAll<HTMLInputElement>("[data-i18n-placeholder]"))) {
    const key = el.dataset.i18nPlaceholder;
    if (key) {
      el.placeholder = t(key);
    }
  }
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-i18n-aria]"))) {
    const key = el.dataset.i18nAria;
    if (key) {
      el.setAttribute("aria-label", t(key));
    }
  }
}

export function populateLanguageSelect(selectEl: HTMLSelectElement): void {
  selectEl.innerHTML = "";
  for (const lang of SUPPORTED_LANGUAGES) {
    const opt = document.createElement("option");
    opt.value = lang.code;
    opt.textContent =
      lang.nativeName === lang.englishName
        ? `${lang.nativeName} (${lang.code})`
        : `${lang.nativeName} — ${lang.englishName}`;
    selectEl.appendChild(opt);
  }
}

export * from "./languages";
