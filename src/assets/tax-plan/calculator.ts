/**
 * Pure deterministic integer-cent tax depreciation & Book-vs-Tax reconciliation engine.
 *
 * Implements:
 * - Country-profile statutory group tables (SK Income Tax Act 595/2003 §§ 26–28:
 *   Groups 0–6 with 2/4/6/8/12/20/40 years; Accelerated k1/k2 exclusively for
 *   SK Groups 2 & 3; DE/AT/XX straight-line with configured useful life years).
 * - Straight-line Year-1 proportional month rule (monthsInFirstYear = 13 - taxStartMonth)
 *   with exact integer-cent residual absorption so sum(annualTaxChargeCents) equals
 *   taxCostBasisCents + sum(improvements) with zero rounding drift.
 * - Accelerated SK Groups 2 & 3: Year 1 pro-rata (base / k1 * monthsInFirstYear / 12),
 *   subsequent active years (2 * remaining) / (k2 - elapsedActiveYears), with exact
 *   final-year balance absorption and technical improvement base step-up.
 * - Statutory interruption / suspension (disallowed in Year 1; taxChargeCents = 0
 *   and schedule extends by 1 calendar year per interrupted year).
 * - Annual Book-vs-Tax reconciliation (bookMinusTaxDeltaCents > 0 = add-back,
 *   < 0 = deduction) with explicit statutory accountant-review disclaimer.
 */

import { buildBookPlan } from "../book-plan";
import {
  TAX_DEPRECIATION_DISCLAIMER,
  type TaxAdjustmentType,
  type TaxBookSource,
  type TaxCountryProfile,
  type TaxDepreciationGroup,
  type TaxDepreciationMethod,
  type TaxPlanVerificationStatus,
} from "./enum";

export interface TaxGroupRule {
  group: TaxDepreciationGroup;
  defaultUsefulLifeYears: number | null;
  skAccelerated: { k1: number; k2: number; kTi: number } | null;
}

export const TAX_GROUP_RULES: Record<TaxDepreciationGroup, TaxGroupRule> = {
  GROUP_0: { group: "GROUP_0", defaultUsefulLifeYears: 2, skAccelerated: null },
  GROUP_1: { group: "GROUP_1", defaultUsefulLifeYears: 4, skAccelerated: null },
  GROUP_2: {
    group: "GROUP_2",
    defaultUsefulLifeYears: 6,
    skAccelerated: { k1: 6, k2: 7, kTi: 6 },
  },
  GROUP_3: {
    group: "GROUP_3",
    defaultUsefulLifeYears: 8,
    skAccelerated: { k1: 8, k2: 9, kTi: 8 },
  },
  GROUP_4: {
    group: "GROUP_4",
    defaultUsefulLifeYears: 12,
    skAccelerated: null,
  },
  GROUP_5: {
    group: "GROUP_5",
    defaultUsefulLifeYears: 20,
    skAccelerated: null,
  },
  GROUP_6: {
    group: "GROUP_6",
    defaultUsefulLifeYears: 40,
    skAccelerated: null,
  },
  CUSTOM: {
    group: "CUSTOM",
    defaultUsefulLifeYears: null,
    skAccelerated: null,
  },
};

export type TaxProfileValidationErrorCode =
  | "INVALID_COST_BASIS"
  | "INVALID_START_YEAR"
  | "INVALID_START_MONTH"
  | "INVALID_USEFUL_LIFE"
  | "STATUTORY_LIFE_MISMATCH"
  | "ACCELERATED_NOT_ELIGIBLE"
  | "INTERRUPTION_YEAR_ONE_FORBIDDEN"
  | "INTERRUPTION_BEFORE_START"
  | "INVALID_INTERRUPTED_YEAR";

export interface TaxProfileConfigInput {
  countryProfile: TaxCountryProfile;
  taxGroup: TaxDepreciationGroup;
  usefulLifeYears?: number;
  taxMethod: TaxDepreciationMethod;
  taxCostBasisCents: number;
  taxStartYear: number;
  taxStartMonth: number;
  interruptedYears: readonly number[];
}

export type TaxProfileValidationResult =
  | {
      valid: true;
      resolvedUsefulLifeYears: number;
      normalizedInterruptedYears: number[];
    }
  | {
      valid: false;
      code: TaxProfileValidationErrorCode;
    };

