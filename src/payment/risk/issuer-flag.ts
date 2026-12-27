import "server-only";

import { and, eq, inArray, isNull, ne, notExists, or, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentDisputes, paymentTransactions } from "../db";
import {
  DisputeStatus,
  type DisputeStatusValue,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "../enum";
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

/** What the card issuer, the customer or the provider reported about a payment. */
export type IssuerEvent =
  | { kind: "alert"; type: string | null; autoRefunded: boolean | null }
  | { kind: "dispute"; status: typeof DisputeStatusValue };

/**
 * Who returns the money of the flagged payment, per event (Whop API docs and
 * our own deliveries). `null`: not a claim of the customer, nothing happens.
 * - `refund`: nobody acts until we do, and a refund still prevents the
 *   chargeback: an early fraud warning, an alert the provider did not refund,
 *   an inquiry (`warning_*`) and an open Whop Resolution Center case.
 * - `settled`: the money is back or being pulled by the bank: an alert the
 *   provider refunded, a Visa RDR case, a chargeback in any open state, lost
 *   or prevented.
 * - `unknown`: the event does not say, a person decides.
 */
export function flaggedPaymentAction(
  event: IssuerEvent,
): "refund" | "settled" | "unknown" | null {
  if (event.kind === "dispute") {
    switch (event.status) {
      case DisputeStatus.WON:
      case DisputeStatus.WARNING_CLOSED:
        return null;
      case DisputeStatus.WARNING_NEEDS_RESPONSE:
      case DisputeStatus.WARNING_UNDER_REVIEW:
        return "refund";
      default:
        return "settled";
    }
  }
  if (event.autoRefunded || event.type === "rapid_dispute_resolution") {
    return "settled";
  }
  return event.autoRefunded === false &&
    (event.type === "early_fraud_warning" ||
      event.type === "dispute_alert" ||
      event.type === "resolution_center_case")
    ? "refund"
    : "unknown";
}

type Evidence = Pick<
  CardPaymentEvidence,
  "providerAccount" | "threeDsVerified"
>;

export interface IssuerFlagCandidate {
  id: string;
  userId: string;
  provider: typeof PaymentProviderValue;
  amount: string;
  currency: string;
  evidence: Evidence | undefined;
}

/**
 * Which captured payments to give back after the card issuer flagged one, for
 * whatever reason: every payment of the same buyer profile on the same account
 * without 3D Secure, and the flagged payment itself where nobody else returns
 * its money. A person decides on the rest: linked accounts (also with the same
 * card), verified payments and payments without evidence. Stripe refuses a
 * refund while its inquiry is open, so that flagged payment goes there too.
 */
export function decideIssuerFlag(
  flagged: {
    id: string;
    userId: string;
    action: ReturnType<typeof flaggedPaymentAction>;
    evidence?: Evidence;
  },
  candidates: readonly IssuerFlagCandidate[],
): { refund: IssuerFlagCandidate[]; review: IssuerFlagCandidate[] } {
  const refund: IssuerFlagCandidate[] = [];
  const review: IssuerFlagCandidate[] = [];
  const profile = flagged.evidence?.providerAccount;
  for (const candidate of candidates) {
    const clear =
      candidate.id === flagged.id
        ? flagged.action === "refund" &&
          candidate.provider === PaymentProvider.WHOP
        : candidate.userId === flagged.userId &&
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
  resume: (
    owner: { caseId: string; userId: string },
    logger: EndpointLogger,
  ) => Promise<void>;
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
  resume: async (owner, logger) => {
    const [
      { resumeCaseAwaitingBalance },
      { maybeSendCompletedProtectiveRefund },
    ] = await Promise.all([
      import("./protective-refund/engine"),
      import("./protective-refund/send-mail"),
    ]);
    const result = await resumeCaseAwaitingBalance(owner, logger);
    if (result.success) {
      await maybeSendCompletedProtectiveRefund(result.data, logger);
    }
  },
};

/** The refund engine and the ops mail read why a payment is given back. */
async function markIssuerFlag(
  paymentIds: string[],
  flaggedId: string,
  reason: string | null,
): Promise<void> {
  await db
    .update(paymentTransactions)
    .set({
      metadata: sql`coalesce(${paymentTransactions.metadata}, '{}'::jsonb) || jsonb_build_object('issuerFlag', jsonb_build_object('paymentId', ${flaggedId}::text, 'reason', ${reason}::text))`,
    })
    .where(inArray(paymentTransactions.id, paymentIds));
}

/**
 * Issuers often flag several payments of one card within seconds. The first
 * event starts a case with all of them, and the engine leaves a payment with a
 * warning of its own alone, because the provider may be refunding it. That
 * payment's own event says whether it is: continue the case from there.
 */
async function resumeAlertedPayment(
  paymentId: string,
  userId: string,
  action: ReturnType<typeof flaggedPaymentAction>,
  reason: string | null,
  resume: (owner: { caseId: string; userId: string }) => Promise<void>,
): Promise<void> {
  if (action === "unknown") {
    return;
  }
  const [reopened] = await db
    .update(protectiveRefundPayments)
    .set({ status: "pending" })
    .where(
      and(
        eq(protectiveRefundPayments.paymentId, paymentId),
        eq(protectiveRefundPayments.status, "unsupported"),
        isNull(protectiveRefundPayments.dispatchStartedAt),
      ),
    )
    .returning({ caseId: protectiveRefundPayments.caseId });
  if (!reopened) {
    return;
  }
  if (action === "refund") {
    await markIssuerFlag([paymentId], paymentId, reason);
  }
  await resume({ caseId: reopened.caseId, userId });
}

/**
 * The card issuer flagged a payment (fraud alert, early fraud warning or
 * dispute): review every captured card payment of the buyer and of accounts
 * linked by the same card or device, before each one costs its own alert fee.
 * Payments already refunded, with a dispute of their own or in a protective
 * case are left out, and so is the flagged payment once its money is on the
 * way back. The refund engine re-reads each payment at the provider right
 * before it refunds, so nothing is paid back twice. Never throws.
 */
export async function reviewIssuerFlag(
  input: { transactionId: string; reason: string | null; event: IssuerEvent },
  logger: EndpointLogger,
  deps: IssuerFlagDeps = defaultDeps,
): Promise<{ refund: string[]; review: string[] }> {
  const action = flaggedPaymentAction(input.event);
  if (!action) {
    return { refund: [], review: [] };
  }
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
    await resumeAlertedPayment(flagged.id, userId, action, input.reason, (owner) =>
      deps.resume(owner, logger),
    );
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
          action === "settled"
            ? ne(paymentTransactions.id, flagged.id)
            : undefined,
          or(
            // An inquiry is the flagged payment's own dispute row.
            eq(paymentTransactions.id, flagged.id),
            notExists(
              db
                .select({ id: paymentDisputes.id })
                .from(paymentDisputes)
                .where(
                  eq(paymentDisputes.transactionId, paymentTransactions.id),
                ),
            ),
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
        action,
        evidence: evidence.get(flagged.id),
      },
      open.flatMap((payment) =>
        payment.userId
          ? [
              {
                id: payment.id,
                userId: payment.userId,
                provider: payment.provider,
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
      await markIssuerFlag(refundIds, flagged.id, input.reason);
      started = await deps.refund({ userId, paymentIds: refundIds }, logger);
    }
    const source =
      input.event.kind === "alert" &&
      input.event.type === "resolution_center_case"
        ? "Resolution Center case"
        : "Card issuer";
    const describe = (row: IssuerFlagCandidate): string =>
      `- ${row.id}: ${row.amount} ${row.currency} (account ${row.userId})`;
    await deps.alert(
      {
        paymentId: flagged.id,
        userId,
        reason: "issuerFlag",
        subject: `[risk review] ${source} flagged ${flagged.id}: ${open.length} open payment(s)`,
        lines: [
          `${source} flagged payment ${flagged.id} (${input.reason ?? "no reason given"}).`,
          ...(decision.refund.length
            ? [
                started
                  ? "Same buyer. Protective refund started, each confirmed refund sends its own mail:"
                  : "Same buyer, but the protective refund could not start. Refund by hand:",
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
  input: {
    providerPaymentId: string;
    reason: string | null;
    event: IssuerEvent;
  },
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
    { transactionId: payment.id, reason: input.reason, event: input.event },
    logger,
  );
}

/** A protective refund of ours returned this payment's money, or is on its way. */
export async function isRefundedByUs(
  provider: typeof PaymentProviderValue,
  providerPaymentId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: protectiveRefundPayments.paymentId })
    .from(protectiveRefundPayments)
    .innerJoin(
      paymentTransactions,
      eq(paymentTransactions.id, protectiveRefundPayments.paymentId),
    )
    .where(
      and(
        eq(paymentTransactions.provider, provider),
        eq(paymentTransactions.providerPaymentIntentId, providerPaymentId),
        // Not `awaiting_balance`: nothing has left yet.
        inArray(protectiveRefundPayments.status, [
          "dispatching",
          "ambiguous",
          "confirmed",
          "refunded",
        ]),
      ),
    )
    .limit(1);
  return Boolean(row);
}
