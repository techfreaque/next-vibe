import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import * as requestHeaders from "next-vibe/ui/lib/headers";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { creditPacks, creditWallets } from "@/credits/db";
import { CreditPackType } from "@/credits/enum";
import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { decimalToMinor } from "@/payment/money";
import * as whopCatalog from "@/payment/providers/whop/catalog";
import * as whopConfig from "@/payment/providers/whop/config";
import { ProductIds, productsRepository } from "@/products/repository-client";

import { SubscriptionPlan } from "./enum";
import {
  cancelWhopPlanChangeForReversal,
  cancelWhopPlannedChange,
  commitWhopPlannedChange,
  quoteWhopPlannedChange,
  readWhopPlannedChange,
  hasWhopChangeAtBoundary,
} from "./planned-change";
import { formatPlannedChange } from "./planned-change-format";
import { STRIPE_PAYMENT_GRACE_HOURS } from "./paused-stripe";
import { subscriptionRenewalSessionKey } from "./renewal-key";

const locale = "de-DE";
const logger = createEndpointLogger(false, locale);
const member = "mem_upgrade_fixture";
const starter = "plan_starter_fixture";
const plus = "plan_plus_fixture";
const product = productsRepository.getProduct(
  ProductIds.SUBSCRIPTION_PLUS,
  locale,
  "month",
);
const currentProduct = productsRepository.getProduct(
  ProductIds.SUBSCRIPTION,
  locale,
  "month",
);

function stubProvider() {
  vi.spyOn(requestHeaders, "headers").mockResolvedValue(new Headers());
  vi.spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    baseUrl: "https://sandbox-api.whop.com/api/v1",
    apiKey: "sandbox-plan-test-fixture",
    webhookSecret: undefined,
    accountId: "biz_plan_test_fixture",
  });
  const end = new Date(Date.now() + 14 * 86_400_000).toISOString();
  const membership: {
    id: string;
    status: string;
    variant_id: string;
    current_period_end: string;
    cancel_at_period_end: boolean;
    promo_code_id: string | null;
    renewal_price: number;
    scheduled_variant_id: string | null;
  } = {
    id: member,
    status: "active",
    variant_id: starter,
    current_period_end: end,
    cancel_at_period_end: false,
    promo_code_id: null,
    renewal_price: currentProduct.price,
    scheduled_variant_id: null,
  };
  const target = {
    id: plus,
    billing_type: "renewal",
    billing_period: 30,
    renewal_price: product.price,
    currency: product.currency,
    adaptive_pricing_enabled: false,
    tax_type: "inclusive",
    metadata: { ubProductId: ProductIds.SUBSCRIPTION_PLUS },
  };
  const writes: Array<string | null> = [];
  vi.spyOn(whopCatalog, "ensureWhopVariant").mockImplementation(
    async (spec) => ({
      ok: true,
      data: {
        ...spec,
        variantId: plus,
        whopProductId: "prod_plus_fixture",
        purchaseUrl: null,
        status: "existing",
      },
    }),
  );
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    if (url.origin !== "https://sandbox-api.whop.com") {
      return new Response(null, { status: 403 });
    }
    if (url.pathname === `/api/v1/memberships/${member}`) {
      if (init?.method === "PATCH") {
        const payload = z
          .object({ scheduled_variant_id: z.string().nullable() })
          .parse(JSON.parse(String(init.body)));
        membership.scheduled_variant_id = payload.scheduled_variant_id;
        writes.push(membership.scheduled_variant_id);
      }
      return Response.json(membership);
    }
    if (url.pathname === `/api/v1/variants/${starter}`) {
      return Response.json({
        id: starter,
        billing_type: "renewal",
        billing_period: 30,
        currency: product.currency,
        adaptive_pricing_enabled: false,
      });
    }
    if (url.pathname === `/api/v1/variants/${plus}`) {
      return Response.json(target);
    }
    return new Response(null, { status: 404 });
  });
  return { membership, target, writes, end };
}

