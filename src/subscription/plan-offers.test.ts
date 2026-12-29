import { describe, expect, it } from "bun:test";

import { PaymentProvider } from "@/payment/enum";
import { getSubscriptionTiers, ProductIds } from "@/products/repository-client";

import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import {
  getCompactTiers,
  getDefaultPickedTier,
  getPlanChangePath,
  getPlanOfferState,
  getTierChangeKind,
  getUpgradeTier,
  isLivePlan,
  planChangeStartsNow,
  RECOMMENDED_TIER,
} from "./plan-offers";

const NOW = Date.parse("2026-11-17T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const tiers = getSubscriptionTiers("en-GLOBAL");

const activeCard = {
  hasSubscription: true,
  status: SubscriptionStatus.ACTIVE,
  plan: SubscriptionPlan.PLUS,
  billingInterval: BillingInterval.MONTHLY,
  provider: PaymentProvider.STRIPE,
  currentPeriodEnd: new Date(NOW + 10 * DAY),
};

describe("isLivePlan", () => {
  it("is false without a subscription", () => {
    expect(isLivePlan(undefined, NOW)).toBe(false);
    expect(isLivePlan({ hasSubscription: false }, NOW)).toBe(false);
  });

  it("counts active, trialing and past-due plans", () => {
    expect(isLivePlan(activeCard, NOW)).toBe(true);
    expect(
      isLivePlan({ ...activeCard, status: SubscriptionStatus.TRIALING }, NOW),
    ).toBe(true);
    expect(
      isLivePlan({ ...activeCard, status: SubscriptionStatus.PAST_DUE }, NOW),
    ).toBe(true);
  });

  it("keeps a past-due plan live only while its grace period runs", () => {
    const pastDue = { ...activeCard, status: SubscriptionStatus.PAST_DUE };
    expect(
      isLivePlan(
        { ...pastDue, gracePeriodEndsAt: new Date(NOW + DAY).toISOString() },
        NOW,
      ),
    ).toBe(true);
    expect(
      isLivePlan(
        { ...pastDue, gracePeriodEndsAt: new Date(NOW - DAY).toISOString() },
        NOW,
      ),
    ).toBe(false);
  });

  it("drops canceled plans and periods long over", () => {
    expect(
      isLivePlan({ ...activeCard, status: SubscriptionStatus.CANCELED }, NOW),
    ).toBe(false);
    expect(
      isLivePlan(
        {
          ...activeCard,
          currentPeriodEnd: new Date(NOW - 3 * DAY),
        },
        NOW,
      ),
    ).toBe(false);
    // Renewal webhook still on its way: one day over is still live
    expect(
      isLivePlan({ ...activeCard, currentPeriodEnd: new Date(NOW - DAY) }, NOW),
    ).toBe(true);
  });
});

describe("getPlanOfferState", () => {
  it("guests get the guest flow", () => {
    expect(
      getPlanOfferState({ isPublic: true, subscription: activeCard, now: NOW })
        .mode,
    ).toBe("guest");
  });

  it("members without a live plan get plans, never packs", () => {
    const state = getPlanOfferState({
      isPublic: false,
      subscription: { ...activeCard, status: SubscriptionStatus.CANCELED },
      now: NOW,
    });
    expect(state.mode).toBe("plans");
    expect(state.currentTier).toBeNull();
    expect(
      getPlanOfferState({
        isPublic: false,
        subscription: { hasSubscription: false },
      }).mode,
    ).toBe("plans");
  });

  it("sells nothing while the plan is not known", () => {
    const state = getPlanOfferState({
      isPublic: false,
      subscription: undefined,
    });
    expect(state.mode).toBe("unknown");
    expect(state.canSwitchTier).toBe(false);
  });

  it("subscribers top up and know their tier", () => {
    const state = getPlanOfferState({
      isPublic: false,
      subscription: activeCard,
      now: NOW,
    });
    expect(state).toEqual({
      mode: "topUp",
      currentTier: ProductIds.SUBSCRIPTION_PLUS,
      currentInterval: BillingInterval.MONTHLY,
      canSwitchTier: true,
      changePath: "inPlace",
    });
  });

  it("crypto and past-due plans can't switch tiers in place", () => {
    expect(
      getPlanOfferState({
        isPublic: false,
        subscription: { ...activeCard, provider: PaymentProvider.NOWPAYMENTS },
        now: NOW,
      }).canSwitchTier,
    ).toBe(false);
    expect(
      getPlanOfferState({
        isPublic: false,
        subscription: { ...activeCard, status: SubscriptionStatus.PAST_DUE },
        now: NOW,
      }).canSwitchTier,
    ).toBe(false);
  });
});

describe("getPlanChangePath", () => {
  const all = [
    PaymentProvider.STRIPE,
    PaymentProvider.WHOP,
    PaymentProvider.NOWPAYMENTS,
  ];
  const stripePaused = [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS];
  const base = {
    status: SubscriptionStatus.ACTIVE,
    billingInterval: BillingInterval.MONTHLY,
  };

  it("changes a live Stripe plan in place", () => {
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.STRIPE,
        checkoutProviders: all,
      }),
    ).toBe("inPlace");
    // Older peers omit the list: all providers count as open.
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.STRIPE,
        checkoutProviders: undefined,
      }),
    ).toBe("inPlace");
  });

  // 2026-12-09: every Whop subscriber saw a disabled change button.
  it("moves Whop monthly plans through checkout", () => {
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.WHOP,
        checkoutProviders: stripePaused,
      }),
    ).toBe("checkout");
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.WHOP,
        checkoutProviders: all,
      }),
    ).toBe("checkout");
  });

  it("moves Stripe plans through Whop checkout while Stripe is paused", () => {
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.STRIPE,
        checkoutProviders: stripePaused,
      }),
    ).toBe("checkout");
  });

  it("says why when no change works today", () => {
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.NOWPAYMENTS,
        checkoutProviders: all,
      }),
    ).toBe("crypto");
    // Paid once with UPI: Whop has nothing to change or renew.
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.WHOP,
        oneTime: true,
        checkoutProviders: all,
      }),
    ).toBe("oneTime");
    expect(
      getPlanChangePath({
        ...base,
        status: SubscriptionStatus.PAST_DUE,
        provider: PaymentProvider.WHOP,
        checkoutProviders: all,
      }),
    ).toBe("pastDue");
    expect(
      getPlanChangePath({
        ...base,
        status: SubscriptionStatus.CANCELED,
        provider: PaymentProvider.WHOP,
        checkoutProviders: all,
      }),
    ).toBe("notActive");
    expect(
      getPlanChangePath({
        ...base,
        provider: PaymentProvider.STRIPE,
        checkoutProviders: [PaymentProvider.NOWPAYMENTS],
      }),
    ).toBe("unavailable");
    expect(
      getPlanChangePath({
        ...base,
        billingInterval: BillingInterval.YEARLY,
        provider: PaymentProvider.WHOP,
        checkoutProviders: stripePaused,
      }),
    ).toBe("yearlyAtRenewal");
  });

  it("feeds canSwitchTier on the offer state", () => {
    const whop = getPlanOfferState({
      isPublic: false,
      subscription: {
        ...activeCard,
        plan: SubscriptionPlan.SUBSCRIPTION,
        provider: PaymentProvider.WHOP,
        checkoutProviders: stripePaused,
      },
      now: NOW,
    });
    expect(whop.changePath).toBe("checkout");
    expect(whop.canSwitchTier).toBe(true);
    const crypto = getPlanOfferState({
      isPublic: false,
      subscription: { ...activeCard, provider: PaymentProvider.NOWPAYMENTS },
      now: NOW,
    });
    expect(crypto.changePath).toBe("crypto");
    expect(crypto.canSwitchTier).toBe(false);
  });

  it("starts checkout upgrades today, the rest at period end", () => {
    expect(
      planChangeStartsNow(
        ProductIds.SUBSCRIPTION,
        ProductIds.SUBSCRIPTION_PLUS,
      ),
    ).toBe(true);
    expect(
      planChangeStartsNow(
        ProductIds.SUBSCRIPTION_PLUS,
        ProductIds.SUBSCRIPTION,
      ),
    ).toBe(false);
    // Same tier, other interval: carries over to the period end.
    expect(
      planChangeStartsNow(ProductIds.SUBSCRIPTION, ProductIds.SUBSCRIPTION),
    ).toBe(false);
  });
});

