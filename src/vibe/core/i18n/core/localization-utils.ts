/**
 * Localization Utilities
 * Centralized utilities for date, time, and currency formatting with proper localization
 */

// The package index would load every language into every server process.
import type { Locale } from "date-fns";
import { format } from "date-fns/format";
import { de } from "date-fns/locale/de";
import { enGB } from "date-fns/locale/en-GB";
import { enUS } from "date-fns/locale/en-US";
import { es } from "date-fns/locale/es";
import { fr } from "date-fns/locale/fr";
import { hi } from "date-fns/locale/hi";
import { id } from "date-fns/locale/id";
import { it } from "date-fns/locale/it";
import { pl } from "date-fns/locale/pl";
import { pt } from "date-fns/locale/pt";
import { ptBR } from "date-fns/locale/pt-BR";
import { sk } from "date-fns/locale/sk";
import type z from "zod";

import { SITE } from "@/generated/site/pages";

import { dateSchema } from "../../definition/common.schema";
import {
  type CountryLanguage,
  type Currencies,
  getCountryInfo,
} from "./config";
import {
  clockParts,
  getCountryFromLocale,
  getLanguageFromLocale,
  toIntlLocale,
} from "./language-utils";

/**
 * Get locale string from CountryLanguage format
 * Converts "en-GLOBAL" to "en", keeps "de-DE" and "en-IN" (regional grouping).
 */
function getLocaleString(countryLanguage: CountryLanguage): string {
  return toIntlLocale(countryLanguage);
}

/** date-fns Hindi with Western digits (its ordinal day is Devanagari). */
const hiWestern: Locale = {
  ...hi,
  localize: {
    ...hi.localize,
    ordinalNumber: (value) => String(value),
  },
};

const dateLocales = {
  de,
  en: enUS,
  es,
  fr,
  hi: hiWestern,
  id,
  it,
  pl,
  pt: ptBR,
  sk,
};

export function getDateFnsLocale(countryLanguage: CountryLanguage): Locale {
  if (countryLanguage === "pt-PT") {
    return pt;
  }
  return SITE.internationalEnglish !== undefined &&
    toIntlLocale(countryLanguage) === SITE.internationalEnglish
    ? enGB
    : dateLocales[getLanguageFromLocale(countryLanguage)];
}

/**
 * Format date with proper localization using date-fns
 */
export function formatDate(
  date: Date,
  locale: CountryLanguage,
  formatString = "PPP",
): string {
  const dateFnsLocale = getDateFnsLocale(locale);
  return format(date, formatString, { locale: dateFnsLocale });
}

/**
 * Format timestamp for display with proper localization
 */
export function formatTimestamp(
  timestamp: string | Date,
  locale: CountryLanguage,
  /** The zone the time is written in; the runtime's own by default. */
  timeZone?: string,
): string {
  try {
    const date =
      typeof timestamp === "string" ? new Date(timestamp) : timestamp;
    const localeString = getLocaleString(locale);

    return new Intl.DateTimeFormat(localeString, {
      month: "short",
      day: "numeric",
      ...clockParts(localeString),
      timeZone,
    }).format(date);
  } catch {
    // Error formatting timestamp - return raw value
    return typeof timestamp === "string" ? timestamp : timestamp.toString();
  }
}

/**
 * Format currency with proper localization
 */
export function formatCurrency(
  amount: number,
  currency: Currencies,
  locale: CountryLanguage,
): string {
  const localeString = getLocaleString(locale);
  return new Intl.NumberFormat(localeString, {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Format simple date string for locale
 */
export function formatSimpleDate(
  date: z.output<typeof dateSchema>,
  locale: CountryLanguage,
  /** The zone whose calendar day is meant; the runtime's own by default. */
  timeZone?: string,
): string {
  const dateObj = dateSchema.parse(date);
  const localeString = getLocaleString(locale);

  return dateObj.toLocaleDateString(localeString, {
    timeZone,
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Get default timezone based on locale.
 * Returns the configured regional timezone when the country has `countryInfo`,
 * otherwise falls back to the GLOBAL default (`UTC`).
 */
export function getDefaultTimezone(locale: CountryLanguage): string {
  return getCountryInfo(getCountryFromLocale(locale)).timezone;
}
