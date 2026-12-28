/**
 * One payment buys its credits once, whoever books them: webhook, redirect,
 * reconciliation or a person. Runs against the real database.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { settleNowPaymentsPartialCredit } from "@/payment/providers/nowpayments/partial-credit";
import { recordNowPaymentsPayment } from "@/payment/providers/nowpayments/payment-record";
import { PaymentClawbackRepository } from "@/payment/refund/clawback";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { SubscriptionRepository } from "@/subscription/repository";

import type { CreditGrantActor } from "./admin-add/grant-actor";
import type { CreditGrantAlertDeps } from "./admin-add/grant-audit";
import { AdminAddCreditsRepository } from "./admin-add/repository";
import { creditPaymentGrants, creditTransactions, creditWallets } from "./db";
import { CreditGrantReason, CreditGrantSurface } from "./enum";
import { scopedTranslation } from "./i18n";
import type { PaymentRow } from "./payment-grant";
import { CreditRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const stamp = Date.now();
const alerts: CreditGrantAlertDeps = {
  enabled: () => false,
  send: () => Promise.resolve({ ok: true, detail: "" }),
};

let buyer: TestUser;
let actor: CreditGrantActor;
let paymentNumber = 0;

async function payment(
  provider: (typeof paymentTransactions.$inferInsert)["provider"],
  values: Partial<typeof paymentTransactions.$inferInsert> = {},
): Promise<PaymentRow> {
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      userId: buyer.user.id,
      provider,
      providerSessionId: `pay-grant-${stamp}-${paymentNumber++}`,
      amount: "8.00",
      currency: "EUR",
      status: PaymentStatus.PROCESSING,
      mode: CheckoutMode.PAYMENT,
      ...values,
    })
    .returning();
  return row!;
}

async function walletId(): Promise<string> {
  const [wallet] = await db
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(eq(creditWallets.userId, buyer.user.id));
  return wallet!.id;
}

async function booked(): Promise<number> {
  const rows = await db
    .select({ amount: creditTransactions.amount })
    .from(creditTransactions)
    .where(eq(creditTransactions.walletId, await walletId()));
  return rows.reduce((sum, row) => sum + row.amount, 0);
}

function automatic(
  row: PaymentRow,
  credits = 800,
): ReturnType<typeof CreditRepository.addUserCredits> {
  return CreditRepository.addUserCredits(
    buyer.user.id,
    credits,
    "permanent",
    logger,
    t,
    undefined,
    row.providerSessionId ?? undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    row.id,
  );
}

function manual(
  paymentReference: string | undefined,
  amount = 710,
): ReturnType<typeof AdminAddCreditsRepository.addCredits> {
  return AdminAddCreditsRepository.addCredits(
    {
      targetUserId: buyer.user.id,
      amount,
      reason: CreditGrantReason.COMPENSATION,
      paymentReference,
    },
    actor,
    logger,
    defaultLocale,
    alerts,
  );
}

describe("credits per payment", () => {
  beforeAll(async () => {
    const created = await createTestUser(`payment-grant-${stamp}@example.com`);
    if (!created.success) {
      expect(created.success).toBe(true);
      return;
    }
    buyer = created.data;
    actor = {
      actorUserId: buyer.user.id,
      actorLeadId: null,
      actorRoles: [],
      surface: CreditGrantSurface.CLI,
      platform: Platform.CLI,
      remoteInstanceId: null,
      remoteUserId: null,
      threadId: null,
      toolCallId: null,
      aiMessageId: null,
      cronTaskId: null,
      requestId: null,
      ip: null,
    };
    await CreditRepository.getUserPool(buyer.user.id, logger, t, defaultLocale);
  });

  afterAll(async () => {
    await db
      .delete(subscriptions)
      .where(eq(subscriptions.userId, buyer.user.id));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, buyer.user.id));
    await deleteTestUser(buyer.user.id);
  });

  it.each([
    PaymentProvider.NOWPAYMENTS,
    PaymentProvider.WHOP,
    PaymentProvider.STRIPE,
  ])(
    "a payment booked by hand is not credited again by %s",
    async (provider) => {
      const row = await payment(provider);
      const before = await booked();
      const byHand = await manual(row.providerSessionId ?? undefined);
      expect(byHand.success, JSON.stringify(byHand)).toBe(true);

      const settled = await automatic(row);
      expect(settled.success && settled.data).toMatchObject({
        granted: false,
        paymentCredits: 710,
      });
      expect((await booked()) - before).toBe(710);
    },
  );

  it("a payment credited automatically cannot be booked by hand", async () => {
    const row = await payment(PaymentProvider.WHOP);
    await automatic(row);
    const before = await booked();
    expect((await manual(row.id)).success).toBe(false);
    expect(await booked()).toBe(before);
  });

  it("finds a grant made before claims existed", async () => {
    const row = await payment(PaymentProvider.WHOP);
    await automatic(row);
    await db
      .delete(creditPaymentGrants)
      .where(eq(creditPaymentGrants.paymentTransactionId, row.id));
    const before = await booked();
    expect((await manual(row.id)).success).toBe(false);
    expect(await booked()).toBe(before);
  });

  it("racing paths with different keys book one grant", async () => {
    const row = await payment(PaymentProvider.NOWPAYMENTS);
    const before = await booked();
    const results = await Promise.all([
      automatic(row, 700),
      manual(row.id, 700),
      automatic(
        { ...row, providerSessionId: `${row.providerSessionId}-b` },
        700,
      ),
      manual(row.id, 700),
      automatic(
        { ...row, providerSessionId: `${row.providerSessionId}-c` },
        700,
      ),
    ]);
    expect(results.filter((r) => r.success && r.data.granted)).toHaveLength(1);
    expect((await booked()) - before).toBe(700);
  });

  it("a hand-booked underpayment stays booked once when it finishes", async () => {
    const invoiceId = `${stamp}77`;
    const paymentId = `${stamp}78`;
    const metadata = {
      status: "partially_paid",
      actuallyPaid: "0.00015705",
      payAmount: "0.00017705",
      payCurrency: "btc",
    };
    const row = await payment(PaymentProvider.NOWPAYMENTS, {
      providerSessionId: invoiceId,
      providerPaymentIntentId: paymentId,
      currency: "USD",
      metadata: { type: "credit_pack", totalCredits: "800" },
    });
    await recordNowPaymentsPayment({ ...metadata, invoiceId, paymentId });
    expect((await manual(paymentId)).success).toBe(true);
    const before = await booked();

    expect(
      await settleNowPaymentsPartialCredit(
        {
          id: `${paymentId}_partially_paid`,
          type: "payment_intent.processing",
          data: {
            id: invoiceId,
            currency: "usd",
            amount_total: 800,
            metadata: {
              ...metadata,
              invoiceId,
              paymentId,
              paymentStatus: "partially_paid",
              outcomeAmount: "0.00015",
            },
          },
        },
        defaultLocale,
        logger,
      ),
    ).toBe("unchanged");
    await CreditRepository.handleCreditPackPurchase(
      {
        id: invoiceId,
        paymentTransactionId: row.id,
        metadata: {
          userId: buyer.user.id,
          totalCredits: "800",
          type: "credit_pack",
        },
      },
      logger,
      t,
    );
    expect(await booked()).toBe(before);
  });

  it("a hand-booked plan underpayment starts the plan without new credits", async () => {
    const invoiceId = `${stamp}87`;
    const paymentId = `${stamp}88`;
    const metadata = {
      type: "subscription",
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
    };
    const row = await payment(PaymentProvider.NOWPAYMENTS, {
      providerSessionId: invoiceId,
      providerPaymentIntentId: paymentId,
      currency: "USD",
      metadata,
    });
    expect((await manual(row.id)).success).toBe(true);
    const before = await booked();

    // The provider reports it finished: webhook, a repeated webhook, redirect.
    const checkout = {
      id: invoiceId,
      amount_total: 800,
      currency: "usd",
      metadata: {
        ...metadata,
        userId: buyer.user.id,
        provider: PaymentProvider.NOWPAYMENTS,
      },
    };
    for (let call = 0; call < 3; call++) {
      const period = await SubscriptionRepository.handleSubscriptionCheckout(
        checkout,
        logger,
        defaultLocale,
        { paymentTransactionId: row.id },
      );
      expect(period).toBeDefined();
    }
    expect(await booked()).toBe(before);
    const [plan] = await db
      .select({
        status: subscriptions.status,
        providerSubscriptionId: subscriptions.providerSubscriptionId,
      })
      .from(subscriptions)
      .where(eq(subscriptions.userId, buyer.user.id));
    expect(plan).toEqual({
      status: SubscriptionStatus.ACTIVE,
      providerSubscriptionId: invoiceId,
    });
  });

  it("two payments of the same buyer are both credited", async () => {
    const before = await booked();
    await automatic(await payment(PaymentProvider.WHOP));
    await automatic(await payment(PaymentProvider.WHOP));
    expect((await booked()) - before).toBe(1600);
  });

  it("compensation has to name the payment it makes up for", async () => {
    const row = await payment(PaymentProvider.STRIPE);
    const refused = await manual(undefined);
    expect(refused.success).toBe(false);
    expect(refused.success ? "" : refused.message).toContain(row.id);
    expect((await manual("none", 5)).success).toBe(true);
    expect((await manual("unknown-id")).success).toBe(false);
    expect((await manual(row.id)).success).toBe(true);
  });

  it("refuses a refunded payment", async () => {
    const row = await payment(PaymentProvider.WHOP, {
      status: PaymentStatus.REFUNDED,
    });
    expect((await manual(row.id)).success).toBe(false);
  });

  it("a refund of a hand-booked payment finds its credits", async () => {
    const row = await payment(PaymentProvider.NOWPAYMENTS);
    const byHand = await manual(row.id);
    const grant = await PaymentClawbackRepository.resolveTransactionGrant(
      row,
      await walletId(),
      row.createdAt,
    );
    expect(grant).toEqual({
      packIds: [byHand.success ? byHand.data.packId : undefined],
      grantedCredits: 710,
    });
  });
});
