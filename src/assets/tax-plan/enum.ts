/**
 * Client-safe enum constants for fixed asset tax depreciation plans.
 */

export const TAX_DEPRECIATION_METHODS = [
  "STRAIGHT_LINE",
  "ACCELERATED",
] as const;

export type TaxDepreciationMethod = (typeof TAX_DEPRECIATION_METHODS)[number];

export const TAX_DEPRECIATION_GROUPS = [
  "GROUP_0",
  "GROUP_1",
  "GROUP_2",
  "GROUP_3",
  "GROUP_4",
  "GROUP_5",
  "GROUP_6",
  "CUSTOM",
] as const;

export type TaxDepreciationGroup = (typeof TAX_DEPRECIATION_GROUPS)[number];

export const TAX_PLAN_VERIFICATION_STATUSES = [
  "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
] as const;

export type TaxPlanVerificationStatus =
  (typeof TAX_PLAN_VERIFICATION_STATUSES)[number];

export const TAX_COUNTRY_PROFILES = ["SK", "DE", "AT", "XX"] as const;

export type TaxCountryProfile = (typeof TAX_COUNTRY_PROFILES)[number];

export const TAX_BOOK_SOURCES = ["POSTED", "BOOK_PLAN", "NONE"] as const;

export type TaxBookSource = (typeof TAX_BOOK_SOURCES)[number];

export const TAX_ADJUSTMENT_TYPES = [
  "ADD_BACK",
  "DEDUCTION",
  "NEUTRAL",
] as const;

export type TaxAdjustmentType = (typeof TAX_ADJUSTMENT_TYPES)[number];

export const TAX_DEPRECIATION_DISCLAIMER =
  "Draft tax depreciation schedule — statutory classification, group assignment, and tax-base add-backs require accountant sign-off before tax return filing.";
