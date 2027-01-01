import "server-only";

import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";

import { PaymentProvider } from "../payment/enum";
import { CancellationAnswerRepository } from "./cancel/answer/repository";
import { type NewSubscription, type Subscription, subscriptions } from "./db";
import { SubscriptionStatus } from "./enum";

/** Stripe id of a plan row that no longer runs here; Stripe may still hold it open. */
export function lapsedStripePlanId(
  row:
    | Pick<Subscription, "provider" | "status" | "providerSubscriptionId">
    | undefined,
): string | null {
  return row?.provider === PaymentProvider.STRIPE &&
    row.status !== SubscriptionStatus.ACTIVE &&
    row.status !== SubscriptionStatus.TRIALING
    ? row.providerSubscriptionId
    : null;
}

export async function activateCheckoutSubscription(
  tx: DbTransaction,
  purchase: Pick<
    NewSubscription,
    | "userId"
    | "planId"
    | "billingInterval"
    | "productId"
    | "provider"
    | "providerSubscriptionId"
    | "currentPeriodStart"
    | "currentPeriodEnd"
    | "interval"
  >,
): Promise<void> {
  await tx
    .insert(subscriptions)
    .values({ ...purchase, status: SubscriptionStatus.ACTIVE })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        ...purchase,
        cancelAtPeriodEnd: false,
        cancelAt: null,
        canceledAt: null,
        endedAt: null,
        cancellationReason: null,
        cancellationFeedback: null,
        cancellationComment: null,
        cancellationTrigger: null,
        cancellationSource: null,
        cancellationAlertedAt: null,
        paymentFailedAt: null,
        gracePeriodEndsAt: null,
        status: SubscriptionStatus.ACTIVE,
        updatedAt: new Date(),
      },
    });
  if (purchase.userId) {
    await CancellationAnswerRepository.close({ userId: purchase.userId }, tx);
  }
}
