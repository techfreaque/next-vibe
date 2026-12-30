import { describe, expect, test } from "bun:test";

import { ledgerDecimalUnits } from "@/finance/monthly-profit/amount";

import { type BookPlanInput, bookValueAtYearEnd, buildBookPlan } from "./book-plan";
import { TaxVerification } from "./enum";
import {
  acquisitionCostSchema,
  assetCurrencySchema,
  assetDateSchema,
  usefulLifeSchema,
} from "./schema";
import { getAssetTaxVerification } from "./tax-depreciation";

const input: BookPlanInput = {
  acquisitionCost: "100.0000",
  residualValue: "3.0001",
  depreciationStartOn: "2024-02-29",
  usefulLifeMonths: 12,
  fiscalStartMonth: 4,
  retiredOn: null,
};

describe("book depreciation", () => {
  test("uses actual days, clamps the anniversary and reconciles every ledger unit", () => {
    const plan = buildBookPlan(input);
    expect(plan.depreciableBase).toBe("96.9999");
    expect(plan.periods[0]).toMatchObject({
      periodStart: "2024-02-29",
      periodEnd: "2024-02-29",
      fiscalYearStartOn: "2023-04-01",
      depreciation: "0.2658",
    });
    expect(plan.periods.at(-1)).toMatchObject({
      periodEnd: "2025-02-27",
      accumulatedDepreciation: "96.9999",
      netBookValue: "3.0001",
    });
    expect(plan.terminalNetBookValue).toBe("3.0001");
    const total = plan.periods.reduce(
      (sum, period) => sum + ledgerDecimalUnits(period.depreciation),
      BigInt(0),
    );
    expect(total).toBe(ledgerDecimalUnits(plan.depreciableBase));
    expect(buildBookPlan(input)).toEqual(plan);
  });

  test("identifies the fiscal boundary and preserves earlier periods on retirement", () => {
    const fullPlan = buildBookPlan(input);
    const plan = buildBookPlan({ ...input, retiredOn: "2024-04-10" });
    expect(plan.periods.slice(0, -1)).toEqual(fullPlan.periods.slice(0, 2));
    expect(plan.periods[1]?.fiscalYearStartOn).toBe("2023-04-01");
    expect(plan.periods.at(-1)).toMatchObject({
      periodStart: "2024-04-01",
      periodEnd: "2024-04-09",
      fiscalYearStartOn: "2024-04-01",
      netBookValue: plan.terminalNetBookValue,
    });
    expect(ledgerDecimalUnits(plan.terminalNetBookValue)).toBeGreaterThan(
      ledgerDecimalUnits(input.residualValue),
    );
    expect(buildBookPlan({ ...input, retiredOn: "2024-02-29" })).toMatchObject({
      periods: [],
      terminalNetBookValue: "100.0000",
    });
  });

  test("reads the December value through the same schedule as the monthly detail", () => {
    const acquiredOn = "2026-12-30";
    const acquisitionCost = "1200.0000";
    const plan = buildBookPlan({
      acquisitionCost,
      residualValue: "0",
      depreciationStartOn: acquiredOn,
      usefulLifeMonths: 36,
      fiscalStartMonth: 4,
      retiredOn: null,
    });
    expect(bookValueAtYearEnd(acquisitionCost, acquiredOn, plan.periods, 2025)).toBeUndefined();
    expect(bookValueAtYearEnd(acquisitionCost, acquiredOn, plan.periods, 2027)).toBe("798.1752");
    expect(bookValueAtYearEnd(acquisitionCost, acquiredOn, plan.periods, 2031)).toBe("0.0000");
    const laterStart = plan.periods.slice(1);
    expect(bookValueAtYearEnd(acquisitionCost, acquiredOn, laterStart, 2026)).toBe(acquisitionCost);
  });

  test("crosses year-end, apportions a single unit and allows a zero base", () => {
    const small = buildBookPlan({
      ...input,
      acquisitionCost: "0.0001",
      residualValue: "0.0000",
      depreciationStartOn: "2026-12-31",
      usefulLifeMonths: 3,
      fiscalStartMonth: 1,
    });
    expect(small.periods.map((row) => row.depreciation)).toEqual([
      "0.0000",
      "0.0000",
      "0.0001",
      "0.0000",
    ]);
    expect(small.periods[0]?.fiscalYearStartOn).toBe("2026-01-01");
    expect(small.periods[1]?.fiscalYearStartOn).toBe("2027-01-01");
    expect(small.terminalNetBookValue).toBe("0.0000");
    const zero = buildBookPlan({
      ...input,
      acquisitionCost: input.residualValue,
    });
    expect(
      zero.periods.every((period) => period.depreciation === "0.0000"),
    ).toBe(true);
    expect(zero.terminalNetBookValue).toBe(input.residualValue);
  });
});

test("validates calendar dates, currencies, useful life and exact input scale", () => {
  expect(assetDateSchema.safeParse("2025-02-29").success).toBe(false);
  expect(assetDateSchema.safeParse("2024-02-29").success).toBe(true);
  expect(assetCurrencySchema.parse(" jpy ")).toBe("JPY");
  expect(assetCurrencySchema.safeParse("ZZZ").success).toBe(false);
  expect(acquisitionCostSchema.safeParse("0.0000").success).toBe(false);
  expect(acquisitionCostSchema.safeParse("0.00001").success).toBe(false);
  expect(acquisitionCostSchema.safeParse("9999999999.9999").success).toBe(true);
  expect(acquisitionCostSchema.safeParse("99999999999").success).toBe(false);
  expect(usefulLifeSchema.safeParse(1.5).success).toBe(false);
  expect(usefulLifeSchema.safeParse(true).success).toBe(false);
  expect(usefulLifeSchema.safeParse(0).success).toBe(false);
  expect(usefulLifeSchema.safeParse(1201).success).toBe(false);
});

test("dispatches supported and generic country profiles without a tax amount", () => {
  expect(getAssetTaxVerification(" sk ")).toEqual({
    countryProfile: "SK",
    taxVerification: TaxVerification.NEEDS_VERIFICATION,
  });
  const cases: [string | null, ReturnType<typeof getAssetTaxVerification>["countryProfile"]][] = [
    ["AT", "AT"],
    ["DE", "DE"],
    ["ID", "XX"],
    [null, "XX"],
  ];
  for (const [country, profile] of cases) {
    expect(getAssetTaxVerification(country ?? null)).toEqual({
      countryProfile: profile,
      taxVerification: TaxVerification.UNAVAILABLE,
    });
  }
});
