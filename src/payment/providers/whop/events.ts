/**
 * Whop webhook -> internal WebhookEvent mapping (pure, no IO).
 *
 * The shared handler (PaymentRepository.handleWebhook) is keyed on the
 * internal event names Stripe made up; Whop events are normalized onto them
 * so credits, subscriptions, renewals, refunds and disputes run the exact
 * same code as Stripe:
 *
 * | Whop                                   | internal                      |
 * | -------------------------------------- | ----------------------------- |
 * | payment.succeeded (first / one-time)   | checkout.session.completed    |
 * | payment.succeeded (subscription_cycle) | invoice.paid                  |
 * | payment.failed (subscription_cycle)    | invoice.payment_failed        |
 * | payment.failed (first / one-time)      | payment_intent.payment_failed |
 * |   (keyed by payment id, carries decline_code + failure_message)        |
 * | membership.updated / activated /       | provider.subscription.state   |
 * |   deactivated / cancel_at_period_end_changed                           |
 * | refund.created / refund.updated        | charge.refunded               |
 * | dispute.created                        | charge.dispute.created        |
 * | dispute.updated (won / lost)           | charge.dispute.closed         |
 * | payment.authorized (review hold)       | whop.payment.held             |
 *
 * Event ids: payments and refunds key on the Whop object id, so a payment
 * delivered twice (two webhook messages) is still granted once; membership
 * and dispute updates key on the message id (each update is its own event).
 */

import { z } from "zod";

import { whopCancellationDetails } from "@/subscription/cancellation-details";

import type { WebhookData, WebhookEvent } from "../types";
import {
  WHOP_DISPUTE_ALERT_REASON,
  whopDisputeAlertSchema,
  whopDisputeSchema,
  type WhopMembership,
  whopMembershipSchema,
  type WhopMoney,
  whopMoneyToMinor,
  type WhopPayment,
  whopPaymentSchema,
  type WhopRefund,
  whopRefundMoney,
  whopRefundSchema,
  whopResolutionCaseSchema,
} from "./api";
import { whopAttemptEvidence } from "./attempt-evidence";

/**
 * Internal event for a card payment Whop authorized without capturing it
 * (a `review` payment rule). Keyed on the payment id: one decision per hold.
 */
export const WHOP_PAYMENT_HELD_EVENT = "whop.payment.held";
export const WHOP_HELD_EVENT_PREFIX = "whop_hold_";
export const WHOP_PAYMENT_CANCELED_EVENT = "whop.payment.canceled";
export const WHOP_PAYMENT_PENDING_EVENT = "whop.payment.pending";
export const WHOP_UNEXPECTED_EVENT = "whop.unexpected";
export const WHOP_ADMIN_REFUND_FAILED_EVENT = "whop.admin_refund.failed";

/**
 * A claim on a payment that is no dispute yet: a card issuer's alert, an early
 * fraud warning or a Resolution Center case.
 */
export const WHOP_ISSUER_ALERT_EVENT = "whop.issuer.alert";

/** Internal event for a provider-side subscription state change. */
export const PROVIDER_SUBSCRIPTION_STATE_EVENT = "provider.subscription.state";

const DAY_SECONDS = 24 * 60 * 60;

export const whopEnvelopeSchema = z.object({
  id: z.string(),
  type: z.string(),
  timestamp: z.string().optional(),
  account_id: z.string().nullable().optional(),
  company_id: z.string().nullable().optional(),
  data: z.record(z.string(), z.json()),
});
export type WhopEnvelope = z.infer<typeof whopEnvelopeSchema>;

/** What verifyWebhook must fetch before mapping (webhook payloads are lean). */
export interface WhopRelatedLookups {
  membershipId: string | null;
  paymentId: string | null;
  /** Refund events: the refund itself (only the API carries its reason). */
  refundId?: string | null;
}

export interface WhopRelated {
  membership: WhopMembership | null;
  payment: WhopPayment | null;
  /** The refund as GET /refunds/{id} returns it (with `reason`). */
  refund?: WhopRefund | null;
}

/**
 * Dispute protection refunded on the card issuer's alert. Whop's refund
 * reason "dispute_alert" is the signal (the nested payment is often null);
 * the payment's dispute_alerted_at is the second one.
 */
