/**
 * A chosen plan as a link, so a guest who signs in or signs up comes back to
 * the plan they picked. Client-safe and free of layout.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  getSubscriptionTiers,
  type SubscriptionTier,
  type SubscriptionTierProductId,
} from "@/products/repository-client";
import { authPageHref } from "@/user/public/login/callback-url";

import { BillingInterval } from "./enum";

export type PlanOfferInterval =
  | typeof BillingInterval.MONTHLY
  | typeof BillingInterval.YEARLY;

export interface PlanOffer {
  productId: SubscriptionTierProductId;
  interval: PlanOfferInterval;
}

export function planOfferPath(
  locale: CountryLanguage,
  offer: PlanOffer,
): string {
  const interval = offer.interval === BillingInterval.YEARLY ? "year" : "month";
  return `/${locale}/subscription/buy?offer=${offer.productId}&interval=${interval}`;
}

/** Sign-in or sign-up link that returns to this plan. */
export function planOfferAuthHref(
  locale: CountryLanguage,
  page: "login" | "signup",
  offer: PlanOffer,
): string {
  return authPageHref(locale, page, planOfferPath(locale, offer));
}

/**
 * The plan a visitor came back for. Null without one or for an unknown plan;
 * an interval the plan is not sold in falls back to monthly.
 */
export function readPlanOffer(
  params: { get: (name: string) => string | null },
  locale: CountryLanguage,
): { tier: SubscriptionTier; interval: PlanOfferInterval } | null {
  const wanted = params.get("offer");
  const tier = getSubscriptionTiers(locale).find(
    (entry) => entry.productId === wanted,
  );
  return tier
    ? {
        tier,
        interval:
          params.get("interval") === "year" && tier.yearlyPrice !== null
            ? BillingInterval.YEARLY
            : BillingInterval.MONTHLY,
      }
    : null;
}
