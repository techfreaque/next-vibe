/**
 * Client-safe enum constants and shared types for Accounts Receivable Credit Control:
 * customer credit limits & holds, payment instalment agreements, and draft
 * late-payment interest/penalty calculations.
 *
 * NEVER import `db.ts`, `drizzle-orm`, or `server-only` in this file.
 */

export const CREDIT_LIMIT_ALERT_STATUSES = [
  "OK",
  "WARNING",
  "BREACHED",
  "HOLD",
] as const;

export type CreditLimitAlertStatus =
  (typeof CREDIT_LIMIT_ALERT_STATUSES)[number];

export const CREDIT_LIMIT_ACTIONS = [
  "upsert_limit",
  "set_credit_hold",
  "release_credit_hold",
  "delete_limit",
] as const;

export type CreditLimitAction = (typeof CREDIT_LIMIT_ACTIONS)[number];

export const INSTALMENT_PLAN_STATUSES = [
  "ACTIVE",
  "COMPLETED",
  "DEFAULTED",
  "CANCELLED",
] as const;

export type InstalmentPlanStatus = (typeof INSTALMENT_PLAN_STATUSES)[number];

export const INSTALMENT_ITEM_STATUSES = [
  "PENDING",
  "PAID",
  "OVERDUE",
  "CANCELLED",
] as const;

export type InstalmentItemStatus = (typeof INSTALMENT_ITEM_STATUSES)[number];

export const INSTALMENT_CADENCES = [
  "MONTHLY",
  "BIWEEKLY",
  "WEEKLY",
  "CUSTOM_DAYS",
] as const;

export type InstalmentCadence = (typeof INSTALMENT_CADENCES)[number];

export const INSTALMENT_PLAN_ACTIONS = [
  "create_plan",
  "record_payment",
  "mark_defaulted",
  "cancel_plan",
  "renegotiate_plan",
] as const;

export type InstalmentPlanAction = (typeof INSTALMENT_PLAN_ACTIONS)[number];

export const LATE_CHARGE_REGIMES = [
  "STATUTORY_B2B_DRAFT",
  "CONTRACTUAL_PERCENT",
  "CONTRACTUAL_FIXED",
] as const;

export type LateChargeRegime = (typeof LATE_CHARGE_REGIMES)[number];

export const LATE_CHARGE_DRAFT_STATUSES = [
  "DRAFT",
  "APPROVED",
  "WAIVED",
] as const;

export type LateChargeDraftStatus = (typeof LATE_CHARGE_DRAFT_STATUSES)[number];

export const LATE_CHARGE_ACTIONS = [
  "calculate_draft",
  "approve_draft",
  "waive_draft",
] as const;

export type LateChargeAction = (typeof LATE_CHARGE_ACTIONS)[number];

export const DAY_COUNT_BASES = [360, 365, 366] as const;

export type DayCountBasis = (typeof DAY_COUNT_BASES)[number];

export interface InstalmentScheduleItem {
  index: number;
  dueDate: string;
  amount: string;
  status: InstalmentItemStatus;
  paidAmount: string;
  paidAt?: string;
}

/**
 * Default B2B flat recovery compensation in EUR under EU Directive 2011/7/EU Art. 6.
 * Always configurable per calculation/policy — never hardcoded as immutable.
 */
export const DEFAULT_EU_B2B_FLAT_RECOVERY_EUR = "40.00";
export const DEFAULT_DAY_COUNT_BASIS = 365;
export const DEFAULT_WARNING_THRESHOLD_PERCENT = 80;