export function whopRefundIsIssuerAlert(
  refund: Pick<WhopRefund, "reason" | "payment" | "visa_rdr">,
  fetched:
    | Pick<WhopRefund, "reason" | "payment" | "visa_rdr">
    | null
    | undefined,
  payment: Pick<WhopPayment, "dispute_alerted_at"> | null | undefined,
): boolean {
  return (
    refund.visa_rdr === true ||
    fetched?.visa_rdr === true ||
    refund.reason === WHOP_DISPUTE_ALERT_REASON ||
    fetched?.reason === WHOP_DISPUTE_ALERT_REASON ||
    Boolean(
      refund.payment?.dispute_alerted_at ??
      fetched?.payment?.dispute_alerted_at ??
      payment?.dispute_alerted_at,
    )
  );
}

export type WhopMapResult =
  | { kind: "event"; event: WebhookEvent }
  | { kind: "ignored"; reason: string }
  | { kind: "unexpected"; reason: string };

function isoToSeconds(value: string | null | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : undefined;
}

function stringMetadata(
  metadata: WhopPayment["metadata"],
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata ?? {})) {
    if (value !== null && value !== undefined) {
      result[key] = String(value);
    }
  }
  return result;
}

function isRenewal(payment: WhopPayment): boolean {
  return payment.billing_reason === "subscription_cycle";
}

function merchantMinor(
  amount: WhopMoney | null | undefined,
  currency: WhopPayment["currency"],
): number | null {
  if (
    typeof amount === "object" &&
    amount?.currency &&
    currency &&
    amount.currency.toUpperCase() !== currency.toUpperCase()
  ) {
    return null;
  }
  return whopMoneyToMinor(amount);
}

export function paymentSubtotalMinor(payment: WhopPayment): number | null {
  const { currency, subtotal, total, tax_amount: tax, surcharge } = payment;
  if (subtotal !== null && subtotal !== undefined) {
    return merchantMinor(subtotal, currency);
  }
  const totalMinor = merchantMinor(total, currency);
  const taxMinor = merchantMinor(tax ?? 0, currency);
  const surchargeMinor = merchantMinor(surcharge ?? 0, currency);
  if (totalMinor === null || taxMinor === null || surchargeMinor === null) {
    return null;
  }
  const subtotalMinor = totalMinor - taxMinor - surchargeMinor;
  return subtotalMinor >= 0 ? subtotalMinor : null;
}

const highRiskMessage = /\bhigh[\s\p{Pd}]+risk\b/iu;
export type WhopFailureData = WebhookData & {
  whopAttempt: NonNullable<WebhookData["whopAttempt"]>;
};

/** One normalized event payload for signed delivery and the payments list. */
export function whopFailureData(
  payment: WhopPayment,
  signedEvent?: { type: string; occurredAt?: string },
): WhopFailureData | null {
  if (
    !/^pay_[a-z\d_-]+$/iu.test(payment.id) ||
    payment.status === "paid" ||
    payment.substatus === "succeeded" ||
    payment.paid_at
  ) {
    return null;
  }
  const failureMessage = payment.failure_message?.trim() || undefined;
  const declineCode = payment.decline_code?.trim() || undefined;
  const highRisk = highRiskMessage.test(failureMessage ?? "");
  const unpaid =
    payment.status === "open" ||
    payment.status === "uncollectible" ||
    payment.status === "unresolved";
  const failed =
    signedEvent?.type === "payment.failed" ||
    payment.status === "failed" ||
    payment.status === "blocked" ||
    payment.substatus === "failed" ||
    payment.substatus === "blocked" ||
    highRisk ||
    (unpaid &&
      payment.substatus !== "canceled" &&
      Boolean(declineCode ?? failureMessage)) ||
    ((payment.status === "void" || signedEvent?.type === "payment.canceled") &&
      Boolean(declineCode));
  if (!failed) {
    return null;
  }
  const amountMinor = paymentSubtotalMinor(payment);
  const currency = payment.currency?.toUpperCase();
  const price = currency && amountMinor ? { currency, amountMinor } : undefined;
  return {
    id: payment.id,
    checkoutSessionId: payment.checkout_configuration_id ?? undefined,
    subscription: payment.membership_id ?? undefined,
    billing_reason: payment.billing_reason ?? undefined,
    whopRenewalVariantId: isRenewal(payment)
      ? (payment.variant_id ?? undefined)
      : undefined,
    amount_total: amountMinor,
    currency: payment.currency ?? undefined,
    metadata: stringMetadata(payment.metadata),
    failureCode: declineCode ?? (highRisk ? "high_risk" : undefined),
    whopFailureCodeInferred: !declineCode && highRisk ? true : undefined,
    failureMessage,
    whopAttempt: {
      ...whopAttemptEvidence(payment, signedEvent?.occurredAt),
      price,
    },
  };
}

