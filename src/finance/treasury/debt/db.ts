/**
 * Treasury Debt, Loans & Lease Liability Database Schema
 *
 * Server-only Drizzle definitions for company-scoped loan and lease facilities
 * and their deterministic cent-exact amortization instalments linked to GL entries.
 */

import { sql } from "drizzle-orm";
import {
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

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";

import {
  DEBT_AMORTIZATION_METHODS,
  DEBT_DAY_COUNT_BASES,
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DEBT_INSTALMENT_STATUSES,
} from "./enum";

export {
  CURRENCY_CODE_REGEX,
  DEBT_AMORTIZATION_METHODS,
  DEBT_DAY_COUNT_BASES,
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DEBT_INSTALMENT_STATUSES,
  type DebtAmortizationMethod,
  type DebtDayCountBasis,
  type DebtFacilityStatus,
  type DebtFacilityType,
  type DebtInstalmentStatus,
  isLeaseFacilityType,
  ISO_DATE_REGEX,
} from "./enum";

export const treasuryDebtFacilities = pgTable(
  "treasury_debt_facilities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    facilityNumber: text("facility_number").notNull(),
    facilityType: text("facility_type", {
      enum: DEBT_FACILITY_TYPES,
    }).notNull(),
    amortizationMethod: text("amortization_method", {
      enum: DEBT_AMORTIZATION_METHODS,
    }).notNull(),
    dayCountBasis: text("day_count_basis", {
      enum: DEBT_DAY_COUNT_BASES,
    })
      .notNull()
      .default("30_360"),
    name: text("name").notNull(),
    lenderName: text("lender_name").notNull(),
    currency: text("currency").notNull(),
    principalAmount: numeric("principal_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    annualInterestRatePercent: numeric("annual_interest_rate_percent", {
      precision: 6,
      scale: 3,
    }).notNull(),
    startDate: date("start_date").notNull(),
    termMonths: integer("term_months").notNull(),
    residualValue: numeric("residual_value", {
      precision: 14,
      scale: 2,
    })
      .notNull()
      .default("0.00"),
    liabilityAccountId: uuid("liability_account_id").references(
      () => accountNodes.id,
      { onDelete: "restrict" },
    ),
    interestExpenseAccountId: uuid("interest_expense_account_id").references(
      () => accountNodes.id,
      { onDelete: "restrict" },
    ),
    cashAccountId: uuid("cash_account_id").references(() => accountNodes.id, {
      onDelete: "restrict",
    }),
    status: text("status", { enum: DEBT_FACILITY_STATUSES })
      .notNull()
      .default("ACTIVE"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_treasury_debt_facilities_company_number").on(
      table.companyId,
      table.facilityNumber,
    ),
    index("idx_treasury_debt_facilities_company_status").on(
      table.companyId,
      table.status,
    ),
    check(
      "ck_treasury_debt_facilities_term_months",
      sql`${table.termMonths} between 1 and 360`,
    ),
    check(
      "ck_treasury_debt_facilities_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const treasuryDebtInstalments = pgTable(
  "treasury_debt_instalments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    facilityId: uuid("facility_id")
      .notNull()
      .references(() => treasuryDebtFacilities.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    instalmentNumber: integer("instalment_number").notNull(),
    dueDate: date("due_date").notNull(),
    openingBalance: numeric("opening_balance", {
      precision: 14,
      scale: 2,
    }).notNull(),
    principalPayment: numeric("principal_payment", {
      precision: 14,
      scale: 2,
    }).notNull(),
    interestPayment: numeric("interest_payment", {
      precision: 14,
      scale: 2,
    }).notNull(),
    totalPayment: numeric("total_payment", {
      precision: 14,
      scale: 2,
    }).notNull(),
    closingBalance: numeric("closing_balance", {
      precision: 14,
      scale: 2,
    }).notNull(),
    status: text("status", { enum: DEBT_INSTALMENT_STATUSES })
      .notNull()
      .default("SCHEDULED"),
    journalEntryId: uuid("journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    postedByUserId: uuid("posted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    postedAt: timestamp("posted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_treasury_debt_instalments_facility_number").on(
      table.facilityId,
      table.instalmentNumber,
    ),
    index("idx_treasury_debt_instalments_company_due").on(
      table.companyId,
      table.status,
      table.dueDate,
    ),
    index("idx_treasury_debt_instalments_facility").on(
      table.facilityId,
      table.instalmentNumber,
    ),
  ],
);

export const insertTreasuryDebtFacilitySchema = createInsertSchema(
  treasuryDebtFacilities,
);
export const selectTreasuryDebtFacilitySchema = createSelectSchema(
  treasuryDebtFacilities,
);

export const insertTreasuryDebtInstalmentSchema = createInsertSchema(
  treasuryDebtInstalments,
);
export const selectTreasuryDebtInstalmentSchema = createSelectSchema(
  treasuryDebtInstalments,
);

export type TreasuryDebtFacility = z.infer<
  typeof selectTreasuryDebtFacilitySchema
>;
export type NewTreasuryDebtFacility = z.infer<
  typeof insertTreasuryDebtFacilitySchema
>;
export type TreasuryDebtInstalment = z.infer<
  typeof selectTreasuryDebtInstalmentSchema
>;
export type NewTreasuryDebtInstalment = z.infer<
  typeof insertTreasuryDebtInstalmentSchema
>;
