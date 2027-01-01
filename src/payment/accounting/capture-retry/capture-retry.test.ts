/**
 * Accounting capture retry rows (real DB): a delivery whose capture cannot
 * finish is stored once, a redelivery keeps its schedule instead of adding a
 * second row, and a later successful capture closes it.
 */

import { and, eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { subscriptions } from "@/subscription/db";
import { SubscriptionPlan } from "@/subscription/enum";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { PaymentProvider, PaymentStatus } from "../../enum";
import type { WebhookEvent } from "../../providers/types";
import * as whopApi from "../../providers/whop/api";
import * as whopConfig from "../../providers/whop/config";
import * as accountingCapture from "../capture";
import { deferWhopSaleLedgerCapture } from "../capture";
import { SalesAccountingRepository } from "../repository";
import { paymentAccountingCaptureRetries } from "./db";
import { scopedTranslation } from "./i18n";
import { isAccountingCaptureEvent } from "./policy";
import { PaymentAccountingCaptureRepository } from "./repository";

const MINUTE = 60_000;
const table = paymentAccountingCaptureRetries;

describe("payment accounting capture retry rows", () => {
  const eventIds: string[] = [];

  function event(): WebhookEvent {
    const id = `whop_payment_test_${crypto.randomUUID()}`;
    eventIds.push(id);
    return {
      id,
      type: "checkout.session.completed",
      data: { id: `pay_${crypto.randomUUID()}`, payment_status: "paid" },
    };
  }

  async function rows(eventId: string): Promise<
    (typeof table.$inferSelect)[]
  > {
    return db
      .select()
      .from(table)
      .where(
        and(
          eq(table.provider, PaymentProvider.WHOP),
          eq(table.providerEventId, eventId),
        ),
      );
  }

  beforeAll(async () => {
    await pgliteReady;
  });

  afterAll(async () => {
    if (eventIds.length > 0) {
      await db.delete(table).where(inArray(table.providerEventId, eventIds));
      await db
        .delete(paymentWebhooks)
        .where(inArray(paymentWebhooks.providerEventId, eventIds));
    }
  });

  it("replays a verified Whop sale and restores a missing membership link", async () => {
    const paymentId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
    const eventId = `whop_payment_${paymentId}`;
    const paymentRecordId = crypto.randomUUID();
    const subscriptionId = `mem_${paymentId.slice(4)}`;
    const userId = crypto.randomUUID();
    eventIds.push(eventId);
    const now = new Date("2026-12-11T16:20:10.878Z");
    const money = (amount: string) => ({ amount, currency: "eur", decimals: 2 });
    const request = { limit: 1, dryRun: true, whopPaymentId: paymentId };
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    await db.insert(users).values({
      id: userId,
      email: `${userId}@example.test`,
      publicName: "Capture retry test",
      privateName: "Capture retry test",
      password: "disabled",
      locale: defaultLocale,
    });
    await db.insert(subscriptions).values({
      userId,
      planId: SubscriptionPlan.SUBSCRIPTION,
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: subscriptionId,
    });
    await db.insert(paymentTransactions).values({
      id: paymentRecordId,
      userId,
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: paymentId,
      status: PaymentStatus.SUCCEEDED,
      amount: "5.99",
      currency: "EUR",
    });
    const account = vi.spyOn(whopApi, "getWhopAccountId")
      .mockResolvedValue({ ok: true, data: "biz_fixture" });
    const capture = vi.spyOn(PaymentAccountingCaptureRepository, "captureOnDelivery")
      .mockResolvedValue({ kind: "posted", status: "alreadyPosted", evidenceId: crypto.randomUUID() });
    try {
      await db.insert(paymentWebhooks).values({
        providerEventId: eventId,
        eventType: "checkout.session.completed",
        processed: false,
        data: JSON.stringify({
          id: "msg_fixture",
          type: "payment.succeeded",
          account_id: "biz_fixture",
          data: {
            id: paymentId,
            status: "paid",
            substatus: "succeeded",
            billing_reason: "subscription_create",
            variant_id: "plan_fixture",
            membership_id: subscriptionId,
            currency: "eur",
            paid_at: now.toISOString(),
            total: money("5.99"),
            subtotal: money("5.99"),
            amount_after_fees: money("5.38"),
            tax_amount: null,
          },
        }),
      });
      expect((await PaymentAccountingCaptureRepository.run(request, logger, defaultLocale, t, now)).success).toBe(false);
      await db.update(paymentWebhooks)
        .set({ processed: true })
        .where(eq(paymentWebhooks.providerEventId, eventId));
      expect(await PaymentAccountingCaptureRepository.run(request, logger, defaultLocale, t, now)).toMatchObject({
        success: true,
        data: { dueCount: 1, postedCount: 0, pendingCount: 0, dryRunApplied: true },
      });
      expect(await rows(eventId)).toEqual([]);
      expect(capture).not.toHaveBeenCalled();
      expect(await PaymentAccountingCaptureRepository.run({ ...request, dryRun: false }, logger, defaultLocale, t, now)).toMatchObject({
        success: true,
        data: { dueCount: 1, postedCount: 1 },
      });
      const [linked] = await db.select({ metadata:paymentTransactions.metadata })
        .from(paymentTransactions).where(eq(paymentTransactions.id, paymentRecordId));
      expect(linked?.metadata).toMatchObject({ subscriptionId });
      expect(capture).toHaveBeenCalledTimes(1);
    } finally {
      account.mockRestore();
      capture.mockRestore();
      await db.delete(paymentTransactions).where(eq(paymentTransactions.id, paymentRecordId));
      await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
    }
  });

  it("schedules corroboration only after delivery and preserves retry progress", async () => {
    const delivery = event();
    const credentials = vi.spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
      environment: "sandbox",
      baseUrl: "https://whop.example.test/api/v1",
      accountId: "biz_fixture",
      apiKey: undefined,
      webhookSecret: undefined,
    });
    const now = new Date("2026-12-10T11:46:00.000Z");
    const money = (amount: string) => ({ amount, currency: "usd", decimals: 2 });
    const payment = {
      id: "pay_fixture",
      status: "paid",
      billing_reason: "one_time",
      variant_id: "plan_fixture",
      currency: "usd",
      paid_at: now.toISOString(),
      total: money("6.00"),
      subtotal: money("6.00"),
      tax_amount: null,
    };
    const body = (accountId: string, proceeds: string) =>
      JSON.stringify({
        id: "msg_fixture",
        type: "payment.succeeded",
        account_id: accountId,
        data: { ...payment, amount_after_fees: money(proceeds) },
      });
    const needsLedger = body("biz_fixture", "5.51");
    try {
      await db.insert(paymentWebhooks).values({
        providerEventId: delivery.id,
        eventType: delivery.type,
        processed: false,
        data: needsLedger,
      });
      expect(await deferWhopSaleLedgerCapture(needsLedger, delivery, now)).toBe(true);
      expect(await rows(delivery.id)).toEqual([]);
      await db.update(paymentWebhooks)
        .set({ processed: true })
        .where(eq(paymentWebhooks.providerEventId, delivery.id));

      expect(await deferWhopSaleLedgerCapture(body("biz_fixture", "6.00"), delivery, now)).toBe(false);
      expect(await deferWhopSaleLedgerCapture(body("biz_other", "5.51"), delivery, now)).toBe(false);
      expect(await rows(delivery.id)).toEqual([]);
      expect(await deferWhopSaleLedgerCapture(needsLedger, delivery, now)).toBe(true);
      expect((await rows(delivery.id))[0]).toMatchObject({
        stage: "capture",
        status: "pending",
        attempts: 0,
        lastOutcome: "scheduledLedgerCapture",
        nextAttemptAt: new Date(now.getTime() + 10 * MINUTE),
      });

      const evidenceId = crypto.randomUUID();
      await db.update(table)
        .set({ stage: "post", evidenceId, attempts: 1, lastOutcome: "missingMapping" })
        .where(eq(table.providerEventId, delivery.id));
      expect(await deferWhopSaleLedgerCapture(needsLedger, delivery, new Date())).toBe(true);
      expect(await rows(delivery.id)).toHaveLength(1);
      expect((await rows(delivery.id))[0]).toMatchObject({
        stage: "post",
        evidenceId,
        attempts: 1,
        lastOutcome: "missingMapping",
        nextAttemptAt: new Date(now.getTime() + 10 * MINUTE),
      });
    } finally {
      credentials.mockRestore();
    }
  });

  it.each(["refund.created", "refund.updated"])(
    "queues signed Whop %s for ledger corroboration after processing",
    async (rawType) => {
      const delivery: WebhookEvent = { ...event(), type: "charge.refunded" };
      const credentials = vi.spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
        environment: "sandbox",
        baseUrl: "https://whop.example.test/api/v1",
        accountId: "biz_fixture",
        apiKey: undefined,
        webhookSecret: undefined,
      });
      const now = new Date("2026-12-10T11:46:00.000Z");
      const body = (accountId: string) => JSON.stringify({
        id: "msg_fixture",
        type: rawType,
        company_id: accountId,
        data: {
          id: "rf_fixture",
          status: "succeeded",
          payment_id: "pay_fixture",
          amount: { amount: "6.00", currency: "eur", decimals: 2 },
          created_at: now.toISOString(),
        },
      });
      try {
        const signedRefund = body("biz_fixture");
        await db.insert(paymentWebhooks).values({
          providerEventId: delivery.id,
          eventType: delivery.type,
          processed: false,
          data: signedRefund,
        });
        expect(await deferWhopSaleLedgerCapture(signedRefund, delivery, now)).toBe(true);
        expect(await rows(delivery.id)).toEqual([]);
        await db.update(paymentWebhooks)
          .set({ processed: true })
          .where(eq(paymentWebhooks.providerEventId, delivery.id));
        expect(await deferWhopSaleLedgerCapture(body("biz_other"), delivery, now)).toBe(false);
        expect(await deferWhopSaleLedgerCapture(signedRefund, delivery, now)).toBe(true);
        expect(await deferWhopSaleLedgerCapture(signedRefund, delivery, new Date())).toBe(true);
        expect(await rows(delivery.id)).toMatchObject([{
          eventType: "charge.refunded",
          stage: "capture",
          status: "pending",
          attempts: 0,
          lastOutcome: "scheduledLedgerCapture",
          nextAttemptAt: new Date(now.getTime() + 10 * MINUTE),
        }]);
      } finally {
        credentials.mockRestore();
      }
    },
  );

  it("queues signed Whop lost dispute for ledger corroboration and skips won disputes", async () => {
    const lostDelivery: WebhookEvent = {
      ...event(),
      type: "charge.dispute.closed",
      data: { id: "dspt_fixture", status: "lost" },
    };
    const wonDelivery: WebhookEvent = {
      ...event(),
      type: "charge.dispute.closed",
      data: { id: "dspt_fixture", status: "won" },
    };
    expect(
      isAccountingCaptureEvent(
        PaymentProvider.WHOP,
        "charge.dispute.closed",
        lostDelivery.data,
      ),
    ).toBe(true);
    expect(
      isAccountingCaptureEvent(
        PaymentProvider.WHOP,
        "charge.dispute.closed",
        wonDelivery.data,
      ),
    ).toBe(false);

    const credentials = vi.spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
      environment: "sandbox",
      baseUrl: "https://whop.example.test/api/v1",
      accountId: "biz_fixture",
      apiKey: undefined,
      webhookSecret: undefined,
    });
    const now = new Date("2026-12-23T09:46:00.000Z");
    const body = (accountId: string, status: "lost" | "won") =>
      JSON.stringify({
        id: "msg_fixture",
        type: "dispute.updated",
        company_id: accountId,
        data: {
          id: "dspt_fixture",
          status,
          payment: { id: "pay_fixture" },
          amount: { amount: "8.00", currency: "usd", decimals: 2 },
          updated_at: now.toISOString(),
        },
      });
    try {
      const signedLost = body("biz_fixture", "lost");
      await db.insert(paymentWebhooks).values({
        providerEventId: lostDelivery.id,
        eventType: lostDelivery.type,
        processed: false,
        data: signedLost,
      });
      expect(await deferWhopSaleLedgerCapture(signedLost, lostDelivery, now)).toBe(true);
      expect(await rows(lostDelivery.id)).toEqual([]);
      await db.update(paymentWebhooks)
        .set({ processed: true })
        .where(eq(paymentWebhooks.providerEventId, lostDelivery.id));

      expect(await deferWhopSaleLedgerCapture(body("biz_other", "lost"), lostDelivery, now)).toBe(false);
      expect(await deferWhopSaleLedgerCapture(body("biz_fixture", "won"), wonDelivery, now)).toBe(false);
      expect(await deferWhopSaleLedgerCapture(signedLost, lostDelivery, now)).toBe(true);
      expect(await deferWhopSaleLedgerCapture(signedLost, lostDelivery, new Date())).toBe(true);
      expect(await rows(lostDelivery.id)).toMatchObject([{
        eventType: "charge.dispute.closed",
        stage: "capture",
        status: "pending",
        attempts: 0,
        lastOutcome: "scheduledLedgerCapture",
        nextAttemptAt: new Date(now.getTime() + 10 * MINUTE),
      }]);
    } finally {
      credentials.mockRestore();
    }
  });

  it("reports a payment without a period as an error on the first try", async () => {
    const capture = vi
      .spyOn(accountingCapture, "captureVerifiedAccountingEvidence")
      .mockResolvedValue(crypto.randomUUID());
    const post = vi
      .spyOn(SalesAccountingRepository, "postConfigured")
      .mockResolvedValue({ status: "periodMissing" });
    const logger = createEndpointLogger(false, defaultLocale);
    const error = vi.spyOn(logger, "error");
    try {
      const result = await PaymentAccountingCaptureRepository.attempt(
        PaymentProvider.WHOP,
        "{}",
        event(),
        logger,
        defaultLocale,
      );
      expect(result).toMatchObject({
        kind: "postPending",
        status: "periodMissing",
      });
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0]?.[0]).toContain("no accounting period");
    } finally {
      capture.mockRestore();
      post.mockRestore();
    }
  });

  it("stores a missing capture once and keeps its schedule on redelivery", async () => {
    const delivery = event();
    const first = new Date("2026-12-10T11:46:00.000Z");
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      first,
    );
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      new Date(first.getTime() + 3 * MINUTE),
    );
    const stored = await rows(delivery.id);
    expect(stored).toHaveLength(1);
    expect(stored[0]?.status).toBe("pending");
    expect(stored[0]?.stage).toBe("capture");
    expect(stored[0]?.attempts).toBe(1);
    expect(stored[0]?.nextAttemptAt.getTime()).toBe(
      first.getTime() + 10 * MINUTE,
    );
    expect(stored[0]?.eventData.id).toBe(delivery.data.id);
  });

  it("moves to the posting stage, then closes once posted", async () => {
    const delivery = event();
    const now = new Date("2026-12-10T12:00:00.000Z");
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      now,
    );
    const evidenceId = crypto.randomUUID();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "postPending", evidenceId, status: "unmatchedTransaction" },
      now,
    );
    expect((await rows(delivery.id))[0]).toMatchObject({
      status: "pending",
      stage: "post",
      evidenceId,
      lastOutcome: "unmatchedTransaction",
      attempts: 1,
    });
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "posted", evidenceId, status: "alreadyPosted" },
      now,
    );
    expect((await rows(delivery.id))[0]).toMatchObject({
      status: "done",
      lastOutcome: "alreadyPosted",
    });
  });

  it("posts a given-up sale once its offer mapping exists, and leaves other given-up rows alone", async () => {
    const waiting = event();
    const unmatched = event();
    const past = new Date("2026-12-20T12:00:00.000Z");
    await db.insert(table).values(
      [waiting, unmatched].map((delivery) => ({
        provider: PaymentProvider.WHOP,
        providerEventId: delivery.id,
        eventType: delivery.type,
        eventData: delivery.data,
        stage: "post" as const,
        status: "abandoned" as const,
        lastOutcome:
          delivery === waiting ? "missingMapping" : "unmatchedTransaction",
        attempts: 12,
        nextAttemptAt: past,
      })),
    );
    await db.insert(paymentWebhooks).values({
      providerEventId: waiting.id,
      eventType: waiting.type,
      processed: true,
      data: JSON.stringify(waiting.data),
    });
    const enabled = vi
      .spyOn(PaymentAccountingCaptureRepository, "captureEnabled")
      .mockResolvedValue(true);
    const attempt = vi
      .spyOn(PaymentAccountingCaptureRepository, "attempt")
      .mockResolvedValue({
        kind: "posted",
        evidenceId: crypto.randomUUID(),
        status: "posted",
      });
    try {
      const { t } = scopedTranslation.scopedT(defaultLocale);
      const run = await PaymentAccountingCaptureRepository.run(
        { limit: 200, dryRun: false },
        createEndpointLogger(false, defaultLocale),
        defaultLocale,
        t,
        new Date(past.getTime() + MINUTE),
      );
      expect(run.success).toBe(true);
    } finally {
      attempt.mockRestore();
      enabled.mockRestore();
      await db
        .delete(paymentWebhooks)
        .where(eq(paymentWebhooks.providerEventId, waiting.id));
    }
    expect((await rows(waiting.id))[0]).toMatchObject({
      status: "done",
      lastOutcome: "posted",
    });
    expect((await rows(unmatched.id))[0]).toMatchObject({
      status: "abandoned",
      attempts: 12,
    });
  });

  it("stores nothing for a delivery that posted at once or books no money", async () => {
    const posted = event();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      posted,
      { kind: "posted", evidenceId: crypto.randomUUID(), status: "posted" },
      new Date(),
    );
    const ignored = event();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      ignored,
      { kind: "notApplicable" },
      new Date(),
    );
    expect(await rows(posted.id)).toHaveLength(0);
    expect(await rows(ignored.id)).toHaveLength(0);
  });
});