export function defaultUsefulLifeForGroup(
  taxGroup: TaxDepreciationGroup,
): number | null {
  return TAX_GROUP_RULES[taxGroup].defaultUsefulLifeYears;
}

export function isAcceleratedEligible(
  countryProfile: TaxCountryProfile,
  taxGroup: TaxDepreciationGroup,
): boolean {
  return (
    countryProfile === "SK" && TAX_GROUP_RULES[taxGroup].skAccelerated !== null
  );
}

export function validateTaxProfileConfig(
  input: TaxProfileConfigInput,
): TaxProfileValidationResult {
  if (
    !Number.isSafeInteger(input.taxCostBasisCents) ||
    input.taxCostBasisCents <= 0
  ) {
    return { valid: false, code: "INVALID_COST_BASIS" };
  }
  if (
    !Number.isSafeInteger(input.taxStartYear) ||
    input.taxStartYear < 1900 ||
    input.taxStartYear > 2999
  ) {
    return { valid: false, code: "INVALID_START_YEAR" };
  }
  if (
    !Number.isSafeInteger(input.taxStartMonth) ||
    input.taxStartMonth < 1 ||
    input.taxStartMonth > 12
  ) {
    return { valid: false, code: "INVALID_START_MONTH" };
  }

  const rule = TAX_GROUP_RULES[input.taxGroup];
  let resolvedUsefulLifeYears: number;

  if (input.taxGroup === "CUSTOM") {
    if (
      input.usefulLifeYears === undefined ||
      !Number.isSafeInteger(input.usefulLifeYears) ||
      input.usefulLifeYears < 1 ||
      input.usefulLifeYears > 100
    ) {
      return { valid: false, code: "INVALID_USEFUL_LIFE" };
    }
    resolvedUsefulLifeYears = input.usefulLifeYears;
  } else if (input.countryProfile === "SK") {
    const statutoryYears = rule.defaultUsefulLifeYears;
    if (statutoryYears === null) {
      return { valid: false, code: "INVALID_USEFUL_LIFE" };
    }
    if (
      input.usefulLifeYears !== undefined &&
      input.usefulLifeYears !== statutoryYears
    ) {
      return { valid: false, code: "STATUTORY_LIFE_MISMATCH" };
    }
    resolvedUsefulLifeYears = statutoryYears;
  } else {
    const chosen = input.usefulLifeYears ?? rule.defaultUsefulLifeYears;
    if (
      chosen === null ||
      !Number.isSafeInteger(chosen) ||
      chosen < 1 ||
      chosen > 100
    ) {
      return { valid: false, code: "INVALID_USEFUL_LIFE" };
    }
    resolvedUsefulLifeYears = chosen;
  }

  if (
    input.taxMethod === "ACCELERATED" &&
    !isAcceleratedEligible(input.countryProfile, input.taxGroup)
  ) {
    return { valid: false, code: "ACCELERATED_NOT_ELIGIBLE" };
  }

  const uniqueInterrupted = new Set<number>();
  for (const year of input.interruptedYears) {
    if (!Number.isSafeInteger(year) || year < 1900 || year > 2999) {
      return { valid: false, code: "INVALID_INTERRUPTED_YEAR" };
    }
    if (year < input.taxStartYear) {
      return { valid: false, code: "INTERRUPTION_BEFORE_START" };
    }
    if (year === input.taxStartYear) {
      return { valid: false, code: "INTERRUPTION_YEAR_ONE_FORBIDDEN" };
    }
    uniqueInterrupted.add(year);
  }

  return {
    valid: true,
    resolvedUsefulLifeYears,
    normalizedInterruptedYears: [...uniqueInterrupted].toSorted(
      (a, b) => a - b,
    ),
  };
}

export interface TechnicalImprovementEvent {
  year: number;
  amountCents: number;
}

export interface TaxScheduleRow {
  calendarYear: number;
  activeYearNumber: number | null;
  openingTaxValueCents: number;
  improvementCents: number;
  taxChargeCents: number;
  accumulatedTaxDepreciationCents: number;
  closingTaxValueCents: number;
  isInterrupted: boolean;
}

export interface TaxScheduleResult {
  totalDepreciableBasisCents: number;
  improvementsTotalCents: number;
  totalTaxDepreciationCents: number;
  verificationStatus: TaxPlanVerificationStatus;
  disclaimer: string;
  rows: TaxScheduleRow[];
}

