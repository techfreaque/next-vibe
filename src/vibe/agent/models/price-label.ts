import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { formatCreditEstimate } from "@/products/credit-money";

import { scopedTranslation } from "./i18n";

/** One currency-free label for the price of a single chat request. */
export function formatChatPriceLabel(
  credits: number,
  basis: "short" | "chat" | "fixed",
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const cost = formatCreditEstimate(credits, locale);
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
