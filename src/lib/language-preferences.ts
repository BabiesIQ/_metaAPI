import locales from "./platform-locales.json";

export const LANGUAGE_STORAGE_KEY = "babiesiq:language";
export const LEGACY_LANGUAGE_STORAGE_KEY = "babiesiq-lang";
export const CLOUD_PREFERENCES_KEY = "iqcloud:preferences:v1";

const names = new Intl.DisplayNames(["en"], { type: "language" });
export const SUPPORTED_LANGUAGES = Object.entries(locales).map(([code, locale]) => ({
  code,
  name: names.of(code) ?? code,
  nativeName: new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code,
  flag: [...locale.region].map(letter => String.fromCodePoint(0x1f1e6 + letter.charCodeAt(0) - 65)).join(""),
  dir: locale.rtl ? "rtl" : "ltr",
}));

const supported = new Map(SUPPORTED_LANGUAGES.map(item => [item.code.toLowerCase(), item.code]));

export function resolveLanguage(value: string) {
  const tag = value.trim().replaceAll("_", "-").toLowerCase();
  if (/^zh-(?:hant|tw|hk|mo)(?:-|$)/.test(tag)) return "zh-TW";
  if (/^zh-(?:hans|cn|sg)(?:-|$)/.test(tag)) return "zh";
  if (/^fil(?:-|$)/.test(tag)) return "tl";
  if (/^(?:nb|nn)(?:-|$)/.test(tag)) return "no";
  return supported.get(tag) ?? supported.get(tag.split("-")[0]);
}

export function initialLanguage() {
  try {
    const shared = resolveLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY) ?? "");
    if (shared) return shared;
    if (document.documentElement.dataset.platformService) {
      const cloud = JSON.parse(localStorage.getItem(CLOUD_PREFERENCES_KEY) ?? "{}");
      const preference = resolveLanguage(typeof cloud?.language === "string" ? cloud.language : "");
      if (preference) return preference;
    }
    const legacy = resolveLanguage(localStorage.getItem(LEGACY_LANGUAGE_STORAGE_KEY) ?? "");
    if (legacy) return legacy;
  } catch {}
  if (typeof navigator !== "undefined") {
    for (const code of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const resolved = resolveLanguage(code);
      if (resolved) return resolved;
    }
  }
  return "en";
}
