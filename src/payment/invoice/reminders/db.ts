/**
 * Automated Invoice Dunning / Payment Reminder Database Schema
 *
 * Additive tables for per-company & per-customer reminder policies,
 * durable per-invoice stage deliveries with idempotency keys, and
 * per-invoice dispute/pause holds.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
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
import { paymentInvoices } from "@/payment/db";

import {
  REMINDER_DELIVERY_STATUSES,
  REMINDER_HOLD_REASONS,
  REMINDER_STAGES,
  REMINDER_STOP_REASONS,
} from "./enum";

export {
  REMINDER_DELIVERY_STATUSES,
  REMINDER_HOLD_REASONS,
  REMINDER_STAGES,
  REMINDER_STOP_REASONS,
  type ReminderDeliveryStatus,
  type ReminderHoldReason,
  type ReminderStage,
  type ReminderStopReason,
} from "./enum";

/**
 * Per-company default dunning policy (customer_email IS NULL) and
 * per-customer overrides/exclusions (customer_email IS NOT NULL, lowercased).
 * Safe opt-in: company default has `enabled = false`.
 */
export const paymentInvoiceReminderPolicies = pgTable(
  "payment_invoice_reminder_policies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    customerEmail: text("customer_email"),
    enabled: boolean("enabled").notNull().default(false),
    excluded: boolean("excluded").notNull().default(false),
    preDueDays: integer("pre_due_days"),
    stage1Days: integer("stage_1_days").notNull().default(7),
    stage2Days: integer("stage_2_days").notNull().default(14),
    stage3Days: integer("stage_3_days").notNull().default(30),
    customStage1Text: text("custom_stage_1_text"),
    customStage2Text: text("custom_stage_2_text"),
    customStage3Text: text("custom_stage_3_text"),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_invoice_reminder_policy_company_default")
      .on(table.companyId)
      .where(sql`${table.customerEmail} IS NULL`),
    uniqueIndex("uq_invoice_reminder_policy_company_customer")
      .on(table.companyId, table.customerEmail)
      .where(sql`${table.customerEmail} IS NOT NULL`),
    index("idx_invoice_reminder_policy_company").on(table.companyId),
  ],
);

/**
 * Durable per-invoice stage delivery & stop log.
 * Unique `delivery_key` (`${companyId}:${invoiceId}:${stage}`) guarantees
 * at-most-once delivery per stage even under concurrent cron runs.
 */
export const paymentInvoiceReminderDeliveries = pgTable(
  "payment_invoice_reminder_deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    invoiceId: uuid("invoice_id")
      .notNull()
      .references(() => paymentInvoices.id, { onDelete: "cascade" }),
    stage: text("stage", { enum: REMINDER_STAGES }).notNull(),
    deliveryKey: text("delivery_key").notNull().unique(),
    status: text("status", { enum: REMINDER_DELIVERY_STATUSES })
      .notNull()
      .default("pending"),
    stopReason: text("stop_reason", { enum: REMINDER_STOP_REASONS }),
    recipientEmail: text("recipient_email"),
    openAmount: numeric("open_amount", { precision: 12, scale: 2 }).notNull(),
    currency: text("currency").notNull(),
    paymentReference: text("payment_reference"),
    paymentUrl: text("payment_url"),
    attemptCount: integer("attempt_count").notNull().default(0),
    lastError: text("last_error"),
    scheduledForDate: date("scheduled_for_date").notNull(),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_invoice_reminder_deliveries_company").on(
      table.companyId,
      table.createdAt,
    ),
    index("idx_invoice_reminder_deliveries_invoice").on(
      table.invoiceId,
      table.createdAt,
    ),
  ],
);

/**
 * Per-invoice dispute / exclusion / payment arrangement holds.
 * Active while `released_at IS NULL`.
 */
export const paymentInvoiceReminderHolds = pgTable(
  "payment_invoice_reminder_holds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    invoiceId: uuid("invoice_id")
      .notNull()
      .unique()
      .references(() => paymentInvoices.id, { onDelete: "cascade" }),
    reason: text("reason", { enum: REMINDER_HOLD_REASONS }).notNull(),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    releasedAt: timestamp("released_at"),
  },
  (table) => [index("idx_invoice_reminder_holds_company").on(table.companyId)],
);

export const insertPaymentInvoiceReminderPolicySchema = createInsertSchema(
  paymentInvoiceReminderPolicies,
);
export const selectPaymentInvoiceReminderPolicySchema = createSelectSchema(
  paymentInvoiceReminderPolicies,
);

export const insertPaymentInvoiceReminderDeliverySchema = createInsertSchema(
  paymentInvoiceReminderDeliveries,
);
export const selectPaymentInvoiceReminderDeliverySchema = createSelectSchema(
  paymentInvoiceReminderDeliveries,
);

export const insertPaymentInvoiceReminderHoldSchema = createInsertSchema(
  paymentInvoiceReminderHolds,
);
export const selectPaymentInvoiceReminderHoldSchema = createSelectSchema(
  paymentInvoiceReminderHolds,
);

export type PaymentInvoiceReminderPolicy = z.infer<
  typeof selectPaymentInvoiceReminderPolicySchema
>;
export type NewPaymentInvoiceReminderPolicy = z.infer<
  typeof insertPaymentInvoiceReminderPolicySchema
>;

export type PaymentInvoiceReminderDelivery = z.infer<
  typeof selectPaymentInvoiceReminderDeliverySchema
>;
export type NewPaymentInvoiceReminderDelivery = z.infer<
  typeof insertPaymentInvoiceReminderDeliverySchema
>;

export type PaymentInvoiceReminderHold = z.infer<
  typeof selectPaymentInvoiceReminderHoldSchema
>;
export type NewPaymentInvoiceReminderHold = z.infer<
  typeof insertPaymentInvoiceReminderHoldSchema
>;
