/**
 * Stripe payment rebuild: paid live invoices from the webhook log without a
 * transaction get one, dated at the payment, ledger only (no credits, no
 * commission), once. First invoices use their checkout session; a buyer
 * whose account is gone stays without owner. Integration test (dev DB).
 */

import "server-only";

import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { referralCodes, referralEarnings, userReferrals } from "@/referral/db";
import { subscriptionRenewalSessionKey } from "@/subscription/renewal-key";

import { paymentTransactions, paymentWebhooks } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import {
  applyStripePaymentRebuild,
  planStripePaymentRebuild,
  type StripePaymentRebuildPlan,
} from "./rebuild";

const logger = createEndpointLogger(false, defaultLocale);
const key = `${Date.now()}`;
const DAY = 86_400_000;
const sec = (d: Date): number => Math.floor(d.getTime() / 1000);
// A window in the past no other fixture uses
const windowStart = new Date(Date.UTC(2019, 0, 1) + (Date.now() % 300) * DAY);
const windowEnd = new Date(windowStart.getTime() + 60 * DAY);
const at = (days: number): Date => new Date(windowStart.getTime() + days * DAY);

const customerId = `cus_rebuild${key}`;
const subs = {
  renewal: `sub_rebuild_renewal${key}`,
  gone: `sub_rebuild_gone${key}`,
  recorded: `sub_rebuild_recorded${key}`,
};
const invoices = {
  renewal: `in_rebuild_renewal${key}`,
  gone: `in_rebuild_gone${key}`,
  recorded: `in_rebuild_recorded${key}`,
  test: `in_rebuild_test${key}`,
  outside: `in_rebuild_outside${key}`,
};
const checkouts = {
  gone: `cs_live_rebuildgone${key}`,
  recorded: `cs_live_rebuildrecorded${key}`,
};
const eventIds: string[] = [];
let buyer: TestUser;
let referrer: TestUser;

async function logEvent(
  type: string,
  object: Record<string, string | number | boolean | null | object>,
  livemode = true,
): Promise<void> {
  const id = `evt_rebuild_${type}_${String(object.id)}`;
  eventIds.push(id);
  await db.insert(paymentWebhooks).values({
    providerEventId: id,
    eventType: type,
    processed: true,
    data: JSON.stringify({ id, type, livemode, data: { object } }),
  });
}

async function logInvoice(
  invoiceId: string,
  subscriptionId: string,
  billingReason: string,
  paidAt: Date,
  livemode = true,
  customer = customerId,
): Promise<void> {
  for (const type of ["invoice.paid", "invoice.payment_succeeded"]) {
    await logEvent(
      type,
      {
        id: invoiceId,
        object: "invoice",
        status: "paid",
        billing_reason: billingReason,
        amount_paid: 800,
        currency: "eur",
        customer,
        parent: { subscription_details: { subscription: subscriptionId } },
        status_transitions: { paid_at: sec(paidAt) },
        lines: {
          data: [
            {
              period: {
                start: sec(paidAt),
                end: sec(new Date(paidAt.getTime() + 30 * DAY)),
              },
            },
          ],
        },
      },
      livemode,
    );
  }
}

async function txFor(invoiceId: string): Promise<
  Array<typeof paymentTransactions.$inferSelect>
> {
  return db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.providerInvoiceId, invoiceId));
}

