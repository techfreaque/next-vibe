/**
 * Checkout conversion tracking across every provider and flow:
 * - Subscription create via Whop, NOWPayments, Stripe, and Stripe-paused -> Whop fallback
 * - Credit pack purchase via Whop and NOWPayments
 * - Provider switch (Stripe -> Whop) and plan-change checkout (Whop tier change)
 * - Both with a same-site Referer (stamps last_checkout_at + last_checkout_path)
 *   and without Referer (still stamps last_checkout_at).
 */

import { ok } from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leadEngagements } from "next-vibe/identity/lead/db";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { scopedTranslation as purchaseScopedTranslation } from "@/credits/purchase/i18n";
import { CreditPurchaseRepository } from "@/credits/purchase/repository";
import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { SubscriptionCheckoutRepository } from "@/payment/checkout/repository";
import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import { paymentEnv } from "@/payment/env";
import type {
  CheckoutSessionParams,
  CheckoutSessionResult,
} from "@/payment/providers/types";
import { ProductIds } from "@/products/repository-client";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { subscriptionProviderSwitches } from "@/subscription/provider-switch/db";
import { scopedTranslation as switchScopedTranslation } from "@/subscription/provider-switch/i18n";
import { ProviderSwitchRepository } from "@/subscription/provider-switch/repository";
import { SubscriptionRepository } from "@/subscription/repository";

import { growthJourneys } from "./db";
import { GrowthJourneyRepository } from "./repository";

const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
const logger = createEndpointLogger(false, defaultLocale);
const { t: checkoutT } = checkoutScopedTranslation.scopedT(defaultLocale);
const { t: purchaseT } = purchaseScopedTranslation.scopedT(defaultLocale);
const { t: switchT } = switchScopedTranslation.scopedT(defaultLocale);

let availableProviders: (typeof PaymentProviderValue)[] = [
  PaymentProvider.STRIPE,
  PaymentProvider.WHOP,
  PaymentProvider.NOWPAYMENTS,
];
let refuseStripeCharge = false;
let sessionSeq = 0;
const savedWhopConfig = {
  WHOP_ENVIRONMENT: paymentEnv.WHOP_ENVIRONMENT,
  WHOP_SANDBOX_API_KEY: paymentEnv.WHOP_SANDBOX_API_KEY,
  WHOP_SANDBOX_WEBHOOK_SECRET: paymentEnv.WHOP_SANDBOX_WEBHOOK_SECRET,
  WHOP_CHECKOUT_PAUSED: paymentEnv.WHOP_CHECKOUT_PAUSED,
};

