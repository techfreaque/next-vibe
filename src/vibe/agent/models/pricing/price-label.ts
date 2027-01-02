import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  getLanguageFromLocale,
  stableIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";

import {
  formatCreditEstimate,
  formatCreditPrice,
  formatCreditRounded,
} from "@/products/credit-money";

import { scopedTranslation } from "../i18n";
import { roundMediaCost } from "../models";

/** Every digit the rounding keeps. */
const ALL_DIGITS = { maximumFractionDigits: 20 } as const;

const answerFormats = new Map<CountryLanguage, Intl.NumberFormat>();

/** The price of an answer as a bare number: "0.314", "2.41", "26.3". */
export function formatAnswerCredits(
  credits: number,
  locale: CountryLanguage,
): string {
  // Building a formatter is slow, and a page of comparisons needs thousands.
  let formatter = answerFormats.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(stableIntlLocale(locale), ALL_DIGITS);
    answerFormats.set(locale, formatter);
  }
  return formatter.format(roundMediaCost(credits));
}

/** One currency-free label for the price of a single chat request. */
export function formatChatPriceLabel(
  credits: number,
  /** A usual answer, the next one of the open chat, or a price per request. */
  basis: "short" | "chat" | "fixed",
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (basis === "short") {
    return formatAnswerPriceLabel(credits, locale);
  }
  if (basis === "fixed" && credits === 0) {
    return t("selector.free");
  }
  return t(
    basis === "fixed"
      ? "creditDisplay.badge.exactPerMsg"
      : "creditDisplay.badge.chatReplyEstimate",
    { cost: formatAnswerCredits(credits, locale) },
  );
}

/** An estimate as a bare number, for a sentence that names the unit itself. */
export function formatPriceEstimate(
  credits: number,
  locale: CountryLanguage,
): string {
  return formatCreditEstimate(credits, locale);
}

/** A price that is charged exactly, as a bare number. */
export function formatExactPrice(
  credits: number,
  locale: CountryLanguage,
): string {
  return formatCreditPrice(credits, locale);
}

/** A price and the balance it was checked against, for one sentence. */
export function formatPriceAndBalance(
  cost: number,
  balance: number,
  locale: CountryLanguage,
): { cost: string; balance: string } {
  return {
    cost: formatCreditPrice(cost, locale),
    balance: formatCreditRounded(balance, locale),
  };
}

/** What an answer costs at most for a typical person, beside a model name, with its unit. */
export function formatAnswerPriceLabel(
  credits: number,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (credits <= 0) {
    return t("selector.free");
  }
  const rule = new Intl.PluralRules(
    getLanguageFromLocale(locale),
    ALL_DIGITS,
  ).select(roundMediaCost(credits));
  // Polish and Slovak have a form for 2 to 4 and one for decimals.
  return t(
    `creditDisplay.badge.perAnswer.${rule === "one" || rule === "few" || rule === "many" ? rule : "other"}`,
    { count: formatAnswerCredits(credits, locale) },
  );
}
