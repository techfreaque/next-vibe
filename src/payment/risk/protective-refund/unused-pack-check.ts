import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions } from "../../db";
import { PaymentStatus } from "../../enum";
import { paymentRiskAssessments } from "../db";
import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "../enum";
import { loadCreditUsageBefore } from "../repository";
import {
  isUnusedPlanAndPack,
  type PaymentRiskSignal,
  UNUSED_SUBSCRIPTION_CHECK_DELAY_MS,
  type UnusedPackCandidate,
  unusedPackCandidate,
} from "../rules";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
} from "./providers";
import { refundUnusedSubscriptionPack } from "./risk-rule";

export interface UnusedPackCheckCounts {
  checked: number;
  refunded: number;
  dropped: number;
  noticesSent: number;
}

const CANDIDATE_SCAN_LIMIT = 500;

function decided(
  signals: readonly PaymentRiskSignal[],
  decision: NonNullable<UnusedPackCandidate["decision"]>,
  usedCredits: number,
): PaymentRiskSignal[] {
  return signals.map((signal) =>
    signal.code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION
      ? {
          ...signal,
          evidence: {
            ...signal.evidence,
            decision,
            usedCredits24h: Math.round(usedCredits * 100) / 100,
          },
        }
      : signal,
  );
}

/**
 * 24 h after a credit pack bought on a first-period plan (candidate recorded
 * at pay time): usage since the plan's credit grant below 10% of plan + pack
 * credits opens the automatic protective refund case; otherwise the
 * candidate is dropped. A case that could not start stays a candidate and is
 * tried again on the next run.
 */
export async function checkUnusedPackCandidates(
  limit: number,
  logger: EndpointLogger,
  now: Date = new Date(),
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
): Promise<UnusedPackCheckCounts> {
  const counts: UnusedPackCheckCounts = {
    checked: 0,
    refunded: 0,
    dropped: 0,
    noticesSent: 0,
  };
  const rows = await db
    .select({
      paymentId: paymentRiskAssessments.paymentTransactionId,
      signals: paymentRiskAssessments.signals,
      userId: paymentTransactions.userId,
    })
    .from(paymentRiskAssessments)
    .innerJoin(
      paymentTransactions,
      eq(paymentTransactions.id, paymentRiskAssessments.paymentTransactionId),
    )
    .where(
      and(
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        sql`${paymentRiskAssessments.signals} @> ${JSON.stringify([
          { code: PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION },
        ])}::jsonb`,
      ),
    )
    .orderBy(asc(paymentRiskAssessments.assessedAt))
    .limit(CANDIDATE_SCAN_LIMIT);
  for (const row of rows) {
    if (counts.checked >= limit) {
      break;
    }
    const candidate = unusedPackCandidate(row.signals);
    const paidAt = candidate ? new Date(candidate.paidAt) : null;
    const grantedAt = candidate ? new Date(candidate.grantedAt) : null;
    if (
      !row.userId ||
      !candidate ||
      candidate.decision ||
      !paidAt ||
      !grantedAt ||
      !Number.isFinite(paidAt.getTime()) ||
      !Number.isFinite(grantedAt.getTime())
    ) {
      continue;
    }
    const checkAt = new Date(
      paidAt.getTime() + UNUSED_SUBSCRIPTION_CHECK_DELAY_MS,
    );
    if (checkAt > now) {
      continue;
    }
    counts.checked += 1;
    const [usedAtCheck, usedBefore] = await Promise.all([
      loadCreditUsageBefore(row.userId, checkAt),
      loadCreditUsageBefore(row.userId, grantedAt),
    ]);
    const used = Math.max(0, usedAtCheck - usedBefore);
    if (!isUnusedPlanAndPack(used, candidate)) {
      await db
        .update(paymentRiskAssessments)
        .set({ signals: decided(row.signals, "dropped", used) })
        .where(eq(paymentRiskAssessments.paymentTransactionId, row.paymentId));
      counts.dropped += 1;
      continue;
    }
    const outcome = await refundUnusedSubscriptionPack(
      {
        userId: row.userId,
        packPaymentId: row.paymentId,
        subscriptionPaymentId: candidate.subscriptionPaymentId,
      },
      logger,
      provider,
    );
    if (!outcome.started) {
      continue;
    }
    await db
      .update(paymentRiskAssessments)
      .set({
        signals: decided(row.signals, "refund", used),
        level: PaymentRiskLevel.CLEAR,
        action: sql`case when ${paymentRiskAssessments.action} = ${PaymentRiskAction.REFUNDED} then ${PaymentRiskAction.REFUNDED} else ${PaymentRiskAction.REFUND_REVIEW} end`,
      })
      .where(eq(paymentRiskAssessments.paymentTransactionId, row.paymentId));
    counts.refunded += 1;
    if (outcome.noticeSent) {
      counts.noticesSent += 1;
    }
  }
  return counts;
}
