import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { newsletterCreditReceipt } from "../confirm/receipt";
import { NewsletterCreditBonus } from "../enum";
import type { CreditBonusGetResponseOutput } from "./definition";
import { NewsletterCreditOffer } from "./enum";

export function newsletterOfferReceipt(
  locale: CountryLanguage,
  data: CreditBonusGetResponseOutput,
): string | null {
  if (
    data.offer !== NewsletterCreditOffer.ACTIVE &&
    data.offer !== NewsletterCreditOffer.NETWORK_LIMIT
  ) {
    return null;
  }
  return newsletterCreditReceipt(locale, {
    creditBonus:
      data.offer === NewsletterCreditOffer.ACTIVE
        ? NewsletterCreditBonus.ACTIVE
        : NewsletterCreditBonus.UNAVAILABLE,
    bonusCredits: data.bonusCredits,
    balance: data.balance,
  });
}
