import "server-only";

import { and, eq, gte, isNotNull, ne, or, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions } from "../../db";
import { PaymentProvider } from "../../enum";
import { loadPaymentAttemptActivity } from "../activity";
import { CARD_IDENTITY_WINDOW_DAYS, isCardTesting } from "../attempt-activity";
import { cardPaymentBlockReasons } from "./db";
import {
  type CardPaymentAnchors,
  checkCardCheckout,
  loadCardPaymentsBlock,
  setCardPaymentsBlock,
} from "./state";

const attemptCardKey = sql<
  string | null
>`${paymentTransactions.metadata}->'whopAttempt'->>'cardNumberKey'`;

/** Other accounts that recently failed with the card of this attempt. */
async function accountsThatTriedCard(
  cardKey: string,
  userId: string,
  observedAt: Date,
): Promise<CardPaymentAnchors> {
  const payment = paymentTransactions;
  const rows = await db
    .selectDistinct({
      userId: payment.userId,
      deletedUserRef: payment.deletedUserRef,
    })
    .from(payment)
    .where(
      and(
        eq(payment.provider, PaymentProvider.WHOP),
        eq(attemptCardKey, cardKey),
        or(ne(payment.userId, userId), isNotNull(payment.deletedUserRef)),
        gte(
          payment.createdAt,
          new Date(
            observedAt.getTime() - CARD_IDENTITY_WINDOW_DAYS * 86_400_000,
          ),
        ),
      ),
    );
  return {
    userIds: rows.flatMap((row) => (row.userId ? [row.userId] : [])),
    deletedUserRefs: rows.flatMap((row) =>
      row.deletedUserRef ? [row.deletedUserRef] : [],
    ),
  };
}

/**
 * After a failed Whop attempt, block further card checkout (crypto and the
 * appeal link stay available) when the account
 * - tests cards: several unrelated typed cardholder names and failures inside
 *   24 h. Its settled card payments are judged again at the same time.
 * - tries a card that an account blocked from card payments tried before. An
 *   open checkout stays open, and the hold voids what still gets authorized.
 */
export async function blockCardAfterFailedAttempt(
  attemptId: string,
  logger: EndpointLogger,
): Promise<void> {
  const [attempt] = await db
    .select({ userId: paymentTransactions.userId, cardKey: attemptCardKey })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerPaymentIntentId, attemptId),
      ),
    )
    .limit(1);
  if (!attempt?.userId) {
    return;
  }
  const { userId, cardKey } = attempt;
  const observedAt = new Date();
  const { blocked } = await loadCardPaymentsBlock(userId);
  const activity = await loadPaymentAttemptActivity({
    userId,
    provider: PaymentProvider.WHOP,
    observedAt,
  });
  if (isCardTesting(activity)) {
    if (!blocked) {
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
    }
    const { settleAfterCardTesting } =
      await import("../protective-refund/stolen-card");
    await settleAfterCardTesting(
      { userId, attemptId, failedCards: activity.failedDistinctCards24h ?? 0 },
      logger,
    );
    return;
  }
  if (blocked || !cardKey) {
    return;
  }
  const anchors = await accountsThatTriedCard(cardKey, userId, observedAt);
  if (
    await checkCardCheckout(
      userId,
      PaymentProvider.WHOP,
      defaultLocale,
      logger,
      () => Promise.resolve(anchors),
    )
  ) {
    await setCardPaymentsBlock({
      userId,
      blocked: true,
      reason: cardPaymentBlockReasons.blockedCardReused,
      actorUserId: null,
    });
    logger.info("Card checkout blocked: card of a blocked account", {
      userId,
      attemptId,
    });
  }
}
