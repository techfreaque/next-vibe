/**
 * Expenses enums
 * Employee expense reports: submit, approve, post, reimburse.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: ExpenseReportStatus,
  options: ExpenseReportStatusOptions,
  Value: ExpenseReportStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "enums.reportStatus.draft",
  SUBMITTED: "enums.reportStatus.submitted",
  APPROVED: "enums.reportStatus.approved",
  REFUSED: "enums.reportStatus.refused",
  POSTED: "enums.reportStatus.posted",
  PAID: "enums.reportStatus.paid",
  CANCELLED: "enums.reportStatus.cancelled",
});

/** Who paid: the employee (to be reimbursed) or the company (card, petty cash). */
export const {
  enum: ExpensePaidBy,
  options: ExpensePaidByOptions,
  Value: ExpensePaidByValue,
} = createEnumOptions(scopedTranslation, {
  EMPLOYEE: "enums.paidBy.employee",
  COMPANY: "enums.paidBy.company",
});

/** List views: everything, my own, waiting for my approval, to post, to reimburse. */
export const {
  enum: ExpenseReportScope,
  options: ExpenseReportScopeOptions,
  Value: ExpenseReportScopeValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.reportScope.all",
  MINE: "enums.reportScope.mine",
  TO_APPROVE: "enums.reportScope.toApprove",
  TO_POST: "enums.reportScope.toPost",
  TO_REIMBURSE: "enums.reportScope.toReimburse",
  OPEN_REPAYMENTS: "enums.reportScope.openRepayments",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const ExpenseReportStatusDB = [
  ExpenseReportStatus.DRAFT,
  ExpenseReportStatus.SUBMITTED,
  ExpenseReportStatus.APPROVED,
  ExpenseReportStatus.REFUSED,
  ExpenseReportStatus.POSTED,
  ExpenseReportStatus.PAID,
  ExpenseReportStatus.CANCELLED,
] as const;
export const ExpensePaidByDB = [
  ExpensePaidBy.EMPLOYEE,
  ExpensePaidBy.COMPANY,
] as const;
export const ExpenseReportScopeDB = [
  ExpenseReportScope.ALL,
  ExpenseReportScope.MINE,
  ExpenseReportScope.TO_APPROVE,
  ExpenseReportScope.TO_POST,
  ExpenseReportScope.TO_REIMBURSE,
  ExpenseReportScope.OPEN_REPAYMENTS,
] as const;
