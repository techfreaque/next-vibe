import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { Currencies } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { formatPriceLabel } from "@/products/repository-client";

import type { PlannedChange, RenewalCharge } from "./planned-change-schema";
import { intervalMs } from "./provider-switch/rules";

export function formatRenewalCharge(
  charge: RenewalCharge,
  locale: CountryLanguage,
): string {
  return formatMoney(charge.amountMinor / 100, charge.currency, locale);
}

const LABEL_CURRENCIES: readonly Currencies[] = ["USD", "EUR", "GBP", "PLN"];

/** The way the plan rows write a price ("$8", "8 $"), for the pages. */
export function formatPlanPrice(
  amount: number,
  currency: string,
  locale: CountryLanguage,
): string {
  const known = LABEL_CURRENCIES.find(
    (entry) => entry === currency.toUpperCase(),
  );
  return known
    ? formatPriceLabel(amount, known, locale)
    : formatMoney(amount, currency, locale);
}

export function formatPlannedChange(
  change: PlannedChange,
  locale: CountryLanguage,
  /** Pages pass `formatPlanPrice`; mails and documents keep the cents. */
  money: typeof formatPlanPrice = formatMoney,
  /** Pages pass the reader's zone; a mail only knows the country. */
  timeZone: string = getDefaultTimezone(locale),
): {
  date: string;
  price: string;
} {
  return {
    date: new Intl.DateTimeFormat(toIntlLocale(locale), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone,
    }).format(new Date(change.at)),
    price: money(change.amountMinor / 100, change.currency, locale),
  };
}

export function estimateCheckoutRenewalDate(
  billingInterval: string,
  locale: CountryLanguage,
  timeZone: string = getDefaultTimezone(locale),
): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(new Date(Date.now() + intervalMs(billingInterval)));
}
