import "server-only";

import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";

import { type NewSubscription, subscriptions } from "./db";
import { SubscriptionStatus } from "./enum";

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
}
