import { SITE } from "@/generated/site/pages";

import { objectEntries } from "../../utils/object";
import { languageDefaults, languageNames } from "..";
import type {
  Countries,
  CountryInfo,
  CountryLanguage,
  IsoCountryCode,
  Languages,
} from "./config";
import {
  availableCountries,
  CountriesArr,
  hasCountryInfo,
  ISO_COUNTRY_CODES,
  LanguagesArr,
} from "./config";
import { canonicalSeoLocale } from "./seo-locales";

const LANGUAGE_MAP: ReadonlyMap<string, Languages> = new Map(
  LanguagesArr.map((lang) => [lang, lang]),
);

const COUNTRY_MAP: ReadonlyMap<string, Countries> = new Map(
  CountriesArr.map((country) => [country, country]),
);

const ISO_COUNTRY_SET: ReadonlySet<string> = new Set(ISO_COUNTRY_CODES);

/** True when `value` is a supported country code (any ISO 3166-1 alpha-2, XK, or GLOBAL). */
export function isCountryCode(
  value: string | null | undefined,
): value is Countries {
  return value !== null && value !== undefined && COUNTRY_MAP.has(value);
}

/** True when `value` is an ISO 3166-1 alpha-2 country/territory code or XK (Kosovo). */
export function isIsoCountryCode(
  value: string | null | undefined,
): value is IsoCountryCode {
  return value !== null && value !== undefined && ISO_COUNTRY_SET.has(value);
}

// ================================================================================
// TYPES
// ================================================================================

/**
 * Type-safe mapping of language codes to their information
 */
type LanguageGroupMap = {
  [langCode in Languages]: {
    name: string;
    countries: CountryInfo[];
  };
};

// ================================================================================
// LANGUAGE MAPPING SINGLETON
// ================================================================================

/**
 * Singleton class for efficient language mapping operations
 */
function groupCountries(language: Languages): {
  name: string;
  countries: CountryInfo[];
} {
  const countries = availableCountries.filter((country) =>
    country.languages.includes(language),
  );
  // A language without a region of its own (Hindi) leads with its home
  // region (India), not GLOBAL.
  const primary =
    availableCountries.find((country) => country.language === language) ??
    countries.find((country) => country.code !== "GLOBAL");
  return {
    name: languageNames[language],
    countries: primary
      ? [primary, ...countries.filter((country) => country !== primary)]
      : countries,
  };
}

let instance: LanguageMapper | null = null;
class LanguageMapper {
  private _uniqueLanguages:
    | [
        langCode: Languages,
        langInfo: { name: string; countries: CountryInfo[] },
      ][]
    | null = null;
  private _languageGroupMap: LanguageGroupMap | null = null;

  private constructor() {
    // Private constructor for singleton pattern
  }

  /**
   * Get the singleton instance
   */
  static getInstance(): LanguageMapper {
    if (!instance) {
      instance = new LanguageMapper();
    }
    return instance;
  }

  /**
   * Get the language group map (computed once and cached)
   */
  private getLanguageGroupMap(): LanguageGroupMap {
    if (this._languageGroupMap === null) {
      this._languageGroupMap = {
        de: groupCountries("de"),
        en: groupCountries("en"),
        pl: groupCountries("pl"),
        fr: groupCountries("fr"),
        it: groupCountries("it"),
        es: groupCountries("es"),
        sk: groupCountries("sk"),
        hi: groupCountries("hi"),
        pt: groupCountries("pt"),
        id: groupCountries("id"),
      };
    }
    return this._languageGroupMap;
  }

  /**
   * Get unique languages with their associated countries (computed once and cached)
   */
  getUniqueLanguages(): [
    langCode: Languages,
    langInfo: { name: string; countries: CountryInfo[] },
  ][] {
    if (this._uniqueLanguages === null) {
      const languageGroupMap = this.getLanguageGroupMap();
      this._uniqueLanguages = objectEntries(languageGroupMap);
    }
    return this._uniqueLanguages;
  }

