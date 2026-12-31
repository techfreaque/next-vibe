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

/** One currency-free label for the price of a single chat request. */
export function formatChatPriceLabel(
  credits: number,
  basis: "short" | "chat" | "fixed",
  locale: CountryLanguage,
  format: (
    credits: number,
    locale: CountryLanguage,
  ) => string = formatCreditEstimate,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const cost = format(credits, locale);
  if (basis === "fixed") {
    return credits === 0
      ? t("selector.free")
      : t("creditDisplay.badge.exactPerMsg", { cost });
  }
  return t(
    basis === "short"
      ? "creditDisplay.badge.shortReplyEstimate"
      : "creditDisplay.badge.chatReplyEstimate",
    { cost },
  );
}

/** An estimate as a bare number, for a sentence that names the unit itself. */
export function formatPriceEstimate(
  credits: number,
  locale: CountryLanguage,
): string {
  return formatCreditEstimate(credits, locale);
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

/**
 * The estimate beside a model name, for choosing a model: whole credits with
 * their unit. An estimate has no decimals that anyone could rely on.
 */
export function formatAnswerPriceLabel(
  credits: number,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (credits <= 0) {
    return t("selector.free");
  }
  if (credits < 1) {
    return t("creditDisplay.badge.perAnswer.underOne");
  }
  const count = Math.round(credits);
  const rule = new Intl.PluralRules(getLanguageFromLocale(locale)).select(
    count,
  );
  // Whole numbers need three forms: Polish and Slovak have "few".
  return t(
    `creditDisplay.badge.perAnswer.${rule === "one" || rule === "few" ? rule : "other"}`,
    { count: new Intl.NumberFormat(stableIntlLocale(locale)).format(count) },
  );
}
