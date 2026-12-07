/**
 * Finance Budgets Database Schema
 *
 * Company-scoped annual/monthly budgets per GL account with optional
 * cost centre / accounting dimension scoping.
 */

import { sql } from "drizzle-orm";
import {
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

import { accountNodes } from "@/chart-of-accounts/db";
import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { companies } from "@/companies/db";

import { BUDGET_STATUSES } from "./enum";

export { BUDGET_STATUSES, type BudgetStatus } from "./enum";

const numericBudgetAmount = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(14, 2)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

/**
 * Company-scoped single-currency budget header.
 */
export const financeBudgets = pgTable(
  "finance_budgets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    fiscalYear: integer("fiscal_year").notNull(),
    currency: text("currency").notNull(),
    status: text("status", { enum: BUDGET_STATUSES })
      .notNull()
      .default("DRAFT"),
    dimensionId: uuid("dimension_id").references(
      () => accountingDimensions.id,
      { onDelete: "set null" },
    ),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_finance_budgets_company_year").on(
      table.companyId,
      table.fiscalYear,
    ),
    index("idx_finance_budgets_dimension").on(table.dimensionId),
    check(
      "ck_finance_budgets_name",
      sql`length(btrim(${table.name})) between 1 and 160`,
    ),
    check(
      "ck_finance_budgets_fiscal_year",
      sql`${table.fiscalYear} between 2000 and 2100`,
    ),
    check("ck_finance_budgets_currency", sql`${table.currency} ~ '^[A-Z]{3}$'`),
  ],
);

/**
 * Monthly budget targets per GL account (month 1..12).
 */
export const financeBudgetLines = pgTable(
  "finance_budget_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    budgetId: uuid("budget_id")
      .notNull()
      .references(() => financeBudgets.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    month: integer("month").notNull(),
    budgetAmount: numericBudgetAmount("budget_amount").notNull(),
    note: text("note"),
  },
  (table) => [
    uniqueIndex("uq_finance_budget_lines_budget_account_month").on(
      table.budgetId,
      table.accountId,
      table.month,
    ),
    index("idx_finance_budget_lines_company_budget").on(
      table.companyId,
      table.budgetId,
    ),
    check(
      "ck_finance_budget_lines_month",
      sql`${table.month} between 1 and 12`,
    ),
    check(
      "ck_finance_budget_lines_amount_nonneg",
      sql`${table.budgetAmount} >= 0`,
    ),
  ],
);

export const insertFinanceBudgetSchema = createInsertSchema(financeBudgets);
export const selectFinanceBudgetSchema = createSelectSchema(financeBudgets);

export const insertFinanceBudgetLineSchema =
  createInsertSchema(financeBudgetLines);
export const selectFinanceBudgetLineSchema =
  createSelectSchema(financeBudgetLines);

export type FinanceBudget = z.infer<typeof selectFinanceBudgetSchema>;
export type NewFinanceBudget = z.infer<typeof insertFinanceBudgetSchema>;

export type FinanceBudgetLine = z.infer<typeof selectFinanceBudgetLineSchema>;
export type NewFinanceBudgetLine = z.infer<
  typeof insertFinanceBudgetLineSchema
>;
