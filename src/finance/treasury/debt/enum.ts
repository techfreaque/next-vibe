/**
 * Client-safe enum constants and regex helpers for treasury debt, loans,
 * and lease liability schedules.
 */

export const DEBT_FACILITY_TYPES = [
  "BANK_LOAN",
  "SHAREHOLDER_LOAN",
  "FINANCE_LEASE",
  "OPERATING_LEASE",
] as const;

export type DebtFacilityType = (typeof DEBT_FACILITY_TYPES)[number];

export const DEBT_AMORTIZATION_METHODS = [
  "ANNUITY",
  "LINEAR_PRINCIPAL",
  "INTEREST_ONLY",
] as const;

export type DebtAmortizationMethod = (typeof DEBT_AMORTIZATION_METHODS)[number];

export const DEBT_DAY_COUNT_BASES = ["30_360", "ACT_365", "ACT_360"] as const;

export type DebtDayCountBasis = (typeof DEBT_DAY_COUNT_BASES)[number];

export const DEBT_FACILITY_STATUSES = [
  "ACTIVE",
  "PAID_OFF",
  "CANCELLED",
] as const;

export type DebtFacilityStatus = (typeof DEBT_FACILITY_STATUSES)[number];

export const DEBT_INSTALMENT_STATUSES = [
  "SCHEDULED",
  "POSTED",
  "SKIPPED",
] as const;

export type DebtInstalmentStatus = (typeof DEBT_INSTALMENT_STATUSES)[number];

export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u;

export const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/u;

export function isLeaseFacilityType(facilityType: DebtFacilityType): boolean {
  return facilityType === "FINANCE_LEASE" || facilityType === "OPERATING_LEASE";
}
