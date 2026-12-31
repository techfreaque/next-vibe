import { describe, expect, it } from "bun:test";

import { getSubscriptionTiers } from "@/products/repository-client";

import { fittingTier } from "./plan-fit-rule";

describe("the plan that covers what somebody uses", () => {
  const tiers = getSubscriptionTiers("en-US").toSorted(
    (a, b) => a.credits - b.credits,
  );

  it("is the smallest one with enough credits", () => {
    tiers.forEach((tier, index) => {
      expect(fittingTier(tiers, tier.credits)).toBe(tier);
      expect(fittingTier(tiers, tier.credits + 1)).toBe(tiers[index + 1]);
    });
  });

  it("is not named without real use", () => {
    for (const used of [null, undefined, 0, 0.4]) {
      expect(fittingTier(tiers, used)).toBeUndefined();
    }
  });
});
