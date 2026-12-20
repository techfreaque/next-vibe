import { expect, it } from "bun:test";

import { CREDIT_VALUE_USD } from "@/products/constants";

import { meteredBudgetCredits } from "./budget";

it("counts the higher of provider spend and list value against the cap", () => {
  const listValue = { basis: "listed-tariff", usd: 2 * CREDIT_VALUE_USD } as const;
  expect(meteredBudgetCredits({
    source: { kind: "api-key", provider: "openrouter" },
    cashCost: { basis: "mixed", reportedUsd: 2 * CREDIT_VALUE_USD, estimatedUsd: CREDIT_VALUE_USD },
    listValue,
  }, 0)).toBeCloseTo(3);
  expect(meteredBudgetCredits({
    source: { kind: "api-key", provider: "openrouter" },
    cashCost: { basis: "unavailable" },
    listValue: { basis: "unavailable" },
  }, 2)).toBe(2);
});

it("never counts own-subscription usage against a credit cap (pacing policy governs it)", () => {
  const listValue = { basis: "listed-tariff", usd: 50 * CREDIT_VALUE_USD } as const;
  expect(meteredBudgetCredits({
    source: { kind: "subscription", provider: "codex" },
    cashCost: { basis: "subscription", usd: 0 },
    listValue,
  }, 7)).toBe(0);
  // Native CLI runs on a subscription are metered at token price (estimated).
  expect(meteredBudgetCredits({
    source: { kind: "subscription", provider: "codex" },
    cashCost: { basis: "estimated", usd: 0.17 },
    listValue,
  }, 27.3)).toBe(0);
});
