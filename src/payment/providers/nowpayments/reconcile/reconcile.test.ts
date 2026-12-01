/**
 * Reconcile re-reads unsettled NOWPayments checkouts by stored payment id
 * (mocked API) and runs them through the shared webhook handlers (real DB).
 */

import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { paymentTransactions } from "../../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../../enum";
import { scopedTranslation } from "./i18n";
import { NowPaymentsReconcileRepository } from "./repository";

const logger = createEndpointLogger(false, "en-US");
const { t } = scopedTranslation.scopedT("en-US");

describe("NOWPayments reconcile", () => {
  let userId = "";
  const ids: Record<string, string> = {};
  const run = crypto.randomUUID();
  const realFetch = globalThis.fetch;
  // unique per run: a shared dev DB may hold other open NOWPayments rows
  const failingPaymentId = String(8_000_000 + Math.floor(Math.random() * 1_000_000));

  beforeAll(async () => {
    await pgliteReady;
    const created = await createTestUser(`np-reconcile-${run}@example.test`);
    if (!created.success) {
      throw new Error("test user setup failed");
    }
    userId = created.data.user.id;
    const rows = [
      ["failing", `inv_fail_${run}`, failingPaymentId, PaymentStatus.PENDING],
      ["noPaymentId", `inv_none_${run}`, null, PaymentStatus.PENDING],
      ["paid", `inv_paid_${run}`, "7003", PaymentStatus.SUCCEEDED],
    ] as const;
    for (const [key, session, paymentId, status] of rows) {
      const [row] = await db
        .insert(paymentTransactions)
        .values({
          userId,
          providerSessionId: session,
          providerPaymentIntentId: paymentId,
          amount: "8.00",
          currency: "USD",
          provider: PaymentProvider.NOWPAYMENTS,
          mode: CheckoutMode.PAYMENT,
          status,
        })
        .returning({ id: paymentTransactions.id });
      ids[key] = row.id;
    }
  });

  afterAll(async () => {
    globalThis.fetch = realFetch;
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.id, Object.values(ids)));
    await deleteTestUser(userId);
  });

  it("dry run only counts rows that have a payment id and are unsettled", async () => {
    const result = await NowPaymentsReconcileRepository.reconcile(
      { lookbackDays: 1, limit: 200, dryRun: true },
      logger,
      "en-US",
      t,
    );
    expect(result.success && result.data.dryRunApplied).toBe(true);
    // other unsettled rows may exist in a shared dev DB: ours is counted
    expect(result.success && result.data.checkedCount).toBeGreaterThanOrEqual(1);
  });

  it("marks a payment NOWPayments reports as failed, through the IPN path", async () => {
    globalThis.fetch = (async (input: string | URL | Request) =>
      String(input instanceof Request ? input.url : input).endsWith(`/${failingPaymentId}`)
        ? Response.json({
        payment_id: Number(failingPaymentId),
        invoice_id: `inv_fail_${run}`,
        payment_status: "failed",
        order_id: `${userId}_order`,
        price_currency: "usd",
        price_amount: 8,
      })
        : new Response("not found", { status: 404 })) as typeof fetch;
    const result = await NowPaymentsReconcileRepository.reconcile(
      { lookbackDays: 1, limit: 200, dryRun: false },
      logger,
      "en-US",
      t,
    );
    expect(result.success).toBe(true);
    const [row] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, ids.failing));
    expect(row.status).toBe(PaymentStatus.FAILED);
    const [untouched] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, ids.paid));
    expect(untouched.status).toBe(PaymentStatus.SUCCEEDED);
  });
});
