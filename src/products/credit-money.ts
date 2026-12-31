/**
 * Credits → money, in the visitor's own currency.
 * Anchored to what one credit actually costs when bought (credit pack, one-time
 * price), so "≈ $0.03" in the model selector matches the checkout page.
 */

import type {
  CountryLanguage,
  Currencies,
} from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import {
  CREDIT_DECIMAL_PLACES,
  roundPrice,
  toLedgerCredits,
} from "@/credits/precision";

import {
  CREDIT_VALUE_USD,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "./constants";
import { ProductIds, productsRepository } from "./repository-client";

/** Rounded range for copy that covers model routes across providers. */
export function formatModelMarkupRange(locale: CountryLanguage): string {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 0,
  });
  const min =
    Math.min(STANDARD_MARKUP_PERCENTAGE, OPENROUTER_MARKUP_PERCENTAGE) * 100;
  const max =
    Math.max(STANDARD_MARKUP_PERCENTAGE, OPENROUTER_MARKUP_PERCENTAGE) * 100;
  if (typeof formatter.formatRange === "function") {
    return formatter.formatRange(min, max);
  }
  const lower = formatter.format(min);
  const upper = formatter.format(max);
  return lower === upper ? lower : `${lower}–${upper}`;
}

/** Price of a single credit in the locale's checkout currency. */
export function getCreditUnitPrice(locale: CountryLanguage): {
  amount: number;
  currency: Currencies;
} {
  const pack = productsRepository.getProduct(
    ProductIds.CREDIT_PACK,
    locale,
    "one_time",
  );
  return {
    amount: pack.credits > 0 ? pack.price / pack.credits : 0,
    currency: pack.currency,
  };
}

function formatMoney(
  amount: number,
  currency: string,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Money value of a credit amount: "≈ $0.03", "< $0.01" for dust, null for free.
 */
export function formatCreditsAsMoney(
  credits: number,
  locale: CountryLanguage,
): string | null {
  if (credits <= 0) {
    return null;
  }
  const { amount, currency } = getCreditUnitPrice(locale);
  const value = credits * amount;
  if (value < 0.01) {
    return `< ${formatMoney(0.01, currency, locale)}`;
  }
  return `≈ ${formatMoney(value, currency, locale)}`;
}

/** Formatted price of one credit, e.g. "$0.01" / "0,04 zł". */
export function formatCreditUnitPrice(locale: CountryLanguage): string {
  const { amount, currency } = getCreditUnitPrice(locale);
  return formatMoney(amount, currency, locale);
}

/**
 * What one credit is worth in the currency AI costs are kept in. For pages
 * that show it beside those costs. A price somebody pays: the function above.
 */
export function formatCreditCostValue(locale: CountryLanguage): string {
  return formatMoney(CREDIT_VALUE_USD, "USD", locale);
}

/** From here a sum of charges reads in whole credits, never in tens. */
const WHOLE_CREDITS_FROM = 1000;

/**
 * Display a price, a quote or what something cost: "14.2", "0.00517", in the
 * viewer's language. Prices are rounded at their source already; exact token
 * charges are rounded the same way here, for reading only.
 */
export function formatCreditPrice(
  credits: number,
  locale: CountryLanguage,
): string {
  const shown =
    credits < WHOLE_CREDITS_FROM
      ? roundPrice(credits)
      : Math.ceil(toLedgerCredits(credits));
  return new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 20,
  }).format(shown);
}

/** Display the stored credit amount without padding trailing zeroes. */
export function formatCreditAmount(
  credits: number,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: CREDIT_DECIMAL_PLACES,
  }).format(credits);
}

/** For reading: at most 2 decimals, "< 0.01" for anything smaller. */
export function formatCreditRounded(
  credits: number,
  locale: CountryLanguage,
): string {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 2,
  });
  return credits > 0 && credits < 0.01
    ? `< ${formatter.format(0.01)}`
    : formatter.format(credits);
}

/** For columns: always 2 decimals, so the figures line up. */
export function formatCreditColumn(
  credits: number,
  locale: CountryLanguage,
): string {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return credits > 0 && credits < 0.01
    ? `< ${formatter.format(0.01)}`
    : formatter.format(credits);
}

/** The same for an entry, with its sign: "-0.31", "+500.00". */
export function formatCreditSigned(
  credits: number,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(credits);
}

/** Rounded for planning, while keeping small nonzero estimates visible. */
export function formatCreditEstimate(
  credits: number,
  locale: CountryLanguage,
  maximumFractionDigits = credits < 1 ? 3 : 1,
): string {
  const minimum = 10 ** -maximumFractionDigits;
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits,
  });
  return credits > 0 && credits < minimum
    ? `<${formatter.format(minimum)}`
    : formatter.format(credits);
}

/**
 * Display a balance or total: at most 2 decimals from 1 credit up (sub-cent
 * dust like 1.280322 is noise in a balance), full precision below 1 credit so
 * per-message costs stay readable.
 */
export function formatCreditBalance(
  credits: number,
  locale: CountryLanguage,
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: Math.abs(credits) >= 1 ? 2 : CREDIT_DECIMAL_PLACES,
  }).format(credits);
}
