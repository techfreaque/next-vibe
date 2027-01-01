import "server-only";

import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import { whopAttemptEvidenceSchema } from "../../providers/whop/attempt-evidence";
import { loadWhopEvidence } from "../provider-evidence";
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
  "threeCountries" | "newBuyerAccounts"
>;

const attemptMetadataSchema = z.object({
  whopAttempt: whopAttemptEvidenceSchema,
});

const cardProviders = [PaymentProvider.WHOP, PaymentProvider.STRIPE];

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
  const rows = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .leftJoin(
      protectiveRefundPayments,
      eq(protectiveRefundPayments.paymentId, paymentTransactions.id),
    )
    .where(
      and(
        eq(paymentTransactions.userId, input.userId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        inArray(paymentTransactions.provider, cardProviders),
        isNull(protectiveRefundPayments.paymentId),
      ),
    )
    .orderBy(asc(paymentTransactions.createdAt));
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
