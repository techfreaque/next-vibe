/**
 * Provider switch credits (real DB, Whop webhook path): a Stripe plan in the
 * middle of its paid month moves to Whop. The switch checkout pays for the
 * period that starts when the old one ends, so:
 * - checkout grants NO subscription credits and sends no welcome mail
 *   (same plan continuing), only one ops "plan moved" mail to the ops inboxes;
 * - the stored period starts at the old period end;
 * - the period-start task grants exactly one pack once that period starts,
 *   and a rerun (or a late duplicate webhook) never grants again.
 *
 * Stripe is stubbed out (getStripe -> null, so the old plan cancel is
 * recorded as failed); the only Whop API call (renewal date move) is a
 * stubbed fetch.
 */

import { eq, sql } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import Stripe from "stripe";
import { afterEach, expect, it, vi } from "vitest";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";

import { creditPacks, creditWallets } from "../../credits/db";
import { scopedTranslation as creditsScopedTranslation } from "../../credits/i18n";
import { EmailSendingRepository } from "../../messenger/providers/email/smtp-client/email-sending/repository";
import { paymentTransactions } from "../../payment/db";
import { PaymentProvider, PaymentStatus } from "../../payment/enum";
import { getWhopCredentials } from "../../payment/providers/whop/config";
import {
  encodeWhopSignatureHeaders,
  signWhopPayload,
} from "../../payment/providers/whop/signature";
import { StripeProvider } from "../../payment/providers/stripe/repository";
import { PaymentRepository } from "../../payment/repository";
import { subscriptions } from "../db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../enum";
import { subscriptionRenewalSessionKey } from "../renewal-key";
import { subscriptionProviderSwitches } from "./db";
import { OldPlanCancelMode, SwitchCarryOver, SwitchStatus } from "./enum";
import { ProviderSwitchRepository } from "./repository";
import { intervalMs } from "./rules";

const logger = createEndpointLogger(false, "en-US");
const secret = getWhopCredentials().webhookSecret;
const { t: creditsT } = creditsScopedTranslation.scopedT("en-US");

afterEach(() => {
  vi.restoreAllMocks();
});

type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