describe("tier changes", () => {
  const monthly = BillingInterval.MONTHLY;
  it("classifies upgrade, downgrade, interval and current", () => {
    const base = {
      currentTier: ProductIds.SUBSCRIPTION_PLUS,
      currentInterval: monthly,
      targetInterval: monthly,
    } as const;
    expect(
      getTierChangeKind({ ...base, targetTier: ProductIds.SUBSCRIPTION_PRO }),
    ).toBe("upgrade");
    expect(
      getTierChangeKind({ ...base, targetTier: ProductIds.SUBSCRIPTION }),
    ).toBe("downgrade");
    expect(
      getTierChangeKind({ ...base, targetTier: ProductIds.SUBSCRIPTION_PLUS }),
    ).toBe("current");
    expect(
      getTierChangeKind({
        currentTier: ProductIds.SUBSCRIPTION,
        currentInterval: BillingInterval.YEARLY,
        targetTier: ProductIds.SUBSCRIPTION_PRO,
        targetInterval: monthly,
      }),
    ).toBe("interval");
  });

  it("finds the next tier up, none above the top", () => {
    expect(getUpgradeTier(tiers, ProductIds.SUBSCRIPTION)?.productId).toBe(
      ProductIds.SUBSCRIPTION_PLUS,
    );
    expect(getUpgradeTier(tiers, ProductIds.SUBSCRIPTION_ULTRA)).toBeNull();
  });

  it("opens the picker on the step up, or the recommended tier", () => {
    const plans = getPlanOfferState({
      isPublic: false,
      subscription: { hasSubscription: false },
    });
    expect(getDefaultPickedTier(tiers, plans.currentTier)).toBe(
      RECOMMENDED_TIER,
    );
    const onPlus = getPlanOfferState({
      isPublic: false,
      subscription: activeCard,
      now: NOW,
    });
    expect(getDefaultPickedTier(tiers, onPlus.currentTier)).toBe(
      ProductIds.SUBSCRIPTION_PRO,
    );
    const onUltra = getPlanOfferState({
      isPublic: false,
      subscription: { ...activeCard, plan: SubscriptionPlan.ULTRA },
      now: NOW,
    });
    expect(getDefaultPickedTier(tiers, onUltra.currentTier)).toBe(
      ProductIds.SUBSCRIPTION_ULTRA,
    );
  });

  it("the compact offer shows the two cheapest tiers", () => {
    expect(getCompactTiers(tiers).map((tier) => tier.productId)).toEqual([
      ProductIds.SUBSCRIPTION,
      ProductIds.SUBSCRIPTION_PLUS,
    ]);
  });
});
