/**
 * Whop webhooks end to end through PaymentRepository.handleWebhook (real DB):
 * a signed payment.succeeded grants a credit pack once; a plan's first
 * payment stores the Whop subscription and its credits; membership.updated
 * flips cancel-at-period-end; a renewal books the payment and the next
 * period; a deactivated membership ends the plan.
 *
 * Signed with a fixture secret. The provider API uses stubbed responses.
 */

import { and, eq, inArray, sql } from "drizzle-orm";
import * as providerTransport from "next-vibe/agent/ai-stream/testing/fetch-cache";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { success } from "next-vibe/core/route/response.schema";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { creditPacks, creditTransactions, creditWallets } from "../../../credits/db";
import { CreditTransactionType } from "../../../credits/enum";
import { conversionMailRecipients } from "../../../leads/growth/conversion-mail/recipients";
import { EmailSendingRepository } from "../../../messenger/providers/email/smtp-client/email-sending/repository";
import {
  getTierCredits,
  ProductIds,
  productsRepository,
} from "../../../products/repository-client";
import { ReferralRepository } from "../../../referral/repository";
import { subscriptions } from "../../../subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../../../subscription/enum";
import { recoverWhopPlannedRenewal } from "../../../subscription/planned-change";
import { subscriptionRenewalSessionKey } from "../../../subscription/renewal-key";
import {
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_PAYMENT_ID_KEY,
  RISK_HOLD_VOID_FAILURE_CODE,
  RiskHoldState,
} from "../../checkout/risk-hold";
import { findUnpaidCheckout } from "../../checkout/unpaid";
import { paymentDisputes, paymentRefunds, paymentTransactions, paymentWebhooks } from "../../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../../enum";
import { readWhopRefundIntent } from "../../refund/eligibility";
import { PaymentRepository } from "../../repository";
import { loadCardPaymentsBlock } from "../../risk/card-block/state";
import * as riskReview from "../../risk/review-alert";
import { protectiveRefundPayments } from "../../risk/protective-refund/db";
import { cardholderTokenKeys } from "../../risk/card-identity/name-tokens";
import {
  whopCardFingerprint,
  whopCardNumberKey,
} from "../../risk/card-identity/whop";
import * as whopRules from "../../risk/hold-review/whop-rules";
import * as whopApi from "./api";
import { cardholderComparisonKey } from "./attempt-evidence";
import { switchDelayedWhopCheckout } from "./card-switch";
import { checkPendingBankDebit } from "./delayed-checkout";
import * as whopConfig from "./config";
import { whopPrefilledUrl, WhopProvider } from "./repository";
import { encodeWhopSignatureHeaders, signWhopPayload } from "./signature";

const logger = createEndpointLogger(false, "en-US");
const secret = "ws_fixture";

type WhopFetch = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

function hasRequestTransport(
  transport: typeof providerTransport,
): transport is typeof providerTransport & {
  fetchProviderForRequest: WhopFetch;
} {
  return (
    "fetchProviderForRequest" in transport &&
    typeof transport.fetchProviderForRequest === "function"
  );
}

function stubWhopFetch(respond: WhopFetch): void {
  vi.spyOn(globalThis, "fetch").mockImplementation(respond);
  if (hasRequestTransport(providerTransport)) {
    const transport: { fetchProviderForRequest: WhopFetch } = providerTransport;
    vi.spyOn(transport, "fetchProviderForRequest").mockImplementation(respond);
  }
}

function resetProviderMocks(): void {
  vi.restoreAllMocks();
  vi.spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    apiKey: "sandbox-fixture",
    baseUrl: "https://whop-fixture.invalid",
    accountId: "biz_fixture",
    webhookSecret: secret,
  });
}

beforeEach(resetProviderMocks);

afterEach(() => {
  vi.restoreAllMocks();
});

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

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
    secret,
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

function stubMembership(membership: { [key: string]: Json }): void {
  stubWhopFetch(async () => Response.json(membership));
}

async function packsFor(sessionId: string): Promise<number[]> {
  const rows = await db
    .select({ amount: creditPacks.originalAmount })
    .from(creditPacks)
    .where(sql`${creditPacks.metadata}->>'sessionId' = ${sessionId}`);
  return rows.map((row) => row.amount);
}

async function remainingFor(sessionId: string): Promise<number[]> {
  const rows = await db
    .select({ remaining: creditPacks.remaining })
    .from(creditPacks)
    .where(sql`${creditPacks.metadata}->>'sessionId' = ${sessionId}`);
  return rows.map((row) => row.remaining);
}

const money = (amount: string): { [key: string]: Json } => ({
  amount,
  currency: "usd",
  decimals: 2,
  display_decimals: 2,
});

it("rejects a forged Whop webhook", async () => {
  const body = JSON.stringify({
    id: "msg_x",
    type: "payment.succeeded",
    data: { id: "pay_x" },
  });
  const result = await PaymentRepository.handleWebhook(
    body,
    encodeWhopSignatureHeaders({
      id: "msg_x",
      timestamp: String(Math.floor(Date.now() / 1000)),
      signature: "v1,Zm9yZ2Vk",
    }),
    "en-US",
    logger,
    PaymentProvider.WHOP,
  );
  expect(result.success).toBe(false);
});

