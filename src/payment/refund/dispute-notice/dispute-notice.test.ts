/**
 * Issuer dispute / fraud alert: integration tests against the real DB.
 *
 * Whop auto-refunds a payment after an issuer (Ethoca) alert. The clawback
 * revokes the payment's credits, the plan ends now (not at period end) and
 * the customer gets one neutral mail in their locale. Pack payments keep
 * the plan. Whop cancels the membership before it reports the refund, so a
 * churn alert without a reason may already be out: the dispute handling
 * stores the issuer-alert trigger. The reversal owns its ops alert whether
 * or not a subscription ended. The mailer is replaced, nothing is sent.
 */

import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import "server-only";

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { eq } from "drizzle-orm";
import { render } from "@react-email/render";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import type { ReactElement } from "react";

import { creditWallets } from "@/credits/db";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { subscriptionRenewalSessionKey } from "@/subscription/renewal-key";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { RefundTrigger } from "../../risk/alert/enum";

interface SentMail {
  toEmail: string;
  ccEmail?: string;
  text?: string;
  subject: string;
  locale: string;
  jsx: ReactElement;
}
const sent: SentMail[] = [];
mock.module(
  "../../../messenger/providers/email/smtp-client/email-sending/repository",
  () => ({
    EmailSendingRepository: {
      sendEmail: async (params: SentMail) => {
        sent.push(params);
        return {
          success: true,
          data: { result: { messageId: `test-${sent.length}` } },
        };
      },
    },
  }),
);

/** Loaded after the mailer mock, so every module sees the stub. */
async function loadModules() {
  const { PaymentClawbackRepository } = await import("../clawback");
  const { PaymentDisputeNoticeRepository } = await import("./repository");
  const { recordProviderRefund } = await import("../record");
  const { CANCELLATION_ALERT_RECIPIENTS, cancellationAlertConfig } =
    await import("@/subscription/cancellation");
  const alertInboxes: readonly string[] = CANCELLATION_ALERT_RECIPIENTS;
  return {
    PaymentClawbackRepository,
    PaymentDisputeNoticeRepository,
    recordProviderRefund,
    cancellationAlertConfig,
    alertInboxes,
  };
}
let mods: Awaited<ReturnType<typeof loadModules>>;

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;
const stamp = Date.now();
const DAY_MS = 86_400_000;

let customer: TestUser;

async function walletBalance(userId: string): Promise<number> {
  const [wallet] = await db
    .select({ balance: creditWallets.balance })
    .from(creditWallets)
    .where(eq(creditWallets.userId, userId));
  return wallet?.balance ?? 0;
}

