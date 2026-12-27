/**
 * Reconcile re-reads unsettled NOWPayments checkouts by stored payment id
 * (mocked API) and runs them through the shared webhook handlers (isolated DB).
 */

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { eq, sql } from "drizzle-orm";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditPaymentGrants } from "@/credits/db";
import { CreditGrantReason } from "@/credits/enum";

import { paymentTransactions, paymentWebhooks } from "../../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../../enum";
import { createNowPaymentsTestDatabase } from "../test-database";
import { scopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, "en-US");
const { t } = scopedTranslation.scopedT("en-US");
const database = createNowPaymentsTestDatabase();
const { db } = database;
void mock.module("next-vibe/database", () => ({ db }));
void mock.module("../../stripe/admin", () => ({ stripeAdminTools: {} }));
void mock.module("../../stripe/repository", () => ({
  STRIPE_EARLY_FRAUD_WARNING_EVENT: "radar.early_fraud_warning.created",
  StripeProvider: class {},
}));
void mock.module("../../../accounting/env", () => ({
  paymentAccountingEnv: { PAYMENT_ACCOUNTING_WEBHOOK_CAPTURE: "false" },
}));

describe("NOWPayments reconcile", () => {
  const userId = crypto.randomUUID();
  const failingPaymentId = "7001";
  const failingInvoiceId = "8001";
  const paidInvoiceId = "8003";

  beforeAll(async () => {
    await database.setup();
    const rows = [
      [failingInvoiceId, failingPaymentId, PaymentStatus.PENDING],
      ["8002", null, PaymentStatus.PENDING],
      [paidInvoiceId, "7003", PaymentStatus.SUCCEEDED],
    ] as const;
    await db.insert(paymentTransactions).values(
      rows.map<typeof paymentTransactions.$inferInsert>(
        ([session, paymentId, status]) => ({
          userId,
          providerSessionId: session,
          providerPaymentIntentId: paymentId,
          amount: "8.00",
          currency: "USD",
          provider: PaymentProvider.NOWPAYMENTS,
          mode: CheckoutMode.PAYMENT,
          status,
        }),
      ),
    );
  });

  afterAll(database.close);

  it("dry run only counts rows that have a payment id and are unsettled", async () => {
    const { NowPaymentsReconcileRepository } = await import("./repository");
    const result = await NowPaymentsReconcileRepository.reconcile(
      { lookbackDays: 1, limit: 10, dryRun: true },
      logger,
      "en-US",
      t,
    );
    expect(result.success && result.data.dryRunApplied).toBe(true);
    expect(result.success && result.data.checkedCount).toBe(1);
  });

  it("cancels the upstream lookup when the reconciliation deadline expires", async () => {
    const { NowPaymentsReconcileRepository } = await import("./repository");
    const controller = new AbortController();
    const fetchMock = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async () => {
          controller.abort();
          return Promise.reject(new DOMException("Aborted", "AbortError"));
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
    try {
      const result = await NowPaymentsReconcileRepository.reconcile(
        { lookbackDays: 1, limit: 10, dryRun: false },
        logger,
        "en-US",
        t,
        new Date(),
        controller.signal,
      );
      expect(result.success).toBe(false);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
      const [row] = await db
        .select({ status: paymentTransactions.status })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerSessionId, failingInvoiceId));
      expect(row?.status).toBe(PaymentStatus.PENDING);
      expect(await db.select().from(paymentWebhooks)).toHaveLength(0);
    } finally {
      fetchMock.mockRestore();
    }
  });

  it("marks a payment NOWPayments reports as failed, through the IPN path", async () => {
    const { NowPaymentsReconcileRepository } = await import("./repository");
    const fetchMock = spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        payment_id: failingPaymentId,
        invoice_id: failingInvoiceId,
        payment_status: "failed",
        order_id: `${userId}_order`,
        price_currency: "usd",
        price_amount: 8,
      }),
    );
    try {
      const result = await NowPaymentsReconcileRepository.reconcile(
        { lookbackDays: 1, limit: 10, dryRun: false },
        logger,
        "en-US",
        t,
      );
      expect(result).toMatchObject({
        success: true,
        data: { checkedCount: 1, updatedCount: 1, failedCount: 0 },
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0]?.[0]).toEndWith(
        `/payment/${failingPaymentId}`,
      );
    } finally {
      fetchMock.mockRestore();
    }
    const [row] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.providerSessionId, failingInvoiceId));
    expect(row.status).toBe(PaymentStatus.FAILED);
    const [untouched] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.providerSessionId, paidInvoiceId));
    expect(untouched.status).toBe(PaymentStatus.SUCCEEDED);
    const [webhook] = await db.select().from(paymentWebhooks);
    expect(webhook).toMatchObject({
      providerEventId: `${failingPaymentId}_failed`,
      processed: true,
    });
  });

  it("links a legacy credit receipt without granting credits or queuing mail", async () => {
    const { registerManualPartialCredits } = await import("../partial-credit");
    const { readPartialCreditReceipts } = await import("../payment-record");
    const receiptId = crypto.randomUUID();
    const paymentId = "7004";
    const [checkout] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        provider: PaymentProvider.NOWPAYMENTS,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.PROCESSING,
        providerSessionId: "8004",
        providerPaymentIntentId: paymentId,
        amount: "8.00",
        currency: "USD",
        metadata: {
          nowpayments: {
            payments: { [paymentId]: { status: "partially_paid" } },
          },
        },
      })
      .returning({ id: paymentTransactions.id });
    await db.execute(sql`
      INSERT INTO credit_grant_audit (transaction_id, target_user_id, grant_reason, amount)
      VALUES (${receiptId}, ${userId}, ${CreditGrantReason.COMPENSATION}, 321)
    `);
    const request = `${paymentId}:${receiptId}`;
    expect(await registerManualPartialCredits(request)).toBe(true);
    expect(await registerManualPartialCredits(request)).toBe(true);
    expect(
      await db
        .select({
          payment: creditPaymentGrants.paymentTransactionId,
          credits: creditPaymentGrants.credits,
        })
        .from(creditPaymentGrants),
    ).toEqual([{ payment: checkout.id, credits: 321 }]);
    const [after] = await db
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, checkout.id));
    expect(readPartialCreditReceipts(after.metadata)).toEqual({
      [paymentId]: {
        credits: 321,
        mail: "manual",
        grantTransactionId: receiptId,
      },
    });
  });
});
