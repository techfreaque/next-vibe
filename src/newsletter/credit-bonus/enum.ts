/**
 * Newsletter credit bonus offer state for a signed-in account.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * - AVAILABLE: never had the bonus and one claim gets it: offer it
 * - PENDING_CONFIRMATION: subscribed, only the link in the mail confirms it
 * - ACTIVE: confirmed subscription in the account's pool, bonus is live
 * - NOT_ELIGIBLE: had the bonus before, or the account
 *   email's subscription belongs to someone else. Never offered again.
 * - NETWORK_LIMIT: confirmed, but the current free allowance has no newsletter
 *   bonus. The existing wire value is used by clients to render the unavailable state.
 */
export const {
  enum: NewsletterCreditOffer,
  options: NewsletterCreditOfferOptions,
  Value: NewsletterCreditOfferValue,
} = createEnumOptions(scopedTranslation, {
  AVAILABLE: "enum.offer.available",
  PENDING_CONFIRMATION: "enum.offer.pendingConfirmation",
  ACTIVE: "enum.offer.active",
  NOT_ELIGIBLE: "enum.offer.notEligible",
  NETWORK_LIMIT: "enum.offer.networkLimit",
});
