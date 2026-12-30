/**
 * No second plan, whatever the page showed: the checkout itself refuses an
 * account with a running plan, for card and crypto alike, and also when the
 * plan cannot be read. The payment provider is mocked, user and rows are real.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import { SubscriptionRepository } from "@/subscription/repository";

import { PaymentProvider, type PaymentProviderValue } from "../enum";
import { scopedTranslation } from "./i18n";
import { SubscriptionCheckoutRepository } from "./repository";

const opened: string[] = [];
vi.mock("../providers", () => ({
  getPaymentProvider: (
    name: string,
  ): {
    ensureCustomer: () => Promise<ReturnType<typeof success>>;
    createCheckoutSession: () => Promise<ReturnType<typeof success>>;
  } => ({
    ensureCustomer: () => Promise.resolve(success({ customerId: "cus_mock" })),
    createCheckoutSession: () => {
      opened.push(name);
      return Promise.resolve(
        success({ sessionId: "ses_mock", checkoutUrl: "https://example.com" }),
      );
    },
  }),
}));
vi.mock("../providers/availability", () => ({
  checkBuyerCheckoutAvailable: () => Promise.resolve(null),
  getCheckoutProviders: () =>
    Promise.resolve([PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS]),
  getCryptoMinimumUsd: () => Promise.resolve(undefined),
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const METHODS = [
  ["card", PaymentProvider.WHOP],
  ["crypto", PaymentProvider.NOWPAYMENTS],
] as const;
let user: TestUser;

function buy(
  provider: typeof PaymentProviderValue,
): ReturnType<typeof SubscriptionCheckoutRepository.createCheckoutSession> {
  return SubscriptionCheckoutRepository.createCheckoutSession(
    {
      planId: SubscriptionPlan.PLUS,
      billingInterval: BillingInterval.MONTHLY,
      provider,
      prefillPaymentEmail: true,
      payOnce: false,
    },
    user.user,
    defaultLocale,
    logger,
    t,
  );
}

describe("a second plan", () => {
  beforeAll(async () => {
    const created = await createTestUser(`second-plan-${Date.now()}@example.com`);
    expect(created.success).toBe(true);
    if (created.success) {
      user = created.data;
    }
  });

  afterAll(async () => {
    await db.delete(subscriptions).where(eq(subscriptions.userId, user.user.id));
    await deleteTestUser(user.user.id);
  });

  for (const [method, provider] of METHODS) {
    it(`opens the first plan by ${method}`, async () => {
      opened.length = 0;
      const result = await buy(provider);
      expect(result.success, JSON.stringify(result)).toBe(true);
      expect(opened).toEqual([provider]);
    });

    it(`is refused by ${method} when the plan can't be read`, async () => {
      opened.length = 0;
      const read = vi
        .spyOn(SubscriptionRepository, "getSubscription")
        .mockResolvedValue(
          fail({
            message: t("post.errors.server.description"),
            errorType: ErrorResponseTypes.DATABASE_ERROR,
          }),
        );
      const result = await buy(provider);
      read.mockRestore();
      expect(result.success).toBe(false);
      expect(result.success ? null : result.message).toBe(
        t("post.errors.planUnknown"),
      );
      expect(result.success ? null : result.expected).toBeUndefined();
      expect(opened).toEqual([]);
    });

    for (const status of [
      SubscriptionStatus.ACTIVE,
      SubscriptionStatus.TRIALING,
    ]) {
      it(`is refused by ${method} next to a plan with ${status}`, async () => {
        opened.length = 0;
        await db.insert(subscriptions).values({
          userId: user.user.id,
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.MONTHLY,
          status,
          provider: PaymentProvider.WHOP,
          providerSubscriptionId: `mem_second_plan_${Date.now()}`,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 20 * 86_400_000),
        });
        const warn = vi.spyOn(logger, "warn");
        const result = await buy(provider);
        await db
          .delete(subscriptions)
          .where(eq(subscriptions.userId, user.user.id));
        if (result.success) {
          warn.mockRestore();
          return expect.fail("Unexpected second checkout");
        }
        const response = wrapErrorResponse(result, logger, defaultLocale);
        const warnings = warn.mock.calls.slice();
        warn.mockRestore();
        expect(result.message).toBe(t("post.errors.alreadySubscribed.description"));
        expect(response.status).toBe(400);
        expect(await response.json()).not.toHaveProperty("expected");
        expect(warnings).toEqual([]);
        expect(opened).toEqual([]);
      });
    }
  }
});
