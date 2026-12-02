import { expect, it } from "bun:test";
import { inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditPacks, creditTransactions, creditWallets } from "@/credits/db";
import { CreditPackType, CreditTransactionType } from "@/credits/enum";
import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { subscriptions } from "@/subscription/db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";
import { subscriptionRenewalSessionKey } from "@/subscription/renewal-key";
import { yearlyMonthGrantKey } from "@/subscription/yearly-credits/slots";

import { SubscriptionAdminPurchasesRepository } from "./repository";

it("links exact Whop grant references without guessing across periods, memberships, or users", async () => {
  await pgliteReady;
  const tag = crypto.randomUUID();
  const ownerId = crypto.randomUUID();
  const otherId = crypto.randomUUID();
  const walletId = crypto.randomUUID();
  const email = `whop-sales-${tag}@example.test`;
  const membership = `mem_${tag}`;
  const legacyMembership = `mem_legacy_${tag}`;
  const legacyPaymentIntent = `pay_legacy_${tag}`;
  const legacyEventId = `whop_payment_${legacyPaymentIntent}`;
  const legacyCheckout = `ch_legacy_${tag}`;
  const renewalInvoice = `pay_renewal_${tag}`;
  const start = new Date("2026-01-01T10:00:00Z");
  const end = new Date("2027-01-01T10:00:00Z");
  const month = new Date("2026-02-01T10:00:00Z");
  const firstPack = crypto.randomUUID();
  const yearlyPack = crypto.randomUUID();
  const legacyPack = crypto.randomUUID();
  const receiptPack = crypto.randomUUID();
  const unpaidPack = crypto.randomUUID();
  const unrelatedPack = crypto.randomUUID();
  const refundedPack = crypto.randomUUID();
  const foreignPack = crypto.randomUUID();

  const paymentIds = Array.from({ length: 7 }, () => crypto.randomUUID());
  const [first, legacy, renewal, unrelated, other, refund, overlapping] = paymentIds;
  const renewedPeriod = subscriptionRenewalSessionKey(membership, end.getTime() + 10_000);
  const payment = {
    userId: ownerId,
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.SUBSCRIPTION,
    status: PaymentStatus.SUCCEEDED,
    amount: "29.00",
    currency: "USD",
  } satisfies typeof paymentTransactions.$inferInsert;

  try {
    await db.insert(users).values(
      [ownerId, otherId].map((id) => ({
        id,
        email: id === ownerId ? email : `other-${tag}@example.test`,
        privateName: "Whop sales fixture",
        publicName: "Whop sales fixture",
        password: "unused",
        locale: defaultLocale,
      })),
    );
    await db.insert(creditWallets).values({ id: walletId, userId: ownerId });
    await db.insert(subscriptions).values({
      userId: ownerId,
      planId: SubscriptionPlan.PRO,
      status: SubscriptionStatus.ACTIVE,
      billingInterval: BillingInterval.YEARLY,
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: legacyMembership,
      currentPeriodStart: start,
      currentPeriodEnd: end,
    });
    await db.insert(paymentTransactions).values([
      {
        ...payment,
        id: first,
        providerSessionId: `ch_first_${tag}`,
        metadata: {
          subscriptionId: membership,
          planId: SubscriptionPlan.PRO,
          creditGrantPeriod: { startMs: start.getTime(), endMs: end.getTime() },
        },
      },
      {
        ...payment,
        id: legacy,
        providerSessionId: legacyCheckout,
        providerPaymentIntentId: legacyPaymentIntent,
      },
      {
        ...payment,
        id: renewal,
        providerSessionId: renewedPeriod,
        providerInvoiceId: renewalInvoice,
        metadata: { subscriptionId: membership },
      },
      {
        ...payment,
        id: unrelated,
        providerSessionId: `ch_unrelated_${tag}`,
        metadata: { subscriptionId: `mem_unrelated_${tag}` },
      },
      {
        ...payment,
        id: other,
        userId: otherId,
        providerSessionId: subscriptionRenewalSessionKey(`mem_foreign_${tag}`, end.getTime()),
      },
      {
        ...payment,
        id: refund,
        status: PaymentStatus.REFUNDED,
        providerSessionId: subscriptionRenewalSessionKey(`mem_refunded_${tag}`, end.getTime()),
      },
      {
        ...payment,
        id: overlapping,
        providerSessionId: `ch_overlap_${tag}`,
        metadata: {
          subscriptionId: membership,
          creditGrantPeriod: { startMs: end.getTime(), endMs: end.getTime() + 30 * 86400000 },
        },
      },
    ]);
    await db.insert(paymentWebhooks).values({
      providerEventId: legacyEventId,
      eventType: "checkout.session.completed",
      processed: true,
      data: JSON.stringify({
        type: "payment.succeeded",
        data: {
          id: legacyPaymentIntent,
          checkout_configuration_id: legacyCheckout,
          membership_id: legacyMembership,
          paid_at: start.toISOString(),
          metadata: { userId: ownerId, type: "subscription" },
        },
      }),
    });
    await db.insert(creditPacks).values(
      [
        { id: firstPack, sessionId: subscriptionRenewalSessionKey(membership, end.getTime()) },
        { id: yearlyPack, sessionId: yearlyMonthGrantKey(membership, month) },
        {
          id: legacyPack,
          sessionId: subscriptionRenewalSessionKey(legacyMembership, end.getTime()),
        },
        {
          id: receiptPack,
          sessionId: subscriptionRenewalSessionKey(membership, end.getTime() + 20_000),
        },
        {
          id: unpaidPack,
          sessionId: subscriptionRenewalSessionKey(membership, end.getTime() + 30_000),
        },
        {
          id: unrelatedPack,
          sessionId: subscriptionRenewalSessionKey(`mem_unrelated_${tag}`, end.getTime()),
        },
        {
          id: refundedPack,
          sessionId: subscriptionRenewalSessionKey(`mem_refunded_${tag}`, end.getTime()),
        },
        {
          id: foreignPack,
          sessionId: subscriptionRenewalSessionKey(`mem_foreign_${tag}`, end.getTime()),
        },
      ].map(({ id, sessionId }) => ({
        id,
        walletId,
        type: CreditPackType.SUBSCRIPTION,
        originalAmount: 100,
        remaining: 100,
        source: "subscription_purchase",
        metadata: { sessionId },
      })),
    );
    await db.insert(creditTransactions).values({
      walletId,
      packId: receiptPack,
      amount: 100,
      balanceAfter: 100,
      type: CreditTransactionType.SUBSCRIPTION,
      metadata: { grantKey: `subscription-invoice:${renewalInvoice}`, packQuantity: 1 },
    });

    const response = await SubscriptionAdminPurchasesRepository.listPurchases(
      { searchFilters: { search: email } },
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
    );
    expect(response.success).toBe(true);
    if (!response.success) {
      return;
    }
    const report = response.data.response;
    const links = new Map(report?.purchases.map((row) => [row.id, row.paymentId]));
    expect(links).toEqual(
      new Map([
        [firstPack, first],
        [yearlyPack, first],
        [legacyPack, legacy],
        [receiptPack, renewal],
        [unpaidPack, null],
        [unrelatedPack, null],
        [refundedPack, null],
        [foreignPack, null],
      ]),
    );
    expect(report?.summary.unmatchedPaidPacks).toBe(4);
    expect(report?.summary.paid).toEqual([{ currency: "USD", amount: 87 }]);
  } finally {
    await db
      .delete(paymentWebhooks)
      .where(inArray(paymentWebhooks.providerEventId, [legacyEventId]));
    await db.delete(paymentTransactions).where(inArray(paymentTransactions.id, paymentIds));
    await db.delete(users).where(inArray(users.id, [ownerId, otherId]));
  }
});
