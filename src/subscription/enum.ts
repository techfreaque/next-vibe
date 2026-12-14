/**
 * Subscription API Enums
 * Defines subscription-related enumerations
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Subscription plans (tiers), cheapest first. SUBSCRIPTION is the Starter
 * tier and keeps its original value so existing rows stay valid. Prices and
 * credits per tier live in products/repository-client.ts.
 */
export const {
  enum: SubscriptionPlan,
  options: SubscriptionPlanOptions,
  Value: SubscriptionPlanValue,
} = createEnumOptions(scopedTranslation, {
  SUBSCRIPTION: "enums.plan.subscription",
  PLUS: "enums.plan.plus",
  PRO: "enums.plan.pro",
  ULTRA: "enums.plan.ultra",
});

/**
 * Subscription status values
 */
export const {
  enum: SubscriptionStatus,
  options: SubscriptionStatusOptions,
  Value: SubscriptionStatusValue,
} = createEnumOptions(scopedTranslation, {
  INCOMPLETE: "enums.status.incomplete",
  INCOMPLETE_EXPIRED: "enums.status.incompleteExpired",
  TRIALING: "enums.status.trialing",
  ACTIVE: "enums.status.active",
  PAST_DUE: "enums.status.pastDue",
  CANCELED: "enums.status.canceled",
  UNPAID: "enums.status.unpaid",
  PAUSED: "enums.status.paused",
});

/**
 * Billing interval options
 */
export const {
  enum: BillingInterval,
  options: BillingIntervalOptions,
  Value: BillingIntervalValue,
} = createEnumOptions(scopedTranslation, {
  MONTHLY: "enums.billing.monthly",
  YEARLY: "enums.billing.yearly",
});

/**
 * Cancellation reasons
 */
export const {
  enum: CancellationReason,
  options: CancellationReasonOptions,
  Value: CancellationReasonValue,
} = createEnumOptions(scopedTranslation, {
  TOO_EXPENSIVE: "enums.cancellation.tooExpensive",
  MISSING_FEATURES: "enums.cancellation.missingFeatures",
  SWITCHING_SERVICE: "enums.cancellation.switchingService",
  UNUSED: "enums.cancellation.unused",
  CUSTOMER_SERVICE: "enums.cancellation.customerService",
  TOO_COMPLEX: "enums.cancellation.tooComplex",
  LOW_QUALITY: "enums.cancellation.lowQuality",
  // Whop-only categories (cancel_option); never offered in our own picker
  TECHNICAL_ISSUES: "enums.cancellation.technicalIssues",
  BAD_EXPERIENCE: "enums.cancellation.badExperience",
  OTHER: "enums.cancellation.other",
});

/**
 * Reasons offered in the in-app cancel picker: exactly Stripe's
 * cancellation_details.feedback set (same values as CancellationReason), so
 * the pick round-trips to Stripe.
 */
export const {
  enum: CancellationPickerReason,
  options: CancellationPickerReasonOptions,
  Value: CancellationPickerReasonValue,
} = createEnumOptions(scopedTranslation, {
  TOO_EXPENSIVE: CancellationReason.TOO_EXPENSIVE,
  MISSING_FEATURES: CancellationReason.MISSING_FEATURES,
  SWITCHING_SERVICE: CancellationReason.SWITCHING_SERVICE,
  UNUSED: CancellationReason.UNUSED,
  CUSTOMER_SERVICE: CancellationReason.CUSTOMER_SERVICE,
  TOO_COMPLEX: CancellationReason.TOO_COMPLEX,
  LOW_QUALITY: CancellationReason.LOW_QUALITY,
  OTHER: CancellationReason.OTHER,
});

/**
 * What ended the subscription (Stripe cancellation_details.reason)
 */
export const {
  enum: CancellationTrigger,
  options: CancellationTriggerOptions,
  Value: CancellationTriggerValue,
} = createEnumOptions(scopedTranslation, {
  CUSTOMER_REQUEST: "enums.cancellationTrigger.customerRequest",
  PAYMENT_FAILED: "enums.cancellationTrigger.paymentFailed",
  PAYMENT_DISPUTED: "enums.cancellationTrigger.paymentDisputed",
  RETENTION_POLICY: "enums.cancellationTrigger.retentionPolicy",
  ISSUER_ALERT_REFUND: "enums.cancellationTrigger.issuerAlertRefund",
  PROTECTIVE_REFUND: "enums.cancellationTrigger.protectiveRefund",
});

/**
 * Where the stored reason came from
 */
export const {
  enum: CancellationSource,
  options: CancellationSourceOptions,
  Value: CancellationSourceValue,
} = createEnumOptions(scopedTranslation, {
  PROVIDER: "enums.cancellationSource.provider",
  IN_APP: "enums.cancellationSource.inApp",
  ADMIN: "enums.cancellationSource.admin",
  SYSTEM: "enums.cancellationSource.system",
});

/**
 * Database enum arrays for Drizzle ORM
 * Use the same const arrays everywhere - no separate Value types
 */
export const SubscriptionPlanDB = [
  SubscriptionPlan.SUBSCRIPTION,
  SubscriptionPlan.PLUS,
  SubscriptionPlan.PRO,
  SubscriptionPlan.ULTRA,
] as const;

export const SubscriptionStatusDB = [
  SubscriptionStatus.INCOMPLETE,
  SubscriptionStatus.INCOMPLETE_EXPIRED,
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.PAST_DUE,
  SubscriptionStatus.CANCELED,
  SubscriptionStatus.UNPAID,
  SubscriptionStatus.PAUSED,
] as const;

export const BillingIntervalDB = [
  BillingInterval.MONTHLY,
  BillingInterval.YEARLY,
] as const;

export const CancellationReasonDB = [
  CancellationReason.TOO_EXPENSIVE,
  CancellationReason.MISSING_FEATURES,
  CancellationReason.SWITCHING_SERVICE,
  CancellationReason.UNUSED,
  CancellationReason.CUSTOMER_SERVICE,
  CancellationReason.TOO_COMPLEX,
  CancellationReason.LOW_QUALITY,
  CancellationReason.TECHNICAL_ISSUES,
  CancellationReason.BAD_EXPERIENCE,
  CancellationReason.OTHER,
] as const;

export const CancellationTriggerDB = [
  CancellationTrigger.CUSTOMER_REQUEST,
  CancellationTrigger.PAYMENT_FAILED,
  CancellationTrigger.PAYMENT_DISPUTED,
  CancellationTrigger.RETENTION_POLICY,
  CancellationTrigger.ISSUER_ALERT_REFUND,
  CancellationTrigger.PROTECTIVE_REFUND,
] as const;

/** Ended because the card issuer flagged or disputed the payment: never a normal churn. */
export const DISPUTE_CANCELLATION_TRIGGERS: ReadonlyArray<
  typeof CancellationTriggerValue
> = [
  CancellationTrigger.PAYMENT_DISPUTED,
  CancellationTrigger.ISSUER_ALERT_REFUND,
];

/** Ended by card-fraud protection or card-issuer dispute: never a customer churn. */
export const NON_CHURN_CANCELLATION_TRIGGERS: ReadonlyArray<
  typeof CancellationTriggerValue
> = [...DISPUTE_CANCELLATION_TRIGGERS, CancellationTrigger.PROTECTIVE_REFUND];

export const CancellationSourceDB = [
  CancellationSource.PROVIDER,
  CancellationSource.IN_APP,
  CancellationSource.ADMIN,
  CancellationSource.SYSTEM,
] as const;
