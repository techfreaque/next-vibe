import type { SubscriptionTier } from "@/products/repository-client";

/** The smallest plan with enough credits a month for this use. */
export function fittingTier<Tier extends Pick<SubscriptionTier, "credits">>(
  tiers: readonly Tier[],
  usedLast30Days: number | null | undefined,
): Tier | undefined {
  // Less than one credit says nothing about how much somebody needs.
  return usedLast30Days && usedLast30Days >= 1
    ? tiers
        .toSorted((a, b) => a.credits - b.credits)
        .find((tier) => tier.credits >= usedLast30Days)
    : undefined;
}