it.each(["Whop's page", "our own page"])(
  "grants a Whop credit pack paid on %s once, however often the payment arrives",
  async (page) => {
  await pgliteReady;
  const created = await createTestUser(
    `whop-pack-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const checkoutId = `ch_${crypto.randomUUID().replaceAll("-", "")}`;
  const paymentId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    const payment = {
      id: paymentId,
      status: "paid",
      substatus: "succeeded",
      billing_reason: "one_time",
      currency: "usd",
      subtotal: money("20.00"),
      total: money("24.00"),
      tax_amount: money("4.00"),
      usd_total: money("24.01"),
      paid_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      membership_id: null,
      // Whop names the checkout only for its own page; our form does it itself.
      checkout_configuration_id: page === "our own page" ? null : checkoutId,
      metadata: {
        ...(page === "our own page" && { [whopApi.WHOP_CHECKOUT_ID_KEY]: checkoutId }),
        userId,
        type: "credit_pack",
        productId: "credit_pack",
        quantity: "4",
        totalAmount: "20",
        totalCredits: "2000",
        provider: PaymentProvider.WHOP,
      },
    };
    const first = await deliver("payment.succeeded", payment);
    expect(first.success, JSON.stringify(first)).toBe(true);
    const again = await deliver("payment.succeeded", payment);
    expect(again.success).toBe(true);

    expect(await packsFor(checkoutId)).toEqual([2000]);
    const [transaction] = await db
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.providerSessionId, checkoutId),
        ),
      );
    expect(transaction).toMatchObject({
      userId,
      status: PaymentStatus.SUCCEEDED,
      providerPaymentIntentId: paymentId,
      amount: "20.00",
      currency: "USD",
    });
  } finally {
    await deleteTestUser(userId);
  }
},
);

it("keeps the review verdict when a second try on the same card page is declined", async () => {
  const created = await createTestUser(
    `whop-reviewed-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const session = `ch_${crypto.randomUUID()}`;
  const metadata = { type: "subscription", planId: SubscriptionPlan.SUBSCRIPTION };
  const row: Pick<
    typeof paymentTransactions.$inferInsert,
    "userId" | "amount" | "currency" | "provider" | "mode" | "status"
  > = {
    userId,
    amount: "20.00",
    currency: "USD",
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.SUBSCRIPTION,
    status: PaymentStatus.FAILED,
  };
  try {
    await db.insert(paymentTransactions).values([
      {
        ...row,
        providerSessionId: session,
        failureCode: RISK_HOLD_VOID_FAILURE_CODE,
        metadata: {
          ...metadata,
          [RISK_HOLD_METADATA_KEY]: RiskHoldState.VOIDED,
          [RISK_HOLD_PAYMENT_ID_KEY]: "pay_reviewed",
        },
        createdAt: new Date(Date.now() - 120_000),
      },
      {
        ...row,
        providerSessionId: `pay_${crypto.randomUUID()}`,
        failureCode: "insufficient_funds",
        metadata: { ...metadata, checkoutSessionId: session },
        createdAt: new Date(Date.now() - 60_000),
      },
    ]);
    expect(await findUnpaidCheckout(userId)).toMatchObject({
      status: "failed",
      failureCode: RISK_HOLD_VOID_FAILURE_CODE,
      paymentId: "pay_reviewed",
    });
  } finally {
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
});

it("keeps same-checkout failures separate and promotes the exact paid retry once", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `whop-declined-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const checkoutId = `ch_${crypto.randomUUID().replaceAll("-", "")}`;
  const declinedId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
  const retryId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
  const now = Date.now();
  const checkoutCreatedAt = new Date(now - 5 * 60 * 1000);
  const attemptedAt = new Date(now - 1000).toISOString();
  const metadata = {
    userId,
    type: "credit_pack",
    productId: "credit_pack",
    quantity: "1",
    totalAmount: "5",
    totalCredits: "500",
    provider: PaymentProvider.WHOP,
  };
  const rowFor = async (): Promise<
    typeof paymentTransactions.$inferSelect | undefined
  > => {
    const [row] = await db
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.providerSessionId, checkoutId),
        ),
      );
    return row;
  };
  const attempts = (): Promise<(typeof paymentTransactions.$inferSelect)[]> =>
    db
      .select()
      .from(paymentTransactions)
      .where(
        inArray(paymentTransactions.providerPaymentIntentId, [
          declinedId,
          retryId,
        ]),
      );
  try {
    stubWhopFetch(async () => Response.json({ id: checkoutId, deleted: true }));
    const publishWatch = vi
      .spyOn(whopRules, "syncSavedCardWatchRule")
      .mockImplementation(async () => {
        expect(await attempts()).toContainEqual(
          expect.objectContaining({
            providerPaymentIntentId: declinedId,
            status: PaymentStatus.FAILED,
          }),
        );
      });
    await db.insert(paymentTransactions).values({
      userId,
      providerSessionId: checkoutId,
      amount: "5.00",
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      metadata,
      createdAt: checkoutCreatedAt,
    });
    const declinedPayload = {
      id: declinedId,
      status: "open",
      substatus: "blocked",
      billing_reason: "one_time",
      currency: "usd",
      total: money("5.00"),
      checkout_configuration_id: checkoutId,
      decline_code: "bank_declined",
      failure_message: "Whop blocked this high-risk payment.",
      last_payment_attempt_at: new Date(now - 2000).toISOString(),
      user: { id: "user_declined_fixture" },
      billing_address: {
        name: "  Ａda   Test ",
        line1: "A private fixture address",
      },
      payment_instrument: {
        card: {
          brand: "visa",
          issuer_identification_number: "42424299",
          last4: "3456",
          exp_month: 8,
          exp_year: 2030,
        },
      },
    };
    for (const result of await Promise.all([
      deliver("payment.failed", declinedPayload),
      deliver("payment.created", declinedPayload),
    ])) {
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    expect(publishWatch).toHaveBeenCalled();
    const blockedPayload = {
      ...declinedPayload,
      id: retryId,
      substatus: "failed",
      decline_code: null,
      last_payment_attempt_at: attemptedAt,
      user: { id: "user_retry_fixture" },
    };
    expect((await deliver("payment.canceled", blockedPayload)).success).toBe(
      true,
    );
    expect(await rowFor()).toMatchObject({
      status: PaymentStatus.PENDING,
      failureCode: null,
    });
    expect(await findUnpaidCheckout(userId)).toMatchObject({
      status: "failed",
      kind: "credits",
      failureCode: "high_risk",
      createdAt: attemptedAt,
    });
    expect(await packsFor(checkoutId)).toEqual([]);
    const failedRows = await attempts();
    expect(failedRows).toHaveLength(2);
    expect(failedRows).toContainEqual(
      expect.objectContaining({
        userId,
        providerPaymentIntentId: declinedId,
        status: PaymentStatus.FAILED,
        failureCode: "bank_declined",
      }),
    );
    const blockedRow = failedRows.find(
      (row) => row.providerPaymentIntentId === retryId,
    );
    const whopAttempt = {
      providerAccount: "user_retry_fixture",
      attemptedAt,
      cardFingerprint: whopCardFingerprint({
        brand: "visa",
        issuer_identification_number: "42424299",
        last4: "3456",
        exp_month: 8,
        exp_year: 2030,
      }),
      cardNumberKey: whopCardNumberKey({
        brand: "visa",
        issuer_identification_number: "42424299",
        last4: "3456",
        exp_month: 8,
        exp_year: 2030,
      }),
      cardholderTokens: cardholderTokenKeys("ada test"),
      cardholderKey: cardholderComparisonKey("ada test"),
    };
    expect(blockedRow).toMatchObject({
      userId,
      status: PaymentStatus.FAILED,
      failureCode: "high_risk",
      metadata: {
        checkoutSessionId: checkoutId,
        type: "credit_pack",
        whopAttempt,
      },
    });
    const storedEvidence = await db
      .select({ data: paymentWebhooks.data })
      .from(paymentWebhooks)
      .where(
        sql`(${paymentWebhooks.data} #>> '{}')::jsonb->'data'->>'id' = ${retryId}`,
      );
    expect(storedEvidence).toHaveLength(1);
    expect(JSON.stringify(storedEvidence)).not.toContain(
      "A private fixture address",
    );
    expect(JSON.stringify(blockedRow?.metadata)).not.toContain("424242");

    const paidPayload = {
      id: retryId,
      status: "paid",
      substatus: "succeeded",
      billing_reason: "one_time",
      currency: "usd",
      total: money("5.00"),
      paid_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      membership_id: null,
      checkout_configuration_id: checkoutId,
      metadata,
    };
    const paid = await deliver("payment.succeeded", paidPayload);
    expect(paid.success, JSON.stringify(paid)).toBe(true);
    expect((await deliver("payment.succeeded", paidPayload)).success).toBe(
      true,
    );
    expect((await deliver("payment.failed", blockedPayload)).success).toBe(
      true,
    );
    expect(await rowFor()).toMatchObject({
      id: blockedRow?.id,
      status: PaymentStatus.SUCCEEDED,
      providerPaymentIntentId: retryId,
      failureCode: "high_risk",
      createdAt: checkoutCreatedAt,
      metadata: { whopAttempt },
    });
    expect(await attempts()).toHaveLength(2);
    expect(await packsFor(checkoutId)).toEqual([500]);
    expect(await findUnpaidCheckout(userId)).toBeNull();
  } finally {
    await db
      .delete(paymentWebhooks)
      .where(
        sql`(${paymentWebhooks.data} #>> '{}')::jsonb->'data'->>'id' in (${declinedId}, ${retryId})`,
      );
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
});

it.each(["upgrade", "downgrade"])(
  "applies a paid Whop %s once after a decline and a lost webhook",
  async (direction) => {
    const downgrade = direction === "downgrade";
    const currentProduct = downgrade
      ? ProductIds.SUBSCRIPTION_ULTRA
      : ProductIds.SUBSCRIPTION;
    const targetProduct = downgrade
      ? ProductIds.SUBSCRIPTION
      : ProductIds.SUBSCRIPTION_PLUS;
    const currentPlan = downgrade
      ? SubscriptionPlan.ULTRA
      : SubscriptionPlan.SUBSCRIPTION;
    const targetPlan = downgrade
      ? SubscriptionPlan.SUBSCRIPTION
      : SubscriptionPlan.PLUS;
    const firstAmount = productsRepository
      .getProduct(currentProduct, "en-US", "month")
      .price.toFixed(2);
    await pgliteReady;
    const created = await createTestUser(
      `whop-plan-${crypto.randomUUID()}@example.test`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const userId = created.data.user.id;
    const membershipId = `mem_${crypto.randomUUID().replaceAll("-", "")}`;
    const checkoutId = `ch_${crypto.randomUUID().replaceAll("-", "")}`;
    const day = 86_400_000;
    const start = new Date(Math.floor(Date.now() / 1000) * 1000);
    const end = new Date(start.getTime() + 30 * day);
    const nextEnd = new Date(end.getTime() + 30 * day);
    const metadata = {
      userId,
      type: "subscription",
      planId: currentPlan,
      billingInterval: BillingInterval.MONTHLY,
      productId: currentProduct,
      interval: "month",
      provider: PaymentProvider.WHOP,
    };
    try {
      stubMembership({
        id: membershipId,
        status: "active",
        cancel_at_period_end: false,
        current_period_start: start.toISOString(),
        current_period_end: end.toISOString(),
        metadata,
      });
      const first = await deliver("payment.succeeded", {
        id: `pay_first_${membershipId}`,
        status: "paid",
        billing_reason: "subscription_create",
        currency: "usd",
        total: money(firstAmount),
        paid_at: start.toISOString(),
        created_at: start.toISOString(),
        membership_id: membershipId,
        checkout_configuration_id: checkoutId,
        metadata,
      });
      expect(first.success, JSON.stringify(first)).toBe(true);
      const [checkout] = await db
        .select({ metadata: paymentTransactions.metadata })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerSessionId, checkoutId));
      expect(checkout?.metadata).toMatchObject({
        subscriptionId: membershipId,
        creditGrantPeriod: { startMs: start.getTime(), endMs: end.getTime() },
      });

      const [row] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(row).toMatchObject({
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membershipId,
        status: SubscriptionStatus.ACTIVE,
        billingInterval: BillingInterval.MONTHLY,
      });
      expect(row?.currentPeriodEnd?.getTime()).toBe(end.getTime());
      expect(
        await packsFor(
          subscriptionRenewalSessionKey(membershipId, end.getTime()),
        ),
      ).toHaveLength(1);

      const cancel = await deliver("membership.updated", {
        id: membershipId,
        status: "active",
        cancel_at_period_end: true,
        current_period_start: start.toISOString(),
        current_period_end: end.toISOString(),
      });
      expect(cancel.success).toBe(true);
      const [canceling] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(canceling?.cancelAtPeriodEnd).toBe(true);
      expect(canceling?.status).toBe(SubscriptionStatus.ACTIVE);

      const uncancel = await deliver("membership.updated", {
        id: membershipId,
        status: "active",
        cancel_at_period_end: false,
        current_period_start: start.toISOString(),
        current_period_end: end.toISOString(),
      });
      expect(uncancel.success).toBe(true);

      resetProviderMocks();
      stubMembership({
        id: membershipId,
        status: "active",
        current_period_start: end.toISOString(),
        current_period_end: nextEnd.toISOString(),
      });
      const renewalId = `pay_cycle_${membershipId}`;
      const renewalAttemptAt = end.toISOString();
      const renewalAmount = productsRepository
        .getProduct(targetProduct, "en-US", "month")
        .price.toFixed(2);
      const variantId = "plan_paid_renewal_fixture";
      await db
        .update(paymentTransactions)
        .set({
          metadata: sql`${paymentTransactions.metadata} || jsonb_build_object('plannedChange', ${JSON.stringify(
            {
              plan: targetPlan,
              at: end.toISOString(),
              amountMinor: Math.round(Number(renewalAmount) * 100),
              currency: "USD",
              quoteKey: `${membershipId}:${variantId}:fixture`,
            },
          )}::jsonb)`,
        })
        .where(eq(paymentTransactions.providerSessionId, checkoutId));
      expect(
        (
          await deliver("membership.updated", {
            id: membershipId,
            status: "active",
            cancel_at_period_end: false,
            current_period_start: end.toISOString(),
            current_period_end: nextEnd.toISOString(),
          })
        ).success,
      ).toBe(true);
      const [awaitingPaidEvent] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(awaitingPaidEvent?.currentPeriodEnd).toEqual(end);
      expect(awaitingPaidEvent?.planId).toBe(currentPlan);
      const refusalMail = vi.spyOn(EmailSendingRepository, "sendEmail");
      refusalMail.mockClear();
      const declinedRenewal = await deliver("payment.failed", {
        id: renewalId,
        status: "open",
        substatus: "failed",
        billing_reason: "subscription_cycle",
        currency: "usd",
        total: money(renewalAmount),
        decline_code: "expired_card",
        variant_id: variantId,
        last_payment_attempt_at: renewalAttemptAt,
        membership_id: membershipId,
      });
      expect(declinedRenewal.success, JSON.stringify(declinedRenewal)).toBe(
        true,
      );
      expect(
        refusalMail.mock.calls
          .filter(
            ([params]) =>
              params.templateId === "conversion-subscriptionRefused",
          )
          .map(([params]) => params.toEmail),
      ).toEqual(conversionMailRecipients());
      const [attemptedRenewal] = await db
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerPaymentIntentId, renewalId));
      expect(attemptedRenewal).toMatchObject({
        userId,
        status: PaymentStatus.FAILED,
        failureCode: "expired_card",
      });
      const [inGrace] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(inGrace?.status).toBe(SubscriptionStatus.PAST_DUE);
      expect(inGrace?.gracePeriodEndsAt).not.toBeNull();
      expect(inGrace?.planId).toBe(currentPlan);
      expect(
        await packsFor(
          subscriptionRenewalSessionKey(membershipId, nextEnd.getTime()),
        ),
      ).toEqual([]);
      resetProviderMocks();
      const membership = {
        id: membershipId,
        status: "active",
        current_period_start: end.toISOString(),
        current_period_end: nextEnd.toISOString(),
      };
      const paidAt = new Date(end.getTime() + 1000);
      const data = {
        id: renewalId,
        account_id: "biz_fixture",
        status: "paid",
        substatus: "succeeded",
        billing_reason: "subscription_cycle",
        currency: "usd",
        total: money(renewalAmount),
        paid_at: paidAt.toISOString(),
        membership_id: membershipId,
        variant_id: variantId,
        metadata,
      };
      vi.spyOn(whopApi, "getWhopAccountId").mockResolvedValue({
        ok: true,
        data: "biz_fixture",
      });
      stubWhopFetch(async (input) => {
        const url = new URL(String(input));
        if (url.pathname.endsWith(`/variants/${variantId}`)) {
          return Response.json({
            id: variantId,
            billing_type: "renewal",
            billing_period: 30,
            metadata: { ubProductId: targetProduct },
          });
        }
        if (
          url.pathname.endsWith("/payments") &&
          url.searchParams.get("membership_id") === membershipId
        ) {
          return Response.json({
            data: [data],
            page_info: { has_next_page: false, end_cursor: null },
          });
        }
        return Response.json(membership);
      });
      const referral = vi.spyOn(
        ReferralRepository,
        "applyReferralPayoutOnPayment",
      );
      const mail = vi.spyOn(EmailSendingRepository, "sendEmail");
      mail.mockClear();
      // The success webhook was lost. Recover the paid period from Whop, then
      // verify that a late signed replay does not grant or pay out again.
      expect(
        await recoverWhopPlannedRenewal({
          membership,
          userId,
          previousEnd: end,
          locale: "en-US",
          logger,
        }),
      ).toMatchObject({ ok: true });
      expect((await deliver("payment.succeeded", data)).success).toBe(true);
      expect((await deliver("payment.succeeded", data)).success).toBe(true);
      // The reconcile found it, two webhooks followed: one "paid after all"
      // per inbox and no plain renewal mail beside it.
      expect(
        mail.mock.calls
          .filter(([params]) =>
            params.templateId?.startsWith("conversion-subscription"),
          )
          .map(([params]) => [params.templateId, params.toEmail]),
      ).toEqual(
        conversionMailRecipients().map((to) => [
          "conversion-subscriptionRecovered",
          to,
        ]),
      );
      expect(referral).toHaveBeenCalledTimes(1);
      expect(referral).toHaveBeenCalledWith(
        attemptedRenewal?.id,
        userId,
        expect.any(Number),
        logger,
        "en-US",
        getTierCredits(targetProduct),
        paidAt,
      );
      const [renewed] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(renewed?.currentPeriodEnd?.getTime()).toBe(nextEnd.getTime());
      expect(renewed?.cancelAtPeriodEnd).toBe(false);
      expect(renewed?.planId).toBe(targetPlan);
      expect(renewed?.providerSubscriptionId).toBe(membershipId);
      expect(
        await packsFor(
          subscriptionRenewalSessionKey(membershipId, nextEnd.getTime()),
        ),
      ).toEqual([getTierCredits(targetProduct)]);
      const renewalRows = await db
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerPaymentIntentId, renewalId));
      expect(renewalRows).toHaveLength(1);
      expect(renewalRows[0]).toMatchObject({
        id: attemptedRenewal?.id,
        provider: PaymentProvider.WHOP,
        amount: renewalAmount,
        status: PaymentStatus.SUCCEEDED,
        failureCode: "expired_card",
        providerInvoiceId: renewalId,
        providerPaymentIntentId: renewalId,
        createdAt: new Date(end.getTime() + 1000),
        metadata: {
          creditGrantPeriod: {
            startMs: end.getTime(),
            endMs: nextEnd.getTime(),
          },
          whopAttempt: { attemptedAt: renewalAttemptAt },
        },
      });

      // Refunds arrive with the Whop payment id only. The first payment's
      // row is keyed by its checkout id and its credits by the membership
      // period: each refund must revoke exactly the period it paid for.
      const firstKey = subscriptionRenewalSessionKey(
        membershipId,
        end.getTime(),
      );
      const renewalKey = subscriptionRenewalSessionKey(
        membershipId,
        nextEnd.getTime(),
      );
      const stubRefundedPayment = (
        id: string,
        paidAt: Date,
        amount = firstAmount,
      ): void => {
        resetProviderMocks();
        stubWhopFetch(async () =>
          Response.json({
            id,
            status: "paid",
            total: money(amount),
            refunded_amount: money(amount),
            created_at: paidAt.toISOString(),
          }),
        );
      };
      stubRefundedPayment(`pay_first_${membershipId}`, start);
      const refundFirst = await deliver("refund.created", {
        id: `rf_first_${membershipId}`,
        status: "succeeded",
        payment_id: `pay_first_${membershipId}`,
        amount: money(firstAmount),
      });
      expect(refundFirst.success, JSON.stringify(refundFirst)).toBe(true);
      expect(await remainingFor(firstKey)).toEqual([0]);
      expect(await remainingFor(renewalKey)).toEqual([
        getTierCredits(targetProduct),
      ]);
      // The money record: the payments list and revenue reports read it.
      const refundRows = await db
        .select()
        .from(paymentRefunds)
        .where(eq(paymentRefunds.providerRefundId, `rf_first_${membershipId}`));
      expect(refundRows).toHaveLength(1);
      expect(refundRows[0]).toMatchObject({
        userId,
        amount: firstAmount,
        currency: "USD",
        status: RefundStatus.SUCCEEDED,
      });

      stubRefundedPayment(
        renewalId,
        new Date(end.getTime() + 1000),
        renewalAmount,
      );
      const refundRenewal = await deliver("refund.created", {
        id: `rf_cycle_${membershipId}`,
        status: "succeeded",
        payment_id: renewalId,
        amount: money(renewalAmount),
      });
      expect(refundRenewal.success, JSON.stringify(refundRenewal)).toBe(true);
      expect(await remainingFor(renewalKey)).toEqual([0]);
      // A redelivered refund is stored once, on the payment it refunded.
      stubRefundedPayment(
        renewalId,
        new Date(end.getTime() + 1000),
        renewalAmount,
      );
      const again = await deliver("refund.updated", {
        id: `rf_cycle_${membershipId}`,
        status: "succeeded",
        payment_id: renewalId,
        amount: money(renewalAmount),
      });
      expect(again.success, JSON.stringify(again)).toBe(true);
      const cycleRefunds = await db
        .select({
          amount: paymentRefunds.amount,
          transactionId: paymentRefunds.transactionId,
        })
        .from(paymentRefunds)
        .where(eq(paymentRefunds.providerRefundId, `rf_cycle_${membershipId}`));
      expect(cycleRefunds).toEqual([
        { amount: renewalAmount, transactionId: renewalRows[0]?.id ?? "" },
      ]);

      const ended = await deliver("membership.updated", {
        id: membershipId,
        status: "canceled",
        cancel_at_period_end: false,
        current_period_start: end.toISOString(),
        current_period_end: nextEnd.toISOString(),
      });
      expect(ended.success).toBe(true);
      const [final] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(final?.status).toBe(SubscriptionStatus.CANCELED);
    } finally {
      await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
      await deleteTestUser(userId);
    }
  },
);

