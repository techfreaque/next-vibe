/**
 * Remember the NOWPayments payment behind a checkout.
 *
 * Checkout rows only know the invoice id (providerSessionId). Our API key
 * can only read GET /v1/payment/{payment_id}, so without the payment id a
 * pending, partial or expired crypto payment can never be checked again.
 * Every VERIFIED IPN (any status) stores it here: the latest payment id in
 * providerPaymentIntentId, every payment of the invoice with its status,
 * pay currency and amounts under metadata.nowpayments.payments.
 * Idempotent: replaying an IPN writes nothing new.
 */

import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { paymentInvoices, paymentTransactions } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import type { WebhookEvent } from "../types";

type JsonValue = (typeof paymentTransactions.$inferSelect)["metadata"];

type RecordedPayment = z.infer<typeof recordedPaymentSchema>;

export interface NowPaymentsPaymentRecord extends RecordedPayment {
  invoiceId: string;
  paymentId: string;
}

export interface NowPaymentsUnderpayment {
  paymentId: string;
  amounts?: PartialPaymentAmounts;
  credits?: number;
  fullCredits?: number;
  subscription?: boolean;
  deferred?: boolean;
  returnedCheckout?: boolean;
}

const partialAmountsSchema = z.object({
  received: z.string(),
  expected: z.string(),
  shortfall: z.string(),
  currency: z.string(),
});
type PartialPaymentAmounts = z.infer<typeof partialAmountsSchema>;

const receiptSchema = z.object({
  credits: z.number().positive(),
  fullCredits: z.number().positive().optional(),
  subscription: z.boolean().optional(),
  deferred: z.boolean().optional(),
  amounts: partialAmountsSchema.optional(),
  mail: z.enum(["pending", "sent", "manual"]),
  claimUntil: z.number().optional(),
  grantTransactionId: z.uuid().optional(),
});
export type PartialCreditReceipt = z.infer<typeof receiptSchema>;

const partialCreditReceiptsSchema = z.object({
  nowpaymentsPartialCredits: z.record(z.string(), receiptSchema),
});

export function readPartialCreditReceipts(
  metadata: JsonValue,
): Record<string, PartialCreditReceipt> {
  const parsed = partialCreditReceiptsSchema.safeParse(metadata);
  return parsed.data?.nowpaymentsPartialCredits ?? {};
}

/** Only this prepaid invoice's later credit slots use the proportional grant. */
export async function readNowPaymentsPeriodCredits(
  userId: string,
  invoiceId: string,
): Promise<number | undefined> {
  const [checkout] = await db
    .select({ metadata: paymentTransactions.metadata })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        eq(paymentTransactions.providerSessionId, invoiceId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
      ),
    )
    .limit(1);
  return Object.values(
    readPartialCreditReceipts(checkout?.metadata ?? null),
  ).find((receipt) => receipt.subscription === true)?.credits;
}

/** Reads the fields buildWebhookEvent put on a verified event. */
export function nowPaymentsRecordFromEvent(
  event: WebhookEvent,
): NowPaymentsPaymentRecord | null {
  const meta = event.data.metadata;
  const invoiceId = meta?.invoiceId;
  const paymentId = meta?.paymentId;
  const status = meta?.paymentStatus;
  if (!invoiceId || !paymentId || !status) {
    return null;
  }
  return {
    invoiceId,
    paymentId,
    status,
    ...(meta.payCurrency ? { payCurrency: meta.payCurrency } : {}),
    ...(meta.payAmount ? { payAmount: meta.payAmount } : {}),
    ...(meta.actuallyPaid ? { actuallyPaid: meta.actuallyPaid } : {}),
  };
}

const recordedPaymentSchema = z.object({
  status: z.string(),
  payCurrency: z.string().optional(),
  payAmount: z.string().optional(),
  actuallyPaid: z.string().optional(),
  partialCreditEligible: z.boolean().optional(),
});

const storedPaymentsSchema = z.object({
  nowpayments: z.object({
    payments: z.record(z.string(), recordedPaymentSchema),
  }),
});

export function readNowPaymentsRecords(
  metadata: JsonValue,
): Record<string, RecordedPayment> {
  const parsed = storedPaymentsSchema.safeParse(metadata);
  return parsed.success ? parsed.data.nowpayments.payments : {};
}

/**
 * Every payment of the invoice ran out and no money arrived. The hosted invoice
 * stays payable: a payment that starts later moves the checkout on again.
 */
export function isNowPaymentsCheckoutLapsed(metadata: JsonValue): boolean {
  const payments = Object.values(readNowPaymentsRecords(metadata));
  return (
    payments.length > 0 &&
    payments.every(
      ({ status, actuallyPaid }) =>
        status === "expired" && !(Number(actuallyPaid) > 0),
    )
  );
}

function coinUnits(value: string): { units: bigint; scale: number } | null {
  const match = /^(\d{1,36})(?:\.(\d{1,36}))?(?:e([+-]?\d{1,2}))?$/iu.exec(
    value,
  );
  if (!match) {
    return null;
  }
  const fraction = match[2] ?? "";
  return {
    units: BigInt(match[1] + fraction),
    scale: fraction.length - Number(match[3] ?? 0),
  };
}

