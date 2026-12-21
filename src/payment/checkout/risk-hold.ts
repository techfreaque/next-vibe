/**
 * Whop risk hold ("in review" authorization): metadata keys on the checkout
 * row in `payment_transactions` and their states. Client+server safe.
 * The Whop webhook path writes them; the subscription read exposes them so
 * the return page can show a calm "confirming" state until capture or void.
 */

export const RISK_HOLD_METADATA_KEY = "riskHold";
export const RISK_HOLD_PAYMENT_ID_KEY = "riskHoldPaymentId";

export const RiskHoldState = {
  HELD: "held",
  CAPTURED: "captured",
  VOIDED: "voided",
} as const;
export type RiskHoldStateValue =
  (typeof RiskHoldState)[keyof typeof RiskHoldState];

export const RISK_HOLD_STATES = [
  RiskHoldState.HELD,
  RiskHoldState.CAPTURED,
  RiskHoldState.VOIDED,
] as const;

/** failureCode the checkout row gets when a held payment is voided. */
export const RISK_HOLD_VOID_FAILURE_CODE = "risk_hold_voided";
export const HIGH_RISK_PRE_PAYMENT_FAILURE_CODE = "high_risk_pre_payment";
