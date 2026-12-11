/**
 * Billing notices we send instead of Whop: integration tests against the
 * real DB. The mailer is replaced, nothing is sent.
 *
 * - receipt / refund once per issued document, with the document link
 * - nothing for payments older than a week (backfills) or for Stripe
 * - first failed renewal: one mail with the grace end
 * - cancellation: one mail per claim (scheduled vs ended), none for disputes
 */

import "server-only";

import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { render } from "@react-email/render";
import { eq } from "drizzle-orm";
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

import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import {
  accountingDocumentId,
  ProviderDocumentIssuer,
} from "../accounting/sale-document";
import { paymentInvoiceLines, paymentInvoices } from "../db";
import { InvoiceStatus, PaymentProvider } from "../enum";

interface SentMail {
  toEmail: string;
  subject: string;
  locale: string;
  jsx: ReactElement;
}
const sent: SentMail[] = [];
mock.module(
  "../../messenger/providers/email/smtp-client/email-sending/repository",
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

const { CustomerNoticeRepository } = await import("./repository");
const { sendCancellationAlertOnce } =
  await import("@/subscription/cancellation");

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const DAY_MS = 86_400_000;

let customer: TestUser;

async function insertDocument(
  amount: string,
  paidAt: Date,
  description: string,
  issuedBy: ProviderDocumentIssuer = ProviderDocumentIssuer.LIVE,
): Promise<{ evidenceId: string; invoiceId: string }> {
  const evidenceId = crypto.randomUUID();
  const [invoice] = await db
    .insert(paymentInvoices)
    .values({
      userId: customer.user.id,
      providerInvoiceId: accountingDocumentId(evidenceId),
      amount,
      currency: "EUR",
      status: InvoiceStatus.PAID,
      paidAt,
      metadata: { accountingEvidenceId: evidenceId, issuedBy },
    })
    .returning({ id: paymentInvoices.id });
  const invoiceId = invoice?.id ?? "";
  expect(invoiceId).not.toBe("");
  await db.insert(paymentInvoiceLines).values({
    invoiceId,
    description,
    lineTotal: Number(amount),
  });
  return { evidenceId, invoiceId };
}

async function renderMail(index: number): Promise<string> {
  const mail = sent[index];
  return mail ? await render(mail.jsx) : "";
}

describe("Billing notices (Whop)", () => {
  beforeAll(async () => {
    const created = await createTestUser(
      `customer-notice-${stamp}@example.com`,
    );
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
    await db
      .delete(paymentInvoices)
      .where(eq(paymentInvoices.userId, customer.user.id));
    await deleteTestUser(customer.user.id);
  });

  it("receipt: one German mail with the invoice link, never twice", async () => {
    sent.length = 0;
    const { evidenceId, invoiceId } = await insertDocument(
      "18.40",
      new Date(),
      "Plus",
    );
    expect(
      await CustomerNoticeRepository.sendDocumentNotice(
        evidenceId,
        PaymentProvider.WHOP,
        logger,
      ),
    ).toBe(true);
    expect(
      await CustomerNoticeRepository.sendDocumentNotice(
        evidenceId,
        PaymentProvider.WHOP,
        logger,
      ),
    ).toBe(false);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.toEmail).toBe(`customer-notice-${stamp}@example.com`);
    expect(sent[0]?.subject).toContain("Zahlungsbeleg");
    const html = await renderMail(0);
    expect(html).toContain("18,40");
    expect(html).toContain(`/invoice/${invoiceId}?token=`);
    expect(html).toContain("Rechnung ansehen");
    expect(html).toContain("Whop");
    expect(html).not.toContain("—");
  });

  it("refund: credit note mail; old payments and Stripe get nothing", async () => {
    sent.length = 0;
    const refund = await insertDocument("-18.40", new Date(), "Plus");
    expect(
      await CustomerNoticeRepository.sendDocumentNotice(
        refund.evidenceId,
        PaymentProvider.WHOP,
        logger,
      ),
    ).toBe(true);
    expect(sent[0]?.subject).toContain("Erstattung");
    const html = await renderMail(0);
    expect(html).toContain("Gutschrift ansehen");
    expect(html).toContain("18,40");
    expect(html).not.toContain("-18");

    const old = await insertDocument(
      "7.40",
      new Date(Date.now() - 30 * DAY_MS),
      "Starter",
    );
    expect(
      await CustomerNoticeRepository.sendDocumentNotice(
        old.evidenceId,
        PaymentProvider.WHOP,
        logger,
      ),
    ).toBe(false);
    const stripe = await insertDocument("7.40", new Date(), "Starter");
    expect(
      await CustomerNoticeRepository.sendDocumentNotice(
        stripe.evidenceId,
        PaymentProvider.STRIPE,
        logger,
      ),
    ).toBe(false);
    expect(sent).toHaveLength(1);
  });

  it("backfilled documents (--redate-invoices) never mail, even for a payment today", async () => {
    sent.length = 0;
    const sale = await insertDocument(
      "18.40",
      new Date(),
      "Plus",
      ProviderDocumentIssuer.BACKFILL,
    );
    const refund = await insertDocument(
      "-18.40",
      new Date(),
      "Plus",
      ProviderDocumentIssuer.BACKFILL,
    );
    for (const doc of [sale, refund]) {
      expect(
        await CustomerNoticeRepository.sendDocumentNotice(
          doc.evidenceId,
          PaymentProvider.WHOP,
          logger,
        ),
      ).toBe(false);
    }
    expect(sent).toHaveLength(0);
  });

  it("failed renewal: grace end in the mail, link to the account", async () => {
    sent.length = 0;
    const graceEnd = new Date(Date.UTC(2026, 11, 14, 12));
    expect(
      await CustomerNoticeRepository.sendPaymentFailed(
        {
          userId: customer.user.id,
          provider: PaymentProvider.WHOP,
          planId: SubscriptionPlan.PLUS,
        },
        graceEnd,
        logger,
      ),
    ).toBe(true);
    expect(sent[0]?.subject).toContain("fehlgeschlagen");
    const html = await renderMail(0);
    expect(html).toContain("14. Dezember 2026");
    expect(html).toContain("/de-DE/subscription");
    expect(
      await CustomerNoticeRepository.sendPaymentFailed(
        {
          userId: customer.user.id,
          provider: PaymentProvider.STRIPE,
          planId: SubscriptionPlan.PLUS,
        },
        graceEnd,
        logger,
      ),
    ).toBe(false);
  });

  it("cancellation: one mail per claim, period end date, none for disputes", async () => {
    sent.length = 0;
    const periodEnd = new Date(Date.now() + 20 * DAY_MS);
    const [subscription] = await db
      .insert(subscriptions)
      .values({
        userId: customer.user.id,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: `mem_test_notice_${stamp}`,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: true,
        cancelAt: periodEnd,
        canceledAt: new Date(),
      })
      .returning();
    expect(subscription).toBeDefined();
    if (!subscription) {
      return;
    }
    expect(await sendCancellationAlertOnce(subscription.id, logger)).toBe(true);
    expect(await sendCancellationAlertOnce(subscription.id, logger)).toBe(
      false,
    );
    expect(sent).toHaveLength(1);
    expect(sent[0]?.subject).toContain("verlängert sich nicht mehr");
    const html = await renderMail(0);
    expect(html).toContain("bis zum");
    expect(html).not.toContain("—");

    expect(
      CustomerNoticeRepository.cancellationKind(
        { ...subscription, status: SubscriptionStatus.CANCELED },
        new Date(),
      ).kind,
    ).toBe("planEnded");

    sent.length = 0;
    await db
      .update(subscriptions)
      .set({
        cancellationAlertedAt: null,
        cancellationTrigger: CancellationTrigger.PAYMENT_DISPUTED,
      })
      .where(eq(subscriptions.id, subscription.id));
    expect(await sendCancellationAlertOnce(subscription.id, logger)).toBe(true);
    expect(sent).toHaveLength(0);
  });
});
