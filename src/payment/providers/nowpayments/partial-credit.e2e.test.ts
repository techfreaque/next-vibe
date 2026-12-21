import { expect } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { creditTransactions, creditWallets } from "@/credits/db";
import { spendableCryptoCredits } from "@/credits/funding";
import { paymentInvoices, paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  PaymentStatus,
} from "@/payment/enum";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { subscriptionRenewalSessionKey } from "@/subscription/renewal-key";
import { withholdNowPaymentsEvent } from "./checkout-policy";
import { settleNowPaymentsPartialCredit } from "./partial-credit";
import {
  readNowPaymentsPeriodCredits,
  recordNowPaymentsPayment,
} from "./payment-record";

const e2e = useE2E("nowpayments-partial-settlement");
e2e.it(
  "An authenticated buyer can see the same payment before and after the idempotent credit",
  async (fixtures) => {
    const created = await createTestUser(fixtures.uniqueEmail("partial"));
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    fixtures.cleanup(() => deleteTestUser(user.id));
    const invoiceId = crypto.randomUUID();
    const paymentId = String(Date.now());
    const callbackToken = crypto.randomUUID();
    const periodStart = new Date();
    const periodEnd = new Date(
      periodStart.getTime() + 30 * 24 * 60 * 60 * 1000,
    );
    const metadata = {
      status: "partially_paid",
      actuallyPaid: "0.0002",
      payAmount: "0.00022",
      payCurrency: "btc",
    };
    const [checkout] = await db
      .insert(paymentTransactions)
      .values({
        userId: user.id,
        provider: PaymentProvider.NOWPAYMENTS,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.PROCESSING,
        providerSessionId: invoiceId,
        providerPaymentIntentId: paymentId,
        amount: "8.00",
        currency: "USD",
        createdAt: periodStart,
        metadata: {
          type: "subscription",
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.MONTHLY,
        },
      })
      .returning({ id: paymentTransactions.id });
    fixtures.cleanup(async () => {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, checkout.id));
    });
    await db.insert(paymentInvoices).values({
      userId: user.id,
      providerInvoiceId: invoiceId,
      callbackToken,
      amount: "8.00",
      currency: "USD",
      status: InvoiceStatus.DRAFT,
      metadata: {
        type: "subscription",
        provider: PaymentProvider.NOWPAYMENTS,
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
      },
    });
    fixtures.cleanup(async () => {
      await db
        .delete(paymentInvoices)
        .where(eq(paymentInvoices.providerInvoiceId, invoiceId));
    });
    fixtures.cleanup(async () => {
      await db
        .delete(subscriptions)
        .where(
          and(
            eq(subscriptions.userId, user.id),
            eq(subscriptions.providerSubscriptionId, invoiceId),
          ),
        );
    });
    await recordNowPaymentsPayment({ ...metadata, invoiceId, paymentId });
    expect(await spendableCryptoCredits(db, user.id, periodStart)).toBe(0);

    await fixtures.loginAs(user);
    await fixtures.gotoReady(
      "/subscription/overview?payment=partial",
      () => fixtures.page.getByText("Crypto payment underpaid").waitFor(),
      "en-GLOBAL",
    );
    expect(
      await fixtures.page
        .getByText("Received 0.0002 BTC of 0.00022 BTC.", { exact: false })
        .count(),
    ).toBe(1);

    const locale = "en-GLOBAL";
    const logger = createEndpointLogger(false, locale);
    const event = {
      id: paymentId + "_partially_paid",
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
          outcomeAmount: "0.000195",
        },
      },
    };
    expect(
      await settleNowPaymentsPartialCredit(
        {
          ...event,
          data: {
            ...event.data,
            metadata: { ...event.data.metadata, outcomeAmount: "0" },
          },
        },
        locale,
        logger,
      ),
    ).toBe("unchanged");
    const statuses = await Promise.all([
      settleNowPaymentsPartialCredit(event, locale, logger),
      settleNowPaymentsPartialCredit(event, locale, logger),
    ]);
    expect(statuses.sort()).toEqual(["credited", "unchanged"]);
    const ledger = await db
      .select({ amount: creditTransactions.amount })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditTransactions.walletId, creditWallets.id),
      )
      .where(
        and(
          eq(creditWallets.userId, user.id),
          sql`${creditTransactions.metadata}->>'sessionId' = ${subscriptionRenewalSessionKey(invoiceId, periodEnd.getTime())}`,
        ),
      );
    expect(ledger).toEqual([{ amount: 727.272727 }]);
    expect(await spendableCryptoCredits(db, user.id, periodStart)).toBe(
      727.272727,
    );
    const [active] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));
    expect(active).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      providerSubscriptionId: invoiceId,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
    });
    expect(await readNowPaymentsPeriodCredits(user.id, invoiceId)).toBe(
      727.272727,
    );
    const [settled] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, checkout.id));
    expect(settled).toMatchObject({
      status: PaymentStatus.SUCCEEDED,
      amount: "7.27",
    });
    expect(
      await withholdNowPaymentsEvent(
        {
          ...event,
          type: "checkout.session.completed",
          data: {
            ...event.data,
            metadata: { ...event.data.metadata, paymentStatus: "finished" },
          },
        },
        logger,
      ),
    ).toBe(true);
    await fixtures.gotoReady(
      `/subscription/overview?payment=success&type=subscription&cbtoken=${callbackToken}`,
      () =>
        fixtures.page
          .getByText("727.272727 of 800 credits granted.", {
            exact: false,
          })
          .waitFor(),
      "en-GLOBAL",
    );
    expect(
      await fixtures.page
        .getByText("Short by 0.00002 BTC.", { exact: false })
        .count(),
    ).toBe(1);
    expect(
      await fixtures.page
        .getByText("Your next renewal is at the full price.", { exact: false })
        .count(),
    ).toBe(1);

    const packInvoice = crypto.randomUUID();
    const packPayment = String(Date.now());
    const [pack] = await db
      .insert(paymentTransactions)
      .values({
        userId: user.id,
        provider: PaymentProvider.NOWPAYMENTS,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.PROCESSING,
        providerSessionId: packInvoice,
        providerPaymentIntentId: packPayment,
        amount: "5.00",
        currency: "USD",
        metadata: { type: "credit_pack", totalCredits: "500" },
      })
      .returning({ id: paymentTransactions.id });
    fixtures.cleanup(async () => {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.id, pack.id));
    });
    const packDeposit = {
      ...metadata,
      actuallyPaid: "0.00005",
      payAmount: "0.0001",
    };
    await recordNowPaymentsPayment({
      ...packDeposit,
      invoiceId: packInvoice,
      paymentId: packPayment,
    });
    expect(
      await settleNowPaymentsPartialCredit(
        {
          ...event,
          id: packPayment + "_partially_paid",
          data: {
            id: packInvoice,
            currency: "usd",
            amount_total: 500,
            metadata: {
              ...packDeposit,
              invoiceId: packInvoice,
              paymentId: packPayment,
              paymentStatus: "partially_paid",
              outcomeAmount: "0.000049",
            },
          },
        },
        locale,
        logger,
      ),
    ).toBe("credited");
    const packLedger = await db
      .select({ amount: creditTransactions.amount })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditTransactions.walletId, creditWallets.id),
      )
      .where(
        and(
          eq(creditWallets.userId, user.id),
          sql`${creditTransactions.metadata}->>'sessionId' = ${packInvoice}`,
        ),
      );
    expect(packLedger).toEqual([{ amount: 250 }]);
    expect(await spendableCryptoCredits(db, user.id, periodStart)).toBe(
      977.272727,
    );
    const [afterPack] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id));
    expect(afterPack.currentPeriodEnd).toEqual(periodEnd);

    await fixtures.page
      .getByRole("link", {
        name: "Contact support to pay the remainder",
        exact: true,
      })
      .click();
    await fixtures.page.waitForURL("**/user/support");
  },
  120_000,
);