it("reviews payment method changes on the signed attempt before any payment settles", async () => {
  await pgliteReady;
  const created = await createTestUser(`whop-methods-${crypto.randomUUID()}@example.test`);
  if (!created.success) {
    throw new Error("test user setup failed");
  }
  const userId = created.data.user.id;
  const checkoutId = `ch_${crypto.randomUUID()}`;
  const pay = () => `pay_${crypto.randomUUID()}`;
  const mail = vi.spyOn(riskReview, "sendRiskReviewAlert").mockResolvedValue(true);
  try {
    await db.insert(paymentTransactions).values({
      userId,
      providerSessionId: checkoutId,
      amount: "5.00",
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      metadata: { type: "credit_pack", productId: ProductIds.CREDIT_PACK },
    });
    const early = { checkout_configuration_id: checkoutId };
    expect((await deliver("setup_intent.succeeded", {
      ...early, id: `seti_${crypto.randomUUID()}`,
      payment_method_type: "us_bank_account", payment_method_id: "payt_bank_1",
    })).success).toBe(true);
    expect((await deliver("payment.pending", {
      ...early, id: pay(), status: "pending", payment_method_type: "us_bank_account",
    })).success).toBe(true);
    expect((await deliver("payment.created", {
      ...early, id: pay(), status: "open", payment_method_type: "card",
      payment_method_id: "payt_card",
    })).success).toBe(true);
    expect(mail).not.toHaveBeenCalled();
    expect((await deliver("payment.created", {
      ...early, id: pay(), status: "open", payment_method_type: "us_bank_account",
      payment_method_id: "payt_bank_2",
    })).success).toBe(true);
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0]?.[0]).toMatchObject({ userId, reason: "methodVelocity" });
    expect(await checkPendingBankDebit(userId, { productId: ProductIds.CREDIT_PACK }, "en-US")).toMatchObject({
      success: false, errorType: { errorCode: 409 },
    });
    const transactions = await db.select({ status: paymentTransactions.status })
      .from(paymentTransactions).where(eq(paymentTransactions.userId, userId));
    expect(transactions).toEqual([{ status: PaymentStatus.PENDING }]);
  } finally {
    await deleteTestUser(userId);
  }
});

