/**
 * A verified NOWPayments IPN stores its payment id on the checkout row
 * (real DB): any status, idempotent, only the matching NOWPayments invoice.
 */

import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import type { WebhookEvent } from "../types";
import {
  nowPaymentsRecordFromEvent,
  recordNowPaymentsPayment,
} from "./payment-record";

function ipnEvent(
  invoiceId: string,
  paymentId: string,
  status: string,
  extra: Record<string, string> = {},
): WebhookEvent {
  return {
    id: `${paymentId}_${status}`,
    type: "payment_intent.processing",
    data: {
      id: invoiceId,
      metadata: { invoiceId, paymentId, paymentStatus: status, ...extra },
    },
  };
}

describe("NOWPayments payment id persistence", () => {
  let userId = "";
  const ids: string[] = [];
  const run = crypto.randomUUID();
  const invoice = `inv_${run}`;
  const stripeSession = `inv_stripe_${run}`;

  beforeAll(async () => {
    await pgliteReady;
    const created = await createTestUser(`np-record-${run}@example.test`);
    if (!created.success) {
      throw new Error("test user setup failed");
    }
    userId = created.data.user.id;
    for (const [provider, session] of [
      [PaymentProvider.NOWPAYMENTS, invoice],
      [PaymentProvider.STRIPE, stripeSession],
    ] as const) {
      const [row] = await db
        .insert(paymentTransactions)
        .values({
          userId,
          providerSessionId: session,
          amount: "8.00",
          currency: "USD",
          provider,
          mode: CheckoutMode.PAYMENT,
          status: PaymentStatus.PENDING,
          metadata: { keep: "me" },
        })
        .returning({ id: paymentTransactions.id });
      ids.push(row.id);
    }
  });

  afterAll(async () => {
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.id, ids));
    await deleteTestUser(userId);
  });

  it("reads nothing from events without invoice, payment or status", () => {
    expect(
      nowPaymentsRecordFromEvent({
        id: "x",
        type: "t",
        data: { id: "7", metadata: { paymentId: "7" } },
      }),
    ).toBeNull();
  });

  it("stores payment id, status and amounts, keeps other metadata, and is idempotent", async () => {
    const record = nowPaymentsRecordFromEvent(
      ipnEvent(invoice, "5551", "partially_paid", {
        payCurrency: "btc",
        actuallyPaid: "0.0004",
      }),
    );
    if (!record) {
      throw new Error("record expected");
    }
    expect(await recordNowPaymentsPayment(record)).toBe(true);
    const read = async (): Promise<typeof paymentTransactions.$inferSelect> =>
      (
        await db
          .select()
          .from(paymentTransactions)
          .where(eq(paymentTransactions.id, ids[0]))
      )[0];
    const first = await read();
    expect(first.providerPaymentIntentId).toBe("5551");
    expect(first.status).toBe(PaymentStatus.PENDING);
    expect(first.metadata).toEqual({
      keep: "me",
      nowpayments: {
        payments: {
          "5551": {
            status: "partially_paid",
            payCurrency: "btc",
            actuallyPaid: "0.0004",
          },
        },
      },
    });

    expect(await recordNowPaymentsPayment(record)).toBe(true);
    expect((await read()).updatedAt.getTime()).toBe(first.updatedAt.getTime());

    // a second payment on the same invoice keeps both, newest id wins
    const next = nowPaymentsRecordFromEvent(ipnEvent(invoice, "5552", "expired"));
    if (!next) {
      throw new Error("record expected");
    }
    await recordNowPaymentsPayment(next);
    const after = await read();
    expect(after.providerPaymentIntentId).toBe("5552");
    expect(Object.keys(JSON.parse(JSON.stringify(after.metadata)).nowpayments.payments)).toEqual(["5551", "5552"]);
  });

  it("ignores unknown invoices and other providers' rows", async () => {
    expect(
      await recordNowPaymentsPayment({
        invoiceId: "inv_missing",
        paymentId: "1",
        status: "failed",
      }),
    ).toBe(false);
    expect(
      await recordNowPaymentsPayment({
        invoiceId: stripeSession,
        paymentId: "2",
        status: "finished",
      }),
    ).toBe(false);
    const [stripeRow] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, ids[1]));
    expect(stripeRow.providerPaymentIntentId).toBeNull();
  });
});