vi.mock("@/payment/providers", () => ({
  getPaymentProvider: (
    providerName: typeof PaymentProviderValue,
  ): {
    name: typeof PaymentProviderValue;
    ensureCustomer: () => Promise<ResponseType<{ customerId: string }>>;
    createCheckoutSession: (
      params: CheckoutSessionParams,
    ) => Promise<ResponseType<CheckoutSessionResult>>;
  } => ({
    name: providerName,
    ensureCustomer: () =>
      Promise.resolve(success({ customerId: `cus_${providerName}` })),
    createCheckoutSession: (params: CheckoutSessionParams) => {
      if (providerName === PaymentProvider.STRIPE && refuseStripeCharge) {
        return Promise.resolve(
          fail({
            message: checkoutT("post.errors.server.detail", {
              error: "Your account cannot currently make live charges.",
            }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        );
      }
      sessionSeq += 1;
      return Promise.resolve(
        success({
          sessionId: `sess_${providerName}_${sessionSeq}_${params.productId}`,
          checkoutUrl: `https://checkout.example.test/${providerName}/${sessionSeq}`,
        }),
      );
    },
  }),
}));

vi.mock("@/payment/providers/availability", () => ({
  getCheckoutProviders: () => Promise.resolve(availableProviders),
  isWhopCheckoutAvailable: () =>
    availableProviders.includes(PaymentProvider.WHOP),
  nowPaymentsAcceptsCards: () => false,
  markStripeChargesDisabled: () => undefined,
  checkCheckoutProviderAvailable: (provider: typeof PaymentProviderValue) =>
    Promise.resolve(
      availableProviders.includes(provider)
        ? null
        : fail({
            message: checkoutT("availability.cardPausedError"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          }),
    ),
  checkBuyerCheckoutAvailable: (
    _userId: string,
    provider: typeof PaymentProviderValue,
  ) =>
    Promise.resolve(
      availableProviders.includes(provider)
        ? null
        : fail({
            message: checkoutT("availability.cardPausedError"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          }),
    ),
}));

vi.mock("@/subscription/provider-switch/env", () => ({
  providerSwitchEnv: {
    SUBSCRIPTION_SWITCH_ENABLED: "true",
    SUBSCRIPTION_SWITCH_PROVIDER: "WHOP",
  },
}));

function makeApiRequest(apiPath: string, refererPath?: string): NextRequest {
  const headers = new Headers();
  if (refererPath) {
    headers.set("referer", `${appOrigin}${refererPath}`);
  }
  return new NextRequest(new URL(apiPath, appOrigin), {
    method: "POST",
    headers,
  });
}

describe("checkout conversion tracking across all providers and flows", () => {
  let testUser: TestUser;
  let userId: string;
  let leadId: string;
  const runTag = randomUUID().slice(0, 8);

  const resetCheckoutColumns = async (): Promise<void> => {
    await db
      .update(growthJourneys)
      .set({ lastCheckoutAt: null, lastCheckoutPath: null })
      .where(eq(growthJourneys.userId, userId));
  };

  const readCheckoutColumns = async (): Promise<{
    lastCheckoutAt: Date | null;
    lastCheckoutPath: string | null;
  }> => {
    const [row] = await db
      .select({
        lastCheckoutAt: growthJourneys.lastCheckoutAt,
        lastCheckoutPath: growthJourneys.lastCheckoutPath,
      })
      .from(growthJourneys)
      .where(eq(growthJourneys.userId, userId))
      .limit(1);
    return row ?? { lastCheckoutAt: null, lastCheckoutPath: null };
  };

  beforeAll(async () => {
    paymentEnv.WHOP_ENVIRONMENT = "sandbox";
    paymentEnv.WHOP_SANDBOX_API_KEY = "fixture";
    paymentEnv.WHOP_SANDBOX_WEBHOOK_SECRET = "fixture";
    paymentEnv.WHOP_CHECKOUT_PAUSED = "false";
    const created = await createTestUser(
      `checkout-track-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example-test.invalid`,
    );
    expect(created.success, JSON.stringify(created)).toBe(true);
    ok(created.success && !created.data.user.isPublic, "test user setup failed");
    testUser = created.data;
    userId = created.data.user.id;
    leadId = created.data.user.leadId;
    await GrowthJourneyRepository.attachUser(leadId, userId, logger);
  });

  beforeEach(async () => {
    availableProviders = [
      PaymentProvider.STRIPE,
      PaymentProvider.WHOP,
      PaymentProvider.NOWPAYMENTS,
    ];
    refuseStripeCharge = false;
    await db
      .delete(subscriptionProviderSwitches)
      .where(eq(subscriptionProviderSwitches.userId, userId));
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await resetCheckoutColumns();
  });

  afterAll(async () => {
    Object.assign(paymentEnv, savedWhopConfig);
    await db
      .delete(subscriptionProviderSwitches)
      .where(eq(subscriptionProviderSwitches.userId, userId));
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await db
      .delete(leadEngagements)
      .where(eq(leadEngagements.leadId, leadId));
    await deleteTestUser(userId);
  });

  it("records last_checkout_at and last_checkout_path for Whop subscription create", async () => {
    ok(!testUser.user.isPublic, "expected private user");
    const res = await SubscriptionRepository.createSubscription(
      {
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        provider: PaymentProvider.WHOP,
        prefillPaymentEmail: true,
        payOnce: false,
      },
      testUser.user,
      defaultLocale,
      logger,
      makeApiRequest(
        `/api/${defaultLocale}/subscription/create`,
        `/${defaultLocale}/subscription/overview`,
      ),
    );
    expect(res.success, JSON.stringify(res)).toBe(true);
    const journey = await readCheckoutColumns();
    expect(journey.lastCheckoutAt).not.toBeNull();
    expect(journey.lastCheckoutPath).toBe(
      `/${defaultLocale}/subscription/overview`,
    );
  });

  it("records last_checkout_at for NOWPayments subscription create even when Referer is omitted", async () => {
    ok(!testUser.user.isPublic, "expected private user");
    const res = await SubscriptionRepository.createSubscription(
      {
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        provider: PaymentProvider.NOWPAYMENTS,
        prefillPaymentEmail: true,
        payOnce: false,
      },
      testUser.user,
      defaultLocale,
      logger,
      makeApiRequest(`/api/${defaultLocale}/subscription/create`),
    );
    expect(res.success, JSON.stringify(res)).toBe(true);
    const journey = await readCheckoutColumns();
    expect(journey.lastCheckoutAt).not.toBeNull();
    expect(journey.lastCheckoutPath).toBeNull();
  });

  it("records last_checkout_at and last_checkout_path for Stripe and Stripe-paused -> Whop fallback", async () => {
    ok(!testUser.user.isPublic, "expected private user");
    const stripeRes = await SubscriptionCheckoutRepository.createCheckoutSession(
      {
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        provider: PaymentProvider.STRIPE,
        prefillPaymentEmail: true,
        payOnce: false,
      },
      testUser.user,
      defaultLocale,
      logger,
      checkoutT,
      makeApiRequest(
        `/api/${defaultLocale}/payment/checkout`,
        `/${defaultLocale}/pricing`,
      ),
    );
    expect(stripeRes.success, JSON.stringify(stripeRes)).toBe(true);
    expect(await readCheckoutColumns()).toMatchObject({
      lastCheckoutPath: `/${defaultLocale}/pricing`,
    });
    expect((await readCheckoutColumns()).lastCheckoutAt).not.toBeNull();

    // Stripe live charges refused -> openCheckoutWithFallback switches to Whop
    await resetCheckoutColumns();
    refuseStripeCharge = true;
    const fallbackRes =
      await SubscriptionCheckoutRepository.createCheckoutSession(
        {
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.MONTHLY,
          provider: PaymentProvider.STRIPE,
          prefillPaymentEmail: true,
          payOnce: false,
        },
        testUser.user,
        defaultLocale,
        logger,
        checkoutT,
        makeApiRequest(
          `/api/${defaultLocale}/payment/checkout`,
          `/${defaultLocale}/subscription/buy`,
        ),
      );
    expect(fallbackRes.success, JSON.stringify(fallbackRes)).toBe(true);
    const afterFallback = await readCheckoutColumns();
    expect(afterFallback.lastCheckoutAt).not.toBeNull();
    expect(afterFallback.lastCheckoutPath).toBe(
      `/${defaultLocale}/subscription/buy`,
    );
  });

  it("records last_checkout_at for credit pack purchases across Whop and NOWPayments", async () => {
    await db.insert(subscriptions).values({
      userId,
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
      status: SubscriptionStatus.ACTIVE,
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: `mem_live_pack_${runTag}`,
      currentPeriodStart: new Date(Date.now() - 86_400_000),
      currentPeriodEnd: new Date(Date.now() + 29 * 86_400_000),
    });

    for (const provider of [
      PaymentProvider.WHOP,
      PaymentProvider.NOWPAYMENTS,
    ]) {
      await resetCheckoutColumns();
      const res = await CreditPurchaseRepository.createCheckoutSession(
        {
          quantity: 1,
          productId: ProductIds.CREDIT_PACK,
          provider,
          prefillPaymentEmail: true,
        },
        userId,
        leadId,
        defaultLocale,
        logger,
        purchaseT,
        makeApiRequest(
          `/api/${defaultLocale}/credits/purchase`,
          `/${defaultLocale}/subscription/buy`,
        ),
      );
      expect(res.success, JSON.stringify(res)).toBe(true);
      const journey = await readCheckoutColumns();
      expect(journey.lastCheckoutAt).not.toBeNull();
      expect(journey.lastCheckoutPath).toBe(
        `/${defaultLocale}/subscription/buy`,
      );
    }
  });

  it("records last_checkout_at, last_checkout_path, and checkout.opened on provider-switch and plan-change flows", async () => {
    ok(!testUser.user.isPublic, "expected private user");

    // 1. Provider switch: active Stripe subscription while Stripe is paused -> Whop
    availableProviders = [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS];
    await db.insert(subscriptions).values({
      userId,
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval: BillingInterval.MONTHLY,
      status: SubscriptionStatus.ACTIVE,
      provider: PaymentProvider.STRIPE,
      providerSubscriptionId: `sub_stripe_switch_${runTag}`,
      currentPeriodStart: new Date(Date.now() - 86_400_000),
      currentPeriodEnd: new Date(Date.now() + 20 * 86_400_000),
    });

    const switchRes = await ProviderSwitchRepository.startSwitch(
      testUser.user,
      defaultLocale,
      logger,
      switchT,
      { provider: PaymentProvider.WHOP, prefillPaymentEmail: true },
      makeApiRequest(
        `/api/${defaultLocale}/subscription/provider-switch`,
        `/${defaultLocale}/subscription/overview`,
      ),
    );
    expect(switchRes.success, JSON.stringify(switchRes)).toBe(true);
    const afterSwitch = await readCheckoutColumns();
    expect(afterSwitch.lastCheckoutAt).not.toBeNull();
    expect(afterSwitch.lastCheckoutPath).toBe(
      `/${defaultLocale}/subscription/overview`,
    );

    // 2. Plan change via checkout: active Whop Starter -> Plus tier
    await resetCheckoutColumns();
    await db
      .update(subscriptions)
      .set({
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: `mem_whop_tier_change_${runTag}`,
      })
      .where(eq(subscriptions.userId, userId));

    const planChangeRes = await SubscriptionRepository.updateSubscription(
      {
        plan: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
      },
      userId,
      defaultLocale,
      logger,
      {
        leadId,
        request: makeApiRequest(
          `/api/${defaultLocale}/subscription/update`,
          `/${defaultLocale}/subscription/overview`,
        ),
      },
    );
    expect(planChangeRes.success, JSON.stringify(planChangeRes)).toBe(true);
    const afterPlanChange = await readCheckoutColumns();
    expect(afterPlanChange.lastCheckoutAt).not.toBeNull();
    expect(afterPlanChange.lastCheckoutPath).toBe(
      `/${defaultLocale}/subscription/overview`,
    );

    const openedRows = await db
      .select({ id: leadEngagements.id })
      .from(leadEngagements)
      .where(
        and(
          eq(leadEngagements.leadId, leadId),
          eq(leadEngagements.engagementType, EngagementTypes.CHECKOUT_OPENED),
        ),
      );
    expect(openedRows.length).toBeGreaterThanOrEqual(2);
  });
});