export interface ComputeTaxScheduleInput {
  countryProfile: TaxCountryProfile;
  taxGroup: TaxDepreciationGroup;
  usefulLifeYears: number;
  taxMethod: TaxDepreciationMethod;
  taxCostBasisCents: number;
  taxStartYear: number;
  taxStartMonth: number;
  interruptedYears: readonly number[];
  improvements?: readonly TechnicalImprovementEvent[];
}

/**
 * Compute deterministic year-by-year integer-cent tax depreciation schedule.
 * Caller should validate config via `validateTaxProfileConfig` first.
 */
export function computeTaxDepreciationSchedule(
  input: ComputeTaxScheduleInput,
): TaxScheduleResult {
  const interruptedSet = new Set(input.interruptedYears);
  const improvementsByYear = new Map<number, number>();
  let preStartImprovementCents = 0;
  let improvementsTotalCents = 0;
  let maxImprovementYear = input.taxStartYear;

  for (const item of input.improvements ?? []) {
    if (!Number.isSafeInteger(item.amountCents) || item.amountCents <= 0) {
      continue;
    }
    improvementsTotalCents += item.amountCents;
    if (item.year <= input.taxStartYear) {
      preStartImprovementCents += item.amountCents;
    } else {
      improvementsByYear.set(
        item.year,
        (improvementsByYear.get(item.year) ?? 0) + item.amountCents,
      );
      if (item.year > maxImprovementYear) {
        maxImprovementYear = item.year;
      }
    }
  }

  let currentBasisCents = input.taxCostBasisCents + preStartImprovementCents;
  let remainingCents = currentBasisCents;
  let accumulatedCents = 0;

  const monthsInFirstYear = 13 - input.taxStartMonth;
  const accelRule =
    input.taxMethod === "ACCELERATED" && input.countryProfile === "SK"
      ? TAX_GROUP_RULES[input.taxGroup].skAccelerated
      : null;

  const rows: TaxScheduleRow[] = [];
  let calendarYear = input.taxStartYear;
  let activeYearsElapsed = 0;
  let acceleratedPostTiActiveYears: number | null = null;

  const maxIterations =
    input.usefulLifeYears +
    interruptedSet.size +
    Math.max(0, maxImprovementYear - input.taxStartYear) +
    25;

  for (let iter = 0; iter < maxIterations; iter += 1) {
    const hasFutureImprovements = calendarYear < maxImprovementYear;
    if (remainingCents <= 0 && !hasFutureImprovements) {
      break;
    }

    const yearImprovementCents = improvementsByYear.get(calendarYear) ?? 0;
    const openingTaxValueCents = remainingCents;

    if (yearImprovementCents > 0) {
      currentBasisCents += yearImprovementCents;
      remainingCents += yearImprovementCents;
      if (accelRule !== null && activeYearsElapsed > 0) {
        acceleratedPostTiActiveYears = 0;
      }
    }

    if (remainingCents <= 0) {
      rows.push({
        calendarYear,
        activeYearNumber: null,
        openingTaxValueCents,
        improvementCents: yearImprovementCents,
        taxChargeCents: 0,
        accumulatedTaxDepreciationCents: accumulatedCents,
        closingTaxValueCents: 0,
        isInterrupted: interruptedSet.has(calendarYear),
      });
      calendarYear += 1;
      continue;
    }

    if (interruptedSet.has(calendarYear)) {
      rows.push({
        calendarYear,
        activeYearNumber: null,
        openingTaxValueCents,
        improvementCents: yearImprovementCents,
        taxChargeCents: 0,
        accumulatedTaxDepreciationCents: accumulatedCents,
        closingTaxValueCents: remainingCents,
        isInterrupted: true,
      });
      calendarYear += 1;
      continue;
    }

    let chargeCents = 0;

    if (accelRule !== null) {
      if (activeYearsElapsed === 0) {
        chargeCents = Math.floor(
          (currentBasisCents * monthsInFirstYear) / (accelRule.k1 * 12),
        );
      } else if (acceleratedPostTiActiveYears !== null) {
        const denom = accelRule.kTi - acceleratedPostTiActiveYears;
        if (denom <= 2) {
          chargeCents = remainingCents;
        } else {
          chargeCents = Math.floor((2 * remainingCents) / denom);
        }
        acceleratedPostTiActiveYears += 1;
      } else {
        const denom = accelRule.k2 - activeYearsElapsed;
        if (denom <= 2) {
          chargeCents = remainingCents;
        } else {
          chargeCents = Math.floor((2 * remainingCents) / denom);
        }
      }
    } else {
      const fullAnnualCents = Math.floor(
        currentBasisCents / input.usefulLifeYears,
      );
      if (activeYearsElapsed === 0) {
        chargeCents = Math.floor(
          (currentBasisCents * monthsInFirstYear) /
            (input.usefulLifeYears * 12),
        );
      } else if (
        remainingCents <= fullAnnualCents ||
        (activeYearsElapsed + 1 >= input.usefulLifeYears &&
          monthsInFirstYear === 12 &&
          remainingCents - fullAnnualCents < input.usefulLifeYears)
      ) {
        chargeCents = remainingCents;
      } else {
        chargeCents = fullAnnualCents;
      }
    }

    if (chargeCents > remainingCents) {
      chargeCents = remainingCents;
    }
    if (chargeCents < 0) {
      chargeCents = 0;
    }
    // Absorb residual rounding dust on the last iteration if needed
    if (
      chargeCents === 0 &&
      remainingCents > 0 &&
      activeYearsElapsed + 1 >= input.usefulLifeYears
    ) {
      chargeCents = remainingCents;
    }

    remainingCents -= chargeCents;
    accumulatedCents += chargeCents;
    activeYearsElapsed += 1;

    rows.push({
      calendarYear,
      activeYearNumber: activeYearsElapsed,
      openingTaxValueCents,
      improvementCents: yearImprovementCents,
      taxChargeCents: chargeCents,
      accumulatedTaxDepreciationCents: accumulatedCents,
      closingTaxValueCents: remainingCents,
      isInterrupted: false,
    });

    calendarYear += 1;
  }

  return {
    totalDepreciableBasisCents:
      input.taxCostBasisCents + improvementsTotalCents,
    improvementsTotalCents,
    totalTaxDepreciationCents: accumulatedCents,
    verificationStatus: "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
    disclaimer: TAX_DEPRECIATION_DISCLAIMER,
    rows,
  };
}