export function whopRelatedLookups(envelope: WhopEnvelope): WhopRelatedLookups {
  if (envelope.type.startsWith("payment.")) {
    const payment = whopPaymentSchema.safeParse(envelope.data);
    return {
      membershipId:
        payment.success && envelope.type === "payment.succeeded"
          ? (payment.data.membership_id ?? null)
          : null,
      paymentId: null,
    };
  }
  if (envelope.type.startsWith("refund.")) {
    const refund = whopRefundSchema.safeParse(envelope.data);
    return {
      membershipId: null,
      paymentId: refund.success
        ? (refund.data.payment_id ?? refund.data.payment?.id ?? null)
        : null,
      refundId: refund.success ? refund.data.id : null,
    };
  }
  return { membershipId: null, paymentId: null };
}

/** Paid period of a renewal: the membership's period once it moved past paid_at. */
function renewalPeriod(
  payment: WhopPayment,
  membership: WhopMembership | null,
  metadata: Record<string, string>,
): { start: number; end: number } | undefined {
  const paidAt =
    isoToSeconds(payment.paid_at) ?? isoToSeconds(payment.created_at);
  const start = isoToSeconds(membership?.current_period_start);
  const end = isoToSeconds(membership?.current_period_end);
  if (start !== undefined && end !== undefined && end > (paidAt ?? 0)) {
    return { start, end };
  }
  if (paidAt === undefined) {
    return undefined;
  }
  const days =
    membership?.billing_period_days ??
    (metadata.billingInterval === "YEARLY" ||
    metadata.billingInterval?.endsWith("yearly") ||
    metadata.interval === "year"
      ? 365
      : 30);
  return { start: paidAt, end: paidAt + days * DAY_SECONDS };
}

/** Normalize the provider's paid renewal identically for delivery and recovery. */
export function whopPaidRenewalEvent(
  payment: WhopPayment,
  membership: WhopMembership | null,
): WebhookEvent | null {
  if (
    !isRenewal(payment) ||
    !payment.membership_id ||
    (payment.status && payment.status !== "paid")
  ) {
    return null;
  }
  const metadata = stringMetadata(payment.metadata);
  return {
    id: `whop_payment_${payment.id}`,
    type: "invoice.paid",
    data: {
      id: payment.id,
      subscription: payment.membership_id,
      status: "paid",
      billing_reason: "subscription_cycle",
      amount_paid: paymentSubtotalMinor(payment) ?? undefined,
      currency: payment.currency ?? undefined,
      payment_intent: payment.id,
      invoicePaidAt: isoToSeconds(payment.paid_at),
      billingPeriod: renewalPeriod(payment, membership, metadata),
      whopRenewalVariantId: payment.variant_id ?? undefined,
      metadata,
    },
  };
}

