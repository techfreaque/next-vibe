import { describe, expect, test } from "bun:test";

import {
  computeAdvanceSchedule,
  computeCapitalGoodAdjustment,
  computeCoefficient,
  splitCents,
} from "./calculator";
import { getAdvancedTaxProfile } from "./profile";

function profile(country: string): NonNullable<
  ReturnType<typeof getAdvancedTaxProfile>
> {
  const found = getAdvancedTaxProfile(country);
  if (found === null) {
    return expect.unreachable(`no profile for ${country}`);
  }
  return found;
}

describe("country profiles", () => {
  test("countries without rules are not configured", () => {
    expect(getAdvancedTaxProfile("US")).toBeNull();
    expect(getAdvancedTaxProfile(null)).toBeNull();
    expect(getAdvancedTaxProfile("sk")?.country).toBe("SK");
  });
});

describe("tax advances", () => {
  test("SK tiers: none up to 5,000, quarterly to 16,600, monthly above", () => {
    const rules = profile("SK").advances;
    expect(
      computeAdvanceSchedule(rules, { taxYear: 2027, baseYear: 2026, baseTax: 5000 })
        .frequency,
    ).toBe("NONE");
    const quarterly = computeAdvanceSchedule(rules, {
      taxYear: 2027,
      baseYear: 2026,
      baseTax: 8000.01,
    });
    expect(quarterly.frequency).toBe("QUARTERLY");
    expect(quarterly.instalments.map((i) => i.dueDate)).toEqual([
      "2027-03-31",
      "2027-06-30",
      "2027-09-30",
      "2027-12-31",
    ]);
    expect(quarterly.instalments.map((i) => i.amount)).toEqual([
      2000, 2000, 2000, 2000.01,
    ]);
    const monthly = computeAdvanceSchedule(rules, {
      taxYear: 2028,
      baseYear: 2027,
      baseTax: 20000,
    });
    expect(monthly.frequency).toBe("MONTHLY");
    expect(monthly.instalments).toHaveLength(12);
    expect(monthly.instalments[1]?.dueDate).toBe("2028-02-29");
    const total = monthly.instalments.reduce((sum, i) => sum + Math.round(i.amount * 100), 0);
    expect(total).toBe(2_000_000);
  });

  test("DE: quarterly on the 10th from 400 a year", () => {
    const rules = profile("DE").advances;
    expect(
      computeAdvanceSchedule(rules, { taxYear: 2027, baseYear: 2026, baseTax: 399 })
        .frequency,
    ).toBe("NONE");
    const schedule = computeAdvanceSchedule(rules, {
      taxYear: 2027,
      baseYear: 2026,
      baseTax: 400,
    });
    expect(schedule.instalments.map((i) => i.dueDate)).toEqual([
      "2027-03-10",
      "2027-06-10",
      "2027-09-10",
      "2027-12-10",
    ]);
  });

  test("AT: older base year raises the advance by 4 % and 5 % per further year", () => {
    const rules = profile("AT").advances;
    const recent = computeAdvanceSchedule(rules, { taxYear: 2027, baseYear: 2026, baseTax: 10000 });
    expect(recent.upliftPercent).toBe(0);
    const twoBack = computeAdvanceSchedule(rules, { taxYear: 2027, baseYear: 2025, baseTax: 10000 });
    expect(twoBack.upliftPercent).toBe(4);
    expect(twoBack.annualAdvance).toBe(10400);
    const threeBack = computeAdvanceSchedule(rules, { taxYear: 2027, baseYear: 2024, baseTax: 10000 });
    expect(threeBack.upliftPercent).toBe(9);
    expect(threeBack.instalments[0]?.dueDate).toBe("2027-02-15");
  });
});

