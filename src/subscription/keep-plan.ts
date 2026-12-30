/**
 * Whether a canceled plan that still runs can be kept: Whop renewals only
 * (one-time plans never renew), and never after a dispute or a refund that
 * protects the card holder. Pure and client-safe.
 */

import { PaymentProvider } from "@/payment/enum";

import type { Subscription } from "./db";
import { NON_CHURN_CANCELLATION_TRIGGERS, SubscriptionStatus } from "./enum";
import { isOneTimePlan } from "./one-time-plan";

/**
 * Does the credits page show a button that takes a cancellation back? Whoever
 * adds the button sets this to true in the same commit: from then on the mails
 * that point to it start (leads/lifecycle).
 */
export const KEEP_PLAN_ON_PAGE = false;

export function canKeepPlan(
  row: Pick<
    Subscription,
    | "provider"
    | "providerSubscriptionId"
    | "interval"
    | "status"
    | "cancelAtPeriodEnd"
    | "currentPeriodEnd"
    | "cancellationTrigger"
  >,
  now: number = Date.now(),
): boolean {
  return (
    row.provider === PaymentProvider.WHOP &&
    Boolean(row.providerSubscriptionId) &&
    row.status === SubscriptionStatus.ACTIVE &&
    row.cancelAtPeriodEnd &&
    !isOneTimePlan(row) &&
    row.currentPeriodEnd !== null &&
    row.currentPeriodEnd.getTime() > now &&
    !(
      row.cancellationTrigger &&
      NON_CHURN_CANCELLATION_TRIGGERS.includes(row.cancellationTrigger)
    )
  );
}
