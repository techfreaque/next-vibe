/**
 * NOWPayments subscription credits: one invoice = one period = one grant
 * (real DB).
 *
 * Prod 2026-11-29: an $8 NOWPayments plan got 800 credits from the IPN
 * webhook and 800 more from the success redirect 9 s later. Each caller
 * computed the period end from its own "now", so the period keys differed
 * and the unique index on the key never saw a conflict.
 *
 * Paths covered: IPN webhook fulfilment (handleSubscriptionCheckout with the
 * webhook's data, then the transaction marked SUCCEEDED as the webhook does),
 * the success redirect (handleNowPaymentsSuccessRedirect), both orders, both
 * concurrently, webhook retries after the pack was spent, and the next
 * period's invoice.
 */

import { and, eq, gt, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, describe, expect, it, vi } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "../credits/db";
import { CreditTransactionType } from "../credits/enum";
import { scopedTranslation as creditsScopedTranslation } from "../credits/i18n";
import { CreditRepository } from "../credits/repository";
import { EmailSendingRepository } from "../messenger/providers/email/smtp-client/email-sending/repository";
import { scopedTranslation as mailScopedTranslation } from "../messenger/providers/email/smtp-client/i18n";
import { paymentInvoices, paymentTransactions } from "../payment/db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
} from "../payment/enum";
import { subscriptions } from "./db";
import { BillingInterval, SubscriptionPlan } from "./enum";
import { SubscriptionRepository } from "./repository";

const locale = "en-US";
const logger = createEndpointLogger(false, locale);
const { t: creditsT } = creditsScopedTranslation.scopedT(locale);

afterEach(() => {
  vi.restoreAllMocks();
});

interface Checkout {
  userId: string;
  invoiceId: string;
  callbackToken: string;
  metadata: Record<string, string>;
}

function stubMail(): void {
  vi.spyOn(EmailSendingRepository, "sendEmail").mockImplementation(
    async () =>
      success({
        result: {
          messageId: "stub",
          accountId: "stub",
          accountName: "stub",
          accepted: [],
          rejected: [],
          response: "",
        },
      }),
  );
}

async function withUser(run: (userId: string) => Promise<void>): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `np-period-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  try {
    await run(userId);
  } finally {
    // The test subscription has a synthetic provider ID. Remove it locally
    // before account cleanup can try to cancel it over the provider API.
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
  }
}

/** What createOneTimeCheckout stores: the invoice row and a pending transaction. */
async function openCheckout(userId: string): Promise<Checkout> {
  const invoiceId = String(
    5_000_000_000 + Math.floor(Math.random() * 999_999_999),
  );
  const callbackToken = crypto.randomUUID();
  const metadata = {
    userId,
    type: "subscription",
    planId: SubscriptionPlan.SUBSCRIPTION,
    billingInterval: BillingInterval.MONTHLY,
    productId: "subscription",
    interval: "month",
    provider: PaymentProvider.NOWPAYMENTS,
  };
  await db.insert(paymentInvoices).values({
    userId,
    providerInvoiceId: invoiceId,
    amount: "8.00",
    currency: "USD",
    status: InvoiceStatus.DRAFT,
    invoiceUrl: `https://nowpayments.io/payment/?iid=${invoiceId}`,
    callbackToken,
    metadata,
  });
  await db.insert(paymentTransactions).values({
    userId,
    providerSessionId: invoiceId,
    amount: "8.00",
    currency: "USD",
    status: PaymentStatus.PENDING,
    provider: PaymentProvider.NOWPAYMENTS,
    mode: CheckoutMode.PAYMENT,
    metadata,
  });
  return { userId, invoiceId, callbackToken, metadata };
}

/** The signed IPN "finished" webhook: fulfil, then mark the payment SUCCEEDED. */
async function webhook(checkout: Checkout): Promise<void> {
  await SubscriptionRepository.handleSubscriptionCheckout(
    {
      id: checkout.invoiceId,
      metadata: { ...checkout.metadata, paymentId: "1", orderId: "o" },
      customer: checkout.userId,
      currency: "usd",
      amount_total: 800,
    },
    logger,
    locale,
  );
  await db
    .update(paymentTransactions)
    .set({ status: PaymentStatus.SUCCEEDED, updatedAt: new Date() })
    .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
}

