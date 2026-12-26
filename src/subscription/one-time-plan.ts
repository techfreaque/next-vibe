/**
 * Plans paid once for 30 days instead of renewing: crypto plans
 * (NOWPayments one-off invoices) and card-provider plans bought with UPI,
 * which Whop only takes for one-time payments. The plan row is the same as
 * for a subscription; its `interval` column says "one_time".
 * Pure and client-safe.
 */

import { PaymentProvider } from "@/payment/enum";

import type { Subscription } from "./db";
import { SubscriptionStatus } from "./enum";

/** `subscriptions.interval` of a plan that does not renew by itself. */
export const ONE_TIME_INTERVAL = "one_time";

/** What one payment covers. */
export const ONE_TIME_PLAN_DAYS = 30;

/** The next 30 days can be paid this long before the plan ends. */
export const PAY_AGAIN_WINDOW_DAYS = 7;

/** Checkout metadata key: this plan checkout is paid once ("true"). */
export const PAY_ONCE_METADATA_KEY = "payOnce";

const DAY_MS = 24 * 60 * 60 * 1000;
export const ONE_TIME_PLAN_MS = ONE_TIME_PLAN_DAYS * DAY_MS;

/** Whop shows UPI to buyers it locates in India. */
const UPI_COUNTRY = "IN";

export function isUpiCountry(country: string | null | undefined): boolean {
  return country === UPI_COUNTRY;
}

export function isPayOnceCheckout(
  metadata: Record<string, string | undefined> | undefined,
): boolean {
  return metadata?.[PAY_ONCE_METADATA_KEY] === "true";
}

export function isOneTimePlan(
  row: Pick<Subscription, "provider" | "interval">,
): boolean {
  return (
    row.provider === PaymentProvider.NOWPAYMENTS ||
    row.interval === ONE_TIME_INTERVAL
  );
}

/** True when the paid days are over; nothing will renew this plan. */
export function oneTimePlanEnded(
  row: Pick<
    Subscription,
    "provider" | "interval" | "status" | "currentPeriodEnd"
  >,
  now: number = Date.now(),
): boolean {
  return (
    isOneTimePlan(row) &&
    row.status === SubscriptionStatus.ACTIVE &&
    row.currentPeriodEnd !== null &&
    row.currentPeriodEnd.getTime() < now
  );
}

/**
 * The owner may already pay the next 30 days. Card-provider plans only: a
 * crypto plan is bought again once it has ended.
 */
export function canPayOneTimePlanAgain(
  row: Pick<
    Subscription,
    "provider" | "interval" | "status" | "currentPeriodEnd"
  >,
  now: number = Date.now(),
): boolean {
  if (
    row.provider !== PaymentProvider.WHOP ||
    row.interval !== ONE_TIME_INTERVAL ||
    row.status !== SubscriptionStatus.ACTIVE ||
    !row.currentPeriodEnd
  ) {
    return false;
  }
  const left = row.currentPeriodEnd.getTime() - now;
  return left > 0 && left <= PAY_AGAIN_WINDOW_DAYS * DAY_MS;
}

export interface OneTimePeriod {
  /** Period on the plan row: a plan paid again keeps its first day. */
  rowStart: Date;
  /** First day this payment covers (service period of the invoice). */
  paidFrom: Date;
  end: Date;
}

/**
 * Period of a one-time payment. A payment for the running plan adds its days
 * after the paid ones; a webhook that arrives twice finds its membership on
 * the row and keeps the period stored for it.
 */
export function oneTimePeriod(
  purchase: { membershipId: string; productId: string; start: Date; end: Date },
  row:
    | Pick<
        Subscription,
        | "provider"
        | "interval"
        | "status"
        | "providerSubscriptionId"
        | "productId"
        | "currentPeriodStart"
        | "currentPeriodEnd"
      >
    | undefined,
  now: number = Date.now(),
): OneTimePeriod {
  if (
    row?.provider === PaymentProvider.WHOP &&
    row.interval === ONE_TIME_INTERVAL &&
    row.currentPeriodEnd
  ) {
    if (row.providerSubscriptionId === purchase.membershipId) {
      const paidFrom = new Date(
        row.currentPeriodEnd.getTime() - ONE_TIME_PLAN_MS,
      );
      return {
        rowStart: row.currentPeriodStart ?? paidFrom,
        paidFrom,
        end: row.currentPeriodEnd,
      };
    }
    if (extendsOneTimePlan(purchase, row, now)) {
      return {
        rowStart: row.currentPeriodStart ?? purchase.start,
        paidFrom: row.currentPeriodEnd,
        end: new Date(row.currentPeriodEnd.getTime() + ONE_TIME_PLAN_MS),
      };
    }
  }
  return {
    rowStart: purchase.start,
    paidFrom: purchase.start,
    end: purchase.end,
  };
}

/** A one-time payment for the tier that is still running. */
export function extendsOneTimePlan(
  purchase: { membershipId: string; productId: string },
  row:
    | Pick<
        Subscription,
        | "provider"
        | "interval"
        | "status"
        | "providerSubscriptionId"
        | "productId"
        | "currentPeriodEnd"
      >
    | undefined,
  now: number = Date.now(),
): boolean {
  return (
    row?.provider === PaymentProvider.WHOP &&
    row.interval === ONE_TIME_INTERVAL &&
    row.status === SubscriptionStatus.ACTIVE &&
    row.productId === purchase.productId &&
    row.providerSubscriptionId !== purchase.membershipId &&
    row.currentPeriodEnd !== null &&
    row.currentPeriodEnd.getTime() > now
  );
}
