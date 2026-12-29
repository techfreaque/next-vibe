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

export const DebtFacilityTypeOptions = [
  { value: "BANK_LOAN", label: "facilityType.BANK_LOAN" as const },
  {
    value: "SHAREHOLDER_LOAN",
    label: "facilityType.SHAREHOLDER_LOAN" as const,
  },
  { value: "FINANCE_LEASE", label: "facilityType.FINANCE_LEASE" as const },
  { value: "OPERATING_LEASE", label: "facilityType.OPERATING_LEASE" as const },
] as const;

export const DebtAmortizationMethodOptions = [
  { value: "ANNUITY", label: "amortizationMethod.ANNUITY" as const },
  {
    value: "LINEAR_PRINCIPAL",
    label: "amortizationMethod.LINEAR_PRINCIPAL" as const,
  },
  {
    value: "INTEREST_ONLY",
    label: "amortizationMethod.INTEREST_ONLY" as const,
  },
] as const;

export const DebtDayCountBasisOptions = [
  { value: "30_360", label: "dayCountBasis.30_360" as const },
  { value: "ACT_365", label: "dayCountBasis.ACT_365" as const },
  { value: "ACT_360", label: "dayCountBasis.ACT_360" as const },
] as const;

export const DebtFacilityStatusOptions = [
  { value: "ACTIVE", label: "facilityStatus.ACTIVE" as const },
  { value: "PAID_OFF", label: "facilityStatus.PAID_OFF" as const },
  { value: "CANCELLED", label: "facilityStatus.CANCELLED" as const },
] as const;

export const DebtInstalmentStatusOptions = [
  { value: "SCHEDULED", label: "instalmentStatus.SCHEDULED" as const },
  { value: "POSTED", label: "instalmentStatus.POSTED" as const },
  { value: "SKIPPED", label: "instalmentStatus.SKIPPED" as const },
  { value: "CANCELLED", label: "instalmentStatus.CANCELLED" as const },
] as const;

/** Open instalments of a cancelled contract are shown as cancelled too. */
export const SHOWN_INSTALMENT_STATUSES = [
  ...DEBT_INSTALMENT_STATUSES,
  "CANCELLED",
] as const;

export type ShownInstalmentStatus = (typeof SHOWN_INSTALMENT_STATUSES)[number];

export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u;

export const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/u;

export function isLeaseFacilityType(facilityType: DebtFacilityType): boolean {
  return facilityType === "FINANCE_LEASE" || facilityType === "OPERATING_LEASE";
}