it.each([
  "settles",
  "fails",
  "cancels",
  "cancels before pending",
  "card first",
  "debit first",
])("handles a delayed payment that %s", async (outcome) => {
  await pgliteReady;
  const created = await createTestUser(
    `whop-delayed-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const nonce = crypto.randomUUID();
  const checkoutId = `ch_debit_${nonce}`;
  const cardCheckoutId = `ch_card_${nonce}`;
  const bankDebit = outcome !== "card first" && outcome !== "debit first";
  const item = { planId: SubscriptionPlan.SUBSCRIPTION, billingInterval: BillingInterval.MONTHLY };
  const debitId = `pay_debit_${nonce}`;
  const cardId = `pay_card_${nonce}`;
  const debitMembership = `mem_debit_${nonce}`;
  const cardMembership = `mem_card_${nonce}`;
  const openedAt = new Date(Date.now() - 3 * 86_400_000);
  const start = new Date(Math.floor(Date.now() / 1000) * 1000);
  const end = new Date(start.getTime() + 30 * 86_400_000);
  const metadata = {
    userId,
    type: "subscription",
    planId: SubscriptionPlan.SUBSCRIPTION,
    billingInterval: BillingInterval.MONTHLY,
    productId: "subscription",
    interval: "month",
    provider: PaymentProvider.WHOP,
  };
  const mail = vi.spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success({
      result: {
        messageId: "fixture",
        accountId: "fixture",
        accountName: "fixture",
        accepted: [],
        rejected: [],
        response: "fixture",
      },
    }),
  );
  const providerPaths: string[] = [];
  stubWhopFetch(async (request) => {
    const path = new URL(String(request)).pathname;
    providerPaths.push(path);
    if (path.endsWith("/void")) {
      return Response.json({ error: "Debit submitted" }, { status: 422 });
    }
    if (path.includes("/memberships/")) {
      return Response.json({
        id: path.includes(cardMembership) ? cardMembership : debitMembership,
        status: path.endsWith("/cancel") ? "canceled" : "active",
        current_period_start: start.toISOString(),
        current_period_end: end.toISOString(),
        metadata,
      });
    }
    if (path.endsWith("/refund")) {
      return Response.json({
        id: path.includes(cardId) ? cardId : debitId,
        status: "paid",
        substatus: "refunded",
      });
    }
    if (path.includes("/payments/")) {
      return Response.json({
        id: path.includes(cardId) ? cardId : debitId,
        status: "paid",
        substatus: "succeeded",
        total: 8,
        refunded_amount: 8,
        voidable: outcome === "card first",
      });
    }
    return Response.json({ id: checkoutId, deleted: true });
  });
  try {
    await db.insert(paymentTransactions).values({
      userId,
      providerSessionId: checkoutId,
      amount: "8.00",
      currency: "EUR",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.SUBSCRIPTION,
      metadata,
      createdAt: openedAt,
    });
    const debit = {
      id: debitId,
      status: "pending",
      substatus: "pending",
      payment_method_type: bankDebit ? "sepa_debit" : "paypal",
      paid_at: null,
      billing_reason: "subscription_create",
      currency: "eur",
      total: 8,
      checkout_configuration_id: checkoutId,
      membership_id: debitMembership,
      metadata,
    };
    expect(await checkPendingBankDebit(userId, item, "en-US")).toBeUndefined();
    expect(await findUnpaidCheckout(userId)).toBeNull();
    if (outcome === "cancels before pending") {
      expect(
        (
          await deliver("payment.canceled", {
            ...debit,
            status: "void",
            substatus: "canceled",
          })
        ).success,
      ).toBe(true);
    }
    expect((await deliver("payment.pending", debit)).success).toBe(true);
    expect(
      (
        await deliver("membership.activated", {
          id: debitMembership,
          status: "active",
          metadata,
        })
      ).success,
    ).toBe(true);
    expect(await findUnpaidCheckout(userId)).toMatchObject({
      status: outcome === "cancels before pending" ? "failed" : "processing",
      kind: "subscription",
      bankDebit,
      paymentId: debitId,
    });
    if (bankDebit && outcome !== "cancels before pending") {
      const refusal = await checkPendingBankDebit(userId, item, "en-US");
      expect(refusal).toMatchObject({ success: false, errorType: { errorCode: 409 } });
      expect(await checkPendingBankDebit(userId, { ...item, billingInterval: BillingInterval.YEARLY }, "en-US")).toBeUndefined();
      expect(await switchDelayedWhopCheckout(userId, debitId, "en-US", logger)).toMatchObject({
        success: false, errorType: { errorCode: 409 },
      });
    }
    expect(
      await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId)),
    ).toHaveLength(0);
    expect(
      await packsFor(
        subscriptionRenewalSessionKey(debitMembership, end.getTime()),
      ),
    ).toEqual([]);

    if (
      outcome === "fails" ||
      outcome === "cancels" ||
      outcome === "cancels before pending"
    ) {
      const terminal =
        outcome === "fails"
          ? {
              status: "open",
              substatus: "failed",
              decline_code: "insufficient_funds",
            }
          : { status: "void", substatus: "canceled", decline_code: null };
      const eventType =
        outcome === "fails" ? "payment.failed" : "payment.canceled";
      expect(
        (await deliver(eventType, { ...debit, ...terminal })).success,
      ).toBe(true);
      expect(
        (await deliver(eventType, { ...debit, ...terminal })).success,
      ).toBe(true);
      expect(await findUnpaidCheckout(userId)).toMatchObject({
        status: "failed",
        paymentId: debitId,
      });
      const [attempt] = await db
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.providerPaymentIntentId, debitId));
      expect(attempt?.status).toBe(PaymentStatus.FAILED);
      expect(await checkPendingBankDebit(userId, item, "en-US")).toBeUndefined();
      expect(
        mail.mock.calls.filter(([params]) =>
          params.subject.endsWith("payment did not go through"),
        ),
      ).toHaveLength(1);
      expect(
        await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, userId)),
      ).toHaveLength(0);
      return;
    }

    const paid = {
      ...debit,
      status: "paid",
      substatus: "succeeded",
      paid_at: start.toISOString(),
      created_at: openedAt.toISOString(),
    };
    if (outcome === "settles") {
      const settled = await deliver("payment.succeeded", paid);
      expect(settled.success, JSON.stringify(settled)).toBe(true);
      expect((await deliver("payment.succeeded", paid)).success).toBe(true);
      expect(await findUnpaidCheckout(userId)).toBeNull();
      expect(await checkPendingBankDebit(userId, item, "en-US")).toBeUndefined();
      expect(
        await packsFor(
          subscriptionRenewalSessionKey(debitMembership, end.getTime()),
        ),
      ).toHaveLength(1);
      const [plan] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId));
      expect(plan).toMatchObject({
        status: SubscriptionStatus.ACTIVE,
        providerSubscriptionId: debitMembership,
      });
      return;
    }

    const createCheckout = vi
      .spyOn(WhopProvider.prototype, "createCheckoutSession")
      .mockImplementation(async (params) => {
        await db.insert(paymentTransactions).values({
          userId,
          providerSessionId: cardCheckoutId,
          amount: "8.00",
          currency: "EUR",
          provider: PaymentProvider.WHOP,
          mode: CheckoutMode.SUBSCRIPTION,
          metadata: params.metadata,
        });
        return success({
          sessionId: cardCheckoutId,
          checkoutUrl: "https://whop.com/checkout/fixture",
        });
      });
    const switched = await switchDelayedWhopCheckout(
      userId,
      debitId,
      "en-US",
      logger,
    );
    expect(switched.success, JSON.stringify(switched)).toBe(true);
    expect(createCheckout.mock.calls[0]?.[0].cardOnlyPrice).toEqual({
      amountMinor: 800,
      currency: "EUR",
    });
    expect(
      providerPaths.some((path) => path.endsWith(`/${debitId}/void`)),
    ).toBe(outcome === "card first");
    const card = {
      ...paid,
      id: cardId,
      payment_method_type: "card",
      membership_id: cardMembership,
      checkout_configuration_id: cardCheckoutId,
      metadata: {
        ...createCheckout.mock.calls[0]?.[0].metadata,
        provider: PaymentProvider.WHOP,
      },
    };
    const [winner, loser] =
      outcome === "card first" ? [card, paid] : [paid, card];
    for (const payment of [winner, loser, loser]) {
      const result = await deliver("payment.succeeded", payment);
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    expect(await findUnpaidCheckout(userId)).toBeNull();
    const [plan] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
    expect(plan).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      providerSubscriptionId: winner.membership_id,
    });
    const refund = await deliver("refund.created", {
      id: `rf_${nonce}`,
      status: "succeeded",
      payment_id: loser.id,
      amount: 8,
      currency: "eur",
    });
    expect(refund.success, JSON.stringify(refund)).toBe(true);
    expect(
      await remainingFor(
        subscriptionRenewalSessionKey(winner.membership_id, end.getTime()),
      ),
    ).toEqual([800]);
    expect(
      await packsFor(
        subscriptionRenewalSessionKey(loser.membership_id, end.getTime()),
      ),
    ).toEqual([]);
    expect(
      providerPaths.filter((path) => path.endsWith(`/${loser.id}/refund`)),
    ).toHaveLength(1);
    expect(
      providerPaths.filter((path) =>
        path.endsWith(`/${loser.membership_id}/cancel`),
      ),
    ).toHaveLength(1);
  } finally {
    await db
      .delete(paymentWebhooks)
      .where(sql`${paymentWebhooks.data}::text LIKE ${`%${nonce}%`}`);
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
  }
});

it("issues an ordinary Whop refund once, reconciles late receipts and rejects stale or refused requests", async () => {
  await pgliteReady;
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const buyer = await createTestUser(`whop-admin-refund-${nonce}@example.test`);
  if (!buyer.success) {
    return expect.unreachable("Expected an isolated buyer");
  }
  const userId = buyer.data.user.id;
  const paymentId = `pay_${nonce}`;
  const checkoutId = `ch_${nonce}`;
  const when = new Date();
  const payment = {
    id: paymentId,
    account_id: "biz_fixture",
    status: "paid",
    substatus: "succeeded",
    billing_reason: "one_time",
    currency: "usd",
    subtotal: money("5.00"),
    total: money("5.00"),
    presentment_total: money("5.00"),
    created_at: when.toISOString(),
    paid_at: when.toISOString(),
    checkout_configuration_id: checkoutId,
    metadata: {
      userId,
      type: "credit_pack",
      productId: "credit_pack",
      quantity: "1",
      totalAmount: "5",
      totalCredits: "500",
    },
  };
  const receipts: { [key: string]: Json }[] = [];
  let totalRefunded = 0;
  let postCount = 0;
  let hideReceipts = false;
  let mode: "refuse" | "succeed" | "lose-answer" = "refuse";
  const observedPayment = (): { [key: string]: Json } => ({
    ...payment,
    refundable: totalRefunded < 500,
    refunded_amount: money((totalRefunded / 100).toFixed(2)),
    presentment_refunded_amount: money((totalRefunded / 100).toFixed(2)),
  });

  stubWhopFetch(async (input, init) => {
    const { pathname } = new URL(String(input));
    if (pathname.endsWith(`/payments/${paymentId}/refund`)) {
      postCount += 1;
      if (mode === "refuse") {
        return Response.json({ message: "Refund refused" }, { status: 422 });
      }
      const payload = JSON.parse(String(init?.body));
      const key = new Headers(init?.headers).get("idempotency-key");
      expect(payload.metadata.admin_refund_id).toBe(key);
      expect(payload.partial_amount).toBe(mode === "succeed" ? 1.67 : undefined);
      const cents = mode === "succeed" ? 167 : 333;
      receipts.push({
        id: `rf_${nonce}_${postCount}`,
        status: mode === "lose-answer" ? "pending" : "succeeded",
        payment_id: paymentId,
        amount: money((cents / 100).toFixed(2)),
        original_amount: money((cents / 100).toFixed(2)),
        metadata: payload.metadata,
        created_at: when.toISOString(),
      });
      if (mode === "lose-answer") {
        hideReceipts = true;
        return Response.error();
      }
      totalRefunded += cents;
      return Response.json(observedPayment());
    }
    if (pathname.endsWith("/refunds")) {
      return Response.json({ data: hideReceipts ? [] : receipts, page_info: { has_next_page: false, end_cursor: null } });
    }
    const refund = receipts.find(({ id }) => pathname.endsWith(`/refunds/${id}`));
    return Response.json(refund ?? observedPayment());
  });

  try {
    expect((await deliver("payment.succeeded", payment)).success).toBe(true);
    const [transaction] = await db.select().from(paymentTransactions)
      .where(eq(paymentTransactions.providerPaymentIntentId, paymentId));
    if (!transaction) {
      return expect.unreachable("Expected the paid transaction");
    }

    // Some purchased credits have already been spent.
    await db.update(creditPacks).set({ remaining: 100 })
      .where(sql`${creditPacks.metadata}->>'sessionId' = ${checkoutId}`);
    await db.update(creditWallets).set({ balance: sql`greatest(0, ${creditWallets.balance} - 400)` })
      .where(eq(creditWallets.userId, userId));
    const review = {
      transactionId: transaction.id,
      expectedRemainingMinor: 500,
      expectedCurrency: "USD",
      cancelSubscription: false,
      reason: "Customer requested",
    };
    const refunds = () => db.select().from(paymentRefunds).where(eq(paymentRefunds.transactionId, transaction.id));
    const post = (data: Parameters<typeof PaymentRepository.createRefund>[1]) =>
      PaymentRepository.createRefund(userId, data, "en-US", logger);

    expect((await post({ ...review, confirmationId: crypto.randomUUID(), amount: 1.671 })).success).toBe(false);
    expect((await post({ ...review, confirmationId: crypto.randomUUID(), amount: 1.67, expectedCurrency: "EUR" })).success).toBe(false);
    const duplicateId = crypto.randomUUID();
    await db.insert(paymentTransactions).values({
      ...transaction, id: duplicateId, providerSessionId: `ch_duplicate_${nonce}`,
    });
    expect((await post({ ...review, confirmationId: crypto.randomUUID(), amount: 1.67 })).success).toBe(false);
    await db.delete(paymentTransactions).where(eq(paymentTransactions.id, duplicateId));
    expect(postCount).toBe(0);
    const refused = { ...review, confirmationId: crypto.randomUUID(), amount: 1.67 };
    expect((await post(refused)).success).toBe(false);
    expect((await post(refused)).success).toBe(false);
    expect(postCount).toBe(1);
    expect(await refunds()).toHaveLength(0);
    expect(await remainingFor(checkoutId)).toEqual([100]);
    const [afterRefusal] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, transaction.id));
    expect(readWhopRefundIntent(afterRefusal?.metadata ?? null)).toBeUndefined();

    mode = "succeed";
    const partial = { ...review, confirmationId: crypto.randomUUID(), amount: 1.67 };
    const clicks = await Promise.all([post(partial), post(partial)]);
    expect(clicks).toContainEqual(expect.objectContaining({
      success: true,
      data: expect.objectContaining({
        refund: expect.objectContaining({ amount: 1.67, status: "succeeded" }),
      }),
    }));
    for (const click of clicks) {
      if (click.success) {
        expect(click.data.refund?.providerRefundId).toBe(receipts[0]?.id);
      } else {
        expect(click.message).toContain("yet to confirm");
      }
    }
    expect(await post(partial)).toMatchObject({
      success: true,
      data: { refund: { providerRefundId: receipts[0]?.id } },
    });
    expect((await post({ ...partial, confirmationId: crypto.randomUUID() })).success).toBe(false);
    expect(postCount).toBe(2);

    const [partialReceipt] = receipts;
    if (!partialReceipt) {
      return expect.unreachable("Expected the partial refund receipt");
    }
    expect((await deliver("refund.created", partialReceipt)).success).toBe(true);
    expect((await deliver("refund.updated", partialReceipt)).success).toBe(true);
    expect(await refunds()).toMatchObject([{ amount: "1.67", metadata: { source: "admin" } }]);

    mode = "lose-answer";
    const remaining = { ...review, confirmationId: crypto.randomUUID(), expectedRemainingMinor: 333 };
    const lost = await post(remaining);
    expect(lost).toMatchObject({ success: false, message: expect.stringContaining("yet to confirm") });
    expect(await post(remaining)).toMatchObject({ success: false, message: expect.stringContaining("yet to confirm") });
    expect((await post({ ...remaining, confirmationId: crypto.randomUUID() })).success).toBe(false);
    expect(await refunds()).toHaveLength(1);
    expect(postCount).toBe(3);
    hideReceipts = false;
    expect(await post(remaining)).toMatchObject({ success: true, data: { refund: { status: "pending" } } });
    expect(postCount).toBe(3);
    const pending = receipts[1];
    if (!pending) {
      return expect.unreachable("Expected the remaining refund receipt");
    }
    pending.status = "succeeded";
    totalRefunded = 500;
    expect(await post({ ...remaining, confirmationId: crypto.randomUUID() })).toMatchObject({
      success: false,
      message: expect.stringContaining("review it again"),
    });
    expect(await post(remaining)).toMatchObject({
      success: true,
      data: { refund: { status: "succeeded", providerRefundId: pending.id } },
    });
    expect((await deliver("refund.updated", pending)).success).toBe(true);
    expect((await deliver("refund.created", pending)).success).toBe(true);
    expect(await refunds()).toHaveLength(2);
    expect((await refunds()).map(({ amount }) => amount).toSorted()).toEqual(["1.67", "3.33"]);
    const [settled] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, transaction.id));
    expect(settled?.status).toBe(PaymentStatus.REFUNDED);
    expect(readWhopRefundIntent(settled?.metadata ?? null)).toBeUndefined();
    expect((await post({ ...remaining, confirmationId: crypto.randomUUID() })).success).toBe(false);
    expect(postCount).toBe(3);

    const credits = await db.select({ unrecovered: sql<string>`${creditTransactions.metadata}->>'unrecoveredCredits'` })
      .from(creditTransactions)
      .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
      .where(and(eq(creditWallets.userId, userId), eq(creditTransactions.type, CreditTransactionType.REFUND)));
    expect(credits).toHaveLength(2);
    expect(credits.map(({ unrecovered }) => Number(unrecovered)).toSorted((left, right) => left - right)).toEqual([67, 333]);
    const [account] = await db.select({ banned: users.isBanned }).from(users).where(eq(users.id, userId));
    expect(account?.banned).toBe(false);
    expect(await loadCardPaymentsBlock(userId)).toEqual({ blocked: false });
    expect(await db.select().from(paymentDisputes).where(eq(paymentDisputes.transactionId, transaction.id))).toHaveLength(0);
    expect(await db.select().from(protectiveRefundPayments).where(eq(protectiveRefundPayments.paymentId, transaction.id))).toHaveLength(0);
  } finally {
    await deleteTestUser(userId);
  }
}, 120_000);

it("blocks mixed-currency partials locally and never dispatches an interrupted claim again", async () => {
  await pgliteReady;
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const buyer = await createTestUser(`whop-interrupted-refund-${nonce}@example.test`);
  if (!buyer.success) {
    return expect.unreachable("Expected an isolated buyer");
  }
  const userId = buyer.data.user.id;
  const now = new Date().toISOString();
  const payments = ["interrupted", "full"].map((kind) => ({
    id: `pay_${kind}_${nonce}`,
    checkout_configuration_id: `ch_${kind}_${nonce}`,
    account_id: "biz_fixture",
    status: "paid",
    substatus: "succeeded",
    billing_reason: "one_time",
    currency: "usd",
    subtotal: money("5.00"),
    total: money("5.00"),
    refunded_amount: money("0.00"),
    presentment_total: { ...money("4.70"), currency: "eur" },
    presentment_refunded_amount: { ...money("0.00"), currency: "eur" },
    refundable: true,
    created_at: now,
    paid_at: now,
    metadata: {
      userId,
      type: "credit_pack",
      productId: "credit_pack",
      quantity: "1",
      totalAmount: "5",
      totalCredits: "500",
    },
  }));
  const [interrupted, full] = payments;
  if (!interrupted || !full) {
    return expect.unreachable("Expected two fixture payments");
  }
  const paths: string[] = [];
  let stopBeforeDispatchFor: string | undefined;
  let interruptedTransactionId: string | undefined;
  let fullReceipt: { [key: string]: Json } | null = null;
  stubWhopFetch(async (input, init) => {
    const url = new URL(String(input));
    const { pathname } = url;
    paths.push(pathname);
    if (pathname.endsWith("/refunds")) {
      return Response.json({
        data: fullReceipt && url.searchParams.get("payment_id") === full.id ? [fullReceipt] : [],
        page_info: { has_next_page: false, end_cursor: null },
      });
    }
    if (pathname.endsWith(`/payments/${full.id}/refund`)) {
      const payload = JSON.parse(String(init?.body));
      expect(payload.partial_amount).toBeUndefined();
      fullReceipt = {
        id: `rf_full_${nonce}`,
        status: "succeeded",
        payment_id: full.id,
        amount: money("5.00"),
        original_amount: full.presentment_total,
        currency: "usd",
        metadata: payload.metadata,
        created_at: now,
      };
    }
    if (pathname.endsWith(`/payments/${full.id}`) || pathname.endsWith(`/payments/${full.id}/refund`)) {
      return Response.json(fullReceipt ? {
        ...full,
        refundable: false,
        refunded_amount: full.total,
        presentment_refunded_amount: full.presentment_total,
      } : full);
    }
    if (pathname.endsWith(`/payments/${stopBeforeDispatchFor}`) && interruptedTransactionId) {
      // A separate DB read sees the committed claim before the payment GET used
      // by the dispatching invocation. Cut that invocation off at this boundary.
      const [row] = await db.select({ metadata: paymentTransactions.metadata })
        .from(paymentTransactions).where(eq(paymentTransactions.id, interruptedTransactionId));
      if (readWhopRefundIntent(row?.metadata ?? null)?.state === "unclear") {
        stopBeforeDispatchFor = undefined;
        return Response.error();
      }
    }
    return Response.json(interrupted);
  });

  try {
    for (const payment of payments) {
      expect((await deliver("payment.succeeded", payment)).success).toBe(true);
    }
    const rows = await db.select().from(paymentTransactions)
      .where(inArray(paymentTransactions.providerPaymentIntentId, payments.map(({ id }) => id)));
    interruptedTransactionId = rows.find((row) => row.providerPaymentIntentId === interrupted.id)?.id;
    const fullTransactionId = rows.find((row) => row.providerPaymentIntentId === full.id)?.id;
    if (!interruptedTransactionId || !fullTransactionId) {
      return expect.unreachable("Expected both paid transactions");
    }
    const review = {
      transactionId: interruptedTransactionId,
      confirmationId: crypto.randomUUID(),
      expectedRemainingMinor: 470,
      expectedCurrency: "EUR",
      reason: "Customer requested",
    };
    const post = (data: Parameters<typeof PaymentRepository.createRefund>[1]) =>
      PaymentRepository.createRefund(userId, data, "en-US", logger);

    paths.length = 0;
    expect(await post({ ...review, amount: 1 })).toMatchObject({
      success: false,
      message: expect.stringContaining("Partial refunds require the same billing and settlement currency"),
    });
    expect(paths).toEqual([]);

    stopBeforeDispatchFor = interrupted.id;
    expect(await post(review)).toMatchObject({
      success: false,
      message: expect.stringContaining("yet to confirm"),
    });
    expect(stopBeforeDispatchFor).toBeUndefined();
    paths.length = 0;
    expect(await post(review)).toMatchObject({
      success: false,
      message: expect.stringContaining("yet to confirm"),
    });
    expect(paths).toEqual([`/payments/${interrupted.id}`, "/refunds"]);
    paths.length = 0;
    expect((await post({ ...review, confirmationId: crypto.randomUUID() })).success).toBe(false);
    expect(paths).toEqual([`/payments/${interrupted.id}`, "/refunds"]);

    paths.length = 0;
    expect(await post({ ...review, transactionId: fullTransactionId, confirmationId: crypto.randomUUID() })).toMatchObject({
      success: true,
      data: { refund: { status: "succeeded", amount: 4.7, currency: "EUR" } },
    });
    expect(paths.filter((path) => path.endsWith("/refund"))).toEqual([`/payments/${full.id}/refund`]);
  } finally {
    await deleteTestUser(userId);
  }
}, 30_000);

it("prefills the hosted checkout with the email and never with the account name", async () => {
  const email = `whop-prefill-${crypto.randomUUID()}@example.test`;
  const buyer = await createTestUser(email);
  if (!buyer.success) {
    throw new Error("test user setup failed");
  }
  const { id } = buyer.data.user;
  try {
    await db.update(users).set({ privateName: "Alice Anders" }).where(eq(users.id, id));
    const url = new URL(await whopPrefilledUrl("https://whop.com/checkout/ch_fixture?a=1", id));
    expect(Object.fromEntries(url.searchParams)).toEqual({ a: "1", email });
  } finally {
    await deleteTestUser(id);
  }
});
