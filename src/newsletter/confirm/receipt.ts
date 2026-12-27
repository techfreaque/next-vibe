import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import {
  NewsletterCreditBonus,
  type NewsletterCreditBonusValue,
} from "../enum";
import { scopedTranslation } from "./i18n";

function creditFormatter(locale: CountryLanguage): Intl.NumberFormat {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  });
}

export function availableCreditBalance(
  locale: CountryLanguage,
  balance: number,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  return t("widget.availableBalance", {
    balance: creditFormatter(locale).format(balance),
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
  const number = creditFormatter(locale);
  const status =
    receipt.creditBonus === NewsletterCreditBonus.ACTIVE
      ? t("widget.bonusActive", {
          bonusCredits: number.format(receipt.bonusCredits),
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
