import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { formatCreditBalance } from "@/products/credit-money";

import {
  NewsletterCreditBonus,
  type NewsletterCreditBonusValue,
} from "../enum";
import { scopedTranslation } from "./i18n";

export function availableCreditBalance(
  locale: CountryLanguage,
  balance: number,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  return t("widget.availableBalance", {
    balance: formatCreditBalance(balance, locale),
  });
}

export function newsletterCreditReceipt(
  locale: CountryLanguage,
  receipt: {
    creditBonus: typeof NewsletterCreditBonusValue | null;
    bonusCredits: number;
    balance: number | null;
  },
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const status =
    receipt.creditBonus === NewsletterCreditBonus.ACTIVE
      ? t("widget.bonusActive", {
          bonusCredits: formatCreditBalance(receipt.bonusCredits, locale),
        })
      : receipt.creditBonus === NewsletterCreditBonus.UNAVAILABLE
        ? t("widget.bonusUnavailable")
        : receipt.creditBonus === NewsletterCreditBonus.ACCOUNT_REQUIRED
          ? t("widget.bonusGuest")
          : receipt.creditBonus === NewsletterCreditBonus.CLAIMED_ELSEWHERE
            ? t("widget.bonusOtherAccount")
            : t("widget.bonusCheckBalance");
  return receipt.balance === null
    ? status
    : `${status} ${availableCreditBalance(locale, receipt.balance)}`;
}
