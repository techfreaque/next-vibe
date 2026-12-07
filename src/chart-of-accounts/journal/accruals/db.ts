/**
 * Accruals, Deferrals & Recurring Journal Schedules Database Schema
 *
 * Additive tables for monthly accrual/deferral/recurring schedules and their
 * individual deterministic monthly installments linked to posted GL entries.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "@/companies/db";

import { accountNodes, journalEntries } from "../../db";
import {
  ACCRUAL_INSTALLMENT_STATUSES,
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
} from "./enum";

export {
  ACCRUAL_INSTALLMENT_STATUSES,
  ACCRUAL_RUN_OUTCOMES,
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
  type AccrualInstallmentStatus,
  type AccrualRunOutcome,
  type AccrualScheduleKind,
  type AccrualScheduleStatus,
} from "./enum";

export const journalAccrualSchedules = pgTable(
  "journal_accrual_schedules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    scheduleNumber: text("schedule_number").notNull(),
    kind: text("kind", { enum: ACCRUAL_SCHEDULE_KINDS }).notNull(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    evidenceReference: text("evidence_reference").notNull(),
    debitAccountId: uuid("debit_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    creditAccountId: uuid("credit_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    currency: text("currency").notNull(),
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(),
    startMonth: text("start_month").notNull(),
    installmentCount: integer("installment_count").notNull(),
    autoPost: boolean("auto_post").notNull().default(false),
    status: text("status", { enum: ACCRUAL_SCHEDULE_STATUSES })
      .notNull()
      .default("ACTIVE"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_journal_accrual_schedules_company_number").on(
      table.companyId,
      table.scheduleNumber,
    ),
    index("idx_journal_accrual_schedules_company_status").on(
      table.companyId,
      table.status,
    ),
    index("idx_journal_accrual_schedules_autopost").on(
      table.status,
      table.autoPost,
    ),
    check(
      "ck_journal_accrual_schedules_count",
      sql`${table.installmentCount} between 1 and 120`,
    ),
    check(
      "ck_journal_accrual_schedules_start_month",
      sql`${table.startMonth} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
    ),
    check(
      "ck_journal_accrual_schedules_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_journal_accrual_schedules_distinct_accounts",
      sql`${table.debitAccountId} <> ${table.creditAccountId}`,
    ),
  ],
);

export const journalAccrualInstallments = pgTable(
  "journal_accrual_installments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    scheduleId: uuid("schedule_id")
      .notNull()
      .references(() => journalAccrualSchedules.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    installmentIndex: integer("installment_index").notNull(),
    periodMonth: text("period_month").notNull(),
    postingDate: date("posting_date").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    status: text("status", { enum: ACCRUAL_INSTALLMENT_STATUSES })
      .notNull()
      .default("PENDING"),
    journalEntryId: uuid("journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    lastError: text("last_error"),
    postedByUserId: uuid("posted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    postedAt: timestamp("posted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_journal_accrual_installments_schedule_index").on(
      table.scheduleId,
      table.installmentIndex,
    ),
    index("idx_journal_accrual_installments_company_due").on(
      table.companyId,
      table.status,
      table.periodMonth,
    ),
    index("idx_journal_accrual_installments_schedule").on(
      table.scheduleId,
      table.installmentIndex,
    ),
    check(
      "ck_journal_accrual_installments_month",
      sql`${table.periodMonth} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
    ),
  ],
);

export const insertJournalAccrualScheduleSchema = createInsertSchema(
  journalAccrualSchedules,
);
export const selectJournalAccrualScheduleSchema = createSelectSchema(
  journalAccrualSchedules,
);

export const insertJournalAccrualInstallmentSchema = createInsertSchema(
  journalAccrualInstallments,
);
export const selectJournalAccrualInstallmentSchema = createSelectSchema(
  journalAccrualInstallments,
);

export type JournalAccrualSchedule = z.infer<
  typeof selectJournalAccrualScheduleSchema
>;
export type NewJournalAccrualSchedule = z.infer<
  typeof insertJournalAccrualScheduleSchema
>;
export type JournalAccrualInstallment = z.infer<
  typeof selectJournalAccrualInstallmentSchema
>;
export type NewJournalAccrualInstallment = z.infer<
  typeof insertJournalAccrualInstallmentSchema
>;
