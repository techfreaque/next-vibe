/**
 * External Payroll Journal Import Database Schema
 *
 * Stores per-company GL account mappings, versioned payroll import batches
 * with SHA-256 payload fingerprints, line-level reconciliation discrepancies,
 * and atomic GL journal / reversal links.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { bankStatementLines } from "@/finance/bank/db";

import { PAYROLL_BATCH_STATUSES, PAYROLL_IMPORT_FORMATS } from "./enum";

export {
  PAYROLL_BATCH_STATUSES,
  PAYROLL_IMPORT_FORMATS,
  type PayrollBatchStatus,
  type PayrollImportFormat,
} from "./enum";

/**
 * Per-company configurable GL account mapping for multi-leg payroll journal posting.
 */
export const payrollAccountMappings = pgTable(
  "payroll_account_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    grossWageExpenseAccountId: uuid("gross_wage_expense_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    employerSocialExpenseAccountId: uuid("employer_social_expense_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    employerHealthExpenseAccountId: uuid("employer_health_expense_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    netWagesPayableAccountId: uuid("net_wages_payable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    incomeTaxPayableAccountId: uuid("income_tax_payable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    socialFundPayableAccountId: uuid("social_fund_payable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    healthFundPayableAccountId: uuid("health_fund_payable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    otherDeductionsPayableAccountId: uuid(
      "other_deductions_payable_account_id",
    ).references(() => accountNodes.id, { onDelete: "restrict" }),
    updatedByUserId: uuid("updated_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_payroll_account_mappings_company").on(table.companyId),
  ],
);

/**
 * Versioned external payroll import batch header with balance verification state
 * and atomic GL posting / reversal links.
 */
export const payrollImportBatches = pgTable(
  "payroll_import_batches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    batchNumber: text("batch_number").notNull(),
    payrollPeriod: text("payroll_period").notNull(),
    payDate: date("pay_date").notNull(),
    sourceFormat: text("source_format", {
      enum: PAYROLL_IMPORT_FORMATS,
    }).notNull(),
    sourceFileName: text("source_file_name"),
    sourceSha256: text("source_sha256"),
    currency: text("currency").notNull(),
    employeeCount: integer("employee_count").notNull(),
    totalGrossCents: integer("total_gross_cents").notNull(),
    totalEmployerSocialCents: integer("total_employer_social_cents").notNull(),
    totalEmployerHealthCents: integer("total_employer_health_cents").notNull(),
    totalEmployeeSocialCents: integer("total_employee_social_cents").notNull(),
    totalEmployeeHealthCents: integer("total_employee_health_cents").notNull(),
    totalIncomeTaxCents: integer("total_income_tax_cents").notNull(),
    totalOtherDeductionsCents: integer(
      "total_other_deductions_cents",
    ).notNull(),
    totalNetPayableCents: integer("total_net_payable_cents").notNull(),
    isBalanced: boolean("is_balanced").notNull(),
    discrepancyCents: integer("discrepancy_cents").notNull(),
    status: text("status", { enum: PAYROLL_BATCH_STATUSES })
      .notNull()
      .default("DRAFT"),
    journalEntryId: uuid("journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    reversalJournalEntryId: uuid("reversal_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    /** Replay key of the import call (same payload returns the same batch). */
    idempotencyKey: text("idempotency_key"),
    /** Replay key of the GL posting call. */
    postIdempotencyKey: text("post_idempotency_key"),
    /** Replay key of the GL reversal call. */
    reversalIdempotencyKey: text("reversal_idempotency_key"),
    notes: text("notes"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    postedAt: timestamp("posted_at"),
    reversedAt: timestamp("reversed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_payroll_import_batches_company_number").on(
      table.companyId,
      table.batchNumber,
    ),
    uniqueIndex("uq_payroll_import_batches_company_idempotency")
      .on(table.companyId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} is not null`),
    uniqueIndex("uq_payroll_import_batches_company_post_idempotency")
      .on(table.companyId, table.postIdempotencyKey)
      .where(sql`${table.postIdempotencyKey} is not null`),
    uniqueIndex("uq_payroll_import_batches_company_rev_idempotency")
      .on(table.companyId, table.reversalIdempotencyKey)
      .where(sql`${table.reversalIdempotencyKey} is not null`),
    index("idx_payroll_import_batches_company_period").on(
      table.companyId,
      table.payrollPeriod,
    ),
    index("idx_payroll_import_batches_company_status").on(
      table.companyId,
      table.status,
    ),
    check(
      "ck_payroll_import_batches_period",
      sql`${table.payrollPeriod} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
    ),
    check(
      "ck_payroll_import_batches_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    index("idx_payroll_import_batches_company_sha").on(
      table.companyId,
      table.sourceSha256,
    ),
    check(
      "ck_payroll_import_batches_employee_count",
      sql`${table.employeeCount} >= 1`,
    ),
    check(
      "ck_payroll_import_batches_gross_nonneg",
      sql`${table.totalGrossCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_er_social_nonneg",
      sql`${table.totalEmployerSocialCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_er_health_nonneg",
      sql`${table.totalEmployerHealthCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_ee_social_nonneg",
      sql`${table.totalEmployeeSocialCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_ee_health_nonneg",
      sql`${table.totalEmployeeHealthCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_tax_nonneg",
      sql`${table.totalIncomeTaxCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_other_nonneg",
      sql`${table.totalOtherDeductionsCents} >= 0`,
    ),
    check(
      "ck_payroll_import_batches_net_nonneg",
      sql`${table.totalNetPayableCents} >= 0`,
    ),
  ],
);

/**
 * Individual anonymized employee payroll lines belonging to an import batch.
 */
export const payrollImportLines = pgTable(
  "payroll_import_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => payrollImportBatches.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    employeeRef: text("employee_ref").notNull(),
    costCentreCode: text("cost_centre_code"),
    grossCents: integer("gross_cents").notNull(),
    employerSocialCents: integer("employer_social_cents").notNull(),
    employerHealthCents: integer("employer_health_cents").notNull(),
    employeeSocialCents: integer("employee_social_cents").notNull(),
    employeeHealthCents: integer("employee_health_cents").notNull(),
    incomeTaxCents: integer("income_tax_cents").notNull(),
    otherDeductionsCents: integer("other_deductions_cents").notNull(),
    netPayableCents: integer("net_payable_cents").notNull(),
    lineDiscrepancyCents: integer("line_discrepancy_cents").notNull(),
  },
  (table) => [
    index("idx_payroll_import_lines_batch").on(table.batchId),
    index("idx_payroll_import_lines_company_batch").on(
      table.companyId,
      table.batchId,
    ),
    check(
      "ck_payroll_import_lines_gross_nonneg",
      sql`${table.grossCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_er_social_nonneg",
      sql`${table.employerSocialCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_er_health_nonneg",
      sql`${table.employerHealthCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_ee_social_nonneg",
      sql`${table.employeeSocialCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_ee_health_nonneg",
      sql`${table.employeeHealthCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_tax_nonneg",
      sql`${table.incomeTaxCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_other_nonneg",
      sql`${table.otherDeductionsCents} >= 0`,
    ),
    check(
      "ck_payroll_import_lines_net_nonneg",
      sql`${table.netPayableCents} >= 0`,
    ),
  ],
);

export const payrollPayments = pgTable(
  "payroll_payments",
  {
    id: uuid("id").primaryKey(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => payrollImportBatches.id, { onDelete: "cascade" }),
    recipient: text("recipient").notNull(),
    amountCents: integer("amount_cents").notNull(),
    bankLineId: uuid("bank_line_id")
      .unique()
      .references(() => bankStatementLines.id, { onDelete: "restrict" }),
    recordedByUserId: uuid("recorded_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    recordedAt: timestamp("recorded_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_payroll_payments_batch").on(table.batchId),
    check("ck_payroll_payments_positive", sql`${table.amountCents} > 0`),
  ],
);

export const insertPayrollAccountMappingSchema = createInsertSchema(
  payrollAccountMappings,
);
export const selectPayrollAccountMappingSchema = createSelectSchema(
  payrollAccountMappings,
);

export const insertPayrollImportBatchSchema =
  createInsertSchema(payrollImportBatches);
export const selectPayrollImportBatchSchema =
  createSelectSchema(payrollImportBatches);

export const insertPayrollImportLineSchema =
  createInsertSchema(payrollImportLines);
export const selectPayrollImportLineSchema =
  createSelectSchema(payrollImportLines);

export type PayrollAccountMapping = z.infer<
  typeof selectPayrollAccountMappingSchema
>;
export type NewPayrollAccountMapping = z.infer<
  typeof insertPayrollAccountMappingSchema
>;

export type PayrollImportBatch = z.infer<typeof selectPayrollImportBatchSchema>;
export type NewPayrollImportBatch = z.infer<
  typeof insertPayrollImportBatchSchema
>;

export type PayrollImportLine = z.infer<typeof selectPayrollImportLineSchema>;
export type NewPayrollImportLine = z.infer<
  typeof insertPayrollImportLineSchema
>;
