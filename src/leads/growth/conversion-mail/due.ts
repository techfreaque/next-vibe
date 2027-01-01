/** Metadata key of a payment row whose ops mail is "due" or "sent". */
export const OPS_MAIL_KEY = "opsMail";
export const OPS_MAIL_DUE = "due";

/**
 * A refused renewal whose first mail went out and whose outcome ops do not know
 * yet, as it was at the refusal (subscriptions.refused_renewal).
 */
export interface RefusedRenewal {
  /** ISO dates */
  refusedAt: string;
  graceEndsAt: string;
  /** Provider subscription id: a new checkout replaces it on the plan row */
  subscriptionId: string;
  amountMinor: number | null;
  currency: string | null;
  declineCode: string | null;
  /** The provider's own words for the refusal */
  declineMessage: string | null;
}
