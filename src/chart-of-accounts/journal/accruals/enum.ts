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

export const AccrualKindOptions = [
  { value: "PREPAID_EXPENSE", label: "kind.PREPAID_EXPENSE" as const },
  { value: "DEFERRED_REVENUE", label: "kind.DEFERRED_REVENUE" as const },
  { value: "ACCRUED_EXPENSE", label: "kind.ACCRUED_EXPENSE" as const },
  { value: "ACCRUED_REVENUE", label: "kind.ACCRUED_REVENUE" as const },
  { value: "ESTIMATED_ITEM", label: "kind.ESTIMATED_ITEM" as const },
  { value: "RECURRING", label: "kind.RECURRING" as const },
] as const;

export const AccrualStatusOptions = [
  { value: "ACTIVE", label: "scheduleStatus.ACTIVE" as const },
  { value: "COMPLETED", label: "scheduleStatus.COMPLETED" as const },
  { value: "PAUSED", label: "scheduleStatus.PAUSED" as const },
  { value: "CANCELLED", label: "scheduleStatus.CANCELLED" as const },
] as const;

export const AccrualInstallmentStatusOptions = [
  { value: "PENDING", label: "installmentStatus.PENDING" as const },
  { value: "POSTED", label: "installmentStatus.POSTED" as const },
  { value: "SKIPPED", label: "installmentStatus.SKIPPED" as const },
  { value: "FAILED", label: "installmentStatus.FAILED" as const },
] as const;
