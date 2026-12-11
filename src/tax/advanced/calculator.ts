/**
 * Pure calculations behind the advanced tax worksheets. Money in, money out
 * in major units; all arithmetic runs on integer cents.
 */

import type {
  AdvancedTaxProfile,
  AdvanceFrequency,
  CapitalGoodsRules,
  CoefficientRules,
} from "./profile";

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Splits cents into `parts` instalments; the last one carries the remainder. */
export function splitCents(totalCents: number, parts: number): number[] {
  const base = Math.floor(totalCents / parts);
  const result = Array.from({ length: parts }, () => base);
  result[parts - 1] = totalCents - base * (parts - 1);
  return result;
}

export interface AdvanceInstalment {
  number: number;
  dueDate: string;
  amount: number;
}

export interface AdvanceSchedule {
  frequency: AdvanceFrequency;
  baseTax: number;
  upliftPercent: number;
  annualAdvance: number;
  instalments: AdvanceInstalment[];
}

export function upliftPercent(
  rules: AdvancedTaxProfile["advances"],
  taxYear: number,
  baseYear: number,
): number {
  const gap = taxYear - baseYear;
  if (rules.uplift === null || gap < 2) {
    return 0;
  }
  return (
    rules.uplift.firstPercent + (gap - 2) * rules.uplift.perFurtherYearPercent
  );
}

export function advanceFrequency(
  rules: AdvancedTaxProfile["advances"],
  baseTax: number,
): AdvanceFrequency {
  const tier = rules.tiers.find((candidate) => baseTax > candidate.above);
  return tier?.frequency ?? "NONE";
}

export function computeAdvanceSchedule(
  rules: AdvancedTaxProfile["advances"],
  input: { taxYear: number; baseYear: number; baseTax: number },
): AdvanceSchedule {
  const uplift = upliftPercent(rules, input.taxYear, input.baseYear);
  const baseCents = toCents(input.baseTax);
  const annualCents = Math.round((baseCents * (100 + uplift)) / 100);
  const frequency = advanceFrequency(rules, fromCents(annualCents));
  if (frequency === "NONE" || annualCents <= 0) {
    return {
      frequency: "NONE",
      baseTax: fromCents(baseCents),
      upliftPercent: uplift,
      annualAdvance: 0,
      instalments: [],
    };
  }

  const dueDates =
    frequency === "QUARTERLY"
      ? rules.quarterlyDue.map(({ month, day }) =>
          isoDate(
            input.taxYear,
            month,
            day === "END" ? lastDayOfMonth(input.taxYear, month) : day,
          ),
        )
      : MONTHS.map((month) =>
          isoDate(
            input.taxYear,
            month,
            rules.monthlyDue === "END"
              ? lastDayOfMonth(input.taxYear, month)
              : rules.monthlyDue,
          ),
        );
  const amounts = splitCents(annualCents, dueDates.length);
  return {
    frequency,
    baseTax: fromCents(baseCents),
    upliftPercent: uplift,
    annualAdvance: fromCents(annualCents),
    instalments: dueDates.map((dueDate, index) => ({
      number: index + 1,
      dueDate,
      amount: fromCents(amounts[index] ?? 0),
    })),
  };
}

export interface CoefficientResult {
  /** Exact share of taxable supplies, percent with four decimals. */
  rawPercent: number;
  finalPercent: number;
  provisionalPercent: number;
  provisionalDeduction: number;
  finalDeduction: number;
  /** Positive: more input VAT to deduct; negative: input VAT to pay back. */
  adjustment: number;
}

/** Final coefficient in basis points (10000 = 100 %), or null without supplies. */
export function coefficientBps(
  rules: CoefficientRules,
  taxableCents: number,
  exemptCents: number,
): number | null {
  const total = taxableCents + exemptCents;
  if (total <= 0) {
    return null;
  }
  return rules.rounding === "UP_WHOLE_PERCENT"
    ? Math.ceil((taxableCents * 100) / total) * 100
    : Math.round((taxableCents * 10_000) / total);
}