describe("Payment dispute notice", () => {
  beforeAll(async () => {
    mods = await loadModules();
    const created = await createTestUser(`dispute-notice-${stamp}@example.com`);
    expect(created.success).toBe(true);
    if (created.success) {
      customer = created.data;
      await db
        .update(users)
        .set({ locale: "de-DE" })
        .where(eq(users.id, customer.user.id));
    }
  });

  afterAll(async () => {
    await deleteTestUser(customer.user.id);
  });

  it("issuer alert refund on a plan payment: credits revoked, plan ends now, one German mail, corrected ops alert", async () => {
    const mailEnabled = spyOn(
      mods.cancellationAlertConfig,
      "mailEnabled",
    ).mockReturnValue(true);
    const membershipId = `mem_test_alert_${stamp}`;
    const paymentId = `pay_test_alert_${stamp}`;
    const periodEnd = new Date(Date.now() + 30 * DAY_MS);
    // Whop already canceled the membership on the alert; our row still
    // shows access until the paid period's end and the churn alert for that
    // cancel already went out without a reason.
    const [subscription] = await db
      .insert(subscriptions)
      .values({
        userId: customer.user.id,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.CANCELED,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membershipId,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
        canceledAt: new Date(),
        endedAt: periodEnd,
        cancellationAlertedAt: new Date(),
      })
      .returning({ id: subscriptions.id });
    const granted = await CreditRepository.addUserCredits(
      customer.user.id,
      2050,
      "subscription",
      logger,
      creditsT,
      periodEnd,
      subscriptionRenewalSessionKey(membershipId, periodEnd.getTime()),
    );
    expect(granted.success).toBe(true);
    const [transaction] = await db
      .insert(paymentTransactions)
      .values({
        userId: customer.user.id,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        providerSessionId: `ch_test_alert_${stamp}`,
        providerPaymentIntentId: paymentId,
        amount: "18.45",
        currency: "EUR",
        status: PaymentStatus.SUCCEEDED,
        metadata: { type: "subscription", subscriptionId: membershipId },
      })
      .returning({ id: paymentTransactions.id });
    const before = await walletBalance(customer.user.id);

    const reversal = await mods.PaymentClawbackRepository.reverseCharge(
      {
        kind: "refund",
        paymentIntentId: paymentId,
        providerSessionId: null,
        customerId: null,
        chargeCreatedAt: new Date(),
        reversedFraction: 1,
        sourceRef: `rf_test_alert_${stamp}`,
      },
      logger,
    );
    expect(reversal.success).toBe(true);
    if (!reversal.success || !subscription || !transaction) {
      return;
    }
    expect(reversal.data.revokedCredits).toBe(2050);
    expect(reversal.data.unrecoveredCredits).toBe(0);
    expect(await walletBalance(customer.user.id)).toBe(before - 2050);
    const refundOutcome = await mods.recordProviderRefund(
      {
        payment: {
          transactionId: reversal.data.transactionId,
          paymentIntentId: null,
          providerSessionId: null,
        },
        providerRefundId: `rf_test_alert_${stamp}`,
        amountMinor: 1845,
        reversedFraction: 1,
        currency: "eur",
        refundedAt: new Date(),
        reason: null,
        issuerAlert: true,
        source: "webhook",
      },
      logger,
    );
    expect(refundOutcome).toBe("recorded");

    const notice = await mods.PaymentDisputeNoticeRepository.handle(
      {
        userId: customer.user.id,
        transactionId: reversal.data.transactionId,
        provider: PaymentProvider.WHOP,
        issuerAlertRefund: true,
      },
      logger,
    );
    expect(await drainBackgroundWork(10_000)).toBe(true);
    mailEnabled.mockRestore();
    expect(notice).toEqual({ planEnded: true, mailed: true });
    const [ended] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, subscription.id));
    expect(ended?.status).toBe(SubscriptionStatus.CANCELED);
    expect(ended?.endedAt?.getTime() ?? Infinity).toBeLessThanOrEqual(
      Date.now(),
    );
    expect(ended?.currentPeriodEnd?.getTime() ?? Infinity).toBeLessThanOrEqual(
      Date.now(),
    );
    expect(ended?.cancelAtPeriodEnd).toBe(false);
    expect(ended?.cancellationTrigger).toBe(
      CancellationTrigger.ISSUER_ALERT_REFUND,
    );
    expect(ended?.cancellationAlertedAt).not.toBeNull();

    const { sendReversalOpsMail } = await import("../ops-mail");
    const { AlertCasesRepository } =
      await import("@/messenger/alert-cases/repository");
    const raise = spyOn(AlertCasesRepository, "raise").mockResolvedValue("mailed");
    const receipt = {
      kind: "refund" as const,
      transactionId: transaction.id,
      reference: `rf_test_alert_${stamp}`,
    };
    const webhookId = `whop_payment_${paymentId}`;
    await db.insert(paymentWebhooks).values({
      providerEventId: webhookId,
      eventType: "checkout.session.completed",
      data: {
        data: {
          total: { amount: "18.45", currency: "eur" },
          amount_after_fees: { amount: "17.45", currency: "eur" },
        },
      },
    });
    try {
      await Promise.all([
        sendReversalOpsMail(receipt, "sent", logger),
        sendReversalOpsMail(receipt, "sent", logger),
      ]);
    } finally {
      await db
        .delete(paymentWebhooks)
        .where(eq(paymentWebhooks.providerEventId, webhookId));
    }

    expect(raise).toHaveBeenCalledTimes(1);
    expect(raise.mock.calls[0]?.[0].facts).toMatchObject({
      refund: {
        trigger: RefundTrigger.ISSUER_ALERT,
        fee: { amount: "1.00", currency: "EUR" },
        customerTold: true,
      },
    });
    raise.mockRestore();

    // The customer gets the dispute notice only (no cancellation notice).
    const customerMails = sent.filter(
      (m) => !mods.alertInboxes.includes(m.toEmail),
    );
    expect(customerMails).toHaveLength(1);
    const [mail] = customerMails;
    expect(mail?.toEmail).toBe(`dispute-notice-${stamp}@example.com`);
    expect(mail?.locale).toBe("de-DE");
    expect(mail?.subject).toContain("Karte");
    const html = mail ? await render(mail.jsx) : "";
    expect(html).toContain("Credits aus dieser Zahlung");
    expect(html).toContain("Abo ist damit ebenfalls beendet");
    expect(html).not.toContain("—");

    // The clawback reports nothing on a redelivery, so no second mail.
    const replay = await mods.PaymentClawbackRepository.reverseCharge(
      {
        kind: "refund",
        paymentIntentId: paymentId,
        providerSessionId: null,
        customerId: null,
        chargeCreatedAt: new Date(),
        reversedFraction: 1,
        sourceRef: `rf_test_alert_${stamp}`,
      },
      logger,
    );
    expect(replay.success && replay.data.revokedCredits).toBe(0);
  });

  it("a disputed credit pack keeps the plan and says nothing about it", async () => {
    const [pack] = await db
      .insert(paymentTransactions)
      .values({
        userId: customer.user.id,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        providerSessionId: `ch_test_alert_pack_${stamp}`,
        providerPaymentIntentId: `pay_test_alert_pack_${stamp}`,
        amount: "5.00",
        currency: "EUR",
        status: PaymentStatus.SUCCEEDED,
      })
      .returning({ id: paymentTransactions.id });
    sent.length = 0;
    const notice = await mods.PaymentDisputeNoticeRepository.handle(
      {
        userId: customer.user.id,
        transactionId: pack?.id ?? null,
        provider: PaymentProvider.WHOP,
        issuerAlertRefund: true,
      },
      logger,
    );
    expect(notice).toEqual({ planEnded: false, mailed: true });
    const html = sent[0] ? await render(sent[0].jsx) : "";
    expect(html).toContain("Credits aus dieser Zahlung");
    expect(html).not.toContain("Abo ist damit ebenfalls beendet");
  });

  it("a refund made at the provider ends the plan it paid for, and only once all money went back", async () => {
    const { getPaymentProvider } = await import("../../providers");
    const cancel = spyOn(
      getPaymentProvider(PaymentProvider.WHOP),
      "cancelSubscription",
    ).mockResolvedValue({ success: true, data: undefined });
    const now = new Date();
    // One plan row per account.
    await db
      .delete(subscriptions)
      .where(eq(subscriptions.userId, customer.user.id));

    async function refundedPlan(
      name: string,
      refund: { amount: number; source: "webhook" | "admin" },
      renewedSince = false,
    ): Promise<{ ended: boolean; status: string | undefined }> {
      const membership = `mem_test_${name}_${stamp}`;
      const plan = {
        userId: customer.user.id,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        amount: "186.98",
        currency: "EUR",
        status: PaymentStatus.SUCCEEDED,
        metadata: { type: "subscription", subscriptionId: membership },
      } as const;
      await db.insert(subscriptions).values({
        userId: customer.user.id,
        planId: SubscriptionPlan.ULTRA,
        billingInterval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membership,
        currentPeriodStart: now,
        currentPeriodEnd: new Date(now.getTime() + 30 * DAY_MS),
      });
      const [payment] = await db
        .insert(paymentTransactions)
        .values({
          ...plan,
          providerPaymentIntentId: `pay_test_${name}_${stamp}`,
          createdAt: new Date(now.getTime() - DAY_MS),
        })
        .returning({ id: paymentTransactions.id });
      if (renewedSince) {
        await db.insert(paymentTransactions).values(plan);
      }
      if (!payment) {
        return expect.unreachable("Missing the plan payment");
      }
      await mods.recordProviderRefund(
        {
          payment: {
            transactionId: payment.id,
            paymentIntentId: null,
            providerSessionId: null,
          },
          providerRefundId: `rf_test_${name}_${stamp}`,
          amountMinor: refund.amount,
          reversedFraction: refund.amount / 18698,
          currency: "eur",
          refundedAt: now,
          reason: null,
          source: refund.source,
        },
        logger,
      );
      const ended = await mods.PaymentDisputeNoticeRepository.endRefundedPlan(
        payment.id,
        logger,
        now,
      );
      const [row] = await db
        .select({ status: subscriptions.status })
        .from(subscriptions)
        .where(eq(subscriptions.providerSubscriptionId, membership));
      await db
        .delete(subscriptions)
        .where(eq(subscriptions.providerSubscriptionId, membership));
      return { ended, status: row?.status };
    }

    try {
      const kept = { ended: false, status: SubscriptionStatus.ACTIVE };
      const full = { amount: 18698, source: "webhook" } as const;
      expect(await refundedPlan("part", { ...full, amount: 9000 })).toEqual(kept);
      expect(await refundedPlan("admin", { ...full, source: "admin" })).toEqual(kept);
      expect(await refundedPlan("older", full, true)).toEqual(kept);
      expect(cancel).not.toHaveBeenCalled();
      expect(await refundedPlan("full", full)).toEqual({
        ended: true,
        status: SubscriptionStatus.CANCELED,
      });
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(cancel.mock.calls[0]?.[0]).toBe(`mem_test_full_${stamp}`);
    } finally {
      cancel.mockRestore();
    }
  });
});
