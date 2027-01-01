/** Days, hours and short date ranges in the viewer's language. Client-safe. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { TimeOffUnit } from "../enum";

/** "5 days" / "7.5 hours". */
export function formatAmount(
  amount: number,
  unit: string,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "unit",
    unit: unit === TimeOffUnit.HOURS ? "hour" : "day",
    unitDisplay: "long",
    maximumFractionDigits: 2,
  }).format(amount);
}

/** "12 – 16 Jan", with the year only where it changes in between. */
export function formatDayRange(
  start: string,
  end: string,
  locale: CountryLanguage,
): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    day: "numeric",
    month: "short",
    year: start.slice(0, 4) === end.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  }).formatRange(new Date(start), new Date(end));
}

/** "Tue, 5 Jan", the way people name a day of work. */
export function formatWeekday(day: string, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(day));
}
