import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { z } from "zod";

export const SPEECH_LOCALE_LANGUAGE = "locale";
export const STT_AUTO_LANGUAGE = "auto";

export const speechLanguageTagSchema = z
  .string()
  .regex(/^[a-z]{2,3}(?:-[a-z]{4})?(?:-(?:[a-z]{2}|\d{3}))?$/i);

export const ttsLanguageSchema = z.union([
  z.literal(SPEECH_LOCALE_LANGUAGE),
  speechLanguageTagSchema,
]);
export const sttLanguageSchema = z.union([
  z.literal(SPEECH_LOCALE_LANGUAGE),
  z.literal(STT_AUTO_LANGUAGE),
  speechLanguageTagSchema,
]);

// Eleven v4 and Turbo accept these ISO-639 languages on the direct route.
export const elevenTtsLanguages = [
  "af",
  "am",
  "ar",
  "hy",
  "as",
  "ast",
  "az",
  "be",
  "bn",
  "bs",
  "bg",
  "my",
  "yue",
  "ca",
  "ceb",
  "hr",
  "cs",
  "da",
  "nl",
  "en",
  "et",
  "tl",
  "fi",
  "fr",
  "ff",
  "gl",
  "ka",
  "de",
  "el",
  "gu",
  "ha",
  "he",
  "hi",
  "hu",
  "is",
  "id",
  "ga",
  "it",
  "ja",
  "jv",
  "kam",
  "kn",
  "kk",
  "sw",
  "ko",
  "ky",
  "lo",
  "lv",
  "ln",
  "lt",
  "lu",
  "lb",
  "mk",
  "ms",
  "ml",
  "mt",
  "zh",
  "mi",
  "mr",
  "mn",
  "ne",
  "no",
  "oc",
  "or",
  "ps",
  "fa",
  "pl",
  "pt",
  "pa",
  "ro",
  "ru",
  "sr",
  "sn",
  "sd",
  "sk",
  "sl",
  "so",
  "ckb",
  "es",
  "sv",
  "ta",
  "te",
  "th",
  "tr",
  "uk",
  "ur",
  "uz",
  "vi",
  "cy",
  "wo",
  "zu",
];

export const speechLanguageCodes = [
  ...new Set([
    ...elevenTtsLanguages,
    "ar-AE",
    "ar-EG",
    "ar-SA",
    "de-CH",
    "en-AU",
    "en-GB",
    "en-IN",
    "en-US",
    "es-419",
    "es-ES",
    "es-MX",
    "fr-CA",
    "fr-FR",
    "km",
    "ko-KR",
    "nl-BE",
    "pt-BR",
    "pt-PT",
    "sv-SE",
    "th-TH",
    "zh-CN",
    "zh-HK",
    "zh-Hans",
    "zh-Hant",
    "zh-TW",
  ]),
];

export function normalizeSpeechLanguage(
  language: string | undefined,
): string | undefined {
  const parsed = speechLanguageTagSchema.safeParse(language);
  if (!parsed.success) {
    return undefined;
  }
  return parsed.data
    .split("-")
    .map((part, index) => {
      if (index === 0) {
        return part.toLowerCase();
      }
      return part.length === 4
        ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        : part.toUpperCase();
    })
    .join("-");
}

export function speechLanguageForLocale(locale: CountryLanguage): string {
  return isPortugueseVariant(locale) ? locale : getLanguageFromLocale(locale);
}

export function resolveTtsLanguage(
  language: string | undefined,
  locale: CountryLanguage,
): string | undefined {
  const base = getLanguageFromLocale(locale);
  return (
    normalizeSpeechLanguage(language) ??
    (base === "pt" || base === "id"
      ? speechLanguageForLocale(locale)
      : undefined)
  );
}

export function baseSpeechLanguage(language: string): string {
  return language.split("-")[0] ?? language;
}

export function isPortugueseVariant(
  language: string | undefined,
): language is "pt-PT" | "pt-BR" {
  return language === "pt-PT" || language === "pt-BR";
}
