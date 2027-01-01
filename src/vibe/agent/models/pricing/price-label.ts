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
import { WHOLE_CREDITS_FROM } from "./answer-price";

/** Two digits tell 0.31 from 0.38; from 10 on whole credits do. */
function answerDigits(credits: number): Intl.NumberFormatOptions {
  return credits < WHOLE_CREDITS_FROM
    ? { maximumSignificantDigits: 2 }
    : { maximumFractionDigits: 0 };
}

const answerFormats = new Map<string, Intl.NumberFormat>();

/** The price of an answer as a bare number: "0.31", "2.4", "26". */
export function formatAnswerCredits(
  credits: number,
  locale: CountryLanguage,
): string {
  // Building a formatter is slow, and a page of comparisons needs thousands.
  const key = `${locale} ${credits < WHOLE_CREDITS_FROM}`;
  let formatter = answerFormats.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(
      stableIntlLocale(locale),
      answerDigits(credits),
    );
    answerFormats.set(key, formatter);
  }
  return formatter.format(credits);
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

/** What an answer usually costs, beside a model name, with its unit. */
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
    answerDigits(credits),
  ).select(credits);
  // Polish and Slovak have a form for 2 to 4 and one for decimals.
  return t(
    `creditDisplay.badge.perAnswer.${rule === "one" || rule === "few" || rule === "many" ? rule : "other"}`,
    { count: formatAnswerCredits(credits, locale) },
  );
}
