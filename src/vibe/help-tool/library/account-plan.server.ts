import "server-only";

import { desc, eq } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PaymentProvider } from "@/payment/enum";
import {
  getPlanForTierProduct,
  getTierProductForPlan,
} from "@/products/repository-client";
import { subscriptions } from "@/subscription/db";
import { SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";

import type { HelpGetResponseOutput } from "../definition";

export async function readAccountPlan(
  userId: string,
  logger: EndpointLogger,
): Promise<HelpGetResponseOutput["accountPlan"]> {
  try {
    const [row] = await db
      .select({
        planId: subscriptions.planId,
        status: subscriptions.status,
        provider: subscriptions.provider,
        currentPeriodEnd: subscriptions.currentPeriodEnd,
        cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
      })
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .orderBy(desc(subscriptions.createdAt), desc(subscriptions.id))
      .limit(1);
    if (!row) {
      return {};
    }
    const tier = getTierProductForPlan(row.planId);
    // Expired one-off plans have no renewal. Project the ended state without
    // running the billing repository's write-on-read expiry path.
    const expired =
      row.provider === PaymentProvider.NOWPAYMENTS &&
      row.status === SubscriptionStatus.ACTIVE &&
      row.currentPeriodEnd !== null &&
      row.currentPeriodEnd.getTime() < Date.now();
    return {
      plan: tier ? getPlanForTierProduct(tier) : SubscriptionPlan.SUBSCRIPTION,
      status: expired ? SubscriptionStatus.CANCELED : row.status,
      currentPeriodEnd: row.currentPeriodEnd ?? undefined,
      cancelAtPeriodEnd: row.cancelAtPeriodEnd,
    };
  } catch (error) {
    logger.error(
      "Unable to read the account plan for Today",
      parseError(error),
    );
    return null;
  }
}
