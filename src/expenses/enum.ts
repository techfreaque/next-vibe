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
