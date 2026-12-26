/**
 * The Whop payment rules we manage and how our risk score decides a held
 * payment. Whop evaluates its own risk score and requests 3DS at checkout,
 * where a customer's first attempt can be screened without account history.
 *
 * Whop authorizes a card payment that matches a `review` rule without
 * capturing it and auto-captures it after 48 h. We decide within seconds of
 * `payment.authorized`: void CLEAR fraud and defer elevated risk for review.
 * Only a scored payment below HIGH_UNCLEAR can be captured automatically.
 *
 * Rules (applied with `vibe whop-payment-rules --apply=true`, never by a
 * deploy):
 * 1. AVS_REVIEW: the bank's address check failed fully or partly on a card
 *    typed in at checkout. Whop runs card-check rules after the bank answered
 *    and allows only block / review on them, without other conditions.
 *    PARTIAL merges "street failed, ZIP passed" with "ZIP failed, street
 *    passed", and Whop cannot match the parts separately. The hold lasts
 *    seconds; our score decides (a street-only failure scores 6, a failed
 *    ZIP 30), so the broad rule stays.
 * 2. SAVED_CARD_WATCH: Whop runs no AVS or CVV check on a saved card, so a
 *    second purchase on the card of a fresh, failed-AVS, non-3DS first payment
 *    never matches rule 1. Those buyers' emails (signup inside the window) are
 *    synced into a `customer_email in [...]` review rule.
 */

import type { WhopPaymentRuleInput } from "../../providers/whop/api";
import { PaymentRiskLevel, type PaymentRiskLevelValue } from "../enum";
import { SCRIPT_CARD_RISK_FLOOR } from "../rules";
import { HoldDecision, type HoldDecisionValue } from "./enum";

export function holdDecisionForLevel(
  level: typeof PaymentRiskLevelValue | null,
): typeof HoldDecisionValue {
  if (level === PaymentRiskLevel.CLEAR) {
    return HoldDecision.VOID;
  }
  return level === PaymentRiskLevel.HIGH_UNCLEAR || level === null
    ? HoldDecision.REVIEW
    : HoldDecision.CAPTURE;
}

/** Address check results that put a typed-in card payment on hold. */
export const AVS_REVIEW_RESULTS = ["FAIL", "PARTIAL"] as const;

/** Saved-card watch: hours after signup an account stays on the list. */
export const SAVED_CARD_WATCH_WINDOW_HOURS = 24;
/** Whop caps a rule at 8 KiB serialized; 150 addresses stay well below. */
export const SAVED_CARD_WATCH_MAX_EMAILS = 150;
/**
 * A rule needs a value: an empty watch list holds this address, which no
 * buyer can have (.invalid is reserved, RFC 2606).
 */
export const SAVED_CARD_WATCH_EMPTY = "nobody@watch.invalid";

// Highest recorded Whop score among retained payments in the incident backtest.
export const WHOP_PREAUTH_RISK_CUTOFF = 75;

/** Metadata key that marks a Whop payment rule as ours. */
export const MANAGED_RULE_METADATA_KEY = "managed_by_next_vibe";

export const ManagedWhopRule = {
  PREAUTH_RISK_BLOCK: "preauth-risk-block",
  CARD_3DS: "card-3ds",
  AVS_REVIEW: "avs-review",
  SAVED_CARD_WATCH: "saved-card-watch",
  RISK_SCORE_REVIEW: "risk-score-review",
} as const;
export type ManagedWhopRuleValue =
  (typeof ManagedWhopRule)[keyof typeof ManagedWhopRule];

export interface ManagedWhopRuleInput extends WhopPaymentRuleInput {
  key: ManagedWhopRuleValue;
}

export function managedWhopRules(
  watchEmails: readonly string[],
  preAuthorizationOnly = false,
): ManagedWhopRuleInput[] {
  const preAuthorizationRules: ManagedWhopRuleInput[] = [
    {
      key: ManagedWhopRule.PREAUTH_RISK_BLOCK,
      name: "Block payments above the Whop risk cutoff",
      action: "block",
      conditions: [
        {
          field: "risk_score",
          operator: "gt",
          value: WHOP_PREAUTH_RISK_CUTOFF,
        },
      ],
      metadata: {
        [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.PREAUTH_RISK_BLOCK,
      },
    },
    {
      key: ManagedWhopRule.CARD_3DS,
      name: "Require 3D Secure on eligible card payments",
      action: "enforce_3ds",
      // Whop skips the challenge when the method or checkout cannot carry it.
      conditions: [{ field: "amount_in_usd", operator: "gte", value: 0 }],
      metadata: { [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.CARD_3DS },
    },
  ];
  if (preAuthorizationOnly) {
    return preAuthorizationRules;
  }
  const emails = [...watchEmails];
  return [
    ...preAuthorizationRules,
    {
      key: ManagedWhopRule.AVS_REVIEW,
      name: "Hold card payments with a failed address check",
      action: "review",
      conditions: [
        {
          field: "avs_check",
          operator: "in",
          value: [...AVS_REVIEW_RESULTS],
        },
      ],
      metadata: { [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.AVS_REVIEW },
    },
    {
      key: ManagedWhopRule.SAVED_CARD_WATCH,
      name: "Hold saved-card payments of new accounts with a failed address check",
      action: "review",
      conditions: [
        {
          field: "customer_email",
          operator: "in",
          value: emails.length > 0 ? emails : [SAVED_CARD_WATCH_EMPTY],
        },
      ],
      metadata: {
        [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.SAVED_CARD_WATCH,
      },
    },
    {
      key: ManagedWhopRule.RISK_SCORE_REVIEW,
      name: "Review elevated-risk card payments",
      action: "review",
      conditions: [
        { field: "risk_score", operator: "gte", value: SCRIPT_CARD_RISK_FLOOR },
      ],
      metadata: {
        [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.RISK_SCORE_REVIEW,
      },
    },
  ];
}