export function partialPaymentAmounts(
  payment: Pick<RecordedPayment, "actuallyPaid" | "payAmount" | "payCurrency">,
): PartialPaymentAmounts | undefined {
  const { actuallyPaid, payAmount, payCurrency } = payment;
  if (!actuallyPaid || !payAmount || !payCurrency) {
    return undefined;
  }
  const received = coinUnits(actuallyPaid);
  const expected = coinUnits(payAmount);
  if (!received || !expected || received.units <= BigInt(0)) {
    return undefined;
  }
  const scale = Math.max(received.scale, expected.scale, 0);
  const missing =
    expected.units * BigInt(`1${"0".repeat(scale - expected.scale)}`) -
    received.units * BigInt(`1${"0".repeat(scale - received.scale)}`);
  if (missing <= BigInt(0)) {
    return undefined;
  }
  const digits = missing.toString().padStart(scale + 1, "0");
  return {
    received: actuallyPaid,
    expected: payAmount,
    currency: payCurrency.toUpperCase(),
    shortfall:
      scale === 0
        ? digits
        : `${digits.slice(0, -scale)}.${digits.slice(-scale)}`,
  };
}

/** Outstanding deposits remain visible even after another checkout succeeds. */
export async function readNowPaymentsUnderpayments(
  userId: string,
  callbackToken?: string,
): Promise<NowPaymentsUnderpayment[]> {
  const callback = z.uuid().safeParse(callbackToken).data;
  const rows = await db
    .select({
      metadata: paymentTransactions.metadata,
      status: paymentTransactions.status,
      returnedCheckout: callback
        ? sql<boolean>`exists (
            select 1 from ${paymentInvoices}
            where ${paymentInvoices.callbackToken} = ${callback}
              and ${paymentInvoices.userId} = ${userId}
              and ${paymentInvoices.providerInvoiceId} = ${paymentTransactions.providerSessionId}
          )`
        : sql<boolean>`false`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        sql`(
          ${paymentTransactions.metadata} ? 'nowpaymentsPartialCredits'
          OR (${paymentTransactions.status} = ${PaymentStatus.PROCESSING}
            AND ${paymentTransactions.metadata} @? '$.nowpayments.payments.* ? (@.status == "partially_paid")')
        )`,
      ),
    )
    .orderBy(desc(paymentTransactions.createdAt));
  return rows.flatMap(({ metadata, status, returnedCheckout }) => {
    const receipts = readPartialCreditReceipts(metadata);
    return Object.entries(readNowPaymentsRecords(metadata)).flatMap(
      ([paymentId, payment]) => {
        if (
          !receipts[paymentId] &&
          (status !== PaymentStatus.PROCESSING ||
            payment.status !== "partially_paid")
        ) {
          return [];
        }
        const receipt = receipts[paymentId];
        return [
          {
            paymentId,
            ...(returnedCheckout && { returnedCheckout: true }),
            ...(receipt && {
              credits: receipt.credits,
              fullCredits: receipt.fullCredits,
              subscription: receipt.subscription,
              deferred: receipt.deferred,
            }),
            amounts: receipt?.amounts ?? partialPaymentAmounts(payment),
          },
        ];
      },
    );
  });
}

/** True when a checkout row was found for the invoice (written or already current). */
export async function recordNowPaymentsPayment(
  record: NowPaymentsPaymentRecord,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({
        id: paymentTransactions.id,
        providerPaymentIntentId: paymentTransactions.providerPaymentIntentId,
        metadata: paymentTransactions.metadata,
      })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
          eq(paymentTransactions.providerSessionId, record.invoiceId),
        ),
      )
      .limit(1)
      .for("no key update");
    if (!row) {
      return false;
    }
    const { paymentId, status, payCurrency, payAmount, actuallyPaid } = record;
    const payments = readNowPaymentsRecords(row.metadata);
    const known = payments[paymentId];
    if (
      (known?.status === "refunded" && status !== "refunded") ||
      (known?.status === "finished" &&
        status !== "finished" &&
        status !== "refunded")
    ) {
      return true;
    }
    // Partials already recorded before rollout are reconciled explicitly with
    // their existing receipts. A new partial on an older invoice is eligible.
    const partialCreditEligible =
      known?.partialCreditEligible ??
      (known?.status === "partially_paid"
        ? false
        : status === "partially_paid"
          ? true
          : undefined);
    const entry: RecordedPayment = {
      status,
      ...(payCurrency ? { payCurrency } : {}),
      ...(payAmount ? { payAmount } : {}),
      ...(actuallyPaid ? { actuallyPaid } : {}),
      ...(partialCreditEligible !== undefined && { partialCreditEligible }),
    };
    const unchanged =
      row.providerPaymentIntentId === paymentId &&
      known !== undefined &&
      JSON.stringify(known) === JSON.stringify(entry);
    if (unchanged) {
      return true;
    }
    const base =
      typeof row.metadata === "object" &&
      row.metadata !== null &&
      !Array.isArray(row.metadata)
        ? row.metadata
        : {};
    await tx
      .update(paymentTransactions)
      .set({
        providerPaymentIntentId: paymentId,
        metadata: {
          ...base,
          nowpayments: { payments: { ...payments, [paymentId]: entry } },
        },
        updatedAt: new Date(),
      })
      .where(eq(paymentTransactions.id, row.id));
    return true;
  });
}
