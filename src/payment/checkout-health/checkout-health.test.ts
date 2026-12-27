/**
 * Checkout health against the real DB: renewals are ignored, unpaid
 * checkouts in the window raise the alert (dry run: nothing mailed or stored).
 * Runs at a far-future `now` so only this test's rows fall in the window.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { paymentTransactions, paymentWebhooks } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { scopedTranslation } from "./i18n";
import { PaymentCheckoutHealthRepository } from "./repository";

const logger = createEndpointLogger(false, "en-US");
const { t } = scopedTranslation.scopedT("en-US");
const HOUR = 60 * 60 * 1000;
const now = new Date("2099-06-01T12:00:00.000Z");
const at = (hoursAgo: number): Date => new Date(now.getTime() - hoursAgo * HOUR);

describe("checkout health", () => {
  let userId = "";
  const ids: string[] = [];

  beforeAll(async () => {
    await pgliteReady;
    const created = await createTestUser(
      `checkout-health-${crypto.randomUUID()}@example.test`,
    );
    if (!created.success) {
      throw new Error("test user setup failed");
    }
    userId = created.data.user.id;
    const rows: {
      key: string;
      status: typeof PaymentStatus.PENDING | typeof PaymentStatus.SUCCEEDED;
      createdAt: Date;
      updatedAt: Date;
      renewal?: boolean;
    }[] = [
      ...Array.from({ length: 42 }, (_, index) => {
        const createdAt = at((Math.floor(index / 6) + 2) * 24 + 2 + index % 6);
        return {
          key: `baseline${String(index)}`,
          status: PaymentStatus.SUCCEEDED,
          createdAt,
          updatedAt: new Date(createdAt.getTime() + 5 * 60_000),
        };
      }),
      ...[1, 2, 3, 4, 5, 6].map((n) => ({
        key: `open${String(n)}`,
        status: PaymentStatus.PENDING,
        createdAt: at(n),
        updatedAt: at(n),
      })),
      {
        key: "paid-long-ago",
        status: PaymentStatus.SUCCEEDED,
        createdAt: at(31),
        updatedAt: at(30),
      },
      {
        key: "renewal",
        status: PaymentStatus.SUCCEEDED,
        createdAt: at(1),
        updatedAt: at(1),
        renewal: true,
      },
    ];
    for (const row of rows) {
      const [inserted] = await db
        .insert(paymentTransactions)
        .values({
        // Open checkouts come from six different guests: the stall rule
        // counts buyers, so one user retrying six times would stay quiet.
        userId: row.key.startsWith("open") || row.key.startsWith("baseline") ? null : userId,
        providerSessionId: `ch_health_${row.key}_${crypto.randomUUID()}`,
        amount: "8.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        status: row.status,
        metadata: row.renewal ? { type: "subscription_renewal" } : null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
        .returning({ id: paymentTransactions.id });
      ids.push(inserted.id);
    }
  });

  afterAll(async () => {
    // Account deletion keeps payment rows (user_id set null): remove the
    // far-future rows so they never count as "last paid" on this instance.
    if (ids.length > 0) {
      await db
        .delete(paymentTransactions)
        .where(inArray(paymentTransactions.id, ids));
    }
    if (userId) {
      await deleteTestUser(userId);
    }
  });

  it("raises the stall alert for 6 unpaid checkouts and ignores the renewal", async () => {
    const result = await PaymentCheckoutHealthRepository.check(
      { dryRun: true },
      logger,
      "en-US",
      t,
      now,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(result.success && result.data).toEqual({
      checkoutsStarted: 6,
      checkoutsPaid: 0,
      hoursSinceLastPaid: 30,
      alertDelivery: "dry-run",
    });
  });

  it("separates providers and excludes failed attempts and immature openings from the streak", async () => {
    const [crypto, attempt, fresh] = await db
      .insert(paymentTransactions)
      .values([
        {
          providerSessionId: `health_crypto_${globalThis.crypto.randomUUID()}`,
          provider: PaymentProvider.NOWPAYMENTS,
          status: PaymentStatus.SUCCEEDED,
          createdAt: at(1),
          updatedAt: at(0.9),
        },
        {
          providerSessionId: `pay_health_${globalThis.crypto.randomUUID()}`,
          provider: PaymentProvider.WHOP,
          status: PaymentStatus.FAILED,
          metadata: { checkoutSessionId: "unrelated" },
          createdAt: at(1),
          updatedAt: at(1),
        },
        {
          providerSessionId: `health_fresh_${globalThis.crypto.randomUUID()}`,
          provider: PaymentProvider.WHOP,
          status: PaymentStatus.PENDING,
          createdAt: at(0.1),
          updatedAt: at(0.1),
        },
      ].map((payment): typeof paymentTransactions.$inferInsert => ({
        ...payment,
        mode: CheckoutMode.PAYMENT,
        amount: "8.00",
        currency: "USD",
      })))
      .returning({ id: paymentTransactions.id });
    try {
      const result = await PaymentCheckoutHealthRepository.check(
        { dryRun: true },
        logger,
        "en-US",
        t,
        now,
      );
      expect(result.success && result.data).toEqual({
        checkoutsStarted: 8,
        checkoutsPaid: 1,
        hoursSinceLastPaid: 0.9,
        alertDelivery: "dry-run",
      });
      const immatureOnly = await PaymentCheckoutHealthRepository.check(
        { dryRun: true },
        logger,
        "en-US",
        t,
        at(-11.89),
      );
      expect(immatureOnly.success && immatureOnly.data.alertDelivery).toBe("none");
    } finally {
      await db
        .delete(paymentTransactions)
        .where(inArray(paymentTransactions.id, [crypto.id, attempt.id, fresh.id]));
    }
  });

  it("uses the signed Whop payment time even when the ledger was updated later", async () => {
    const paymentId = `pay_health_${crypto.randomUUID()}`;
    const receiptId = `whop_payment_${paymentId}`;
    const [paid] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_health_${crypto.randomUUID()}`,
        providerPaymentIntentId: paymentId,
        provider: PaymentProvider.WHOP,
        status: PaymentStatus.SUCCEEDED,
        mode: CheckoutMode.PAYMENT,
        amount: "8.00",
        currency: "EUR",
        createdAt: at(8.1),
        updatedAt: at(0.1),
      })
      .returning({ id: paymentTransactions.id });
    try {
      await db.insert(paymentWebhooks).values({
        providerEventId: receiptId,
        eventType: "checkout.session.completed",
        processed: true,
        data: JSON.stringify({ data: { paid_at: at(8).toISOString() } }),
      });
      const result = await PaymentCheckoutHealthRepository.check(
        { dryRun: true },
        logger,
        "en-US",
        t,
        now,
      );
      expect(result.success && result.data).toEqual({
        checkoutsStarted: 7,
        checkoutsPaid: 1,
        hoursSinceLastPaid: 8,
        alertDelivery: "dry-run",
      });
    } finally {
      await db
        .delete(paymentWebhooks)
        .where(eq(paymentWebhooks.providerEventId, receiptId));
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, paid.id));
    }
  });

  it("stays quiet while a checkout in the window is paid", async () => {
    const result = await PaymentCheckoutHealthRepository.check(
      { dryRun: true },
      logger,
      "en-US",
      t,
      at(29.5),
    );
    expect(result.success && result.data).toEqual({
      checkoutsStarted: 1,
      checkoutsPaid: 1,
      hoursSinceLastPaid: 0.5,
      alertDelivery: "none",
    });
  });

  it("stays quiet after 24 h without any opened checkouts", async () => {
    const result = await PaymentCheckoutHealthRepository.check(
      { dryRun: true },
      logger,
      "en-US",
      t,
      at(-31),
    );
    expect(result.success && result.data.alertDelivery).toBe("none");
    expect(result.success && result.data.checkoutsStarted).toBe(0);
  });

  it("counts a refunded checkout as paid and considers openings after it", async () => {
    const [refunded] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_health_refunded_in_window_${crypto.randomUUID()}`,
        amount: "18.47",
        currency: "EUR",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        status: PaymentStatus.REFUNDED,
        createdAt: at(2.5),
        updatedAt: at(1.5),
      })
      .returning({ id: paymentTransactions.id });
    ids.push(refunded.id);
    try {
      const result = await PaymentCheckoutHealthRepository.check(
        { dryRun: true },
        logger,
        "en-US",
        t,
        now,
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
      expect(result.success && result.data).toEqual({
        checkoutsStarted: 7,
        checkoutsPaid: 1,
        hoursSinceLastPaid: 2.5,
        alertDelivery: "none",
      });
    } finally {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, refunded.id));
    }
  });

  it("does not let a refund of an older checkout mask a current stall", async () => {
    const [oldRefunded] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_health_refunded_old_${crypto.randomUUID()}`,
        amount: "20.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.REFUNDED,
        createdAt: at(40),
        updatedAt: at(1),
      })
      .returning({ id: paymentTransactions.id });
    ids.push(oldRefunded.id);
    try {
      const result = await PaymentCheckoutHealthRepository.check(
        { dryRun: true },
        logger,
        "en-US",
        t,
        now,
      );
      expect(result.success, JSON.stringify(result)).toBe(true);
      expect(result.success && result.data).toEqual({
        checkoutsStarted: 6,
        checkoutsPaid: 0,
        hoursSinceLastPaid: 30,
        alertDelivery: "dry-run",
      });
    } finally {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, oldRefunded.id));
    }
  });
});
