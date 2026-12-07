/**
 * Credit Control Database Schema
 *
 * Additive company-scoped tables for:
 * 1. `customer_credit_limits`: per-company customer credit limits, warning thresholds,
 *    and credit-hold audit trail.
 * 2. `payment_instalment_plans`: dated cent-exact instalment agreements on open invoices
 *    with partial unique index guaranteeing at most one ACTIVE plan per invoice.
 * 3. `invoice_late_charge_drafts`: auditable draft late-payment interest, B2B flat
 *    recovery compensation, and contractual penalty calculations (never auto-posted).
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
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
import { paymentInvoices } from "@/payment/db";

import {
  INSTALMENT_PLAN_STATUSES,
  type InstalmentScheduleItem,
  LATE_CHARGE_DRAFT_STATUSES,
  LATE_CHARGE_REGIMES,
} from "./enum";

export {
  CREDIT_LIMIT_ACTIONS,
  CREDIT_LIMIT_ALERT_STATUSES,
  type CreditLimitAction,
  type CreditLimitAlertStatus,
  DAY_COUNT_BASES,
  type DayCountBasis,
  DEFAULT_DAY_COUNT_BASIS,
  DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
  DEFAULT_WARNING_THRESHOLD_PERCENT,
  INSTALMENT_CADENCES,
  INSTALMENT_ITEM_STATUSES,
  INSTALMENT_PLAN_ACTIONS,
  INSTALMENT_PLAN_STATUSES,
  type InstalmentCadence,
  type InstalmentItemStatus,
  type InstalmentPlanAction,
  type InstalmentPlanStatus,
  type InstalmentScheduleItem,
  LATE_CHARGE_ACTIONS,
  LATE_CHARGE_DRAFT_STATUSES,
  LATE_CHARGE_REGIMES,
  type LateChargeAction,
  type LateChargeDraftStatus,
  type LateChargeRegime,
} from "./enum";

/**
 * Per-company customer credit limits and credit-hold state.
 * Normalized lower/trimmed `customer_email` is unique per company.
 */
export const customerCreditLimits = pgTable(
  "customer_credit_limits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    customerEmail: text("customer_email").notNull(),
    customerName: text("customer_name"),
    currency: text("currency").notNull(),
    creditLimit: numeric("credit_limit", { precision: 14, scale: 2 }).notNull(),
    warningThresholdPercent: integer("warning_threshold_percent")
      .notNull()
      .default(80),
    creditHold: boolean("credit_hold").notNull().default(false),
    holdReason: text("hold_reason"),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_customer_credit_limits_company_email").on(
      table.companyId,
      sql`lower(btrim(${table.customerEmail}))`,
    ),
    index("idx_customer_credit_limits_company").on(table.companyId),
    check(
      "ck_customer_credit_limits_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_customer_credit_limits_amount_nonneg",
      sql`${table.creditLimit} >= 0`,
    ),
    check(
      "ck_customer_credit_limits_warning_pct",
      sql`${table.warningThresholdPercent} between 1 and 100`,
    ),
  ],
);

/**
 * Payment instalment agreements attached to open invoices.
 * Partial unique index guarantees at most one ACTIVE plan per (company_id, invoice_id).
 */
export const paymentInstalmentPlans = pgTable(
  "payment_instalment_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => paymentInvoices.id, { onDelete: "restrict" }),
    planNumber: text("plan_number").notNull(),
    status: text("status", { enum: INSTALMENT_PLAN_STATUSES })
      .notNull()
      .default("ACTIVE"),
    currency: text("currency").notNull(),
    totalAgreedAmount: numeric("total_agreed_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    instalments: jsonb("instalments")
      .$type<InstalmentScheduleItem[]>()
      .notNull(),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    revision: integer("revision").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_payment_instalment_plans_company_number").on(
      table.companyId,
      table.planNumber,
    ),
    uniqueIndex("uq_payment_instalment_plans_active_invoice")
      .on(table.companyId, table.invoiceId)
      .where(sql`${table.status} = 'ACTIVE'`),
    index("idx_payment_instalment_plans_company_status").on(
      table.companyId,
      table.status,
    ),
    index("idx_payment_instalment_plans_invoice").on(table.invoiceId),
    check(
      "ck_payment_instalment_plans_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_payment_instalment_plans_amount_pos",
      sql`${table.totalAgreedAmount} > 0`,
    ),
    check(
      "ck_payment_instalment_plans_revision_pos",
      sql`${table.revision} >= 1`,
    ),
  ],
);