  /**
   * Get countries for a specific language
   */
  getCountriesForLanguage(language: Languages): CountryInfo[] {
    const languageGroupMap = this.getLanguageGroupMap();

    return languageGroupMap[language]?.countries || [];
  }

  /**
   * Get language name for a specific language code
   */
  getLanguageName(language: Languages): string {
    const languageGroupMap = this.getLanguageGroupMap();

    return languageGroupMap[language]?.name || "";
  }

  /**
   * Check if a language has multiple countries
   */
  hasMultipleCountries(language: Languages): boolean {
    return this.getCountriesForLanguage(language).length > 1;
  }

  /**
   * Get the primary country for a language (first one in the list)
   */
  getPrimaryCountryForLanguage(language: Languages): CountryInfo | null {
    const countries = this.getCountriesForLanguage(language);
    return countries.length > 0 ? countries[0] : null;
  }

  /**
   * Reset the cache (useful for testing or if country data changes)
   */
  resetCache(): void {
    this._uniqueLanguages = null;
    this._languageGroupMap = null;
  }
}

// ================================================================================
// LANGUAGE UTILITY FUNCTIONS
// ================================================================================

/**
 * Convenience function to get the singleton instance
 */
const getLanguageMapper = (): LanguageMapper => {
  return LanguageMapper.getInstance();
};

/**
 * Convenience function to get unique languages (most common use case)
 */
export const getUniqueLanguages = (): [
  langCode: Languages,
  langInfo: { name: string; countries: CountryInfo[] },
][] => {
  return getLanguageMapper().getUniqueLanguages();
};

/**
 * Extract country code from locale string
 */
export function getCountryFromLocale(locale: CountryLanguage): Countries {
  const part = locale.split("-")[1];
  return (part ? COUNTRY_MAP.get(part) : undefined) ?? languageDefaults.country;
}

/**
 * Extract language code from locale string
 */
export function getLanguageFromLocale(locale: CountryLanguage): Languages {
  const part = locale.split("-")[0];
  return (
    (part ? LANGUAGE_MAP.get(part) : undefined) ?? languageDefaults.language
  );
}

/**
 * Extract both language and country codes from locale string
 */
export function getLanguageAndCountryFromLocale(locale: CountryLanguage): {
  language: Languages;
  country: Countries;
} {
  return {
    language: getLanguageFromLocale(locale),
    country: getCountryFromLocale(locale),
  };
}

export function getLocaleFromLanguageAndCountry(
  language: Languages,
  country: Countries,
): CountryLanguage {
  return `${language}-${country}`;
}

/**
 * Route locale for a (language, country) selection.
 *
 * Countries with their own regional `countryInfo` keep their regional URL
 * (`/en-US/...`, `/de-AT/...`, `/en-NG/...`). Countries without `countryInfo`
 * (e.g. VN, JP, XK) keep the language's existing canonical route locale
 * (`en-GLOBAL`, `es-ES`, `de-DE`, ...) so URLs, hreflang and sitemaps stay
 * unchanged; only the stored/selected country changes.
 */
export function routeLocaleFor(
  language: Languages,
  country: Countries,
): CountryLanguage {
  if (hasCountryInfo(country)) {
    return `${language}-${country}`;
  }
  return canonicalSeoLocale(`${language}-GLOBAL`);
}

/** Keep a visitor's language in multilingual regions. */
export function languageForCountry(
  country: CountryInfo,
  current: Languages,
): Languages {
  return country.languages.includes(current) ? current : country.language;
}

/**
 * BCP 47 tag for Intl formatters. Keeps the region only where the country
 * speaks the language (en-IN and hi-IN group digits as 12,34,567, de-AT,
 * fr-CA). A cross pair such as en-FR, en-PL or es-DE formats as the bare
 * language: Bun's ICU has no data for those tags and falls back to the
 * language, while Chrome ships them (en-FR: "12 345,67"), so SSR and
 * hydration rendered different numbers and dates (React #418, prod
 * Dq8rChOlQ17sETPL). Countries without countryInfo and GLOBAL format as the
 * bare language too, English as the site wants it. Hindi pins Western digits.
 */