function deliver(
  type: string,
  data: { [key: string]: Json },
): ReturnType<typeof PaymentRepository.handleWebhook> {
  const id = `msg_${crypto.randomUUID().replaceAll("-", "")}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({
    id,
    type,
    api_version: "v1",
    api_version_date: "2026-11-25",
    timestamp: new Date().toISOString(),
    account_id: "biz_fixture",
    data,
  });
  const signature = signWhopPayload({
    secret: secret ?? "",
    id,
    timestamp,
    body,
  });
  return PaymentRepository.handleWebhook(
    body,
    encodeWhopSignatureHeaders({ id, timestamp, signature }),
    "en-US",
    logger,
    PaymentProvider.WHOP,
  );
}

/** Recipients of the ops "plan moved" mails (the signup mail of the test user is ignored). */
function switchMails(
  calls: Parameters<typeof EmailSendingRepository.sendEmail>[],
): string[] {
  return calls
    .filter(([params]) => params.subject.startsWith("Switch:"))
    .map(([params]) => params.toEmail);
}

async function subscriptionPacks(
  userId: string,
): Promise<Array<{ amount: number; sessionId: string | null }>> {
  const rows = await db
    .select({
      amount: creditPacks.originalAmount,
      sessionId: sql<string | null>`${creditPacks.metadata}->>'sessionId'`,
    })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditWallets.id, creditPacks.walletId))
    .where(
      sql`${creditWallets.userId} = ${userId} and ${creditPacks.source} = 'subscription_purchase'`,
    );
  return rows;
}

it.skipIf(!secret)(
  "moving a mid-period Stripe plan grants its credits at the new period start, once",
  async () => {
    await pgliteReady;
    const userEmail = `switch-credits-${crypto.randomUUID()}@example.test`;
    const created = await createTestUser(userEmail);
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const userId = created.data.user.id;
    const stripeSubId = `sub_${crypto.randomUUID().replaceAll("-", "")}`;
    const membershipId = `mem_${crypto.randomUUID().replaceAll("-", "")}`;
    const day = 86_400_000;
    const now = new Date(Math.floor(Date.now() / 1000) * 1000);
    const oldPeriodStart = new Date(now.getTime() - 2 * day);
    const oldPeriodEnd = new Date(now.getTime() + 28 * day);
    const newPeriodEnd = new Date(
      oldPeriodEnd.getTime() + intervalMs(BillingInterval.MONTHLY),
    );
    vi.spyOn(StripeProvider, "getStripe").mockReturnValue(null);
    const mail = vi
      .spyOn(EmailSendingRepository, "sendEmail")
      .mockImplementation(async () =>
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
    // Whop: membership lookup and the renewal-date move.
    vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      Response.json({
        id: membershipId,
        status: "active",
        cancel_at_period_end: false,
        current_period_start: now.toISOString(),
        current_period_end: newPeriodEnd.toISOString(),
      }),
    );
    try {
      await db.insert(subscriptions).values({
        userId,
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        productId: "subscription",
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: stripeSubId,
        currentPeriodStart: oldPeriodStart,
        currentPeriodEnd: oldPeriodEnd,
      });
      const [switchRow] = await db
        .insert(subscriptionProviderSwitches)
        .values({
          userId,
          fromProvider: PaymentProvider.STRIPE,
          fromSubscriptionId: stripeSubId,
          toProvider: PaymentProvider.WHOP,
          carryOver: SwitchCarryOver.EXTEND_FIRST_PERIOD,
          billingStartAt: oldPeriodEnd,
        })
        .returning({ id: subscriptionProviderSwitches.id });
      expect(switchRow).toBeDefined();
      if (!switchRow) {
        return;
      }

      const metadata = {
        userId,
        type: "subscription",
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        productId: "subscription",
        interval: "month",
        provider: PaymentProvider.WHOP,
        switchId: switchRow.id,
      };
      const payment = {
        id: `pay_${membershipId}`,
        status: "paid",
        billing_reason: "subscription_create",
        currency: "usd",
        total: {
          amount: "8.00",
          currency: "usd",
          decimals: 2,
          display_decimals: 2,
        },
        paid_at: now.toISOString(),
        created_at: now.toISOString(),
        membership_id: membershipId,
        checkout_configuration_id: `ch_${membershipId}`,
        metadata,
      };
      const paid = await deliver("payment.succeeded", payment);
      expect(paid.success, JSON.stringify(paid)).toBe(true);

      // Checkout: plan moved, period carried over, no credits, no mail.
      const [row] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(row).toMatchObject({
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membershipId,
        status: SubscriptionStatus.ACTIVE,
      });
      expect(row?.currentPeriodStart?.getTime()).toBe(oldPeriodEnd.getTime());
      expect(row?.currentPeriodEnd?.getTime()).toBe(newPeriodEnd.getTime());
      expect(await subscriptionPacks(userId)).toEqual([]);
      // Only the ops "plan moved" mail, nothing to the user.
      expect(switchMails(mail.mock.calls)).toEqual(conversionMailRecipients());
      expect(
        mail.mock.calls.some(([params]) => params.toEmail === userEmail),
      ).toBe(false);

      const [stored] = await db
        .select()
        .from(subscriptionProviderSwitches)
        .where(eq(subscriptionProviderSwitches.id, switchRow.id));
      expect(stored?.status).toBe(SwitchStatus.CANCEL_FAILED);
      expect(stored?.newPeriodStart?.getTime()).toBe(oldPeriodEnd.getTime());

      // Whop delivers the membership with its own (earlier) start: ours stays.
      const state = await deliver("membership.updated", {
        id: membershipId,
        status: "active",
        cancel_at_period_end: false,
        current_period_start: now.toISOString(),
        current_period_end: newPeriodEnd.toISOString(),
      });
      expect(state.success).toBe(true);
      const [afterState] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(afterState?.currentPeriodStart?.getTime()).toBe(
        oldPeriodEnd.getTime(),
      );

      // Before the new period: the task grants nothing.
      const early = await ProviderSwitchRepository.grantDuePeriodStarts(
        logger,
        creditsT,
        new Date(oldPeriodEnd.getTime() - 60_000),
      );
      expect(early.granted).toBe(0);
      expect(await subscriptionPacks(userId)).toEqual([]);

      // Refunded before the start: no credits, whatever the plan row says.
      const atStart = new Date(oldPeriodEnd.getTime() + 60_000);
      const ownPayment = eq(paymentTransactions.userId, userId);
      const reversed = await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.REFUNDED })
        .where(ownPayment)
        .returning({ id: paymentTransactions.id });
      expect(reversed).toHaveLength(1);
      const refunded = await ProviderSwitchRepository.grantDuePeriodStarts(
        logger,
        creditsT,
        atStart,
      );
      expect(refunded.granted).toBe(0);
      await db
        .update(paymentTransactions)
        .set({ status: PaymentStatus.SUCCEEDED })
        .where(ownPayment);

      // New period started: exactly one grant, keyed on the period.
      const first = await ProviderSwitchRepository.grantDuePeriodStarts(
        logger,
        creditsT,
        atStart,
      );
      expect(first.granted).toBe(1);
      const again = await ProviderSwitchRepository.grantDuePeriodStarts(
        logger,
        creditsT,
        new Date(atStart.getTime() + 15 * 60_000),
      );
      expect(again.granted).toBe(0);
      // A duplicate checkout webhook never grants either.
      const duplicate = await deliver("payment.succeeded", payment);
      expect(duplicate.success).toBe(true);

      const packs = await subscriptionPacks(userId);
      expect(packs).toHaveLength(1);
      expect(packs[0]?.sessionId).toBe(
        subscriptionRenewalSessionKey(membershipId, newPeriodEnd.getTime()),
      );
      // Still the single ops mail: replays never mail again.
      expect(switchMails(mail.mock.calls)).toEqual(conversionMailRecipients());
    } finally {
      await deleteTestUser(userId);
    }
  },
);

/**
 * Buy page or chat offer instead of the move card: no switch row exists, but
 * a paused Stripe account still holds the lapsed plan open and would bill it
 * again once charges resume.
 */
for (const { oldStatus, remoteStatus, stops } of [
  { oldStatus: SubscriptionStatus.PAST_DUE, remoteStatus: "active", stops: 1 },
  { oldStatus: SubscriptionStatus.CANCELED, remoteStatus: "active", stops: 1 },
  {
    oldStatus: SubscriptionStatus.CANCELED,
    remoteStatus: "canceled",
    stops: 0,
  },
]) {
  it.skipIf(!secret)(
    `buying a plan on Whop stops a lapsed Stripe plan once (${oldStatus}, Stripe says ${remoteStatus})`,
    async () => {
      await pgliteReady;
      const created = await createTestUser(
        `replaced-stripe-${crypto.randomUUID()}@example.test`,
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const userId = created.data.user.id;
      const stripeSubId = `sub_${crypto.randomUUID().replaceAll("-", "")}`;
      const membershipId = `mem_${crypto.randomUUID().replaceAll("-", "")}`;
      const day = 86_400_000;
      const now = new Date(Math.floor(Date.now() / 1000) * 1000);
      const cancels: string[] = [];
      const stripe = new Stripe("sk_test_replaced_plan_fixture", {
        maxNetworkRetries: 0,
        httpClient: Stripe.createFetchHttpClient(
          Object.assign(
            async (
              input: string | URL | Request,
              init?: RequestInit,
            ): Promise<Response> => {
              const url = input instanceof Request ? input.url : String(input);
              if (init?.method === "DELETE") {
                cancels.push(url);
              }
              return Response.json({
                id: stripeSubId,
                object: "subscription",
                status: init?.method === "DELETE" ? "canceled" : remoteStatus,
              });
            },
            { preconnect: fetch.preconnect },
          ),
        ),
      });
      vi.spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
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
      vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
        Response.json({
          id: membershipId,
          status: "active",
          cancel_at_period_end: false,
          current_period_start: now.toISOString(),
          current_period_end: new Date(now.getTime() + 30 * day).toISOString(),
        }),
      );
      try {
        await db.insert(subscriptions).values({
          userId,
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.MONTHLY,
          productId: "subscription",
          status: oldStatus,
          provider: PaymentProvider.STRIPE,
          providerSubscriptionId: stripeSubId,
          currentPeriodStart: new Date(now.getTime() - 38 * day),
          currentPeriodEnd: new Date(now.getTime() - 8 * day),
          paymentFailedAt: new Date(now.getTime() - 8 * day),
          gracePeriodEndsAt: new Date(now.getTime() - day),
        });
        const payment = {
          id: `pay_${membershipId}`,
          status: "paid",
          billing_reason: "subscription_create",
          currency: "usd",
          total: {
            amount: "8.00",
            currency: "usd",
            decimals: 2,
            display_decimals: 2,
          },
          paid_at: now.toISOString(),
          created_at: now.toISOString(),
          membership_id: membershipId,
          checkout_configuration_id: `ch_${membershipId}`,
          metadata: {
            userId,
            type: "subscription",
            planId: SubscriptionPlan.SUBSCRIPTION,
            billingInterval: BillingInterval.MONTHLY,
            productId: "subscription",
            interval: "month",
            provider: PaymentProvider.WHOP,
          },
        };
        for (let delivery = 0; delivery < 2; delivery++) {
          const paid = await deliver("payment.succeeded", payment);
          expect(paid.success, JSON.stringify(paid)).toBe(true);
        }

        const [row] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, userId));
        expect(row).toMatchObject({
          provider: PaymentProvider.WHOP,
          providerSubscriptionId: membershipId,
          status: SubscriptionStatus.ACTIVE,
          gracePeriodEndsAt: null,
        });
        expect(await subscriptionPacks(userId)).toHaveLength(1);
        expect(cancels).toHaveLength(stops);
        const moves = await db
          .select()
          .from(subscriptionProviderSwitches)
          .where(eq(subscriptionProviderSwitches.userId, userId));
        expect(moves).toHaveLength(stops);
        if (stops > 0) {
          expect(cancels[0]).toContain(stripeSubId);
          expect(moves[0]).toMatchObject({
            fromSubscriptionId: stripeSubId,
            toSubscriptionId: membershipId,
            status: SwitchStatus.COMPLETED,
            cancelMode: OldPlanCancelMode.IMMEDIATE,
          });
          expect(await ProviderSwitchRepository.isMovedAway(stripeSubId)).toBe(
            true,
          );
        }
      } finally {
        await deleteTestUser(userId);
      }
    },
  );
}
