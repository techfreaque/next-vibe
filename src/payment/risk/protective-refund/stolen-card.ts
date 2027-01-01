import "server-only";

import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { whopAttemptEvidenceSchema } from "../../providers/whop/attempt-evidence";
import { RAPID_CARD_MIN_CARDS } from "../attempt-activity";
import {
  cardPaymentBlockDecisions,
  cardPaymentBlockReasons,
} from "../card-block/db";
import { loadWhopEvidence } from "../provider-evidence";
import { sendRiskReviewAlert } from "../review-alert";
import { protectiveRefundPayments } from "./db";
import { runCardRiskRefund } from "./engine";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
} from "./providers";
import type { AutomaticRefundReason } from "./reason";
import { maybeSendCompletedProtectiveRefund } from "./send-mail";

export type StolenCardReason = Extract<
  AutomaticRefundReason,
  "threeCountries" | "newBuyerAccounts" | "cardTesting"
>;

const attemptMetadataSchema = z.object({
  whopAttempt: whopAttemptEvidenceSchema,
});

const cardProviders = [PaymentProvider.WHOP, PaymentProvider.STRIPE];

/** Settled card payments of the buyer that no refund case holds yet. */
function openCardPayments(
  userId: string,
): Promise<{ id: string; intent: string | null }[]> {
  return db
    .select({
      id: paymentTransactions.id,
      intent: paymentTransactions.providerPaymentIntentId,
    })
    .from(paymentTransactions)
    .leftJoin(
      protectiveRefundPayments,
      eq(protectiveRefundPayments.paymentId, paymentTransactions.id),
    )
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        inArray(paymentTransactions.provider, cardProviders),
        isNull(protectiveRefundPayments.paymentId),
      ),
    )
    .orderBy(asc(paymentTransactions.createdAt));
}

/**
 * Stolen-card pattern (Max 2026-12-18), independent of usage: refund every
 * card payment of the buyer that is not in a case yet, end the plan, block
 * card checkout and revoke the credits once each refund confirms. The notice
 * (crypto option + appeal link) goes out when the case is refunded.
 */
export async function refundStolenCardPayments(
  input: { userId: string; reason: StolenCardReason; paymentId: string },
  logger: EndpointLogger,
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
): Promise<{ started: boolean; noticeSent: boolean }> {
  const rows = await openCardPayments(input.userId);
  if (!rows.length) {
    return { started: false, noticeSent: false };
  }
  const result = await runCardRiskRefund(
    {
      userId: input.userId,
      paymentIds: rows.map(({ id }) => id),
      reason: input.reason,
    },
    logger,
    provider,
  );
  if (!result.success) {
    logger.error("Automatic stolen-card protective refund could not start", {
      ...input,
      payments: rows.length,
      message: result.message,
    });
    return { started: false, noticeSent: false };
  }
  const notice = await maybeSendCompletedProtectiveRefund(result.data, logger);
  logger.warn("Automatic protective refund: stolen-card pattern", {
    ...input,
    caseId: result.data.caseId,
    complete: result.data.complete,
    notice,
    payments: result.data.payments
      .map(({ paymentId, status }) => `${paymentId}:${status}`)
      .join(","),
  });
  return { started: true, noticeSent: notice === "sent" };
}

/**
 * An account that tests cards has settled payments: give them back before the
 * cardholder's bank asks for them. The app does it by itself when several
 * different cards failed and one of the payments passed no 3D Secure. With
 * fewer cards, only verified payments or a buyer we approved by ID, a person
 * decides.
 */
export async function settleAfterCardTesting(
  input: { userId: string; attemptId: string; failedCards: number },
  logger: EndpointLogger,
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
  alert: typeof sendRiskReviewAlert = sendRiskReviewAlert,
): Promise<"refunded" | "review" | "none"> {
  const { userId, attemptId, failedCards } = input;
  const open = await openCardPayments(userId);
  const newest = open.at(-1);
  if (!newest) {
    return "none";
  }
  const [evidence, [approved]] = await Promise.all([
    loadWhopEvidence(open.flatMap(({ intent }) => (intent ? [intent] : []))),
    db
      .select({ id: cardPaymentBlockDecisions.id })
      .from(cardPaymentBlockDecisions)
      .where(
        and(
          eq(cardPaymentBlockDecisions.userId, userId),
          eq(
            cardPaymentBlockDecisions.reason,
            cardPaymentBlockReasons.identityApproval,
          ),
        ),
      )
      .limit(1),
  ]);
  const unverified = [...evidence.values()].some(
    ({ threeDsVerified }) => threeDsVerified === false,
  );
  if (!approved && unverified && failedCards >= RAPID_CARD_MIN_CARDS) {
    const { started } = await refundStolenCardPayments(
      { userId, reason: "cardTesting", paymentId: attemptId },
      logger,
      provider,
    );
    if (started) {
      return "refunded";
    }
  }
  await alert(
    {
      paymentId: newest.id,
      userId,
      reason: "cardTesting",
      paymentIds: open.map(({ id }) => id),
    },
    logger,
  );
  return "review";
}

/**
 * After a failed Whop attempt: a card the buyer never paid with, under a Whop
 * buyer account none of the paid payments used, after a paid card payment,
 * means someone is trying other people's cards on this account.
 */
export async function refundStolenCardAfterAttempt(
  attemptId: string,
  logger: EndpointLogger,
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
): Promise<boolean> {
  const [attempt] = await db
    .select({
      userId: paymentTransactions.userId,
      metadata: paymentTransactions.metadata,
      createdAt: paymentTransactions.createdAt,
    })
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
  const parsed = attemptMetadataSchema.safeParse(attempt.metadata);
  const attemptEvidence = parsed.success
    ? undefined
    : (await loadWhopEvidence([attemptId], { includeAllEvents: true })).get(
        attemptId,
      );
  const card = parsed.success
    ? parsed.data.whopAttempt.cardNumberKey
    : attemptEvidence?.attemptCardIdentity;
  const account = parsed.success
    ? parsed.data.whopAttempt.providerAccount
    : attemptEvidence?.providerAccount;
  if (!card || !account) {
    return false;
  }
  const paid = await db
    .select({
      intent: paymentTransactions.providerPaymentIntentId,
      createdAt: paymentTransactions.createdAt,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, attempt.userId),
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
      ),
    );
  const paidBefore = paid.filter(
    ({ createdAt }) => createdAt < attempt.createdAt,
  );
  const intents = paid.flatMap(({ intent }) =>
    intent && intent !== attemptId ? [intent] : [],
  );
  if (!paidBefore.length || !intents.length) {
    return false;
  }
  const evidence = await loadWhopEvidence(intents);
  const paidCards = new Set<string>();
  const paidAccounts = new Set<string>();
  for (const item of evidence.values()) {
    if (item.attemptCardIdentity) {
      paidCards.add(item.attemptCardIdentity);
    }
    if (item.providerAccount) {
      paidAccounts.add(item.providerAccount);
    }
  }
  // Unknown paid evidence proves nothing.
  if (!paidCards.size || !paidAccounts.size) {
    return false;
  }
  if (paidCards.has(card) || paidAccounts.has(account)) {
    return false;
  }
  const outcome = await refundStolenCardPayments(
    {
      userId: attempt.userId,
      reason: "newBuyerAccounts",
      paymentId: attemptId,
    },
    logger,
    provider,
  );
  return outcome.started;
}
