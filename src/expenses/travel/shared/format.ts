"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

/** Amount in cents as money in the viewer's locale. */
export function money(
  cents: number,
  currency: string,
  intlLocale: string,
): string {
  return formatMoney(cents / 100, currency, intlLocale);
}

/** The time as it reads on the clock there: "Mar 10, 2026, 7:00 AM". */
export function wallClock(iso: string, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(iso));
}
