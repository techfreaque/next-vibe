import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  paymentInvoices,
  paymentTransactions,
  paymentWebhooks,
} from "../../db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
} from "../../enum";
import type { WebhookEvent } from "../types";
import { createNowPaymentsTestDatabase } from "./test-database";

const database = createNowPaymentsTestDatabase();
const { db } = database;
const logger = createEndpointLogger(false, "en-US");
const adminId = crypto.randomUUID();

void mock.module("next-vibe/database", () => ({ db }));
void mock.module("../stripe/admin", () => ({ stripeAdminTools: {} }));
void mock.module("../stripe/repository", () => ({
  STRIPE_EARLY_FRAUD_WARNING_EVENT: "radar.early_fraud_warning.created",
  StripeProvider: class {},
}));
void mock.module("../../accounting/env", () => ({
  paymentAccountingEnv: { PAYMENT_ACCOUNTING_WEBHOOK_CAPTURE: "false" },
}));
void mock.module("@/credits/repository", () => ({
  CreditRepository: { handleCreditPackPurchase: mock() },
}));

beforeAll(database.setup);
afterAll(database.close);

async function checkout(
  banned = false,
  provider: typeof paymentTransactions.$inferInsert.provider = PaymentProvider.NOWPAYMENTS,
) {
  const userId = crypto.randomUUID();
  const invoiceId = crypto.randomUUID();
  await db.execute(
    sql`INSERT INTO users (id, is_banned) VALUES (${userId}, ${banned})`,
  );
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      userId,
      providerSessionId: invoiceId,
      amount: "20",
      currency: "USD",
      provider,
      status: PaymentStatus.PENDING,
      mode: CheckoutMode.PAYMENT,
    })
    .returning();
  return { row, userId, invoiceId };
}

function event(
  invoiceId: string,
  userId: string,
  status: string,
  type: string,
): WebhookEvent {
  return {
    id: `${invoiceId}-${status}`,
    type,
    data: {
      id: invoiceId,
      customer: userId,
      metadata: {
        type: "credit_pack",
        userId,
        invoiceId,
        paymentId: `${invoiceId}-payment`,
        paymentStatus: status,
        ...(status === "partially_paid" ? { actuallyPaid: "0.02" } : {}),
      },
    },
  };
}

it("closes a pending crypto invoice in the app and makes retries idempotent", async () => {
  const { cancelPendingNowPaymentsInvoice } = await import("./checkout-policy");
  const { row, userId, invoiceId } = await checkout();
  await db.insert(paymentInvoices).values({
    userId,
    providerInvoiceId: invoiceId,
    amount: "20",
    currency: "USD",
    status: InvoiceStatus.DRAFT,
  });
  const result = await cancelPendingNowPaymentsInvoice(row.id, adminId);
  expect(result).toEqual({ userId });
  expect(await cancelPendingNowPaymentsInvoice(row.id, adminId)).toEqual(
    result,
  );
  const [closed] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.id, row.id));
  const [invoice] = await db
    .select()
    .from(paymentInvoices)
    .where(eq(paymentInvoices.providerInvoiceId, invoiceId));
  expect(closed).toMatchObject({
    status: PaymentStatus.EXPIRED,
    metadata: { nowpaymentsCancelledBy: adminId },
  });
  expect(invoice?.status).toBe(InvoiceStatus.VOID);
  const card = await checkout(false, PaymentProvider.STRIPE);
  expect(
    await cancelPendingNowPaymentsInvoice(card.row.id, adminId),
  ).toBeNull();
});

it("lets settlement claim a pending payment before admin cancellation", async () => {
  const { cancelPendingNowPaymentsInvoice, withholdNowPaymentsEvent } =
    await import("./checkout-policy");
  const { row, invoiceId, userId } = await checkout();
  expect(
    await withholdNowPaymentsEvent(
      event(invoiceId, userId, "partially_paid", "payment_intent.processing"),
      logger,
    ),
  ).toBe(false);
  expect(await cancelPendingNowPaymentsInvoice(row.id, adminId)).toBeNull();
  const [processing] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.id, row.id));
  expect(processing?.status).toBe(PaymentStatus.PROCESSING);
});

it.each([false, true])(
  "withholds late payments on a closed invoice or banned account (%s)",
  async (banned) => {
    const { cancelPendingNowPaymentsInvoice, NOWPAYMENTS_REFUND_REVIEW_CODE } =
      await import("./checkout-policy");
    const { PaymentRepository } = await import("../../repository");
    const { CreditRepository } = await import("@/credits/repository");
    const { row, userId, invoiceId } = await checkout(banned);
    if (!banned) {
      expect(await cancelPendingNowPaymentsInvoice(row.id, adminId)).toEqual({
        userId,
      });
    } else {
      // Older checkouts expired directly during the incident have no cancellation marker.
      await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.EXPIRED })
        .where(eq(paymentTransactions.id, row.id));
    }
    const late = event(
      invoiceId,
      userId,
      "finished",
      "checkout.session.completed",
    );
    const call = () =>
      PaymentRepository.processVerifiedEvent(
        late,
        "{}",
        "en-US",
        logger,
        PaymentProvider.NOWPAYMENTS,
      );
    expect((await call()).success).toBe(true);
    expect((await call()).success).toBe(true);
    expect(CreditRepository.handleCreditPackPurchase).not.toHaveBeenCalled();
    const [rejected] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, row.id));
    expect(rejected).toMatchObject({
      status: PaymentStatus.EXPIRED,
      providerPaymentIntentId: late.data.metadata?.paymentId,
      failureCode: NOWPAYMENTS_REFUND_REVIEW_CODE,
      failureMessage: expect.stringContaining("Review the deposit"),
    });
    const [ipn] = await db
      .select()
      .from(paymentWebhooks)
      .where(eq(paymentWebhooks.providerEventId, late.id));
    expect(ipn?.processed).toBe(true);
    const refund = event(invoiceId, userId, "refunded", "charge.refunded");
    expect(
      (
        await PaymentRepository.processVerifiedEvent(
          refund,
          "{}",
          "en-US",
          logger,
          PaymentProvider.NOWPAYMENTS,
        )
      ).success,
    ).toBe(true);
    const [refunded] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, row.id));
    expect(refunded).toMatchObject({
      status: PaymentStatus.REFUNDED,
      failureCode: null,
    });
  },
);
