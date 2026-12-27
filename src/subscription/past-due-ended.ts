import type { Subscription } from "./db";
import { SubscriptionStatus } from "./enum";

/** Grace for a failed renewal whose end date was never stored. */
export const PAST_DUE_GRACE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * True when a past-due plan has used up its grace period. The row keeps saying
 * past due until the next credit read cancels it and takes back its credits
 * (CreditRepository), so every other reader has to ask here. Pure.
 */
export function pastDuePlanEnded(
  row: Pick<Subscription, "status" | "currentPeriodEnd" | "gracePeriodEndsAt">,
  now: number = Date.now(),
): boolean {
  if (row.status !== SubscriptionStatus.PAST_DUE) {
    return false;
  }
  if (row.gracePeriodEndsAt) {
    return row.gracePeriodEndsAt.getTime() < now;
  }
  return (
    row.currentPeriodEnd !== null &&
    row.currentPeriodEnd.getTime() < now - PAST_DUE_GRACE_DAYS * DAY_MS
  );
}

/** The row as its owner sees it: ended, even before a credit read wrote that. */
export function withEndedGrace<
  T extends Pick<
    Subscription,
    "status" | "currentPeriodEnd" | "gracePeriodEndsAt" | "endedAt"
  >,
>(row: T): T {
  return pastDuePlanEnded(row)
    ? {
        ...row,
        status: SubscriptionStatus.CANCELED,
        endedAt: row.endedAt ?? row.gracePeriodEndsAt ?? row.currentPeriodEnd,
      }
    : row;
}
