import "server-only";

import { and, asc, eq, not, sql } from "drizzle-orm";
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
  usedCredits: number | null,
): PaymentRiskSignal[] {
  return signals.map((signal) =>
    signal.code === PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION
      ? {
          ...signal,
          evidence: {
            ...signal.evidence,
            decision,
            ...(usedCredits !== null && {
              usedCredits24h: Math.round(usedCredits * 100) / 100,
            }),
          },
        }
      : signal,
  );
}

function candidateSignal(
  evidence: Record<string, string | boolean>,
): ReturnType<typeof sql> {
  return sql`${paymentRiskAssessments.signals} @> ${JSON.stringify([
    { code: PaymentRiskSignalCode.PACK_UNUSED_SUBSCRIPTION, evidence },
  ])}::jsonb`;
}

/**
 * Open the refund case for a candidate and record the decision. A case that
 * could not start leaves the candidate open for the next run.
 */
async function startUnusedPackRefund(
  row: { paymentId: string; userId: string; signals: PaymentRiskSignal[] },
  candidate: UnusedPackCandidate,
  usedCredits: number | null,
  logger: EndpointLogger,
  provider: ProtectiveRefundProvider,
): Promise<{ started: boolean; noticeSent: boolean }> {
  const outcome = await refundUnusedSubscriptionPack(
    {
      userId: row.userId,
      packPaymentId: row.paymentId,
      subscriptionPaymentId: candidate.subscriptionPaymentId,
    },
    logger,
    provider,
  );
  if (outcome.started) {
    await db
      .update(paymentRiskAssessments)
      .set({
        signals: decided(row.signals, "refund", usedCredits),
        level: PaymentRiskLevel.CLEAR,
        action: sql`case when ${paymentRiskAssessments.action} = ${PaymentRiskAction.REFUNDED} then ${PaymentRiskAction.REFUNDED} else ${PaymentRiskAction.REFUND_REVIEW} end`,
      })
      .where(eq(paymentRiskAssessments.paymentTransactionId, row.paymentId));
  }
  return outcome;
}

/**
 * Pay time: a candidate with a strong fraud factor (refundNow) is refunded
 * right away, without the 24 h wait. A verified plan payment (exempt) is only
 * logged. Reads the stored assessment, so a redelivery resumes the same case.
 */
export async function decideUnusedPackAtPayTime(
  paymentId: string,
  logger: EndpointLogger,
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
): Promise<void> {
  const [row] = await db
    .select({
      signals: paymentRiskAssessments.signals,
      userId: paymentTransactions.userId,
      status: paymentTransactions.status,
    })
    .from(paymentRiskAssessments)
    .innerJoin(
      paymentTransactions,
      eq(paymentTransactions.id, paymentRiskAssessments.paymentTransactionId),
    )
    .where(eq(paymentRiskAssessments.paymentTransactionId, paymentId))
    .limit(1);
  const candidate = row ? unusedPackCandidate(row.signals) : null;
  if (
    !row?.userId ||
    !candidate ||
    candidate.decision ||
    row.status !== PaymentStatus.SUCCEEDED
  ) {
    return;
  }
  if (candidate.exempt) {
    logger.info(
      "Credit pack on an unused plan not refunded: plan paid with 3D Secure and a passed address check",
      {
        paymentId,
        userId: row.userId,
        subscriptionPaymentId: candidate.subscriptionPaymentId,
        factors: candidate.factors?.join(",") ?? "",
      },
    );
    return;
  }
  if (!candidate.refundNow) {
    return;
  }
  await startUnusedPackRefund(
    { paymentId, userId: row.userId, signals: row.signals },
    candidate,
    null,
    logger,
    provider,
  );
}

/**
 * Cron: candidates with a strong factor whose pay-time case did not start are
 * retried at once. Other candidates are decided 24 h after the pack payment:
 * usage since the plan's credit grant below 10% of plan + pack credits opens
 * the automatic protective refund case; otherwise the candidate is dropped.
 * Exempt candidates (verified plan payment) are never refunded.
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
        candidateSignal({}),
        not(candidateSignal({ exempt: true })),
        not(candidateSignal({ decision: "refund" })),
        not(candidateSignal({ decision: "dropped" })),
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
      candidate.exempt ||
      !paidAt ||
      !grantedAt ||
      !Number.isFinite(paidAt.getTime()) ||
      !Number.isFinite(grantedAt.getTime())
    ) {
      continue;
    }
    const rowRef = {
      paymentId: row.paymentId,
      userId: row.userId,
      signals: row.signals,
    };
    if (candidate.refundNow) {
      counts.checked += 1;
      const outcome = await startUnusedPackRefund(
        rowRef,
        candidate,
        null,
        logger,
        provider,
      );
      counts.refunded += outcome.started ? 1 : 0;
      counts.noticesSent += outcome.noticeSent ? 1 : 0;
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
    const outcome = await startUnusedPackRefund(
      rowRef,
      candidate,
      used,
      logger,
      provider,
    );
    if (!outcome.started) {
      continue;
    }
    counts.refunded += 1;
    if (outcome.noticeSent) {
      counts.noticesSent += 1;
    }
  }
  return counts;
}
