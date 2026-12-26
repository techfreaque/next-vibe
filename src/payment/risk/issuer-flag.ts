import "server-only";

import { and, eq, inArray, isNull, notExists } from "drizzle-orm";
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

/**
 * Off until the owner approves the backtest list: a review then only alerts,
 * and a person starts the protective refund.
 */
const ISSUER_FLAG_AUTO_REFUND = false;

/** Issuer reasons that say "the cardholder did not make this payment". */
const fraudReasons = new Set(["dispute_alert", "fraud", "fraudulent"]);

type Evidence = Pick<
  CardPaymentEvidence,
  "attemptCardIdentity" | "providerAccount" | "threeDsVerified"
>;

export interface IssuerFlagCandidate {
  id: string;
  userId: string;
  evidence: Evidence | undefined;
}

/**
 * Which captured payments to give back after the card issuer flagged
 * one. Clear: the issuer named fraud and the payment used the same card
 * (on any linked account), or the same buyer profile on the same account.
 * A payment the bank verified with 3D Secure, a non-fraud dispute, and a
 * linked account with another card are for a person to decide.
 */
export function decideIssuerFlag(
  flagged: { userId: string; reason: string | null; evidence?: Evidence },
  candidates: readonly IssuerFlagCandidate[],
): { refund: IssuerFlagCandidate[]; review: IssuerFlagCandidate[] } {
  const refund: IssuerFlagCandidate[] = [];
  const review: IssuerFlagCandidate[] = [];
  const fraud = fraudReasons.has(flagged.reason ?? "");
  const card = flagged.evidence?.attemptCardIdentity;
  const profile = flagged.evidence?.providerAccount;
  for (const candidate of candidates) {
    const { evidence, userId } = candidate;
    const sameCard = Boolean(card) && evidence?.attemptCardIdentity === card;
    const sameBuyer =
      userId === flagged.userId &&
      Boolean(profile) &&
      evidence?.providerAccount === profile;
    const clear =
      fraud && (sameCard || sameBuyer) && evidence?.threeDsVerified !== true;
    (clear ? refund : review).push(candidate);
  }
  return { refund, review };
}

type OpenPayment = Pick<
  typeof paymentTransactions.$inferSelect,
  "id" | "userId" | "provider" | "providerPaymentIntentId"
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
  autoRefund: boolean;
  alert: typeof sendRiskReviewAlert;
  refund: (
    input: { userId: string; paymentIds: string[] },
    logger: EndpointLogger,
  ) => Promise<void>;
}

const defaultDeps: IssuerFlagDeps = {
  autoRefund: ISSUER_FLAG_AUTO_REFUND,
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
      return;
    }
    await maybeSendCompletedProtectiveRefund(result.data, logger);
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
      { userId, reason: input.reason, evidence: evidence.get(flagged.id) },
      open.flatMap((payment) =>
        payment.userId
          ? [
              {
                id: payment.id,
                userId: payment.userId,
                evidence: evidence.get(payment.id),
              },
            ]
          : [],
      ),
    );
    if (deps.autoRefund) {
      for (const owner of new Set(decision.refund.map((row) => row.userId))) {
        await deps.refund(
          {
            userId: owner,
            paymentIds: decision.refund
              .filter((row) => row.userId === owner)
              .map(({ id }) => id),
          },
          logger,
        );
      }
    }
    const describe = ({ id, userId: owner }: IssuerFlagCandidate): string =>
      `- ${id} (account ${owner})`;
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
                deps.autoRefund
                  ? "Same card or buyer, protective refund started:"
                  : "Same card or buyer, refund these now (nothing was refunded yet):",
                ...decision.refund.map(describe),
              ]
            : []),
          ...(decision.review.length
            ? ["Evidence not clear, please decide:", ...decision.review.map(describe)]
            : []),
          ...(decision.refund.length && !deps.autoRefund
            ? [
                "One command per account: vibe --hermes --thea protective-refund --paymentIds=<ids>",
              ]
            : []),
        ],
      },
      logger,
    );
    return {
      refund: decision.refund.map(({ id }) => id),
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
