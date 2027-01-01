import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions } from "../../db";
import { PaymentProvider } from "../../enum";
import { loadPaymentAttemptActivity } from "../activity";
import { isCardTesting } from "../attempt-activity";
import { cardPaymentBlockReasons } from "./db";
import { loadCardPaymentsBlock, setCardPaymentsBlock } from "./state";

/**
 * After a failed Whop attempt: an account with several unrelated typed
 * cardholder names and failures inside 24 h is testing cards. Block further
 * card checkout for it (crypto and the appeal link stay available).
 * Returns true when the account is blocked after this call.
 */
export async function blockCardTestingAfterFailure(
  attemptId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const [attempt] = await db
    .select({ userId: paymentTransactions.userId })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerPaymentIntentId, attemptId),
      ),
    )
    .limit(1);
  if (!attempt?.userId) {
    return false;
  }
  const { userId } = attempt;
  const activity = await loadPaymentAttemptActivity({
    userId,
    provider: PaymentProvider.WHOP,
    observedAt: new Date(),
  });
  if (!isCardTesting(activity)) {
    return false;
  }
  if ((await loadCardPaymentsBlock(userId)).blocked) {
    return true;
  }
  await setCardPaymentsBlock({
    userId,
    blocked: true,
    reason: cardPaymentBlockReasons.cardTesting,
    actorUserId: null,
  });
  logger.info(OperationalOutcome.CARD_TESTING_BLOCKED, {
    userId,
    names: activity.cardholderNames24h ?? 0,
    failedAttempts: activity.failedAttempts24h ?? 0,
  });
  return true;
}
