/**
 * Accounting Dimensions Database Schema
 *
 * Additive join and allocation tables for company-scoped cost centres,
 * projects, and departments without altering core journal_entry_lines columns.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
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

import { companies } from "@/companies/db";

import { accountNodes, journalEntryLines } from "../db";
import { DIMENSION_ASSIGNMENT_SOURCES, DIMENSION_TYPES } from "./enum";

export {
  DIMENSION_ASSIGNMENT_SOURCES,
  DIMENSION_TYPES,
  type DimensionAssignmentSource,
  type DimensionType,
} from "./enum";

const numericDimensionAmount = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(14, 4)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

const numericDimensionPercentage = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(7, 4)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

/**
 * Company-scoped accounting dimensions (Cost Centres, Projects, Departments).
 */
export const accountingDimensions = pgTable(
  "accounting_dimensions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    dimensionType: text("dimension_type", { enum: DIMENSION_TYPES }).notNull(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_accounting_dimensions_company_type_code").on(
      table.companyId,
      table.dimensionType,
      table.code,
    ),
    index("idx_accounting_dimensions_company_active").on(
      table.companyId,
      table.isActive,
    ),
    check(
      "ck_accounting_dimensions_code",
      sql`length(btrim(${table.code})) between 1 and 64`,
    ),
    check(
      "ck_accounting_dimensions_name",
      sql`length(btrim(${table.name})) between 1 and 160`,
    ),
  ],
);

/**
 * Auto-assignment rules matching GL account and/or description/vendor keyword patterns.
 */
export const accountingDimensionRules = pgTable(
  "accounting_dimension_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    dimensionId: uuid("dimension_id")
      .notNull()
      .references(() => accountingDimensions.id, { onDelete: "cascade" }),
    accountId: uuid("account_id").references(() => accountNodes.id, {
      onDelete: "cascade",
    }),
    keywordPattern: text("keyword_pattern"),
    priority: integer("priority").notNull().default(100),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_accounting_dimension_rules_company_priority").on(
      table.companyId,
      table.isActive,
      table.priority,
    ),
    index("idx_accounting_dimension_rules_dimension").on(table.dimensionId),
    check(
      "ck_accounting_dimension_rules_matcher",
      sql`${table.accountId} IS NOT NULL OR (${table.keywordPattern} IS NOT NULL AND length(btrim(${table.keywordPattern})) > 0)`,
    ),
    check(
      "ck_accounting_dimension_rules_priority",
      sql`${table.priority} between 1 and 10000`,
    ),
  ],
);

/**
 * Journal line dimension allocations.
 * Sums per journalEntryLineId must conserve exact line amount and 100% percentage.
 */
export const journalLineDimensions = pgTable(
  "journal_line_dimensions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    journalEntryLineId: uuid("journal_entry_line_id")
      .notNull()
      .references(() => journalEntryLines.id, { onDelete: "cascade" }),
    dimensionId: uuid("dimension_id")
      .notNull()
      .references(() => accountingDimensions.id, { onDelete: "restrict" }),
    amount: numericDimensionAmount("amount").notNull(),
    percentage: numericDimensionPercentage("percentage").notNull(),
    assignedBy: text("assigned_by", { enum: DIMENSION_ASSIGNMENT_SOURCES })
      .notNull()
      .default("MANUAL"),
    assignedByUserId: uuid("assigned_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_journal_line_dimensions_line_dim").on(
      table.journalEntryLineId,
      table.dimensionId,
    ),
    index("idx_journal_line_dimensions_company_dim").on(
      table.companyId,
      table.dimensionId,
    ),
    check(
      "ck_journal_line_dimensions_amount_positive",
      sql`${table.amount} > 0`,
    ),
    check(
      "ck_journal_line_dimensions_pct_range",
      sql`${table.percentage} > 0 AND ${table.percentage} <= 100`,
    ),
  ],
);

export const insertAccountingDimensionSchema =
  createInsertSchema(accountingDimensions);
export const selectAccountingDimensionSchema =
  createSelectSchema(accountingDimensions);

export const insertAccountingDimensionRuleSchema = createInsertSchema(
  accountingDimensionRules,
);
export const selectAccountingDimensionRuleSchema = createSelectSchema(
  accountingDimensionRules,
);

export const insertJournalLineDimensionSchema = createInsertSchema(
  journalLineDimensions,
);
export const selectJournalLineDimensionSchema = createSelectSchema(
  journalLineDimensions,
);

export type AccountingDimension = z.infer<
  typeof selectAccountingDimensionSchema
>;
export type NewAccountingDimension = z.infer<
  typeof insertAccountingDimensionSchema
>;

export type AccountingDimensionRule = z.infer<
  typeof selectAccountingDimensionRuleSchema
>;
export type NewAccountingDimensionRule = z.infer<
  typeof insertAccountingDimensionRuleSchema
>;

export type JournalLineDimension = z.infer<
  typeof selectJournalLineDimensionSchema
>;
export type NewJournalLineDimension = z.infer<
  typeof insertJournalLineDimensionSchema
>;