function mapPayment(
  envelope: WhopEnvelope,
  related: WhopRelated,
): WhopMapResult {
  const parsed = whopPaymentSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "payment payload unreadable" };
  }
  const payment = parsed.data;
  const metadata = stringMetadata(payment.metadata);
  const membershipId = payment.membership_id ?? undefined;
  const accountId = envelope.account_id ?? envelope.company_id;
  if (accountId && payment.account_id && accountId !== payment.account_id) {
    return {
      kind: "unexpected",
      reason: "payment account differs from webhook account",
    };
  }

  if (envelope.type === "payment.pending" && payment.status === "pending") {
    return {
      kind: "event",
      event: {
        id: `whop_${envelope.id}`,
        type: WHOP_PAYMENT_PENDING_EVENT,
        data: { id: payment.id },
      },
    };
  }

  if (envelope.type === "payment.authorized") {
    return {
      kind: "event",
      event: {
        id: `${WHOP_HELD_EVENT_PREFIX}${payment.id}`,
        type: WHOP_PAYMENT_HELD_EVENT,
        data: {
          id: payment.id,
          checkoutSessionId: payment.checkout_configuration_id ?? undefined,
          subscription: membershipId,
          billing_reason: payment.billing_reason ?? undefined,
          amount_total: paymentSubtotalMinor(payment),
          currency: payment.currency ?? undefined,
          metadata,
          created: isoToSeconds(envelope.timestamp),
        },
      },
    };
  }

  if (
    envelope.type === "payment.created" ||
    envelope.type === "payment.requires_action"
  ) {
    return { kind: "ignored", reason: `${envelope.type} needs no action` };
  }
  if (
    envelope.type !== "payment.succeeded" &&
    envelope.type !== "payment.failed" &&
    envelope.type !== "payment.canceled"
  ) {
    return {
      kind: "unexpected",
      reason: `Unhandled payment event: ${envelope.type}`,
    };
  }

  const failure =
    envelope.type === "payment.succeeded"
      ? null
      : whopFailureData(payment, {
          type: envelope.type,
          occurredAt: envelope.timestamp,
        });
  const canceled =
    envelope.type === "payment.canceled" &&
    (payment.status === "void" || payment.substatus === "canceled");
  if (!failure && canceled) {
    const data = whopFailureData(payment, {
      type: "payment.failed",
      occurredAt: envelope.timestamp,
    });
    if (data) {
      return {
        kind: "event",
        event: {
          id: `whop_${envelope.id}`,
          type: WHOP_PAYMENT_CANCELED_EVENT,
          data,
        },
      };
    }
  }
  if (failure) {
    return {
      kind: "event",
      event: {
        id: `whop_${envelope.id}`,
        type:
          envelope.type === "payment.failed" &&
          isRenewal(payment) &&
          membershipId
            ? "invoice.payment_failed"
            : "payment_intent.payment_failed",
        data: failure,
      },
    };
  }

  if (envelope.type !== "payment.succeeded") {
    return {
      kind: "unexpected",
      reason: `${envelope.type} has no actionable payment state`,
    };
  }

  // Keep the merchant-currency subtotal. Whop remits buyer tax separately.
  const amountMinor = paymentSubtotalMinor(payment);
  if (isRenewal(payment)) {
    const event = whopPaidRenewalEvent(payment, related.membership);
    return event
      ? { kind: "event", event }
      : { kind: "unexpected", reason: "paid renewal without membership" };
  }

  if (payment.billing_reason === "subscription_update") {
    return { kind: "ignored", reason: "plan change payment" };
  }

  // First payment of a plan, or a one-time credit pack. Our checkout puts
  // userId + type in the checkout metadata; Whop copies it to the payment.
  if (!metadata.userId || !metadata.type) {
    return {
      kind: "unexpected",
      reason: "payment without our checkout metadata (manual link?)",
    };
  }
  const data: WebhookData = {
    // Our payment transaction is keyed by the checkout configuration id.
    id: payment.checkout_configuration_id ?? payment.id,
    metadata: { ...metadata, provider: metadata.provider ?? "WHOP" },
    customer: metadata.userId,
    payment_status: "paid",
    amount_total: amountMinor,
    currency: payment.currency ?? undefined,
    payment_intent: payment.id,
    subscription: membershipId,
    current_period_start: isoToSeconds(
      related.membership?.current_period_start,
    ),
    current_period_end: isoToSeconds(related.membership?.current_period_end),
    created: isoToSeconds(payment.created_at),
  };
  return {
    kind: "event",
    event: {
      id: `whop_payment_${payment.id}`,
      type: "checkout.session.completed",
      data,
    },
  };
}

