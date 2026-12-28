import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { intervalMs } from "./provider-switch/rules";
import type { PlannedChange } from "./planned-change-schema";

export function formatPlannedChange(
  change: PlannedChange,
  locale: CountryLanguage,
): {
  date: string;
  price: string;
} {
  return {
    date: new Intl.DateTimeFormat(toIntlLocale(locale), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: getDefaultTimezone(locale),
    }).format(new Date(change.at)),
    price: formatMoney(change.amountMinor / 100, change.currency, locale),
  };
}

export function estimateCheckoutRenewalDate(
  billingInterval: string,
  locale: CountryLanguage,
): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: getDefaultTimezone(locale),
  }).format(new Date(Date.now() + intervalMs(billingInterval)));
}