/**
 * Auditable draft late-payment interest & contractual penalty calculations.
 * Strictly DRAFT until reviewed by accountant/legal adviser — never auto-posts GL.
 */
export const invoiceLateChargeDrafts = pgTable(
  "invoice_late_charge_drafts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => paymentInvoices.id, { onDelete: "restrict" }),
    asOfDate: date("as_of_date").notNull(),
    daysOverdue: integer("days_overdue").notNull(),
    principalAmount: numeric("principal_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    currency: text("currency").notNull(),
    regime: text("regime", { enum: LATE_CHARGE_REGIMES }).notNull(),
    annualInterestRatePercent: numeric("annual_interest_rate_percent", {
      precision: 6,
      scale: 3,
    }).notNull(),
    dayCountBasis: integer("day_count_basis").notNull().default(365),
    interestAmount: numeric("interest_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    flatRecoveryAmount: numeric("flat_recovery_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    contractualPenaltyAmount: numeric("contractual_penalty_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    totalChargeAmount: numeric("total_charge_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    status: text("status", { enum: LATE_CHARGE_DRAFT_STATUSES })
      .notNull()
      .default("DRAFT"),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_invoice_late_charge_drafts_company").on(
      table.companyId,
      table.createdAt,
    ),
    index("idx_invoice_late_charge_drafts_invoice").on(
      table.invoiceId,
      table.createdAt,
    ),
    check(
      "ck_invoice_late_charge_drafts_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_invoice_late_charge_drafts_days_pos",
      sql`${table.daysOverdue} > 0`,
    ),
    check(
      "ck_invoice_late_charge_drafts_basis",
      sql`${table.dayCountBasis} IN (360, 365, 366)`,
    ),
    check(
      "ck_invoice_late_charge_drafts_amounts_nonneg",
      sql`${table.principalAmount} > 0 AND ${table.interestAmount} >= 0 AND ${table.flatRecoveryAmount} >= 0 AND ${table.contractualPenaltyAmount} >= 0 AND ${table.totalChargeAmount} >= 0`,
    ),
  ],
);

export const insertCustomerCreditLimitSchema =
  createInsertSchema(customerCreditLimits);
export const selectCustomerCreditLimitSchema =
  createSelectSchema(customerCreditLimits);

export const insertPaymentInstalmentPlanSchema = createInsertSchema(
  paymentInstalmentPlans,
);
export const selectPaymentInstalmentPlanSchema = createSelectSchema(
  paymentInstalmentPlans,
);

export const insertInvoiceLateChargeDraftSchema = createInsertSchema(
  invoiceLateChargeDrafts,
);
export const selectInvoiceLateChargeDraftSchema = createSelectSchema(
  invoiceLateChargeDrafts,
);

export type CustomerCreditLimit = z.infer<
  typeof selectCustomerCreditLimitSchema
>;
export type NewCustomerCreditLimit = z.infer<
  typeof insertCustomerCreditLimitSchema
>;

export type PaymentInstalmentPlan = z.infer<
  typeof selectPaymentInstalmentPlanSchema
>;
export type NewPaymentInstalmentPlan = z.infer<
  typeof insertPaymentInstalmentPlanSchema
>;

export type InvoiceLateChargeDraft = z.infer<
  typeof selectInvoiceLateChargeDraftSchema
>;
export type NewInvoiceLateChargeDraft = z.infer<
  typeof insertInvoiceLateChargeDraftSchema
>;
