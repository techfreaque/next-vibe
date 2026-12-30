/**
 * Renewal reminder: integration tests against the real DB. The mailer is
 * replaced, nothing is sent. Runs at a far-future "now" so only this file's
 * fixture plan is inside the reminder window.
 *
 * - due: active, renewing Whop plans 1..3 days before the period end only
 * - once per period: a second run for the same period end sends nothing
 * - a failed send releases the claim; the next run sends
 * - a plan without a paid payment is reported, not silently skipped
 */

import "server-only";

import { render } from "@react-email/render";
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
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import * as whopApi from "../../providers/whop/api";
import type { RenewalReminderRepository as Reminder } from "./repository";

interface SentMail {
  toEmail: string;
  subject: string;
  locale: string;
  jsx: ReactElement;
}
const sent: SentMail[] = [];
let failSends = false;
void mock.module(
  "../../../messenger/providers/email/smtp-client/email-sending/repository",
  () => ({
    EmailSendingRepository: {
      sendEmail: async (
        params: SentMail,
      ): Promise<
        | { success: true; data: { result: { messageId: string } } }
        | { success: false; message: string }
      > => {
        if (failSends) {
          return { success: false, message: "fixture send failure" };
        }
        sent.push(params);
        return {
          success: true,
          data: { result: { messageId: `test-${sent.length}` } },
        };
      },
    },
  }),
);

let RenewalReminderRepository: typeof Reminder;

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const DAY_MS = 86_400_000;
// Far future: no real plan in the dev DB renews then.
const NOW = new Date(Date.UTC(2031, 5, 10, 12));

let customer: TestUser;
let subscriptionId = "";
let paymentId = "";

async function setPeriodEnd(
  daysFromNow: number,
  extra: Partial<typeof subscriptions.$inferInsert> = {},
): Promise<void> {
  await db
    .update(subscriptions)
    .set({
      currentPeriodEnd: new Date(NOW.getTime() + daysFromNow * DAY_MS),
      cancelAtPeriodEnd: false,
      cancelAt: null,
      status: SubscriptionStatus.ACTIVE,
      ...extra,
    })
    .where(eq(subscriptions.id, subscriptionId));
}

async function isDue(): Promise<boolean> {
  const due = await RenewalReminderRepository.findDue(NOW);
  return due.some((row) => row.id === subscriptionId);
}

