import { expect, it } from "bun:test";

import { CREDIT_VALUE_USD } from "@/products/constants";

import { meteredBudgetCredits, settledBudgetCredits } from "./budget";
import type { UsageMeterEntry } from "./schema";

type Measurement = Pick<UsageMeterEntry, "source" | "cashCost" | "listValue">;

it("counts reported and estimated provider cash without adding list value", () => {
  const measurement: Measurement = {
    source: { kind: "api-key", provider: "nano-gpt" },
    cashCost: {
      basis: "mixed",
      reportedUsd: 2 * CREDIT_VALUE_USD,
      estimatedUsd: CREDIT_VALUE_USD,
    },
    listValue: { basis: "listed-tariff", usd: 50 * CREDIT_VALUE_USD },
  };
  expect(meteredBudgetCredits(measurement)).toBeCloseTo(3);
  expect(
    meteredBudgetCredits({ ...measurement, cashCost: { basis: "unavailable" } }),
  ).toBe(0);
});

it("counts the remote wallet debit and preserves local wallet accounting", () => {
  const measurement: Measurement = {
    source: { kind: "remote-wallet", instanceId: "peer" },
    cashCost: { basis: "remote-wallet", usd: 0.02, credits: 2 },
    listValue: { basis: "remote-retail", usd: 3 },
  };
  expect(meteredBudgetCredits(measurement)).toBe(2);
  expect(settledBudgetCredits({ totalCreditsDeducted: 4 })).toBe(4);
});

it("leaves subscription limits to pacing even when a native CLI supplies an estimate", () => {
  const measurement: Measurement = {
    source: { kind: "subscription", provider: "codex" },
    cashCost: { basis: "subscription", usd: 0 },
    listValue: { basis: "listed-tariff", usd: 50 * CREDIT_VALUE_USD },
  };
  expect(meteredBudgetCredits(measurement)).toBe(0);
  expect(
    meteredBudgetCredits({ ...measurement, cashCost: { basis: "estimated", usd: 0.17 } }),
  ).toBe(0);
});
