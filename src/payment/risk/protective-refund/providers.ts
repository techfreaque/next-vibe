import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import Stripe from "stripe";
import { z } from "zod";

import type { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider } from "../../enum";
import { StripeProvider } from "../../providers/stripe/repository";
import {
  getWhopMembership,
  getWhopPayment,
  listWhopPaymentRefunds,
  refundWhopPayment,
  whopMembershipSchema,
  type WhopMoney,
  type WhopPayment,
  type WhopRefund,
  whopRequest,
} from "../../providers/whop/api";
import { getWhopCredentials } from "../../providers/whop/config";
import { WHOP_PAYMENT_REFUND_FALLBACK_PREFIX } from "../../refund/record";
import type { ProtectiveRefundReceipt } from "./db";

type Payment = Pick<
  typeof paymentTransactions.$inferSelect,
  | "id"
  | "provider"
  | "providerPaymentIntentId"
  | "providerSessionId"
  | "providerInvoiceId"
  | "mode"
  | "metadata"
>;
type CardProvider = typeof PaymentProvider.WHOP | typeof PaymentProvider.STRIPE;

type ProviderPayment = { provider: CardProvider; providerPaymentId: string };
interface Money {
  amountMinor: number;
  currency: string;
}

interface Confirmed extends Money {
  receipts: ProtectiveRefundReceipt[];
}

export type InspectionDiagnostic = Record<
  string,
  string | number | boolean | null
>;

export type RefundInspection = (
  | { state: "confirmed"; refund: Confirmed }
  | { state: "ready"; payment: ProviderPayment }
  | { state: "ambiguous" | "failed" | "unsupported" }
) & {
  subscriptionId?: string | null;
  paymentIntentId?: string;
  diagnostic?: InspectionDiagnostic;
};

/**
 * `insufficient_balance`: the provider refused because the merchant balance
 * cannot cover the refund (Whop 400 not_enough_balance). Nothing moved; the
 * same refund can be sent again once the balance is back.
 * `disputed`: the provider refused because the payment already has an active
 * dispute and can never be refunded via the merchant refund API.
 */
export type RefundDispatchOutcome =
  | "submitted"
  | "failed"
  | "ambiguous"
  | "insufficient_balance"
  | "disputed";

/** Whop: "You don't have enough funds available in your account to refund this amount". */
export function isWhopInsufficientBalance(
  status: number,
  message: string,
): boolean {
  return (
    status === 400 &&
    (message.includes("not_enough_balance") ||
      /enough funds available/iu.test(message))
  );
}

/** Whop: "This payment cannot be refunded because it already has an active dispute." */
export function isWhopActiveDispute(status: number, message: string): boolean {
  return (
    status === 400 &&
    /cannot be refunded because it already has an active dispute|already has an active dispute/iu.test(
      message,
    )
  );
}

const WHOP_DISPUTED_SUBSTATUSES = new Set([
  "disputed",
  "open_dispute",
  "dispute_needs_response",
  "dispute_under_review",
  "dispute_won",
  "dispute_lost",
  "dispute_closed",
  "unresolved",
  "resolution_lost",
  "resolution_won",
]);
/** An inquiry: no money moved, a refund still prevents the chargeback. */
const WHOP_INQUIRY_SUBSTATUSES = new Set([
  "dispute_warning",
  "dispute_warning_needs_response",
  "dispute_warning_under_review",
]);

const issuerFlagMetadata = z.object({
  issuerFlag: z.object({ paymentId: z.string() }),
});

/** The issuer flag review chose this very payment: nobody else refunds it. */
function isFlaggedForRefund(payment: Payment): boolean {
  const parsed = issuerFlagMetadata.safeParse(payment.metadata);
  return parsed.success && parsed.data.issuerFlag.paymentId === payment.id;
}

export interface ProtectiveRefundProvider {
  inspectPayment(
    payment: Payment,
    logger?: EndpointLogger,
  ): Promise<RefundInspection>;
  refund(
    payment: ProviderPayment,
    idempotencyKey: string,
    logger?: EndpointLogger,
  ): Promise<RefundDispatchOutcome>;
  inspectMembership(
    provider: CardProvider,
    subscriptionId: string,
    logger?: EndpointLogger,
  ): Promise<"active" | "canceled" | "failed">;
  cancelMembership(
    provider: CardProvider,
    subscriptionId: string,
    idempotencyKey: string,
    logger?: EndpointLogger,
  ): Promise<"canceled" | "failed" | "ambiguous">;
}