/**
 * Convert a decimal currency string (up to 4 decimal places) to integer cents,
 * rounding half-up.
 */
export function decimalStringToCents(amount: string): number {
  const trimmed = amount.trim();
  const match = /^(-?)(\d+)(?:\.(\d+))?$/u.exec(trimmed);
  if (!match) {
    return 0;
  }
  const sign = match[1] === "-" ? -1 : 1;
  const whole = Number(match[2]);
  const fracRaw = (match[3] ?? "").padEnd(4, "0").slice(0, 4);
  const subCents = Number(fracRaw);
  const cents = Math.floor((subCents + 50) / 100);
  return sign * (whole * 100 + cents);
}

export interface BookDepreciationInput {
  acquisitionCost: string;
  residualValue: string | null;
  depreciationStartOn: string | null;
  usefulLifeMonths: number | null;
  fiscalStartMonth: number | null;
  retiredOn: string | null;
  fiscalYear: number;
}

/**
 * Compute planned annual book depreciation in integer cents for a calendar fiscalYear
 * using the canonical `buildBookPlan` from `@/assets/book-plan`.
 */
export function computePlannedAnnualBookDepreciationCents(
  input: BookDepreciationInput,
): { hasPlan: boolean; amountCents: number } {
  if (
    !input.depreciationStartOn ||
    input.usefulLifeMonths === null ||
    input.residualValue === null ||
    input.fiscalStartMonth === null
  ) {
    return { hasPlan: false, amountCents: 0 };
  }

  const plan = buildBookPlan({
    acquisitionCost: input.acquisitionCost,
    residualValue: input.residualValue,
    depreciationStartOn: input.depreciationStartOn,
    usefulLifeMonths: input.usefulLifeMonths,
    fiscalStartMonth: input.fiscalStartMonth,
    retiredOn: input.retiredOn,
  });

  const yearPrefix = `${input.fiscalYear}-`;
  let totalTenThousandths = BigInt(0);
  for (const period of plan.periods) {
    if (!period.periodStart.startsWith(yearPrefix)) {
      continue;
    }
    const [wholePart = "0", fracPart = ""] = period.depreciation.split(".");
    const scaled =
      BigInt(wholePart) * BigInt(10_000) +
      BigInt(fracPart.padEnd(4, "0").slice(0, 4));
    totalTenThousandths += scaled;
  }

  const roundedCents = Number((totalTenThousandths + BigInt(50)) / BigInt(100));
  return { hasPlan: true, amountCents: roundedCents };
}

