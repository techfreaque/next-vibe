/**
 * Expenses database schema
 * An expense report groups an employee's receipts. Approval locks it, posting
 * books Dr expense / Dr input VAT / Cr employee payable (or the company card
 * account), and reimbursement clears the employee payable from the bank.
 * Receipts are record_attachments on the report.
 */

import { relations } from "drizzle-orm";
import {
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { users } from "next-vibe/identity/user/db";

import { accountNodes } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";

import {
  ExpensePaidBy,
  ExpensePaidByDB,
  ExpenseReportStatus,
  ExpenseReportStatusDB,
} from "./enum";

export const expenseReports = pgTable(
  "expense_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => hrEmployees.id, { onDelete: "restrict" }),
    reportNumber: text("report_number").notNull(),
    title: text("title").notNull(),
    status: text("status", { enum: ExpenseReportStatusDB })
      .notNull()
      .default(ExpenseReportStatus.DRAFT),
    currency: text("currency", { enum: CurrenciesArr })
      .notNull()
      .default("EUR"),
    /** Gross total of all lines. */
    total: numeric("total", { precision: 14, scale: 4 }).notNull().default("0"),
    taxAmount: numeric("tax_amount", { precision: 14, scale: 4 })
      .notNull()
      .default("0"),
    /** Part paid by the employee: what the company owes back. */
    reimbursableTotal: numeric("reimbursable_total", {
      precision: 14,
      scale: 4,
    })
      .notNull()
      .default("0"),
    submittedAt: timestamp("submitted_at"),
    approvedByUserId: uuid("approved_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at"),
    refusedReason: text("refused_reason"),
    journalEntryId: uuid("journal_entry_id"),
    postedAt: timestamp("posted_at"),
    paymentJournalEntryId: uuid("payment_journal_entry_id"),
    paidAt: timestamp("paid_at"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("expense_reports_company_idx").on(row.companyId, row.status),
    index("expense_reports_employee_idx").on(row.companyId, row.employeeId),
    unique("expense_reports_company_number_unique").on(
      row.companyId,
      row.reportNumber,
    ),
  ],
);

export const expenseLines = pgTable(
  "expense_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reportId: uuid("report_id")
      .notNull()
      .references(() => expenseReports.id, { onDelete: "cascade" }),
    expenseDate: date("expense_date", { mode: "string" }).notNull(),
    description: text("description").notNull(),
    merchant: text("merchant"),
    /** Expense account debited (travel, meals, office...). */
    accountId: uuid("account_id").references(() => accountNodes.id, {
      onDelete: "restrict",
    }),
    /** Gross amount as on the receipt. */
    amount: numeric("amount", { precision: 14, scale: 4 }).notNull(),
    taxRate: numeric("tax_rate", { precision: 7, scale: 4 })
      .notNull()
      .default("0"),
    taxAmount: numeric("tax_amount", { precision: 14, scale: 4 })
      .notNull()
      .default("0"),
    paidBy: text("paid_by", { enum: ExpensePaidByDB })
      .notNull()
      .default(ExpensePaidBy.EMPLOYEE),
    /** Soft ref to accounting_dimensions (project, department, cost centre). */
    dimensionId: uuid("dimension_id"),
    /** Soft ref to projects, to re-invoice the cost to a customer. */
    projectId: uuid("project_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [index("expense_lines_report_idx").on(row.reportId)],
);

export const expenseReportsRelations = relations(
  expenseReports,
  ({ many, one }) => ({
    lines: many(expenseLines),
    employee: one(hrEmployees, {
      fields: [expenseReports.employeeId],
      references: [hrEmployees.id],
    }),
  }),
);

export const expenseLinesRelations = relations(expenseLines, ({ one }) => ({
  report: one(expenseReports, {
    fields: [expenseLines.reportId],
    references: [expenseReports.id],
  }),
}));

export type ExpenseReport = typeof expenseReports.$inferSelect;
export type ExpenseLine = typeof expenseLines.$inferSelect;