/** Use the same state event for webhook delivery and scheduled reconciliation. */
export function whopMembershipStateEvent(
  membership: WhopMembership,
  eventId: string,
): WebhookEvent {
  return {
    id: eventId,
    type: PROVIDER_SUBSCRIPTION_STATE_EVENT,
    data: {
      id: membership.id,
      status: membership.status,
      cancel_at_period_end: membership.cancel_at_period_end ?? undefined,
      cancellation: whopCancellationDetails(membership),
      current_period_start: isoToSeconds(membership.current_period_start),
      current_period_end: isoToSeconds(membership.current_period_end),
      metadata: stringMetadata(membership.metadata),
    },
  };
}

function mapMembership(envelope: WhopEnvelope): WhopMapResult {
  const parsed = whopMembershipSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "membership payload unreadable" };
  }
  return {
    kind: "event",
    event: whopMembershipStateEvent(parsed.data, `whop_${envelope.id}`),
  };
}

/** The refund's own amount, currency, date and note (stored per refund). */
export function whopRefundDetails(
  refund: z.infer<typeof whopRefundSchema>,
): NonNullable<WebhookData["refund"]> {
  const reason = refund.metadata?.reason;
  const money = whopRefundMoney(refund.amount, refund.currency);
  return {
    amountMinor: money?.minor ?? whopRefundMoney(refund.amount, "EUR")?.minor,
    currency: money?.currency,
    created: isoToSeconds(refund.provider_created_at ?? refund.created_at),
    reason: typeof reason === "string" && reason ? reason : undefined,
  };
}

export function whopAdminRefundKey(
  refund: WhopRefund | null | undefined,
): string | undefined {
  const key = refund?.metadata?.admin_refund_id;
  return typeof key === "string" && key.startsWith("admin-refund-")
    ? key
    : undefined;
}

function mapRefund(
  envelope: WhopEnvelope,
  related: WhopRelated,
): WhopMapResult {
  const parsed = whopRefundSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "refund payload unreadable" };
  }
  const refund = parsed.data;
  const paymentId = refund.payment_id ?? refund.payment?.id;
  if (!paymentId) {
    return { kind: "unexpected", reason: "refund without payment" };
  }
  const adminKey =
    whopAdminRefundKey(refund) ?? whopAdminRefundKey(related.refund);
  const status = refund.status ?? related.refund?.status;
  if ((adminKey || status) && status !== "succeeded") {
    if (adminKey && (status === "failed" || status === "canceled")) {
      return {
        kind: "event",
        event: {
          id: `whop_refund_failed_${refund.id}`,
          type: WHOP_ADMIN_REFUND_FAILED_EVENT,
          data: {
            id: refund.id,
            payment_intent: paymentId,
            adminWhopRefundKey: adminKey,
          },
        },
      };
    }
    return { kind: "ignored", reason: `refund ${status ?? "unconfirmed"}` };
  }
  // Prefer buyer-currency totals: settlement totals can drift with FX after a refund.
  const currency = related.payment?.currency ?? refund.currency;
  const settlementTotal = whopRefundMoney(related.payment?.total, currency);
  const settlementRefunded = whopRefundMoney(
    related.payment?.refunded_amount,
    currency,
  );
  const presentmentTotal =
    related.payment?.payment_totals?.presentment_total ??
    related.payment?.presentment_total;
  const buyerTotal = whopRefundMoney(presentmentTotal, currency);
  const buyerRefunded = whopRefundMoney(
    related.payment?.presentment_refunded_amount,
    buyerTotal?.currency,
  );
  const buyerShare =
    buyerTotal &&
    buyerRefunded &&
    buyerTotal.currency === buyerRefunded.currency;
  const details = whopRefundDetails({
    ...related.refund,
    ...refund,
    metadata: refund.metadata ?? related.refund?.metadata,
  });
  return {
    kind: "event",
    event: {
      id: `whop_refund_${refund.id}`,
      type: "charge.refunded",
      data: {
        id: refund.id,
        payment_intent: paymentId,
        adminWhopRefundKey: adminKey,
        amount: buyerShare ? buyerTotal.minor : settlementTotal?.minor,
        amount_refunded: buyerShare
          ? buyerRefunded.minor
          : (settlementRefunded?.minor ??
            (adminKey ? undefined : details.amountMinor)),
        created: isoToSeconds(related.payment?.created_at),
        disputeAlerted:
          !adminKey &&
          whopRefundIsIssuerAlert(refund, related.refund, related.payment),
        refund: {
          ...details,
          providerReason: refund.reason ?? related.refund?.reason ?? undefined,
          providerAutomatic: adminKey
            ? false
            : (related.payment?.auto_refunded ??
              (related.payment?.substatus === "auto_refunded" || undefined)),
        },
      },
    },
  };
}