export interface AssetAnnualReconciliation {
  fiscalYear: number;
  bookSource: TaxBookSource;
  annualBookDepreciationCents: number;
  postedBookDepreciationCents: number;
  plannedBookDepreciationCents: number;
  annualTaxDepreciationCents: number;
  bookMinusTaxDeltaCents: number;
  adjustmentType: TaxAdjustmentType;
}

export function reconcileAssetBookVsTax(params: {
  fiscalYear: number;
  postedBookDepreciationCents: number;
  hasBookPlan: boolean;
  plannedBookDepreciationCents: number;
  scheduleRows: readonly TaxScheduleRow[];
}): AssetAnnualReconciliation {
  const {
    fiscalYear,
    postedBookDepreciationCents,
    hasBookPlan,
    plannedBookDepreciationCents,
    scheduleRows,
  } = params;

  let bookSource: TaxBookSource = "NONE";
  let annualBookDepreciationCents = 0;

  if (postedBookDepreciationCents > 0) {
    bookSource = "POSTED";
    annualBookDepreciationCents = postedBookDepreciationCents;
  } else if (hasBookPlan) {
    bookSource = "BOOK_PLAN";
    annualBookDepreciationCents = plannedBookDepreciationCents;
  }

  const taxRow = scheduleRows.find((row) => row.calendarYear === fiscalYear);
  const annualTaxDepreciationCents = taxRow ? taxRow.taxChargeCents : 0;
  const bookMinusTaxDeltaCents =
    annualBookDepreciationCents - annualTaxDepreciationCents;

  let adjustmentType: TaxAdjustmentType = "NEUTRAL";
  if (bookMinusTaxDeltaCents > 0) {
    adjustmentType = "ADD_BACK";
  } else if (bookMinusTaxDeltaCents < 0) {
    adjustmentType = "DEDUCTION";
  }

  return {
    fiscalYear,
    bookSource,
    annualBookDepreciationCents,
    postedBookDepreciationCents,
    plannedBookDepreciationCents,
    annualTaxDepreciationCents,
    bookMinusTaxDeltaCents,
    adjustmentType,
  };
}

/** What one currency adds up to. Different currencies are never added. */
export interface CurrencyReconciliation {
  currency: string;
  bookDepreciationCents: number;
  taxDepreciationCents: number;
  bookMinusTaxDeltaCents: number;
  addBackCents: number;
  deductionCents: number;
}

export interface CompanyReconciliationSummary {
  fiscalYear: number;
  totalAssets: number;
  configuredAssets: number;
  byCurrency: CurrencyReconciliation[];
}

export function summarizeCompanyReconciliation(
  fiscalYear: number,
  items: readonly {
    hasProfile: boolean;
    currency: string;
    reconciliation: AssetAnnualReconciliation;
  }[],
): CompanyReconciliationSummary {
  const byCurrency = new Map<string, CurrencyReconciliation>();
  for (const { currency, reconciliation } of items) {
    const delta = reconciliation.bookMinusTaxDeltaCents;
    const total = byCurrency.get(currency) ?? {
      currency,
      bookDepreciationCents: 0,
      taxDepreciationCents: 0,
      bookMinusTaxDeltaCents: 0,
      addBackCents: 0,
      deductionCents: 0,
    };
    total.bookDepreciationCents += reconciliation.annualBookDepreciationCents;
    total.taxDepreciationCents += reconciliation.annualTaxDepreciationCents;
    total.bookMinusTaxDeltaCents += delta;
    total.addBackCents += Math.max(delta, 0);
    total.deductionCents += Math.max(-delta, 0);
    byCurrency.set(currency, total);
  }
  return {
    fiscalYear,
    totalAssets: items.length,
    configuredAssets: items.filter(({ hasProfile }) => hasProfile).length,
    byCurrency: [...byCurrency.values()],
  };
}