export function toIntlLocale(locale: CountryLanguage): string {
  const { language, country } = getLanguageAndCountryFromLocale(locale);
  const tag =
    hasCountryInfo(country) &&
    country !== "GLOBAL" &&
    countryInfoLanguages(country).includes(language)
      ? locale
      : language === "en"
        ? (SITE.internationalEnglish ?? language)
        : language;
  return language === "hi" ? `${tag}-u-nu-latn` : tag;
}

/**
 * toIntlLocale for helpers typed as plain `string`: an app locale
 * (`en-FR`, `de-GLOBAL`) gets the stable tag, any other BCP 47 tag passes
 * through unchanged.
 */
export function stableIntlLocale(locale: string): string {
  const [languagePart, countryPart, ...rest] = locale.split("-");
  const language =
    languagePart === undefined ? undefined : LANGUAGE_MAP.get(languagePart);
  const country =
    countryPart === undefined ? undefined : COUNTRY_MAP.get(countryPart);
  return rest.length === 0 && language && country
    ? toIntlLocale(`${language}-${country}`)
    : locale;
}

/** Which form of a word a number takes: 1 day, 2 days; Polish and Slovak more. */
export function pluralForm(
  count: number,
  locale: string,
): "one" | "few" | "many" | "other" {
  const form = new Intl.PluralRules(stableIntlLocale(locale)).select(count);
  return form === "zero" || form === "two" ? "other" : form;
}

/**
 * Hour and minute for Intl.DateTimeFormat. With `hour: "numeric"` a 24-hour
 * language reads "9:05" on the server and in Chrome, but "09:05" in Firefox,
 * so the page broke while it started (React #418, prod V3qyDzqucM1ExWIK).
 */
export function clockParts(locale: string): {
  hour: "numeric" | "2-digit";
  minute: "2-digit";
} {
  const { hour12 } = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    hour: "2-digit",
  }).resolvedOptions();
  return { hour: hour12 ? "numeric" : "2-digit", minute: "2-digit" };
}

const COUNTRY_LANGUAGES: ReadonlyMap<Countries, readonly Languages[]> = new Map(
  availableCountries.map((info) => [info.code, info.languages]),
);

function countryInfoLanguages(country: Countries): readonly Languages[] {
  return COUNTRY_LANGUAGES.get(country) ?? [];
}

/** `<html lang>` value: hi-IN, en-IN, de-DE; a GLOBAL locale is the bare language. */
export function htmlLang(locale: CountryLanguage): string {
  const { language, country } = getLanguageAndCountryFromLocale(locale);
  return country === "GLOBAL" ? language : locale;
}

/** "3 days ago", "yesterday", "in 2 hours". */
export function formatRelativeDate(
  date: Date | string,
  locale: string,
): string {
  const diffMs = new Date(date).getTime() - Date.now();
  const abs = Math.abs(diffMs);
  const relative = new Intl.RelativeTimeFormat(stableIntlLocale(locale), {
    numeric: "auto",
  });
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (abs < hour) {
    return relative.format(Math.round(diffMs / minute), "minute");
  }
  if (abs < day) {
    return relative.format(Math.round(diffMs / hour), "hour");
  }
  if (abs < 30 * day) {
    return relative.format(Math.round(diffMs / day), "day");
  }
  if (abs < 365 * day) {
    return relative.format(Math.round(diffMs / (30 * day)), "month");
  }
  return relative.format(Math.round(diffMs / (365 * day)), "year");
}

/** "DE" as "Germany" in the reader's language. */
export function countryName(code: string, locale: CountryLanguage): string {
  return (
    new Intl.DisplayNames([getLanguageFromLocale(locale)], {
      type: "region",
      fallback: "code",
    }).of(code) ?? code
  );
}