describe("renewal reminder", () => {
  beforeAll(async () => {
    ({ RenewalReminderRepository } = await import("./repository"));
    const created = await createTestUser(
      `renewal-reminder-${stamp}@example.com`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    customer = created.data;
    await db
      .update(users)
      .set({ locale: "de-DE" })
      .where(eq(users.id, customer.user.id));
    const [subscription] = await db
      .insert(subscriptions)
      .values({
        userId: customer.user.id,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: `mem_test_renewal_${stamp}`,
        currentPeriodStart: new Date(NOW.getTime() - 28 * DAY_MS),
        currentPeriodEnd: new Date(NOW.getTime() + 2 * DAY_MS),
      })
      .returning({ id: subscriptions.id });
    subscriptionId = subscription?.id ?? "";
    const [payment] = await db
      .insert(paymentTransactions)
      .values({
        userId: customer.user.id,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        amount: "20",
        currency: "EUR",
        status: PaymentStatus.SUCCEEDED,
        metadata: {
          subscriptionId: `mem_test_renewal_${stamp}`,
          // Charged in USD although we were settled in EUR.
          renewalCharge: {
            at: new Date(NOW.getTime() + 2 * DAY_MS).toISOString(),
            charge: { currency: "USD", amountMinor: 2000 },
          },
        },
      })
      .returning({ id: paymentTransactions.id });
    paymentId = payment?.id ?? "";
  });

  afterAll(async () => {
    await db
      .delete(subscriptions)
      .where(eq(subscriptions.userId, customer.user.id));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, customer.user.id));
    await deleteTestUser(customer.user.id);
  });

  it("selects only renewing Whop plans 1 to 3 days before renewal", async () => {
    await setPeriodEnd(2);
    expect(await isDue()).toBe(true);
    await setPeriodEnd(3);
    expect(await isDue()).toBe(true);
    await setPeriodEnd(5);
    expect(await isDue()).toBe(false);
    await setPeriodEnd(0.5);
    expect(await isDue()).toBe(false);
    await setPeriodEnd(2, { cancelAtPeriodEnd: true });
    expect(await isDue()).toBe(false);
    await setPeriodEnd(2, { status: SubscriptionStatus.PAST_DUE });
    expect(await isDue()).toBe(false);
    await setPeriodEnd(2, { provider: PaymentProvider.STRIPE });
    expect(await isDue()).toBe(false);
    await setPeriodEnd(2, { provider: PaymentProvider.WHOP });
  });

  it("mails once per period, in the customer's locale, linking the subscription page", async () => {
    sent.length = 0;
    await setPeriodEnd(2);
    const [due] = (await RenewalReminderRepository.findDue(NOW)).filter(
      (row) => row.id === subscriptionId,
    );
    expect(due).toBeDefined();
    if (!due) {
      return;
    }
    expect(await RenewalReminderRepository.remind(due, logger)).toBe("sent");
    expect(await RenewalReminderRepository.remind(due, logger)).toBe(
      "alreadySent",
    );
    expect(sent).toHaveLength(1);
    const [mail] = sent;
    expect(mail?.toEmail).toBe(`renewal-reminder-${stamp}@example.com`);
    expect(mail?.locale).toBe("de-DE");
    expect(mail?.subject).toContain("verlängert sich am");
    const html = mail ? await render(mail.jsx) : "";
    expect(html).toContain("/subscription?lang=de-DE");
    expect(html).toContain("Plus");
    expect(html).toContain("20,00");
    expect(html).toContain("$");

    // A new period end is a new claim. Whop can't confirm its price here, so
    // the mail names the date and no amount.
    await setPeriodEnd(2.5);
    const [next] = (await RenewalReminderRepository.findDue(NOW)).filter(
      (row) => row.id === subscriptionId,
    );
    expect(next).toBeDefined();
    if (next) {
      const offline = spyOn(
        whopApi,
        "getWhopPlanChangeMembership",
      ).mockResolvedValue({
        ok: false,
        status: 503,
        message: "Whop unavailable in fixture",
      });
      try {
        expect(await RenewalReminderRepository.remind(next, logger)).toBe(
          "sent",
        );
      } finally {
        offline.mockRestore();
      }
      const second = sent.at(-1);
      const dateOnly = second ? await render(second.jsx) : "";
      expect(dateOnly).toContain("Karte");
      expect(dateOnly).not.toContain("20,00");
    }
    expect(sent).toHaveLength(2);
  });

  it("releases the claim when the send fails, so the next run sends", async () => {
    sent.length = 0;
    await setPeriodEnd(1.5);
    const [due] = (await RenewalReminderRepository.findDue(NOW)).filter(
      (row) => row.id === subscriptionId,
    );
    expect(due).toBeDefined();
    if (!due) {
      return;
    }
    failSends = true;
    expect(await RenewalReminderRepository.remind(due, logger)).toBe("failed");
    failSends = false;
    const [payment] = await db
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, paymentId));
    expect(JSON.stringify(payment?.metadata ?? {})).not.toContain(
      "renewalReminderFor",
    );
    expect(await RenewalReminderRepository.remind(due, logger)).toBe("sent");
    expect(sent).toHaveLength(1);
  });

  it("asks for a plan paid once only on request, with a link to pay again", async () => {
    sent.length = 0;
    await setPeriodEnd(2.2, { interval: "one_time" });
    expect(await isDue()).toBe(false);
    const [due] = (await RenewalReminderRepository.findDue(NOW, true)).filter(
      (row) => row.id === subscriptionId,
    );
    expect(due).toBeDefined();
    if (due) {
      expect(await RenewalReminderRepository.remind(due, logger)).toBe("sent");
    }
    const [mail] = sent;
    const html = mail ? await render(mail.jsx) : "";
    expect(mail?.subject).not.toContain("verlängert");
    expect(html).toContain("/subscription/buy?lang=de-DE");
    expect(html).not.toContain("Karte");
    await setPeriodEnd(2, { interval: "month" });
  });

  it("reports a plan without a paid payment instead of mailing", async () => {
    sent.length = 0;
    await db
      .update(paymentTransactions)
      .set({ status: PaymentStatus.FAILED })
      .where(eq(paymentTransactions.id, paymentId));
    await setPeriodEnd(1.2);
    const [due] = (await RenewalReminderRepository.findDue(NOW)).filter(
      (row) => row.id === subscriptionId,
    );
    expect(due).toBeDefined();
    if (due) {
      expect(await RenewalReminderRepository.remind(due, logger)).toBe(
        "noPayment",
      );
    }
    expect(sent).toHaveLength(0);
  });
});
