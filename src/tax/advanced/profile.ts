/**
 * Country rules for the advanced tax worksheets: income tax advance
 * schedules, the VAT deduction coefficient and capital goods VAT adjustment.
 *
 * Every value is a DRAFT for accountant review. Countries without an entry
 * get a "not configured" state, never a borrowed default.
 */

import { profileCountry } from "@/tax/compliance/profiles";

export type AdvanceFrequency = "NONE" | "QUARTERLY" | "MONTHLY";

interface AdvanceTier {
  /** The tier applies when the base tax is above this amount. */
  above: number;
  frequency: AdvanceFrequency;
}

export interface AdvanceRules {
  /** Ordered from the highest threshold down; the first match wins. */
  tiers: readonly AdvanceTier[];
  /** Due day per quarter: month (1-12) and day, or "END" for the last day of the period. */
  quarterlyDue: readonly { month: number; day: number | "END" }[];
  /** Due day of each month, or "END" for the last day of the month. */
  monthlyDue: number | "END";
  /**
   * Uplift when the base year lies further back: percent added once the gap
   * reaches two years, and per year after that.
   */
  uplift: { firstPercent: number; perFurtherYearPercent: number } | null;
  legalBasis: string;
}

export interface CoefficientRules {
  /** UP_WHOLE_PERCENT: rounded up to the next whole percent (VAT Directive Art. 175). */
  rounding: "UP_WHOLE_PERCENT" | "TWO_DECIMALS";
  legalBasis: string;
}

export interface CapitalGoodsRules {
  movableYears: number;
  immovableYears: number;
  /** No adjustment when the input VAT of the good is at most this amount. */
  minInputVat: number | null;
  /**
   * No adjustment when the coefficient moves less than this many percentage
   * points AND the yearly amount stays at or below `smallAnnualAmount`.
   */
  minChangePoints: number | null;
  smallAnnualAmount: number | null;
  legalBasis: string;
}

export interface AdvancedTaxProfile {
  id: string;
  country: "SK" | "DE" | "AT";
  currency: "EUR";
  draft: true;
  advances: AdvanceRules;
  coefficient: CoefficientRules;
  capitalGoods: CapitalGoodsRules;
}

const SK: AdvancedTaxProfile = {
  id: "SK_ADVANCED_TAX_DRAFT_2026",
  country: "SK",
  currency: "EUR",
  draft: true,
  advances: {
    tiers: [
      { above: 16_600, frequency: "MONTHLY" },
      { above: 5_000, frequency: "QUARTERLY" },
    ],
    quarterlyDue: [
      { month: 3, day: "END" },
      { month: 6, day: "END" },
      { month: 9, day: "END" },
      { month: 12, day: "END" },
    ],
    monthlyDue: "END",
    uplift: null,
    legalBasis: "Zákon 595/2003 § 34, § 42",
  },
  coefficient: {
    rounding: "UP_WHOLE_PERCENT",
    legalBasis: "Zákon 222/2004 § 50",
  },
  capitalGoods: {
    movableYears: 5,
    immovableYears: 20,
    minInputVat: null,
    minChangePoints: null,
    smallAnnualAmount: null,
    legalBasis: "Zákon 222/2004 § 54",
  },
};

const DE: AdvancedTaxProfile = {
  id: "DE_ADVANCED_TAX_DRAFT_2026",
  country: "DE",
  currency: "EUR",
  draft: true,
  advances: {
    tiers: [{ above: 399.99, frequency: "QUARTERLY" }],
    quarterlyDue: [
      { month: 3, day: 10 },
      { month: 6, day: 10 },
      { month: 9, day: 10 },
      { month: 12, day: 10 },
    ],
    monthlyDue: "END",
    uplift: null,
    legalBasis: "§ 37 EStG, § 31 KStG",
  },
  coefficient: {
    rounding: "TWO_DECIMALS",
    legalBasis: "§ 15 Abs. 4 UStG",
  },
  capitalGoods: {
    movableYears: 5,
    immovableYears: 10,
    minInputVat: 1_000,
    minChangePoints: 10,
    smallAnnualAmount: 1_000,
    legalBasis: "§ 15a UStG, § 44 UStDV",
  },
};

const AT: AdvancedTaxProfile = {
  id: "AT_ADVANCED_TAX_DRAFT_2026",
  country: "AT",
  currency: "EUR",
  draft: true,
  advances: {
    tiers: [{ above: 0, frequency: "QUARTERLY" }],
    quarterlyDue: [
      { month: 2, day: 15 },
      { month: 5, day: 15 },
      { month: 8, day: 15 },
      { month: 11, day: 15 },
    ],
    monthlyDue: "END",
    uplift: { firstPercent: 4, perFurtherYearPercent: 5 },
    legalBasis: "§ 45 EStG 1988, § 24 KStG 1988",
  },
  coefficient: {
    rounding: "TWO_DECIMALS",
    legalBasis: "§ 12 Abs. 4 und 5 UStG 1994",
  },
  capitalGoods: {
    movableYears: 5,
    immovableYears: 20,
    minInputVat: null,
    minChangePoints: null,
    smallAnnualAmount: null,
    legalBasis: "§ 12 Abs. 10 und 11 UStG 1994",
  },
};

const PROFILES: Partial<Record<string, AdvancedTaxProfile>> = { SK, DE, AT };

export function getAdvancedTaxProfile(
  country: string | null | undefined,
): AdvancedTaxProfile | null {
  return PROFILES[profileCountry(country)] ?? null;
}