function mapDispute(envelope: WhopEnvelope): WhopMapResult {
  const parsed = whopDisputeSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "dispute payload unreadable" };
  }
  const dispute = parsed.data;
  const paymentId = dispute.payment?.id;
  if (!paymentId) {
    return { kind: "unexpected", reason: "dispute without payment" };
  }
  const closed = dispute.status === "won" || dispute.status === "lost";
  if (envelope.type === "dispute.updated" && !closed) {
    return { kind: "ignored", reason: `dispute ${dispute.status ?? ""}` };
  }
  return {
    kind: "event",
    event: {
      id: `whop_${envelope.id}`,
      type:
        envelope.type === "dispute.created"
          ? "charge.dispute.created"
          : "charge.dispute.closed",
      data: {
        id: dispute.id,
        payment_intent: paymentId,
        status: dispute.status ?? undefined,
        reason: dispute.reason ?? undefined,
        amount: whopMoneyToMinor(dispute.amount) ?? undefined,
      },
    },
  };
}

function mapIssuerAlert(envelope: WhopEnvelope): WhopMapResult {
  const parsed = whopDisputeAlertSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "dispute alert payload unreadable" };
  }
  const {
    id,
    payment_id: paymentId,
    reason,
    type,
    auto_refunded,
  } = parsed.data;
  return {
    kind: "event",
    event: {
      id: `whop_alert_${id}`,
      type: WHOP_ISSUER_ALERT_EVENT,
      data: {
        id,
        payment_intent: paymentId,
        reason: reason ?? undefined,
        issuerAlert: {
          type: type ?? null,
          autoRefunded: auto_refunded ?? null,
        },
      },
    },
  };
}

/**
 * The step before a chargeback: like an inquiry, nobody returns the money
 * until we refund (which also closes the case) or Whop decides after 7 days.
 */
function mapResolutionCase(envelope: WhopEnvelope): WhopMapResult {
  const parsed = whopResolutionCaseSchema.safeParse(envelope.data);
  if (!parsed.success) {
    return { kind: "unexpected", reason: "resolution case payload unreadable" };
  }
  const { id, payment, reason, outcome, refund } = parsed.data;
  const refunded = refund === "merchant" || refund === "platform";
  if (outcome && !refunded) {
    return { kind: "ignored", reason: `resolution case already ${outcome}` };
  }
  return {
    kind: "event",
    event: {
      id: `whop_case_${id}`,
      type: WHOP_ISSUER_ALERT_EVENT,
      data: {
        id,
        payment_intent: payment.id,
        reason: reason ?? undefined,
        issuerAlert: { type: "resolution_center_case", autoRefunded: refunded },
      },
    },
  };
}

export function mapWhopWebhook(
  envelope: WhopEnvelope,
  related: WhopRelated,
): WhopMapResult {
  if (envelope.type.startsWith("payment.")) {
    return mapPayment(envelope, related);
  }
  if (envelope.type.startsWith("membership.")) {
    return mapMembership(envelope);
  }
  if (
    envelope.type === "refund.created" ||
    envelope.type === "refund.updated"
  ) {
    return mapRefund(envelope, related);
  }
  if (
    envelope.type === "dispute.created" ||
    envelope.type === "dispute.updated"
  ) {
    return mapDispute(envelope);
  }
  if (envelope.type === "dispute_alert.created") {
    return mapIssuerAlert(envelope);
  }
  if (envelope.type === "resolution_center_case.created") {
    return mapResolutionCase(envelope);
  }
  return { kind: "ignored", reason: `${envelope.type} not handled` };
}
