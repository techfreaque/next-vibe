import "server-only";

import { and, eq, lt } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type Subscription, subscriptions } from "./db";
import { SubscriptionStatus } from "./enum";

/**
 * Close a plan that was paid once and has used up its days. Nobody canceled
 * it, so no cancellation mail or churn alert goes out. The period is checked
 * again in the update: a payment for the next 30 days may have just landed.
 */
export async function endOneTimePlan(
  subscriptionId: string,
  logger: EndpointLogger,
): Promise<Subscription | null> {
  const now = new Date();
  const [ended] = await db
    .update(subscriptions)
    .set({
      status: SubscriptionStatus.CANCELED,
      endedAt: subscriptions.currentPeriodEnd,
      updatedAt: now,
    })
    .where(
      and(
        eq(subscriptions.id, subscriptionId),
        eq(subscriptions.status, SubscriptionStatus.ACTIVE),
        lt(subscriptions.currentPeriodEnd, now),
      ),
    )
    .returning();
  if (ended) {
    logger.info("One-time plan period ended", { subscriptionId });
  }
  return ended ?? null;
}