function providerId(
  value: string | { id: string } | null | undefined,
): string | null {
  return typeof value === "string" ? value : (value?.id ?? null);
}

function money(amountMinor: number, currency: string): Money | null {
  const code = currency.toUpperCase();
  return Number.isSafeInteger(amountMinor) &&
    amountMinor >= 0 &&
    /^[A-Z]{3}$/u.test(code)
    ? { amountMinor, currency: code }
    : null;
}

function whopMoney(
  value: WhopMoney | null | undefined,
  currency: string | null = null,
  options?: { allowNegative?: boolean },
): Money | null {
  if (value === null || value === undefined) {
    return null;
  }
  const raw = typeof value === "object" ? value.amount : value;
  const code =
    typeof value === "object" ? (value.currency ?? currency) : currency;
  const decimals = typeof value === "object" ? (value.decimals ?? 2) : 2;
  const pattern = options?.allowNegative
    ? /^-?(\d+)(?:\.(\d+))?$/u
    : /^(\d+)(?:\.(\d+))?$/u;
  const match = pattern.exec(String(raw).trim());
  if (!code || !match?.[1] || ![0, 1, 2, 3].includes(decimals)) {
    return null;
  }
  const fraction = match[2] ?? "";
  if (fraction.length > decimals) {
    return null;
  }
  return money(
    Number(match[1]) * 10 ** decimals + Number(fraction.padEnd(decimals, "0")),
    code,
  );
}

