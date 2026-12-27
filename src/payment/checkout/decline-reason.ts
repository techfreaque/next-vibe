/**
 * Provider decline codes -> the few reasons a buyer can act on.
 * Client+server safe (the retry screen picks its copy from this).
 * Codes: Whop `decline_code` (PaymentDeclineCodes) and Stripe
 * `decline_code` / error `code`; both use the same vocabulary.
 * `risk_hold_voided` is ours: a Whop payment held in review and voided by
 * our risk check (nothing charged).
 */

import {
  HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
  RISK_HOLD_VOID_FAILURE_CODE,
} from "./risk-hold";

export const DECLINE_REASONS = [
  "funds",
  "bankDeclined",
  "notAllowed",
  "security",
  "cardDetails",
  "verificationFailed",
  "verificationExpired",
  "reviewVoided",
  "other",
] as const;
export type DeclineReason = (typeof DECLINE_REASONS)[number];

const REASON_BY_CODE: Readonly<Record<string, DeclineReason>> = {
  insufficient_funds: "funds",
  withdrawal_count_limit_exceeded: "funds",
  card_velocity_exceeded: "funds",

  bank_declined: "bankDeclined",
  generic_decline: "bankDeclined",
  card_declined: "bankDeclined",
  card_declined_by_issuer: "bankDeclined",
  do_not_honor: "bankDeclined",
  contact_issuer: "bankDeclined",
  call_issuer: "bankDeclined",
  issuer_unavailable: "bankDeclined",
  try_again_later: "bankDeclined",
  provider_declined: "bankDeclined",

  transaction_not_permitted: "notAllowed",
  transaction_not_allowed: "notAllowed",
  restricted_card: "notAllowed",
  card_not_supported: "notAllowed",
  card_type_not_supported: "notAllowed",
  currency_not_supported: "notAllowed",
  regulatory_blocked: "notAllowed",
  not_permitted: "notAllowed",
  service_not_allowed: "notAllowed",

  suspected_fraud: "security",
  fraudulent: "security",
  high_risk: "security",
  merchant_blacklist: "security",
  lost_card: "security",
  stolen_card: "security",
  pickup_card: "security",
  authentication_required: "verificationFailed",
  three_d_secure_failed: "verificationFailed",
  three_d_secure_timeout: "verificationExpired",
  security_violation: "security",

  expired_card: "cardDetails",
  invalid_card_number: "cardDetails",
  incorrect_number: "cardDetails",
  invalid_cvc: "cardDetails",
  incorrect_cvc: "cardDetails",
  invalid_cvc_or_expiration: "cardDetails",
  invalid_expiry: "cardDetails",
  invalid_expiry_month: "cardDetails",
  invalid_expiry_year: "cardDetails",
  invalid_zip: "cardDetails",
  incorrect_zip: "cardDetails",
  invalid_billing_address: "cardDetails",
  incorrect_pin: "cardDetails",
  invalid_pin: "cardDetails",
  pin_required: "cardDetails",
  pin_try_exceeded: "cardDetails",

  [RISK_HOLD_VOID_FAILURE_CODE]: "reviewVoided",
  [HIGH_RISK_PRE_PAYMENT_FAILURE_CODE]: "reviewVoided",
};

export function declineReason(code: string | null | undefined): DeclineReason {
  if (!code) {
    return "other";
  }
  return REASON_BY_CODE[code.toLowerCase()] ?? "other";
}