function redirect(checkout: Checkout): Promise<void> {
  return SubscriptionRepository.handleNowPaymentsSuccessRedirect(
    checkout.callbackToken,
    checkout.userId,
    locale,
    logger,
  );
}

async function subscriptionGrants(userId: string): Promise<number[]> {
  const rows = await db
    .select({ amount: creditTransactions.amount })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(
      and(
        eq(creditWallets.userId, userId),
        eq(creditTransactions.type, CreditTransactionType.SUBSCRIPTION),
        gt(creditTransactions.amount, 0),
      ),
    );
  return rows.map((row) => row.amount);
}

async function spendAllPacks(userId: string): Promise<void> {
  // Spending the whole pack deletes it; only the ledger row stays as proof.
  const [wallet] = await db
    .select({ id: creditWallets.id })
    .from(creditWallets)
    .where(eq(creditWallets.userId, userId));
  if (wallet) {
    await db.delete(creditPacks).where(eq(creditPacks.walletId, wallet.id));
  }
}

describe("NOWPayments subscription period grants", () => {
  it("records the confirmation template and logs a refused mail without undoing the grant", async () => {
    const { t } = mailScopedTranslation.scopedT(locale);
    const send = vi.spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
      fail({
        message: t("emailSending.email.errors.invalid_locale", {
          recipient: "fixture@example.test",
        }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      }),
    );
    const errors = vi.spyOn(logger, "error").mockImplementation(() => undefined);
    const info = vi.spyOn(logger, "info").mockImplementation(() => undefined);
    await withUser(async (userId) => {
      await webhook(await openCheckout(userId));
      expect(send.mock.calls.map(([params]) => params.templateId)).toContain(
        "subscription-success",
      );
      expect(errors).toHaveBeenCalledWith(
        "Failed to send subscription confirmation email",
        { userId, errorType: ErrorResponseTypes.EMAIL_ERROR.errorKey },
      );
      expect(info).not.toHaveBeenCalledWith(
        "SMTP accepted subscription confirmation email",
        { userId },
      );
      expect(await subscriptionGrants(userId)).toEqual([800]);
    });
  });

  it("webhook then success redirect grants one period once", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await webhook(checkout);
      const [stored] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      // The redirect arrives seconds later (prod: 9 s).
      await new Promise((resolve) => setTimeout(resolve, 20));
      await redirect(checkout);
      expect(await subscriptionGrants(userId)).toEqual([800]);
      const [after] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      // The second caller keeps the stored period instead of moving it.
      expect(after?.currentPeriodEnd?.getTime()).toBe(
        stored?.currentPeriodEnd?.getTime(),
      );
    });
  });

  it("two IPNs for one invoice (drifting arrival time) share one period key", async () => {
    // Prod 2026-11-29 (sub 5356413029): renewal_<inv>_<ms> twice, 9 s apart.
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await db
        .update(paymentTransactions)
        .set({ createdAt: new Date(Date.now() - 3 * 60 * 1000) })
        .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
      await webhook(checkout);
      await new Promise((resolve) => setTimeout(resolve, 30));
      // Second IPN lands after the row was removed: no stored period to reuse.
      await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
      await webhook(checkout);
      expect(await subscriptionGrants(userId)).toEqual([800]);
      const [stored] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      const [tx] = await db
        .select({ createdAt: paymentTransactions.createdAt })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
      // Period comes from the invoice's own time, not from when the IPN ran.
      expect(stored?.currentPeriodStart?.getTime()).toBe(
        tx?.createdAt.getTime(),
      );
      const sessionIds = await db
        .select({
          sessionId: sql<string>`${creditTransactions.metadata}->>'sessionId'`,
        })
        .from(creditTransactions)
        .innerJoin(
          creditWallets,
          eq(creditWallets.id, creditTransactions.walletId),
        )
        .where(
          and(
            eq(creditWallets.userId, userId),
            eq(creditTransactions.type, CreditTransactionType.SUBSCRIPTION),
          ),
        );
      const periodEndMs =
        (tx?.createdAt.getTime() ?? 0) + 30 * 24 * 60 * 60 * 1000;
      expect(sessionIds.map((row) => row.sessionId)).toEqual([
        `renewal_${checkout.invoiceId}_${periodEndMs}`,
      ]);
    });
  });

  it("a success redirect before the confirmed payment grants nothing", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await redirect(checkout);
      expect(await subscriptionGrants(userId)).toEqual([]);
      const [sub] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(sub).toBeUndefined();

      await webhook(checkout);
      await redirect(checkout);
      expect(await subscriptionGrants(userId)).toEqual([800]);
    });
  });

  it("a confirmed payment whose webhook fulfilment failed is recovered by the redirect, once", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.SUCCEEDED })
        .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
      await redirect(checkout);
      await redirect(checkout);
      expect(await subscriptionGrants(userId)).toEqual([800]);
    });
  });

  it("webhook and redirect racing (no stored period yet) grant once", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.SUCCEEDED })
        .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
      // Create the wallet first so the race is on the grant.
      await CreditRepository.getUserPool(userId, logger, creditsT, locale);
      await Promise.all([
        webhook(checkout),
        redirect(checkout),
        webhook(checkout),
        redirect(checkout),
      ]);
      expect(await subscriptionGrants(userId)).toEqual([800]);
    });
  });

  it("a webhook retry after the pack was spent does not grant again", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      await webhook(checkout);
      await spendAllPacks(userId);
      await webhook(checkout);
      await redirect(checkout);
      expect(await subscriptionGrants(userId)).toEqual([800]);
    });
  });

  it("the next period's invoice grants exactly one more period", async () => {
    stubMail();
    await withUser(async (userId) => {
      const first = await openCheckout(userId);
      await webhook(first);
      await redirect(first);
      const next = await openCheckout(userId);
      await webhook(next);
      await redirect(next);
      await webhook(next);
      expect(await subscriptionGrants(userId)).toEqual([800, 800]);
      const keys = await db
        .select({
          grantKey: sql<string>`${creditTransactions.metadata}->>'grantKey'`,
        })
        .from(creditTransactions)
        .innerJoin(
          creditWallets,
          eq(creditWallets.id, creditTransactions.walletId),
        )
        .where(
          and(
            eq(creditWallets.userId, userId),
            eq(creditTransactions.type, CreditTransactionType.SUBSCRIPTION),
          ),
        );
      expect(keys.map((row) => row.grantKey).toSorted()).toEqual(
        [
          `subscription-invoice:nowpayments-${first.invoiceId}`,
          `subscription-invoice:nowpayments-${next.invoiceId}`,
        ].toSorted(),
      );
    });
  });

  it("a credit pack success redirect before the confirmed payment grants nothing", async () => {
    stubMail();
    await withUser(async (userId) => {
      const checkout = await openCheckout(userId);
      const metadata = {
        userId,
        type: "credit_pack",
        productId: "credit_pack",
        quantity: "1",
        totalAmount: "5",
        totalCredits: "500",
      };
      await db
        .update(paymentInvoices)
        .set({ metadata })
        .where(eq(paymentInvoices.providerInvoiceId, checkout.invoiceId));
      const packRedirect = (): Promise<void> =>
        CreditRepository.handleNowPaymentsCreditSuccessRedirect(
          checkout.callbackToken,
          userId,
          locale,
          logger,
        );
      const purchases = async (): Promise<number> =>
        (
          await db
            .select({ id: creditTransactions.id })
            .from(creditTransactions)
            .innerJoin(
              creditWallets,
              eq(creditWallets.id, creditTransactions.walletId),
            )
            .where(
              and(
                eq(creditWallets.userId, userId),
                sql`${creditTransactions.metadata}->>'sessionId' = ${checkout.invoiceId}`,
              ),
            )
        ).length;

      await packRedirect();
      expect(await purchases()).toBe(0);

      await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.SUCCEEDED })
        .where(eq(paymentTransactions.providerSessionId, checkout.invoiceId));
      await packRedirect();
      await packRedirect();
      expect(await purchases()).toBe(1);
    });
  });
});