const quote = () =>
  quoteWhopPlannedChange({
    targetTier: ProductIds.SUBSCRIPTION_PLUS,
    targetInterval: "month",
    membershipId: member,
    locale,
    logger,
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Whop plan timing", () => {
  it("uses the provider's paid-through instant and refuses an unknown future total or changed interval", async () => {
    const { end, target, membership, writes } = stubProvider();
    expect(whopConfig.getWhopCredentials().environment).toBe("sandbox");
    expect(await quote()).toMatchObject({
      ok: true,
      data: {
        variantId: plus,
        change: { at: end, amountMinor: decimalToMinor(product.price) },
      },
    });
    // Reading a USD page does not turn a EUR plan into a USD one.
    expect(
      await quoteWhopPlannedChange({
        targetTier: ProductIds.SUBSCRIPTION_PLUS,
        targetInterval: "month",
        membershipId: member,
        locale: "en-US",
        logger,
      }),
    ).toMatchObject({
      ok: true,
      data: {
        change: {
          currency: "EUR",
          amountMinor: decimalToMinor(product.price),
        },
      },
    });
    target.tax_type = "exclusive";
    expect(await quote()).toEqual({ ok: true, data: null });
    target.tax_type = "inclusive";
    target.billing_period = 365;
    expect(await quote()).toEqual({ ok: true, data: null });
    target.billing_period = 30;
    target.renewal_price = product.price + 1;
    expect(await quote()).toEqual({ ok: true, data: null });
    target.renewal_price = product.price;
    membership.cancel_at_period_end = true;
    expect(await quote()).toEqual({ ok: true, data: null });
    expect(writes).toEqual([]);
  });

  it("schedules on the original membership, clears a canceled change, and blocks re-planning after reversal", async () => {
    const { writes, membership } = stubProvider();
    const created = await createTestUser(
      `planned-change-${crypto.randomUUID()}@example.test`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const userId = created.data.user.id;
    try {
      const [old] = await db
        .insert(paymentTransactions)
        .values({
          userId,
          provider: PaymentProvider.WHOP,
          mode: CheckoutMode.SUBSCRIPTION,
          status: PaymentStatus.SUCCEEDED,
          amount: String(currentProduct.price),
          currency: currentProduct.currency,
          metadata: { subscriptionId: member },
        })
        .returning({ id: paymentTransactions.id });
      const quoted = await quote();
      expect(quoted.ok && quoted.data).toBeTruthy();
      if (!old || !quoted.ok || !quoted.data) {
        return;
      }
      const { change, variantId } = quoted.data;
      const params = { userId, membershipId: member, variantId, change };
      await db.insert(creditWallets).values({ userId }).onConflictDoNothing();
      const [wallet] = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(eq(creditWallets.userId, userId));
      expect(wallet).toBeDefined();
      if (!wallet) {
        return;
      }
      const boundary = new Date(change.at);
      const [pack] = await db
        .insert(creditPacks)
        .values({
          walletId: wallet.id,
          type: CreditPackType.SUBSCRIPTION,
          originalAmount: 120,
          remaining: 45,
          expiresAt: boundary,
          metadata: {
            sessionId: subscriptionRenewalSessionKey(
              member,
              boundary.getTime(),
            ),
          },
        })
        .returning({ id: creditPacks.id });
      expect(pack).toBeDefined();
      if (!pack) {
        return;
      }
      expect(await commitWhopPlannedChange(params)).toEqual({
        ok: true,
        data: old.id,
      });
      expect(await readWhopPlannedChange(member, userId)).toEqual({
        ok: true,
        data: change,
      });
      const [throughGrace] = await db
        .select()
        .from(creditPacks)
        .where(eq(creditPacks.id, pack.id));
      expect(throughGrace?.expiresAt).toEqual(
        new Date(boundary.getTime() + STRIPE_PAYMENT_GRACE_HOURS * 3_600_000),
      );
      expect(throughGrace?.remaining).toBe(45);
      membership.current_period_end = new Date(
        boundary.getTime() + 86_400_000,
      ).toISOString();
      expect(
        await cancelWhopPlannedChange(userId, member, change),
      ).toMatchObject({
        ok: false,
        status: 409,
      });
      membership.current_period_end = change.at;
      expect(
        await cancelWhopPlannedChange(userId, member, change),
      ).toMatchObject({ ok: true });
      const [restored] = await db
        .select()
        .from(creditPacks)
        .where(eq(creditPacks.id, pack.id));
      expect(restored?.expiresAt).toEqual(boundary);
      expect(restored?.remaining).toBe(45);
      expect(await readWhopPlannedChange(member, userId)).toEqual({
        ok: true,
        data: null,
      });
      expect(await hasWhopChangeAtBoundary(userId, member, boundary)).toBe(
        false,
      );
      expect(await commitWhopPlannedChange(params)).toEqual({
        ok: true,
        data: old.id,
      });
      expect(await cancelWhopPlanChangeForReversal(old.id)).toMatchObject({
        ok: true,
      });
      expect(await commitWhopPlannedChange(params)).toMatchObject({
        ok: false,
        status: 409,
      });
      expect(writes).toEqual([plus, null, plus, null]);
    } finally {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.userId, userId));
      await deleteTestUser(userId);
    }
  }, 30_000);

  it("renders the charge date in the customer's regional time zone", () => {
    const change = {
      at: "2027-01-26T00:30:00.000Z",
      plan: SubscriptionPlan.PLUS,
      amountMinor: decimalToMinor(product.price) ?? 0,
      quoteKey: "fixture",
      currency: product.currency,
    };
    expect(formatPlannedChange(change, locale).date).toBe("26. Januar 2027");
    expect(formatPlannedChange(change, "en-US").date).toBe("January 25, 2027");
  });
});