function validIsoTimestamp(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

function whopReceipt(
  refund: WhopRefund,
  fallbackCurrency: string,
  fallbackTimestamp: string | null,
): ProtectiveRefundReceipt | null {
  const amount = whopMoney(refund.amount, refund.currency ?? fallbackCurrency, {
    allowNegative: true,
  });
  const refundedAt = validIsoTimestamp(
    refund.provider_created_at ?? refund.created_at ?? fallbackTimestamp,
  );
  return amount && amount.amountMinor > 0 && refundedAt
    ? { ...amount, refundId: refund.id, refundedAt }
    : null;
}

/** Compare the confirmed buyer refund with the buyer's actual charged currency. */
export function inspectWhopRefunds(
  payment: WhopPayment,
  refunds: WhopRefund[],
  /** A pre-dispute warning on this payment is why we refund it. */
  flaggedForRefund = false,
): RefundInspection {
  const subscriptionId = payment.membership_id ?? null;
  const settled = whopMoney(payment.total, payment.currency ?? null);
  const payable =
    whopMoney(payment.payment_totals?.presentment_total) ??
    whopMoney(payment.presentment_total) ??
    whopMoney(payment.amount_charged) ??
    settled;
  if (
    !payable ||
    !settled ||
    payable.amountMinor <= 0 ||
    settled.amountMinor <= 0
  ) {
    return {
      state: "failed",
      subscriptionId,
      diagnostic: {
        reason: "invalid_payment_amounts",
        status: payment.status ?? null,
        substatus: payment.substatus ?? null,
        currency: payment.currency ?? null,
      },
    };
  }

  const fallbackTimestamp =
    payment.refunded_at ??
    payment.updated_at ??
    payment.paid_at ??
    payment.created_at ??
    null;
  const unique = new Map(refunds.map((refund) => [refund.id, refund]));
  const receipts: ProtectiveRefundReceipt[] = [];
  let confirmedMinor = 0;
  let confirmedSettlementMinor = 0;
  let presentmentKnown = true;
  const diagnosticBase = (reason: string): InspectionDiagnostic => ({
    reason,
    status: payment.status ?? null,
    substatus: payment.substatus ?? null,
    refundable: payment.refundable ?? null,
    settledCurrency: settled.currency,
    settledMinor: settled.amountMinor,
    payableCurrency: payable.currency,
    payableMinor: payable.amountMinor,
    refundCount: unique.size,
    confirmedSettlementMinor,
    confirmedMinor,
  });

  for (const refund of unique.values()) {
    const refundPayment = refund.payment_id ?? refund.payment?.id;
    if (refundPayment && refundPayment !== payment.id) {
      return {
        state: "ambiguous",
        subscriptionId,
        diagnostic: {
          ...diagnosticBase("refund_payment_mismatch"),
          refundId: refund.id,
        },
      };
    }
    if (refund.status === "failed" || refund.status === "canceled") {
      continue;
    }
    if (refund.status !== "succeeded") {
      return {
        state: "ambiguous",
        subscriptionId,
        diagnostic: {
          ...diagnosticBase("refund_not_succeeded"),
          refundId: refund.id,
          refundStatus: refund.status ?? null,
        },
      };
    }
    const receipt = whopReceipt(refund, settled.currency, fallbackTimestamp);
    const presentment =
      whopMoney(refund.presentment_amount, payable.currency, {
        allowNegative: true,
      }) ??
      whopMoney(refund.original_amount, null, { allowNegative: true }) ??
      (receipt?.currency === payable.currency ? receipt : null);
    if (
      !receipt ||
      (receipt.currency !== settled.currency &&
        receipt.currency !== payable.currency)
    ) {
      return {
        state: "ambiguous",
        subscriptionId,
        diagnostic: {
          ...diagnosticBase("unparseable_or_mismatched_refund_receipt"),
          refundId: refund.id,
          receiptCurrency: receipt?.currency ?? null,
        },
      };
    }
    if (presentment?.currency === payable.currency) {
      confirmedMinor += presentment.amountMinor;
    } else {
      presentmentKnown = false;
    }
    if (receipt.currency === settled.currency) {
      confirmedSettlementMinor += receipt.amountMinor;
    }
    receipts.push(receipt);
  }

  const providerRefunded = whopMoney(
    payment.presentment_refunded_amount,
    payable.currency,
    { allowNegative: true },
  );
  const providerSettled = whopMoney(payment.refunded_amount, settled.currency, {
    allowNegative: true,
  });
  const fullyRefundedSubstatus =
    payment.substatus === "refunded" || payment.substatus === "auto_refunded";
  const allSettledRefunds =
    providerSettled?.currency === settled.currency &&
    providerSettled.amountMinor === confirmedSettlementMinor;
  // Cross-currency Whop payments (e.g. USD amount_charged settled in EUR total)
  // report refund receipts and refunded_amount in settlement currency without
  // presentment_refunded_amount. When all settled funds are refunded and Whop's
  // payment reflects that, the buyer's full payable amount has been refunded.
  const fullSettlementRefunded =
    receipts.length > 0 &&
    confirmedSettlementMinor > 0 &&
    (allSettledRefunds || !providerSettled) &&
    (confirmedSettlementMinor === settled.amountMinor ||
      (fullyRefundedSubstatus && allSettledRefunds));
  const confirmed =
    presentmentKnown && confirmedMinor === payable.amountMinor
      ? payable
      : receipts.length &&
          allSettledRefunds &&
          providerRefunded?.currency === payable.currency &&
          (providerRefunded.amountMinor === payable.amountMinor ||
            fullyRefundedSubstatus)
        ? providerRefunded
        : fullSettlementRefunded
          ? payable
          : null;
  if (confirmed && confirmed.amountMinor > 0) {
    return {
      state: "confirmed",
      subscriptionId,
      refund: { ...confirmed, receipts },
    };
  }
  // Fallback when GET /payments/{id} already confirms a full refund
  // (substatus refunded/auto_refunded and full refunded_amount), even if
  // GET /refunds has not indexed the refund record yet or returned empty.
  if (
    unique.size === 0 &&
    fullyRefundedSubstatus &&
    providerSettled &&
    providerSettled.amountMinor > 0 &&
    (providerSettled.amountMinor >= settled.amountMinor ||
      payment.refundable === false)
  ) {
    const refundedAt =
      validIsoTimestamp(fallbackTimestamp) ?? new Date().toISOString();
    return {
      state: "confirmed",
      subscriptionId,
      refund: {
        ...payable,
        receipts: [
          {
            refundId: `${WHOP_PAYMENT_REFUND_FALLBACK_PREFIX}${payment.id}`,
            amountMinor: providerSettled.amountMinor,
            currency: providerSettled.currency,
            refundedAt,
          },
        ],
      },
    };
  }
  if (
    (payment.dispute_alerted_at && !flaggedForRefund) ||
    (payment.substatus &&
      (WHOP_DISPUTED_SUBSTATUSES.has(payment.substatus) ||
        (WHOP_INQUIRY_SUBSTATUSES.has(payment.substatus) &&
          !flaggedForRefund)))
  ) {
    return {
      state: "unsupported",
      subscriptionId,
      diagnostic: {
        ...diagnosticBase("payment_disputed"),
      },
    };
  }
  if (
    confirmedMinor > payable.amountMinor ||
    confirmedSettlementMinor >= settled.amountMinor ||
    (providerSettled &&
      providerSettled.amountMinor > confirmedSettlementMinor) ||
    fullyRefundedSubstatus ||
    payment.refundable === false
  ) {
    return {
      state: "ambiguous",
      subscriptionId,
      diagnostic: {
        ...diagnosticBase("unconfirmed_refund_state"),
        providerSettledMinor: providerSettled?.amountMinor ?? null,
        providerRefundedMinor: providerRefunded?.amountMinor ?? null,
        presentmentKnown,
      },
    };
  }
  if (payment.status !== "paid" && payment.substatus !== "succeeded") {
    return {
      state: "failed",
      subscriptionId,
      diagnostic: diagnosticBase("payment_not_paid"),
    };
  }
  return {
    state: "ready",
    subscriptionId,
    payment: { provider: PaymentProvider.WHOP, providerPaymentId: payment.id },
  };
}

async function inspectWhopPayment(
  payment: Payment,
  logger?: EndpointLogger,
): Promise<RefundInspection> {
  const id = payment.providerPaymentIntentId;
  if (!id?.startsWith("pay_")) {
    logger?.warn("Protective refund Whop payment missing pay_ id", {
      paymentId: payment.id,
      providerPaymentId: id ?? null,
    });
    return {
      state: "failed",
      diagnostic: { reason: "missing_whop_payment_id" },
    };
  }
  const result = await getWhopPayment(id);
  const accountId = getWhopCredentials().accountId;
  if (
    !result.ok ||
    result.data.id !== id ||
    (accountId && result.data.account_id !== accountId)
  ) {
    logger?.warn("Protective refund Whop payment read failed", {
      paymentId: payment.id,
      providerPaymentId: id,
      status: result.ok ? 200 : result.status,
      body: result.ok ? "account_or_id_mismatch" : result.message,
      remoteRequestId: result.remoteRequestId ?? null,
    });
    return {
      state: "failed",
      diagnostic: {
        reason: result.ok
          ? "account_or_id_mismatch"
          : "whop_payment_read_failed",
        httpStatus: result.ok ? 200 : result.status,
      },
    };
  }
  const refunds: WhopRefund[] = [];
  const cursors = new Set<string>();
  let after: string | undefined;
  const queryAccountId = result.data.account_id ?? accountId ?? undefined;
  for (;;) {
    const page = await listWhopPaymentRefunds(id, after, queryAccountId);
    if (!page.ok) {
      logger?.warn("Protective refund Whop refunds list failed", {
        paymentId: payment.id,
        providerPaymentId: id,
        status: page.status,
        body: page.message,
        remoteRequestId: page.remoteRequestId ?? null,
      });
      // If GET /payments/{id} already proves a full refund, reconcile from it.
      if (
        result.data.substatus === "refunded" ||
        result.data.substatus === "auto_refunded"
      ) {
        const fallback = inspectWhopRefunds(result.data, refunds);
        if (fallback.state === "confirmed") {
          return fallback;
        }
      }
      return {
        state: "failed",
        subscriptionId: result.data.membership_id,
        diagnostic: {
          reason: "whop_refunds_list_failed",
          httpStatus: page.status,
        },
      };
    }
    refunds.push(...page.data.data);
    if (page.data.page_info?.has_next_page !== true) {
      const inspection = inspectWhopRefunds(
        result.data,
        refunds,
        isFlaggedForRefund(payment),
      );
      if (inspection.state === "ambiguous" || inspection.state === "failed") {
        // A refund the provider accepted but still settles is the normal first
        // answer after dispatch (prod 2026-12-14: confirmed 40 s later). The
        // engine re-inspects it; only a stuck or contradictory refund warns.
        const evidence = {
          paymentId: payment.id,
          providerPaymentId: id,
          state: inspection.state,
          ...(inspection.diagnostic ?? {}),
        };
        if (isRefundStillSettling(inspection)) {
          logger?.info(
            "Protective refund Whop inspection did not confirm",
            evidence,
          );
        } else {
          logger?.warn(
            "Protective refund Whop inspection did not confirm",
            evidence,
          );
        }
      }
      return inspection;
    }
    const cursor = page.data.page_info.end_cursor;
    if (!cursor || cursors.has(cursor)) {
      logger?.warn("Protective refund Whop refunds pagination stalled", {
        paymentId: payment.id,
        providerPaymentId: id,
      });
      return {
        state: "failed",
        subscriptionId: result.data.membership_id,
        diagnostic: { reason: "whop_refunds_pagination_stalled" },
      };
    }
    cursors.add(cursor);
    after = cursor;
  }
}

async function inspectStripePayment(
  stripe: Stripe,
  payment: Payment,
): Promise<RefundInspection> {
  let intentId = payment.providerPaymentIntentId;
  let invoiceId = payment.providerInvoiceId;
  let subscriptionId: string | null = null;
  if (
    payment.providerSessionId?.startsWith("cs_") &&
    (!intentId || (payment.mode === CheckoutMode.SUBSCRIPTION && !invoiceId))
  ) {
    const checkout = await stripe.checkout.sessions.retrieve(
      payment.providerSessionId,
    );
    intentId ??= providerId(checkout.payment_intent);
    invoiceId ??= providerId(checkout.invoice);
    subscriptionId = providerId(checkout.subscription);
  }
  if (
    invoiceId &&
    payment.mode === CheckoutMode.SUBSCRIPTION &&
    !subscriptionId
  ) {
    const invoice = await stripe.invoices.retrieve(invoiceId);
    subscriptionId = providerId(
      invoice.parent?.subscription_details?.subscription,
    );
  }
  if (!intentId && invoiceId) {
    const paid = await stripe.invoicePayments.list({
      invoice: invoiceId,
      status: "paid",
      limit: 2,
    });
    if (paid.has_more || paid.data.length !== 1) {
      return { state: "failed", subscriptionId };
    }
    const [invoicePayment] = paid.data;
    intentId = providerId(invoicePayment?.payment.payment_intent);
  }
  if (!intentId?.startsWith("pi_")) {
    return { state: "unsupported", subscriptionId };
  }
  const intent = await stripe.paymentIntents.retrieve(intentId);
  const chargeId = providerId(intent.latest_charge);
  if (!chargeId?.startsWith("ch_")) {
    return { state: "failed", subscriptionId };
  }
  const charge = await stripe.charges.retrieve(chargeId);
  const payable = money(charge.amount_captured, charge.currency);
  if (
    !charge.paid ||
    !charge.captured ||
    !payable ||
    payable.amountMinor <= 0
  ) {
    return { state: "failed", subscriptionId };
  }
  if (invoiceId) {
    const allocations = await stripe.invoicePayments.list({
      payment: { type: "payment_intent", payment_intent: intentId },
      status: "paid",
      limit: 2,
    });
    const [allocation] = allocations.data;
    if (
      allocations.has_more ||
      allocations.data.length !== 1 ||
      providerId(allocation?.invoice) !== invoiceId ||
      allocation?.amount_paid !== charge.amount_captured
    ) {
      return { state: "unsupported", subscriptionId };
    }
  }
  const reversed: Stripe.Refund[] = [];
  for await (const refund of stripe.refunds.list({
    charge: charge.id,
    limit: 100,
  })) {
    if (refund.status === "failed" || refund.status === "canceled") {
      continue;
    }
    if (
      refund.status !== "succeeded" ||
      refund.currency.toUpperCase() !== payable.currency
    ) {
      return { state: "ambiguous", subscriptionId };
    }
    reversed.push(refund);
  }
  const amountMinor = reversed.reduce(
    (total, refund) => total + refund.amount,
    0,
  );
  if (amountMinor === payable.amountMinor) {
    const latest = reversed.reduce(
      (time, refund) => Math.max(time, refund.created),
      0,
    );
    return {
      state: "confirmed",
      subscriptionId,
      paymentIntentId: intentId,
      refund: {
        ...payable,
        // The Stripe refund webhook stores one cumulative refund per charge.
        receipts: [
          {
            ...payable,
            refundedAt: new Date(latest * 1000).toISOString(),
            refundId: charge.id,
          },
        ],
      },
    };
  }
  if (charge.disputed) {
    // An inquiry moved no money and a full refund closes it; Stripe says per
    // dispute whether that is still possible.
    const disputes = await stripe.disputes.list({
      charge: charge.id,
      limit: 100,
    });
    if (
      disputes.has_more ||
      !disputes.data.length ||
      disputes.data.some((dispute) => !dispute.is_charge_refundable)
    ) {
      return {
        state: "unsupported",
        subscriptionId,
        diagnostic: { reason: "payment_disputed" },
      };
    }
  }
  if (
    amountMinor > payable.amountMinor ||
    charge.amount_refunded > amountMinor
  ) {
    return { state: "ambiguous", subscriptionId };
  }
  return {
    state: "ready",
    subscriptionId,
    paymentIntentId: intentId,
    payment: { provider: PaymentProvider.STRIPE, providerPaymentId: charge.id },
  };
}

function definitiveRejection(status: number): boolean {
  return [400, 401, 403, 404, 422].includes(status);
}

function whopEnded(status: string): boolean {
  return status === "canceled" || status === "expired";
}

function stripeEnded(status: Stripe.Subscription.Status): boolean {
  return status === "canceled" || status === "incomplete_expired";
}

export const protectiveRefundProvider: ProtectiveRefundProvider = {
  async inspectPayment(payment, logger) {
    try {
      if (payment.provider === PaymentProvider.WHOP) {
        return await inspectWhopPayment(payment, logger);
      }
      if (payment.provider === PaymentProvider.NOWPAYMENTS) {
        // Settled non-custodial funds are held in the merchant wallet.
        return { state: "unsupported" };
      }
      const stripe = StripeProvider.getStripe();
      return stripe
        ? await inspectStripePayment(stripe, payment)
        : { state: "failed", diagnostic: { reason: "stripe_not_configured" } };
    } catch (error) {
      logger?.warn("Protective refund provider inspection threw", {
        paymentId: payment.id,
        provider: payment.provider,
        error: parseError(error).message,
      });
      return {
        state: "failed",
        diagnostic: { reason: "inspect_exception" },
      };
    }
  },
  async refund(payment, idempotencyKey, logger) {
    if (payment.provider === PaymentProvider.WHOP) {
      const result = await refundWhopPayment(
        payment.providerPaymentId,
        idempotencyKey,
      );
      if (!result.ok) {
        const outcome = isWhopInsufficientBalance(result.status, result.message)
          ? "insufficient_balance"
          : isWhopActiveDispute(result.status, result.message)
            ? "disputed"
            : definitiveRejection(result.status)
              ? "failed"
              : "ambiguous";
        if (outcome === "insufficient_balance" || outcome === "disputed") {
          // The engine reports this one with the case and settles/retries it.
          // A second warning here split every retry into two groups per payment
          // (prod 12-18/19 not_enough_balance; prod 12-23/24 active dispute).
          return outcome;
        }
        logger?.warn("Protective refund Whop mutation non-ok", {
          providerPaymentId: payment.providerPaymentId,
          status: result.status,
          body: result.message,
          outcome,
          remoteRequestId: result.remoteRequestId ?? null,
        });
        return outcome;
      }
      return "submitted";
    }
    const stripe = StripeProvider.getStripe();
    if (!stripe) {
      return "failed";
    }
    try {
      const result = await stripe.refunds.create(
        {
          charge: payment.providerPaymentId,
          metadata: { protective_refund_id: idempotencyKey },
        },
        { idempotencyKey, maxNetworkRetries: 0 },
      );
      if (result.status === "failed" || result.status === "canceled") {
        logger?.warn("Protective refund Stripe mutation failed", {
          providerPaymentId: payment.providerPaymentId,
          status: result.status,
        });
        return "failed";
      }
      return "submitted";
    } catch (error) {
      if (
        error instanceof Stripe.errors.StripeError &&
        (error.code === "charge_disputed" ||
          /already been disputed|has an active dispute/iu.test(error.message))
      ) {
        return "disputed";
      }
      const statusCode =
        error instanceof Stripe.errors.StripeError
          ? (error.statusCode ?? 0)
          : 0;
      const outcome = definitiveRejection(statusCode) ? "failed" : "ambiguous";
      logger?.warn("Protective refund Stripe mutation threw", {
        providerPaymentId: payment.providerPaymentId,
        status: statusCode,
        body: parseError(error).message.slice(0, 300),
        outcome,
      });
      return outcome;
    }
  },
  async inspectMembership(provider, subscriptionId, logger) {
    try {
      if (provider === PaymentProvider.WHOP) {
        const result = await getWhopMembership(subscriptionId);
        if (!result.ok) {
          logger?.warn("Protective refund Whop membership read failed", {
            subscriptionId,
            status: result.status,
            body: result.message,
            remoteRequestId: result.remoteRequestId ?? null,
          });
          return "failed";
        }
        return whopEnded(result.data.status) ? "canceled" : "active";
      }
      const membership =
        await StripeProvider.getStripe()?.subscriptions.retrieve(
          subscriptionId,
        );
      return !membership
        ? "failed"
        : stripeEnded(membership.status)
          ? "canceled"
          : "active";
    } catch (error) {
      logger?.warn("Protective refund membership inspection threw", {
        provider,
        subscriptionId,
        error: parseError(error).message,
      });
      return "failed";
    }
  },
  async cancelMembership(provider, subscriptionId, idempotencyKey, logger) {
    try {
      if (provider === PaymentProvider.WHOP) {
        const result = await whopRequest({
          method: "POST",
          path: `/memberships/${encodeURIComponent(subscriptionId)}/cancel`,
          schema: whopMembershipSchema,
          idempotencyKey,
          body: { cancel_at_period_end: false },
        });
        if (!result.ok) {
          const outcome = definitiveRejection(result.status)
            ? "failed"
            : "ambiguous";
          logger?.warn("Protective refund Whop membership cancel non-ok", {
            subscriptionId,
            status: result.status,
            body: result.message,
            outcome,
            remoteRequestId: result.remoteRequestId ?? null,
          });
          return outcome;
        }
        if (!whopEnded(result.data.status)) {
          logger?.warn(
            "Protective refund Whop membership cancel left non-ended status",
            {
              subscriptionId,
              membershipStatus: result.data.status,
              remoteRequestId: result.remoteRequestId ?? null,
            },
          );
          return "ambiguous";
        }
        return "canceled";
      }
      const stripe = StripeProvider.getStripe();
      if (!stripe) {
        return "failed";
      }
      const membership = await stripe.subscriptions.cancel(
        subscriptionId,
        { invoice_now: false, prorate: false },
        { maxNetworkRetries: 0 },
      );
      if (!stripeEnded(membership.status)) {
        logger?.warn(
          "Protective refund Stripe membership cancel left non-ended status",
          { subscriptionId, membershipStatus: membership.status },
        );
        return "ambiguous";
      }
      return "canceled";
    } catch (error) {
      logger?.warn("Protective refund membership cancel threw", {
        provider,
        subscriptionId,
        error: parseError(error).message,
      });
      return "ambiguous";
    }
  },
};

/** The provider accepted the refund and it has not settled yet. */
export function isRefundStillSettling(inspection: RefundInspection): boolean {
  return (
    inspection.state === "ambiguous" &&
    inspection.diagnostic?.reason === "refund_not_succeeded" &&
    inspection.diagnostic.refundStatus === "pending"
  );
}
