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
import { eq, inArray, sql } from "drizzle-orm";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditPaymentGrants } from "@/credits/db";
import { CreditGrantReason } from "@/credits/enum";

import { paymentTransactions, paymentWebhooks } from "../../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../../enum";
import { paymentEnv } from "../../../env";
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

  it("stops after two unanswered payments and leaves the rest to the next run", async () => {
    const { NowPaymentsReconcileRepository } = await import("./repository");
    const sessions = ["8101", "8102", "8103", "8104"];
    await db.insert(paymentTransactions).values(
      sessions.map<typeof paymentTransactions.$inferInsert>((session) => ({
        userId,
        providerSessionId: session,
        providerPaymentIntentId: `7${session}`,
        amount: "8.00",
        currency: "USD",
        provider: PaymentProvider.NOWPAYMENTS,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.EXPIRED,
      })),
    );
    const fetchMock = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        () => Promise.resolve(new Response("Bad gateway", { status: 502 })),
        { preconnect: globalThis.fetch.preconnect },
      ),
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
        data: { checkedCount: 5, updatedCount: 0, failedCount: 2 },
      });
      const read = fetchMock.mock.calls.map(([url]) => String(url));
      expect(read).toHaveLength(6);
      expect(new Set(read).size).toBe(2);
    } finally {
      fetchMock.mockRestore();
      await db
        .delete(paymentTransactions)
        .where(inArray(paymentTransactions.providerSessionId, sessions));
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

  it("settles a partial payment credited by hand and books it with every other sale the books miss", async () => {
    const { NowPaymentsReconcileRepository } = await import("./repository");
    const { PaymentAccountingCaptureRepository } =
      await import("../../../accounting/capture-retry/repository");
    const { SalesAccountingRepository } =
      await import("../../../accounting/repository");
    const { paymentAccountingEvidence, paymentAccountingPostings } =
      await import("../../../accounting/db");
    const { paymentInvoices } = await import("../../../db");
    await db.delete(paymentTransactions);
    const partial = {
      status: "partially_paid",
      payAmount: "0.0002",
      payCurrency: "btc",
      actuallyPaid: "0.00018",
    };
    const checkout = (
      session: string,
      paymentId: string,
      status: (typeof paymentTransactions.$inferInsert)["status"],
      metadata: (typeof paymentTransactions.$inferInsert)["metadata"] = null,
    ): typeof paymentTransactions.$inferInsert => ({
      userId,
      provider: PaymentProvider.NOWPAYMENTS,
      mode: CheckoutMode.PAYMENT,
      status,
      providerSessionId: session,
      providerPaymentIntentId: paymentId,
      amount: "8.00",
      currency: "USD",
      // Older than any lookback: a missed sale never ages out.
      createdAt: new Date("2026-01-05T00:00:00.000Z"),
      metadata,
    });
    const rows = await db
      .insert(paymentTransactions)
      .values([
        checkout("8101", "7101", PaymentStatus.PROCESSING, {
          nowpayments: { payments: { "7101": partial } },
          nowpaymentsPartialCredits: {
            "7101": {
              credits: 720,
              mail: "manual",
              amounts: {
                received: "0.00018",
                expected: "0.0002",
                shortfall: "0.00002",
                currency: "BTC",
              },
            },
          },
        }),
        // Not credited yet: stays open and out of the books.
        checkout("8102", "7102", PaymentStatus.PROCESSING, {
          nowpayments: { payments: { "7102": partial } },
        }),
        checkout("8103", "7103", PaymentStatus.SUCCEEDED),
        checkout("8104", "7104", PaymentStatus.SUCCEEDED),
      ])
      .returning({
        id: paymentTransactions.id,
        session: paymentTransactions.providerSessionId,
      });
    const idOf = (session: string): string =>
      rows.find((row) => row.session === session)?.id ?? "";
    await db.insert(paymentInvoices).values(
      ["8101", "8103"].map<typeof paymentInvoices.$inferInsert>((providerInvoiceId) => ({
        userId,
        providerInvoiceId,
        amount: "8.00",
        currency: "USD",
        metadata: { productId: "offer-fixture", type: "credit_pack" },
      })),
    );
    const posting = (
      transactionId: string,
      externalId: string,
      grossMinor: number,
    ): typeof paymentAccountingPostings.$inferInsert => ({
      companyId: crypto.randomUUID(),
      mappingId: crypto.randomUUID(),
      journalEntryId: crypto.randomUUID(),
      transactionId,
      provider: PaymentProvider.NOWPAYMENTS,
      merchantId: "merchant",
      sourceKind: "sale",
      externalId,
      currency: "USD",
      grossMinor,
      netMinor: grossMinor,
      taxMinor: 0,
      sourceDate: new Date(),
      evidenceDigest: externalId,
    });
    await db
      .insert(paymentAccountingPostings)
      .values(posting(idOf("8104"), "7104", 800));
    await db.insert(paymentWebhooks).values({
      providerEventId: "7101_partially_paid",
      eventType: "payment_intent.processing",
      processed: true,
      data: {},
      createdAt: new Date("2026-01-05T10:00:00.000Z"),
    });

    // Names the merchant in the evidence. Nothing here is signed with it.
    const secret = paymentEnv.NOWPAYMENTS_IPN_SECRET;
    paymentEnv.NOWPAYMENTS_IPN_SECRET = "test-ipn-secret";
    const enabled = spyOn(
      PaymentAccountingCaptureRepository,
      "captureEnabled",
    ).mockResolvedValue(true);
    const post = spyOn(
      SalesAccountingRepository,
      "postConfigured",
    ).mockImplementation(async (evidenceId) => {
      const [evidence] = await db
        .select()
        .from(paymentAccountingEvidence)
        .where(eq(paymentAccountingEvidence.id, evidenceId));
      await db
        .insert(paymentAccountingPostings)
        .values(
          posting(
            idOf(evidence?.checkoutId ?? ""),
            evidence?.externalId ?? "",
            evidence?.grossMinor ?? 0,
          ),
        );
      return {
        status: "posted",
        invoiceId: null,
        journalEntryId: crypto.randomUUID(),
        receiptEntryId: null,
      };
    });
    const fetchMock = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async (url: string | URL | Request) => {
          const paid = String(url).endsWith("/payment/7101");
          return Response.json({
            payment_id: paid ? 7101 : 7103,
            invoice_id: paid ? 8101 : 8103,
            payment_status: paid ? "partially_paid" : "finished",
            order_id: `${userId}_order`,
            price_currency: "usd",
            price_amount: 8,
            pay_currency: "btc",
            pay_amount: 0.0002,
            actually_paid: paid ? 0.00018 : 0.0002,
            outcome_currency: "sol",
            outcome_amount: 0.05,
            updated_at: "2026-01-06T10:00:00.000Z",
          });
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
    const reconcile = (): ReturnType<
      typeof NowPaymentsReconcileRepository.reconcile
    > =>
      NowPaymentsReconcileRepository.reconcile(
        { lookbackDays: 1, limit: 10, dryRun: false },
        logger,
        "en-US",
        t,
      );
    try {
      expect(await reconcile()).toMatchObject({
        success: true,
        data: { checkedCount: 2, updatedCount: 2, failedCount: 0 },
      });
      const evidence = await db
        .select()
        .from(paymentAccountingEvidence)
        .orderBy(paymentAccountingEvidence.externalId);
      expect(evidence).toMatchObject([
        {
          externalId: "7101",
          grossMinor: 720,
          currency: "USD",
          sourceDate: new Date("2026-01-05T10:00:00.000Z"),
        },
        {
          externalId: "7103",
          grossMinor: 800,
          currency: "USD",
          sourceDate: new Date("2026-01-06T10:00:00.000Z"),
        },
      ]);
      const settled = await db
        .select({
          session: paymentTransactions.providerSessionId,
          status: paymentTransactions.status,
          amount: paymentTransactions.amount,
        })
        .from(paymentTransactions)
        .orderBy(paymentTransactions.providerSessionId);
      expect(settled.slice(0, 2)).toEqual([
        { session: "8101", status: PaymentStatus.SUCCEEDED, amount: "7.20" },
        { session: "8102", status: PaymentStatus.PROCESSING, amount: "8.00" },
      ]);
      // The second run finds nothing left to book.
      expect(await reconcile()).toMatchObject({
        success: true,
        data: { checkedCount: 0, updatedCount: 0, failedCount: 0 },
      });
      expect(post).toHaveBeenCalledTimes(2);
    } finally {
      fetchMock.mockRestore();
      post.mockRestore();
      enabled.mockRestore();
      paymentEnv.NOWPAYMENTS_IPN_SECRET = secret;
    }
  });
});