describe("VAT deduction coefficient", () => {
  test("SK rounds up to the next whole percent and settles the difference", () => {
    const result = computeCoefficient(profile("SK").coefficient, {
      taxableSupplies: 701,
      exemptSupplies: 299,
      provisionalPercent: 75,
      mixedInputVat: 10000,
    });
    expect(result?.rawPercent).toBe(70.1);
    expect(result?.finalPercent).toBe(71);
    expect(result?.provisionalDeduction).toBe(7500);
    expect(result?.finalDeduction).toBe(7100);
    expect(result?.adjustment).toBe(-400);
  });

  test("DE keeps the exact share to two decimals", () => {
    const result = computeCoefficient(profile("DE").coefficient, {
      taxableSupplies: 701,
      exemptSupplies: 299,
      provisionalPercent: 70,
      mixedInputVat: 10000,
    });
    expect(result?.finalPercent).toBe(70.1);
    expect(result?.adjustment).toBe(10);
  });

  test("no turnover gives no coefficient", () => {
    expect(
      computeCoefficient(profile("SK").coefficient, {
        taxableSupplies: 0,
        exemptSupplies: 0,
        provisionalPercent: 100,
        mixedInputVat: 100,
      }),
    ).toBeNull();
  });
});

describe("capital goods VAT adjustment", () => {
  test("SK movable: a fifth of the input VAT per year times the change", () => {
    const result = computeCapitalGoodAdjustment(profile("SK").capitalGoods, {
      kind: "MOVABLE",
      acquisitionYear: 2024,
      initialInputVat: 23000,
      initialDeductionPercent: 100,
      adjustmentYear: 2026,
      currentDeductionPercent: 60,
    });
    expect(result.periodYears).toBe(5);
    expect(result.yearNumber).toBe(3);
    expect(result.annualShare).toBe(4600);
    expect(result.adjustment).toBe(-1840);
    expect(result.remainingYears.map((y) => y.year)).toEqual([2027, 2028]);
  });

  test("buildings run 20 years in SK and AT, 10 in DE", () => {
    const input = {
      kind: "IMMOVABLE" as const,
      acquisitionYear: 2020,
      initialInputVat: 100000,
      initialDeductionPercent: 0,
      adjustmentYear: 2031,
      currentDeductionPercent: 100,
    };
    expect(computeCapitalGoodAdjustment(profile("SK").capitalGoods, input).adjustment).toBe(5000);
    expect(computeCapitalGoodAdjustment(profile("AT").capitalGoods, input).periodYears).toBe(20);
    const de = computeCapitalGoodAdjustment(profile("DE").capitalGoods, input);
    expect(de.yearNumber).toBeNull();
    expect(de.adjustment).toBe(0);
  });

  test("DE skips small corrections", () => {
    const rules = profile("DE").capitalGoods;
    const smallGood = computeCapitalGoodAdjustment(rules, {
      kind: "MOVABLE",
      acquisitionYear: 2025,
      initialInputVat: 900,
      initialDeductionPercent: 100,
      adjustmentYear: 2026,
      currentDeductionPercent: 0,
    });
    expect(smallGood.calculatedAdjustment).toBe(-180);
    expect(smallGood.belowMateriality).toBe(true);
    expect(smallGood.adjustment).toBe(0);
    const smallChange = computeCapitalGoodAdjustment(rules, {
      kind: "MOVABLE",
      acquisitionYear: 2025,
      initialInputVat: 20000,
      initialDeductionPercent: 100,
      adjustmentYear: 2026,
      currentDeductionPercent: 95,
    });
    expect(smallChange.belowMateriality).toBe(true);
    const bigChange = computeCapitalGoodAdjustment(rules, {
      kind: "MOVABLE",
      acquisitionYear: 2025,
      initialInputVat: 20000,
      initialDeductionPercent: 100,
      adjustmentYear: 2026,
      currentDeductionPercent: 50,
    });
    expect(bigChange.adjustment).toBe(-2000);
  });
});

test("splitCents keeps the total", () => {
  expect(splitCents(1000, 3)).toEqual([333, 333, 334]);
});