export function computeCoefficient(
  rules: CoefficientRules,
  input: {
    taxableSupplies: number;
    exemptSupplies: number;
    provisionalPercent: number;
    mixedInputVat: number;
  },
): CoefficientResult | null {
  const taxableCents = toCents(input.taxableSupplies);
  const exemptCents = toCents(input.exemptSupplies);
  const finalBps = coefficientBps(rules, taxableCents, exemptCents);
  if (finalBps === null) {
    return null;
  }
  const provisionalBps = Math.round(input.provisionalPercent * 100);
  const mixedCents = toCents(input.mixedInputVat);
  const provisionalCents = Math.round((mixedCents * provisionalBps) / 10_000);
  const finalCents = Math.round((mixedCents * finalBps) / 10_000);
  return {
    rawPercent:
      Math.round((taxableCents * 1_000_000) / (taxableCents + exemptCents)) /
      10_000,
    finalPercent: finalBps / 100,
    provisionalPercent: provisionalBps / 100,
    provisionalDeduction: fromCents(provisionalCents),
    finalDeduction: fromCents(finalCents),
    adjustment: fromCents(finalCents - provisionalCents),
  };
}

export type CapitalGoodKind = "MOVABLE" | "IMMOVABLE";

export interface CapitalGoodYear {
  year: number;
  yearNumber: number;
}

export interface CapitalGoodResult {
  periodYears: number;
  /** 1-based year of the adjustment period, null outside it. */
  yearNumber: number | null;
  annualShare: number;
  changePoints: number;
  /** Adjustment before the small-amount rules. */
  calculatedAdjustment: number;
  /** Adjustment to book: positive = deduct more, negative = pay back. */
  adjustment: number;
  belowMateriality: boolean;
  remainingYears: CapitalGoodYear[];
}

export function computeCapitalGoodAdjustment(
  rules: CapitalGoodsRules,
  input: {
    kind: CapitalGoodKind;
    acquisitionYear: number;
    initialInputVat: number;
    initialDeductionPercent: number;
    adjustmentYear: number;
    currentDeductionPercent: number;
  },
): CapitalGoodResult {
  const periodYears =
    input.kind === "MOVABLE" ? rules.movableYears : rules.immovableYears;
  const offset = input.adjustmentYear - input.acquisitionYear;
  const inPeriod = offset >= 0 && offset < periodYears;
  const inputCents = toCents(input.initialInputVat);
  const annualShareCents = Math.round(inputCents / periodYears);
  const changeBps = Math.round(
    (input.currentDeductionPercent - input.initialDeductionPercent) * 100,
  );
  const calculatedCents = inPeriod
    ? Math.round((inputCents * changeBps) / (periodYears * 10_000))
    : 0;

  const belowInputVat =
    rules.minInputVat !== null && inputCents <= toCents(rules.minInputVat);
  const belowChange =
    rules.minChangePoints !== null &&
    rules.smallAnnualAmount !== null &&
    Math.abs(changeBps) < rules.minChangePoints * 100 &&
    Math.abs(calculatedCents) <= toCents(rules.smallAnnualAmount);
  const belowMateriality =
    calculatedCents !== 0 && (belowInputVat || belowChange);

  const remainingYears: CapitalGoodYear[] = [];
  if (inPeriod) {
    for (let index = offset + 1; index < periodYears; index += 1) {
      remainingYears.push({
        year: input.acquisitionYear + index,
        yearNumber: index + 1,
      });
    }
  }

  return {
    periodYears,
    yearNumber: inPeriod ? offset + 1 : null,
    annualShare: fromCents(annualShareCents),
    changePoints: changeBps / 100,
    calculatedAdjustment: fromCents(calculatedCents),
    adjustment: belowMateriality ? 0 : fromCents(calculatedCents),
    belowMateriality,
    remainingYears,
  };
}