describe("Stripe payment rebuild", () => {
  beforeAll(async () => {
    const [a, b] = await Promise.all([
      createTestUser(`rebuild-buyer-${key}@example.com`),
      createTestUser(`rebuild-referrer-${key}@example.com`),
    ]);
    if (!a.success || !b.success) {
      expect.fail("test users not created");
      return;
    }
    buyer = a.data;
    referrer = b.data;
    await db
      .update(users)
      .set({ stripeCustomerId: customerId })
      .where(eq(users.id, buyer.user.id));
    // A referred buyer: the rebuild must still book no commission
    const [code] = await db
      .insert(referralCodes)
      .values({ code: `REBUILD${key}`, ownerUserId: referrer.user.id })
      .returning({ id: referralCodes.id });
    await db.insert(userReferrals).values({
      referrerUserId: referrer.user.id,
      referredUserId: buyer.user.id,
      referralCodeId: code.id,
    });

    await logInvoice(invoices.renewal, subs.renewal, "subscription_cycle", at(5));
    // First invoice of a buyer whose account is gone
    await logEvent("checkout.session.completed", {
      id: checkouts.gone,
      mode: "subscription",
      subscription: subs.gone,
      metadata: { userId: crypto.randomUUID() },
    });
    await logInvoice(
      invoices.gone,
      subs.gone,
      "subscription_create",
      at(10),
      true,
      `cus_rebuildgone${key}`,
    );
    // First invoice whose checkout row exists: never a second row
    await logEvent("checkout.session.completed", {
      id: checkouts.recorded,
      mode: "subscription",
      subscription: subs.recorded,
      metadata: { userId: buyer.user.id },
    });
    await db.insert(paymentTransactions).values({
      userId: buyer.user.id,
      providerSessionId: checkouts.recorded,
      amount: "8.00",
      currency: "EUR",
      provider: PaymentProvider.STRIPE,
      status: PaymentStatus.SUCCEEDED,
      mode: CheckoutMode.SUBSCRIPTION,
    });
    await logInvoice(
      invoices.recorded,
      subs.recorded,
      "subscription_create",
      at(12),
    );
    // Test mode and outside the window: ignored
    await logInvoice(invoices.test, subs.renewal, "subscription_cycle", at(20), false);
    await logInvoice(invoices.outside, subs.renewal, "subscription_cycle", at(90));
  });

  afterAll(async () => {
    await db
      .delete(paymentTransactions)
      .where(
        inArray(paymentTransactions.providerInvoiceId, Object.values(invoices)),
      );
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.providerSessionId, checkouts.recorded));
    if (eventIds.length) {
      await db
        .delete(paymentWebhooks)
        .where(inArray(paymentWebhooks.providerEventId, eventIds));
    }
    for (const user of [buyer, referrer]) {
      if (user) {
        await deleteTestUser(user.user.id);
      }
    }
  });

  it("previews without writing, then records each paid invoice once", async () => {
    const plan = await planStripePaymentRebuild(windowStart, windowEnd);
    const mine: StripePaymentRebuildPlan = {
      candidates: plan.candidates.filter((candidate) =>
        Object.values(invoices).includes(candidate.invoiceId),
      ),
      counts: {},
    };
    expect(mine.candidates.map((c) => [c.invoiceId, c.owner, c.blocked])).toEqual([
      [invoices.renewal, "customer", null],
      [invoices.gone, "none", null],
      [invoices.recorded, "checkout", "checkoutRecorded"],
    ]);
    expect(await txFor(invoices.renewal)).toHaveLength(0);

    const creditsBefore = await db
      .select({ id: creditTransactions.id })
      .from(creditTransactions)
      .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
      .where(eq(creditWallets.userId, buyer.user.id));
    expect(await applyStripePaymentRebuild(mine, logger, defaultLocale)).toEqual({
      recorded: 2,
      skipped: 1,
      failed: 0,
    });
    expect(await applyStripePaymentRebuild(mine, logger, defaultLocale)).toEqual({
      recorded: 2,
      skipped: 1,
      failed: 0,
    });

    const [renewal] = await txFor(invoices.renewal);
    expect(await txFor(invoices.renewal)).toHaveLength(1);
    expect(renewal).toMatchObject({
      userId: buyer.user.id,
      amount: "8.00",
      currency: "EUR",
      status: PaymentStatus.SUCCEEDED,
      mode: CheckoutMode.SUBSCRIPTION,
      providerSessionId: subscriptionRenewalSessionKey(
        subs.renewal,
        sec(at(35)) * 1000,
      ),
    });
    expect(renewal?.createdAt.getTime()).toBe(sec(at(5)) * 1000);
    expect(renewal?.metadata).toMatchObject({
      type: "subscription_renewal",
      rebuiltFromWebhookLog: true,
    });

    const [gone] = await txFor(invoices.gone);
    expect(gone).toMatchObject({
      userId: null,
      providerSessionId: checkouts.gone,
      metadata: expect.objectContaining({ type: "subscription" }),
    });
    expect(await txFor(invoices.recorded)).toHaveLength(0);

    // Ledger only: no credits, no commission
    const creditsAfter = await db
      .select({ id: creditTransactions.id })
      .from(creditTransactions)
      .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
      .where(eq(creditWallets.userId, buyer.user.id));
    expect(creditsAfter).toHaveLength(creditsBefore.length);
    expect(
      await db
        .select({ id: referralEarnings.id })
        .from(referralEarnings)
        .where(
          inArray(
            referralEarnings.transactionId,
            [renewal?.id, gone?.id].filter((id) => id !== undefined),
          ),
        ),
    ).toHaveLength(0);

    // Recorded invoices drop out of the next preview
    const after = await planStripePaymentRebuild(windowStart, windowEnd);
    expect(
      after.candidates
        .filter((c) => Object.values(invoices).includes(c.invoiceId))
        .map((c) => c.invoiceId),
    ).toEqual([invoices.recorded]);
  }, 60_000);
});
