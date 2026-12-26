import "server-only";

import { and, eq, inArray, isNull, notExists, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentDisputes, paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import {
  hydrateAccountCardIdentities,
  resolveRelatedCardPaymentAnchors,
} from "./card-identity/resolver";
import { protectiveRefundPayments } from "./protective-refund/db";
import {
  type CardPaymentEvidence,
  loadStripeEvidence,
  loadWhopEvidence,
} from "./provider-evidence";
import { sendRiskReviewAlert } from "./review-alert";

/** Issuer reasons that say "the cardholder did not make this payment". */
const fraudReasons = new Set(["dispute_alert", "fraud", "fraudulent"]);

type Evidence = Pick<
  CardPaymentEvidence,
  "providerAccount" | "threeDsVerified"
>;

export interface IssuerFlagCandidate {
  id: string;
  userId: string;
  amount: string;
  currency: string;
  evidence: Evidence | undefined;
}

/**
 * Which captured payments to give back after the card issuer flagged one.
 * Only one case refunds on its own: the issuer named fraud, and another
 * payment came from the same buyer profile on the same account without 3D
 * Secure. Everything else is for a person to decide: a linked account (also
 * with the same card), a verified payment or one without evidence, a dispute
 * that is not about fraud, and the flagged payment itself, which the issuer
 * may be reversing right now.
 */
export function decideIssuerFlag(
  flagged: {
    id: string;
    userId: string;
    reason: string | null;
    evidence?: Evidence;
  },
  candidates: readonly IssuerFlagCandidate[],
): { refund: IssuerFlagCandidate[]; review: IssuerFlagCandidate[] } {
  const refund: IssuerFlagCandidate[] = [];
  const review: IssuerFlagCandidate[] = [];
  const profile = flagged.evidence?.providerAccount;
  for (const candidate of candidates) {
    const clear =
      fraudReasons.has(flagged.reason ?? "") &&
      candidate.id !== flagged.id &&
      candidate.userId === flagged.userId &&
      Boolean(profile) &&
      candidate.evidence?.providerAccount === profile &&
      candidate.evidence?.threeDsVerified === false;
    (clear ? refund : review).push(candidate);
  }
  return { refund, review };
}

type OpenPayment = Pick<
  typeof paymentTransactions.$inferSelect,
  | "id"
  | "userId"
  | "provider"
  | "providerPaymentIntentId"
  | "amount"
  | "currency"
>;

async function loadEvidence(
  payments: readonly OpenPayment[],
): Promise<Map<string, Evidence>> {
  const whop = await loadWhopEvidence(
    payments.flatMap(({ provider, providerPaymentIntentId: intent }) =>
      provider === PaymentProvider.WHOP && intent ? [intent] : [],
    ),
  );
  const evidence = new Map<string, Evidence>();
  for (const { id, provider, providerPaymentIntentId: intent } of payments) {
    const found = !intent
      ? undefined
      : provider === PaymentProvider.STRIPE
        ? await loadStripeEvidence(intent)
        : whop.get(intent);
    if (found) {
      evidence.set(id, found);
    }
  }
  return evidence;
}

export interface IssuerFlagDeps {
  alert: typeof sendRiskReviewAlert;
  refund: (
    input: { userId: string; paymentIds: string[] },
    logger: EndpointLogger,
  ) => Promise<boolean>;
}

const defaultDeps: IssuerFlagDeps = {
  alert: sendRiskReviewAlert,
  refund: async (input, logger) => {
    const [{ runCardRiskRefund }, { maybeSendCompletedProtectiveRefund }] =
      await Promise.all([
        import("./protective-refund/engine"),
        import("./protective-refund/send-mail"),
      ]);
    const result = await runCardRiskRefund(input, logger);
    if (!result.success) {
      logger.error("Issuer flag protective refund could not start", {
        ...input,
        message: result.message,
      });
      return false;
    }
    await maybeSendCompletedProtectiveRefund(result.data, logger);
    return true;
  },
};

/**
 * The card issuer flagged a payment (fraud alert, early fraud warning or
 * dispute): review every captured card payment of the buyer and of accounts
 * linked by the same card or device, before each one costs its own alert fee.
 * That includes the flagged payment when the warning came without a refund or
 * dispute. Payments already refunded, disputed or in a protective case are
 * left out; the refund engine also re-reads each payment at the provider, so
 * nothing is paid back twice. Never throws.
 */
export async function reviewIssuerFlag(
  input: { transactionId: string; reason: string | null },
  logger: EndpointLogger,
  deps: IssuerFlagDeps = defaultDeps,
): Promise<{ refund: string[]; review: string[] }> {
  try {
    const columns = {
      id: paymentTransactions.id,
      userId: paymentTransactions.userId,
      provider: paymentTransactions.provider,
      providerPaymentIntentId: paymentTransactions.providerPaymentIntentId,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
    };
    const [flagged] = await db
      .select(columns)
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, input.transactionId))
      .limit(1);
    if (!flagged?.userId) {
      return { refund: [], review: [] };
    }
    const { userId } = flagged;
    await hydrateAccountCardIdentities(userId);
    const linked = await resolveRelatedCardPaymentAnchors(userId, logger);
    const open = await db
      .select(columns)
      .from(paymentTransactions)
      .leftJoin(
        protectiveRefundPayments,
        eq(protectiveRefundPayments.paymentId, paymentTransactions.id),
      )
      .where(
        and(
          inArray(paymentTransactions.userId, [userId, ...linked.userIds]),
          inArray(paymentTransactions.provider, [
            PaymentProvider.WHOP,
            PaymentProvider.STRIPE,
          ]),
          eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
          isNull(protectiveRefundPayments.paymentId),
          notExists(
            db
              .select({ id: paymentDisputes.id })
              .from(paymentDisputes)
              .where(eq(paymentDisputes.transactionId, paymentTransactions.id)),
          ),
        ),
      );
    if (!open.length) {
      return { refund: [], review: [] };
    }
    const evidence = await loadEvidence([flagged, ...open]);
    const decision = decideIssuerFlag(
      {
        id: flagged.id,
        userId,
        reason: input.reason,
        evidence: evidence.get(flagged.id),
      },
      open.flatMap((payment) =>
        payment.userId
          ? [
              {
                id: payment.id,
                userId: payment.userId,
                amount: payment.amount,
                currency: payment.currency,
                evidence: evidence.get(payment.id),
              },
            ]
          : [],
      ),
    );
    const refundIds = decision.refund.map(({ id }) => id);
    let started = false;
    if (refundIds.length) {
      // The refund's ops mail reads why the payment was given back.
      await db
        .update(paymentTransactions)
        .set({
          metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object('issuerFlag', jsonb_build_object('paymentId', ${flagged.id}::text, 'reason', ${input.reason}::text))`,
        })
        .where(inArray(paymentTransactions.id, refundIds));
      started = await deps.refund({ userId, paymentIds: refundIds }, logger);
    }
    const describe = (row: IssuerFlagCandidate): string =>
      `- ${row.id}: ${row.amount} ${row.currency} (account ${row.userId})`;
    await deps.alert(
      {
        paymentId: flagged.id,
        userId,
        reason: "issuerFlag",
        subject: `[risk review] Issuer flagged ${flagged.id}: ${open.length} open payment(s)`,
        lines: [
          `The card issuer flagged payment ${flagged.id} (${input.reason ?? "no reason given"}).`,
          ...(decision.refund.length
            ? [
                started
                  ? "Same buyer, no 3D Secure. Protective refund started, each confirmed refund sends its own mail:"
                  : "Same buyer, no 3D Secure, but the protective refund could not start. Refund by hand:",
                ...decision.refund.map(describe),
              ]
            : []),
          ...(decision.review.length
            ? ["Not refunded, please decide:", ...decision.review.map(describe)]
            : []),
          "To refund by hand, one command per account: vibe --hermes --thea protective-refund --paymentIds=<ids>",
        ],
      },
      logger,
    );
    return {
      refund: refundIds,
      review: decision.review.map(({ id }) => id),
    };
  } catch (error) {
    logger.error("Issuer flag review failed", {
      transactionId: input.transactionId,
      error: parseError(error),
    });
    return { refund: [], review: [] };
  }
}

/** Whop's own alert event also covers warnings it does not refund itself. */
export async function reviewWhopIssuerAlert(
  input: { providerPaymentId: string; reason: string | null },
  logger: EndpointLogger,
): Promise<void> {
  const [payment] = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(
          paymentTransactions.providerPaymentIntentId,
          input.providerPaymentId,
        ),
      ),
    )
    .limit(1);
  if (!payment) {
    logger.error("Issuer alert could not be matched to a payment", {
      providerPaymentId: input.providerPaymentId,
    });
    return;
  }
  await reviewIssuerFlag(
    { transactionId: payment.id, reason: input.reason },
    logger,
  );
}
