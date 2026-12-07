/**
 * Client-safe enum constants for accruals, deferrals, and recurring journal schedules.
 */

export const ACCRUAL_SCHEDULE_KINDS = [
  "PREPAID_EXPENSE",
  "DEFERRED_REVENUE",
  "ACCRUED_EXPENSE",
  "ACCRUED_REVENUE",
  "ESTIMATED_ITEM",
  "RECURRING",
] as const;

export type AccrualScheduleKind = (typeof ACCRUAL_SCHEDULE_KINDS)[number];

export const ACCRUAL_SCHEDULE_STATUSES = [
  "ACTIVE",
  "COMPLETED",
  "PAUSED",
  "CANCELLED",
] as const;

export type AccrualScheduleStatus = (typeof ACCRUAL_SCHEDULE_STATUSES)[number];

export const ACCRUAL_INSTALLMENT_STATUSES = [
  "PENDING",
  "POSTED",
  "SKIPPED",
  "FAILED",
] as const;

export type AccrualInstallmentStatus =
  (typeof ACCRUAL_INSTALLMENT_STATUSES)[number];

export const ACCRUAL_RUN_OUTCOMES = [
  "POSTED",
  "PREVIEW",
  "SKIPPED",
  "FAILED",
] as const;

export type AccrualRunOutcome = (typeof ACCRUAL_RUN_OUTCOMES)[number];

export const YEAR_MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/u;
