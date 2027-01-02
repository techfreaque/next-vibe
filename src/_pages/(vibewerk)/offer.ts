import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

/** Addresses of the public pages, below the locale. */
export const APPS_PATH = "apps";
export const INDUSTRIES_PATH = "industries";
export const PRICES_PATH = "prices";
export const TECHNOLOGY_PATH = "technology";

/** The page a customer orders the cloud on, below the locale. */
export const ORDER_PATH = "order";

/** Net prices in euros, as in the approved offer. */
export const prices = {
  currency: "EUR",
  setup: 1500,
  setupHours: 10,
  ourServerMonthly: 190,
  yourServerMonthly: 90,
  hour: 120,
} as const;

export function formatPrice(locale: CountryLanguage, amount: number): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: prices.currency,
    // 190 € stays short, 9,50 € keeps its cents.
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}
