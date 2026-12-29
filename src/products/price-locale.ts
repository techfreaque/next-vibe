import type {
  Countries,
  CountryLanguage,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

import { ProductIds, productsRepository } from "./repository-client";

/** The country whose price list stands for a currency. */
const COUNTRY_BY_CURRENCY: Record<string, Countries> = {
  USD: "GLOBAL",
  EUR: "DE",
  GBP: "GB",
  PLN: "PL",
};

/**
 * The locale to read prices in. A page address says which language someone
 * reads, not what their card is billed in: an account that pays in euros sees
 * and pays euros on every page. The language, and with it the way a price is
 * written, stays the reader's.
 */
export function priceLocaleFor(
  locale: CountryLanguage,
  accountCurrency: string | null | undefined,
): CountryLanguage {
  const country = accountCurrency
    ? COUNTRY_BY_CURRENCY[accountCurrency.toUpperCase()]
    : undefined;
  if (
    !country ||
    productsRepository.getProduct(ProductIds.SUBSCRIPTION, locale).currency ===
      accountCurrency?.toUpperCase()
  ) {
    return locale;
  }
  return `${getLanguageFromLocale(locale)}-${country}`;
}
