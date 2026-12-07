/**
 * Client-safe enum constants for company-scoped budgets and variance reporting.
 */

export const BUDGET_STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED"] as const;

export type BudgetStatus = (typeof BUDGET_STATUSES)[number];

export const BUDGET_MANAGE_ACTIONS = [
  "CREATE_BUDGET",
  "UPDATE_BUDGET",
  "UPSERT_LINES",
  "SET_STATUS",
] as const;

export type BudgetManageAction = (typeof BUDGET_MANAGE_ACTIONS)[number];

export const BUDGET_ACCOUNT_TYPES = ["REVENUE", "EXPENSE"] as const;

export type BudgetAccountType = (typeof BUDGET_ACCOUNT_TYPES)[number];
