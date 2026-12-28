/**
 * Which credit offers a viewer gets (Max, 2026-11-17): credit packs top up a
 * plan, so only a live plan unlocks them. Everyone else sees the plan tiers.
 * Pure and client-safe: the subscription page, the credits header and the
 * chat's out-of-credits card all decide from here. The server enforces the
 * same rule (subscription/active-plan.ts); this mirrors it from the GET
 * subscription response so the UI never offers a pack checkout that fails.
 */

import { PaymentProvider, type PaymentProviderValue } from "@/payment/enum";
import {
  getTierProductForPlan,
  ProductIds,
  SUBSCRIPTION_TIER_PRODUCT_IDS,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";

import type { SubscriptionGetResponseOutput } from "./definition";
import { BillingInterval, SubscriptionStatus } from "./enum";

/** Same slack as the server: a card renewal webhook may still be on its way. */
const RENEWAL_SLACK_MS = 2 * 24 * 60 * 60 * 1000;

/** Highlighted when nothing else decides: the step up most people want. */
export const RECOMMENDED_TIER: SubscriptionTierProductId =
  ProductIds.SUBSCRIPTION_PLUS;

/** How many tiers the compact (chat) offer shows before "all plans". */
export const COMPACT_TIER_COUNT = 2;

export type OfferMode =
  /** Not signed in: account first, plans shown for orientation only. */
  | "guest"
  /** The plan is not read yet, or reading it failed: sell nothing. */
  | "unknown"
  /** Signed in without a live plan: pick a plan. Packs are locked. */
  | "plans"
  /** Live plan: top up with packs, or move to another tier. */
  | "topUp";

export interface PlanOfferState {
  mode: OfferMode;
  /** The live plan's tier, null without one. */
  currentTier: SubscriptionTierProductId | null;
  currentInterval:
    | typeof BillingInterval.MONTHLY
    | typeof BillingInterval.YEARLY
    | null;
  /** True when some change path works today (in place or via checkout). */
  canSwitchTier: boolean;
  /** How a tier / interval change runs for this plan, or why it can't. */
  changePath: PlanChangePath | null;
}

/**
 * How a subscriber moves to another tier or interval today:
 * - inPlace: Stripe is live, the Stripe subscription changes in place.
 * - checkout: a card plan (Whop, or Stripe while Stripe takes no charges)
 *   moves through a new Whop card checkout; the old plan stops renewing
 *   (provider-switch carry-over rules).
 * - pastDue: the renewal is open: pay for the current plan first.
 * - notActive: not running: start a new plan.
 * - crypto: NOWPayments one-off periods; pick the new plan when it ends.
 * - oneTime: paid once with UPI; same rule, pick the new plan when it ends.
 * - yearlyAtRenewal: a yearly plan on the checkout path; its paid months
 *   would not carry over, so it changes at renewal.
 * - unavailable: no card checkout takes payments right now.
 */
export type PlanChangePath =
  | "inPlace"
  | "checkout"
  | "pastDue"
  | "notActive"
  | "crypto"
  | "oneTime"
  | "yearlyAtRenewal"
  | "unavailable";

/** Shared by the plan picker and SubscriptionRepository.updateSubscription. */
export function getPlanChangePath(params: {
  provider: typeof PaymentProviderValue | null | undefined;
  status: string | null | undefined;
  billingInterval: string | null | undefined;
  /** The plan was paid once and does not renew. */
  oneTime?: boolean;
  /** Providers open for checkout now; undefined = all (older peers). */
  checkoutProviders: readonly (typeof PaymentProviderValue)[] | undefined;
}): PlanChangePath {
  const { provider, status, billingInterval, checkoutProviders } = params;
  if (status === SubscriptionStatus.PAST_DUE) {
    return "pastDue";
  }
  if (
    status !== SubscriptionStatus.ACTIVE &&
    status !== SubscriptionStatus.TRIALING
  ) {
    return "notActive";
  }
  if (provider === PaymentProvider.NOWPAYMENTS) {
    return "crypto";
  }
  if (params.oneTime) {
    return "oneTime";
  }
  if (
    provider !== PaymentProvider.STRIPE &&
    provider !== PaymentProvider.WHOP
  ) {
    return "unavailable";
  }
  const open = (entry: typeof PaymentProviderValue): boolean =>
    checkoutProviders === undefined || checkoutProviders.includes(entry);
  if (provider === PaymentProvider.STRIPE && open(PaymentProvider.STRIPE)) {
    return "inPlace";
  }
  if (!open(PaymentProvider.WHOP)) {
    return "unavailable";
  }
  return billingInterval === BillingInterval.YEARLY
    ? "yearlyAtRenewal"
    : "checkout";
}

/**
 * Checkout path only: an upgrade (more monthly credits) starts the new plan
 * today with its credits; anything else starts when the paid period ends.
 */
export function planChangeStartsNow(
  currentTier: SubscriptionTierProductId,
  targetTier: SubscriptionTierProductId,
): boolean {
  return tierRank(targetTier) > tierRank(currentTier);
}

export type SubscriptionSnapshot = Pick<
  SubscriptionGetResponseOutput,
  "hasSubscription" | "status" | "plan" | "billingInterval" | "provider"
> & {
  checkoutProviders?: SubscriptionGetResponseOutput["checkoutProviders"];
  oneTime?: SubscriptionGetResponseOutput["oneTime"];
  currentPeriodEnd?: SubscriptionGetResponseOutput["currentPeriodEnd"];
  gracePeriodEndsAt?: SubscriptionGetResponseOutput["gracePeriodEndsAt"];
};

/** True while the subscription still counts as a plan (mirrors hasLivePlan). */
export function isLivePlan(
  subscription: SubscriptionSnapshot | undefined,
  now: number = Date.now(),
): boolean {
  if (!subscription?.hasSubscription || !subscription.status) {
    return false;
  }
  const { status } = subscription;
  if (status === SubscriptionStatus.PAST_DUE) {
    // Live while the grace period runs (mirrors hasLivePlan). Without the
    // date the pack checkout still re-checks it server-side.
    return (
      !subscription.gracePeriodEndsAt ||
      new Date(subscription.gracePeriodEndsAt).getTime() > now
    );
  }
  if (
    status !== SubscriptionStatus.ACTIVE &&
    status !== SubscriptionStatus.TRIALING
  ) {
    return false;
  }
  if (!subscription.currentPeriodEnd) {
    return true;
  }
  return (
    new Date(subscription.currentPeriodEnd).getTime() + RENEWAL_SLACK_MS > now
  );
}

export function getPlanOfferState(params: {
  isPublic: boolean;
  subscription: SubscriptionSnapshot | undefined;
  now?: number;
}): PlanOfferState {
  const { isPublic, subscription, now } = params;
  if (isPublic) {
    return {
      mode: "guest",
      currentTier: null,
      currentInterval: null,
      canSwitchTier: false,
      changePath: null,
    };
  }
  if (!subscription || !isLivePlan(subscription, now)) {
    return {
      // An unread plan is not "no plan": a member would be sold a second one.
      mode: subscription ? "plans" : "unknown",
      currentTier: null,
      currentInterval: null,
      canSwitchTier: false,
      changePath: null,
    };
  }
  const currentTier = subscription.plan
    ? (getTierProductForPlan(subscription.plan) ?? ProductIds.SUBSCRIPTION)
    : ProductIds.SUBSCRIPTION;
  const changePath = getPlanChangePath({
    provider: subscription.provider,
    status: subscription.status,
    billingInterval: subscription.billingInterval,
    oneTime: subscription.oneTime,
    checkoutProviders: subscription.checkoutProviders,
  });
  return {
    mode: "topUp",
    currentTier,
    currentInterval:
      subscription.billingInterval === BillingInterval.YEARLY
        ? BillingInterval.YEARLY
        : BillingInterval.MONTHLY,
    canSwitchTier: changePath === "inPlace" || changePath === "checkout",
    changePath,
  };
}

export type TierChangeKind = "current" | "upgrade" | "downgrade" | "interval";

/**
 * What picking a tier/interval means for a subscriber. Mirrors the server
 * (SubscriptionRepository.changeStripeTier): an interval change restarts the
 * period, otherwise more credits = upgrade (charged now, prorated) and fewer
 * = downgrade (from the next renewal).
 */
export function getTierChangeKind(params: {
  currentTier: SubscriptionTierProductId;
  currentInterval:
    | typeof BillingInterval.MONTHLY
    | typeof BillingInterval.YEARLY;
  targetTier: SubscriptionTierProductId;
  targetInterval:
    | typeof BillingInterval.MONTHLY
    | typeof BillingInterval.YEARLY;
}): TierChangeKind {
  const { currentTier, currentInterval, targetTier, targetInterval } = params;
  if (currentTier === targetTier && currentInterval === targetInterval) {
    return "current";
  }
  if (currentInterval !== targetInterval) {
    return "interval";
  }
  return tierRank(targetTier) > tierRank(currentTier) ? "upgrade" : "downgrade";
}

function tierRank(tier: SubscriptionTierProductId): number {
  return SUBSCRIPTION_TIER_PRODUCT_IDS.indexOf(tier);
}

/** The next tier up from the current one, null at the top. */
export function getUpgradeTier(
  tiers: readonly SubscriptionTier[],
  currentTier: SubscriptionTierProductId,
): SubscriptionTier | null {
  const rank = tierRank(currentTier);
  return tiers.find((tier) => tierRank(tier.productId) > rank) ?? null;
}

/**
 * Which tier the plan picker opens on: the next tier up for a subscriber
 * (the move they came for), else the recommended one.
 */
export function getDefaultPickedTier(
  tiers: readonly SubscriptionTier[],
  currentTier: SubscriptionTierProductId | null,
): SubscriptionTierProductId {
  if (currentTier) {
    return (
      (getUpgradeTier(tiers, currentTier) ?? tiers.at(-1))?.productId ??
      currentTier
    );
  }
  return tiers.some((tier) => tier.productId === RECOMMENDED_TIER)
    ? RECOMMENDED_TIER
    : (tiers[0]?.productId ?? ProductIds.SUBSCRIPTION);
}

/** The cheapest tiers, for the compact offer in chat. */
export function getCompactTiers(
  tiers: readonly SubscriptionTier[],
): SubscriptionTier[] {
  return tiers.slice(0, COMPACT_TIER_COUNT);
}
