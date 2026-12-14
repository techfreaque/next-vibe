/**
 * Cancellation reasons: provider payloads -> our columns (pure, no IO).
 *
 * Stripe: subscription.cancellation_details { reason, feedback, comment }
 *   reason   = what ended it (cancellation_requested, payment_failed, ...)
 *   feedback = customer's category from the portal / our API call
 * Whop (API 2026-11-25): membership.cancel_option (category),
 *   feedback_option.label (account's own option as the member saw it),
 *   cancellation_reason (free text).
 */

import type {
  StripeCancellationFeedbackValue,
  WebhookCancellationDetails,
} from "../payment/providers/types";
import {
  CancellationReason,
  type CancellationReasonValue,
  CancellationTrigger,
  type CancellationTriggerValue,
} from "./enum";

/** Max stored comment length (free text from customers). */
export const CANCELLATION_COMMENT_MAX_LENGTH = 1000;

export interface NormalizedCancellation {
  reason: typeof CancellationReasonValue | null;
  feedback: string | null;
  comment: string | null;
  trigger: typeof CancellationTriggerValue | null;
}

const FEEDBACK_TO_REASON: Record<string, typeof CancellationReasonValue> = {
  too_expensive: CancellationReason.TOO_EXPENSIVE,
  missing_features: CancellationReason.MISSING_FEATURES,
  switched_service: CancellationReason.SWITCHING_SERVICE,
  switching: CancellationReason.SWITCHING_SERVICE,
  unused: CancellationReason.UNUSED,
  customer_service: CancellationReason.CUSTOMER_SERVICE,
  too_complex: CancellationReason.TOO_COMPLEX,
  low_quality: CancellationReason.LOW_QUALITY,
  technical_issues: CancellationReason.TECHNICAL_ISSUES,
  bad_experience: CancellationReason.BAD_EXPERIENCE,
  testing: CancellationReason.OTHER,
  other: CancellationReason.OTHER,
};

const REASON_TO_TRIGGER: Record<string, typeof CancellationTriggerValue> = {
  cancellation_requested: CancellationTrigger.CUSTOMER_REQUEST,
  payment_failed: CancellationTrigger.PAYMENT_FAILED,
  payment_disputed: CancellationTrigger.PAYMENT_DISPUTED,
  canceled_by_retention_policy: CancellationTrigger.RETENTION_POLICY,
  // Ours: the provider refunded because the card issuer raised a dispute alert.
  issuer_alert_refund: CancellationTrigger.ISSUER_ALERT_REFUND,
  // Ours: card fraud protection refunded the payment and ended the plan.
  protective_refund: CancellationTrigger.PROTECTIVE_REFUND,
};

const REASON_TO_STRIPE_FEEDBACK: Record<
  typeof CancellationReasonValue,
  StripeCancellationFeedbackValue
> = {
  [CancellationReason.TOO_EXPENSIVE]: "too_expensive",
  [CancellationReason.MISSING_FEATURES]: "missing_features",
  [CancellationReason.SWITCHING_SERVICE]: "switched_service",
  [CancellationReason.UNUSED]: "unused",
  [CancellationReason.CUSTOMER_SERVICE]: "customer_service",
  [CancellationReason.TOO_COMPLEX]: "too_complex",
  [CancellationReason.LOW_QUALITY]: "low_quality",
  [CancellationReason.TECHNICAL_ISSUES]: "low_quality",
  [CancellationReason.BAD_EXPERIENCE]: "customer_service",
  [CancellationReason.OTHER]: "other",
};

export function toStripeFeedback(
  reason: typeof CancellationReasonValue,
): StripeCancellationFeedbackValue {
  return REASON_TO_STRIPE_FEEDBACK[reason];
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, CANCELLATION_COMMENT_MAX_LENGTH);
}

export function normalizeCancellation(
  details: WebhookCancellationDetails | null | undefined,
): NormalizedCancellation {
  const feedbackCode = clean(details?.feedback);
  return {
    reason: feedbackCode ? (FEEDBACK_TO_REASON[feedbackCode] ?? null) : null,
    feedback: clean(details?.feedbackLabel) ?? feedbackCode,
    comment: clean(details?.comment),
    trigger: details?.reason
      ? (REASON_TO_TRIGGER[details.reason] ?? null)
      : null,
  };
}

export function hasCancellationData(value: NormalizedCancellation): boolean {
  return (
    value.reason !== null ||
    value.feedback !== null ||
    value.comment !== null ||
    value.trigger !== null
  );
}

/** Stripe subscription.cancellation_details -> webhook shape. */
export function stripeCancellationDetails(
  details:
    | {
        reason?: string | null;
        feedback?: string | null;
        comment?: string | null;
      }
    | null
    | undefined,
): WebhookCancellationDetails | undefined {
  if (!details) {
    return undefined;
  }
  const result: WebhookCancellationDetails = {
    reason: details.reason ?? undefined,
    feedback: details.feedback ?? undefined,
    comment: details.comment ?? undefined,
  };
  return result.reason || result.feedback || result.comment
    ? result
    : undefined;
}

/**
 * Whop membership -> webhook shape. Whop has no "what ended it" field: a
 * picked category, a note or a scheduled cancel all mean the member asked.
 */
export function whopCancellationDetails(membership: {
  cancel_option?: string | null;
  cancellation_reason?: string | null;
  feedback_option?: { label?: string | null } | null;
  cancel_at_period_end?: boolean | null;
}): WebhookCancellationDetails | undefined {
  const feedback = membership.cancel_option ?? undefined;
  const feedbackLabel = membership.feedback_option?.label ?? undefined;
  const comment = membership.cancellation_reason ?? undefined;
  if (!feedback && !feedbackLabel && !comment) {
    return membership.cancel_at_period_end
      ? { reason: "cancellation_requested" }
      : undefined;
  }
  return { reason: "cancellation_requested", feedback, feedbackLabel, comment };
}
