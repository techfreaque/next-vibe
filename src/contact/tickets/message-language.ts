import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
} from "next-vibe/core/i18n/core/seo-locales";
import { detectAll } from "tinyld";

/** Keep an uncertain fragment from replacing a language established by prose. */
export function detectMessageLanguage(message: string): string | null {
  const prose = message
    .replaceAll(/```[^]*?```/gu, " ")
    .replaceAll(/^\s*>.*$/gmu, "")
    .replaceAll(/https?:\/\/\S+|\S+@\S+/gu, " ")
    .slice(0, 4000);
  if ((prose.match(/\p{L}/gu)?.length ?? 0) < 10) {
    return null;
  }
  const [best, next] = detectAll(prose);
  if (!best || (next && best.accuracy < next.accuracy * 1.5)) {
    return null;
  }
  return best.lang;
}

/** Preserve a matching region. An untranslated language always uses English. */
export function localeForWrittenLanguage(
  language: string,
  regionHint?: CountryLanguage | null,
): CountryLanguage {
  const prefix = `${language}-`;
  if (regionHint?.startsWith(prefix)) {
    return regionHint;
  }
  const translated = SEO_LOCALES.find((locale) => locale.startsWith(prefix));
  return translated ?? SEO_DEFAULT_LOCALE;
}

/** True only when the text is clearly written in a language the reader does not use. */
export function isInAnotherLanguage(
  text: string,
  locale: CountryLanguage,
): boolean {
  const language = detectMessageLanguage(text);
  return language !== null && !locale.startsWith(`${language}-`);
}

/**
 * A paste can fill a whole message, so one message does not replace a language
 * the person used in several: that takes two in a row.
 */
function writtenLanguage(newestFirst: readonly string[]): string | null {
  let current: string | null = null;
  let uses = 0;
  let challenger: string | null = null;
  for (const body of newestFirst.toReversed()) {
    const language = detectMessageLanguage(body);
    if (!language) {
      continue;
    }
    if (language === current) {
      uses += 1;
      challenger = null;
    } else if (uses < 2 || language === challenger) {
      uses = language === challenger ? 2 : 1;
      current = language;
      challenger = null;
    } else {
      challenger = language;
    }
  }
  return current;
}

export function localeForTicketMessages(
  newestFirst: readonly string[],
  regionHint?: CountryLanguage | null,
  accountLocale?: CountryLanguage | null,
): CountryLanguage {
  const language = writtenLanguage(newestFirst);
  if (language) {
    const hint = regionHint?.startsWith(`${language}-`)
      ? regionHint
      : accountLocale;
    return localeForWrittenLanguage(language, hint);
  }
  return regionHint ?? accountLocale ?? SEO_DEFAULT_LOCALE;
}
