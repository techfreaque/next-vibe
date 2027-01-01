/**
 * AP Mass Payment Batch Database Schema
 * Additive tables for payment batch preparation, maker-checker approval, and SEPA/structured exports.
 */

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
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "@/companies/db";
import { paymentBills } from "@/payment/db";

import { PaymentBatchStatusDB } from "./enum";

export {
  PaymentBatchApprovalActionDB,
  type PaymentBatchApprovalActionValue,
  PaymentBatchExportFormatDB,
  type PaymentBatchExportFormatValue,
  PaymentBatchStatusDB,
  type PaymentBatchStatusValue,
} from "./enum";

/**
 * Payment Batches table
 * Stores company-scoped AP payment batches prior to bank upload.
 */
export const paymentBatches = pgTable(
  "payment_batches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    batchNumber: text("batch_number").notNull(),
    status: text("status", { enum: PaymentBatchStatusDB })
      .notNull()
      .default("PENDING_APPROVAL"),
    currency: text("currency").notNull(),
    debtorName: text("debtor_name").notNull(),
    debtorIban: text("debtor_iban").notNull(),
    debtorBic: text("debtor_bic"),
    requestedExecutionDate: date("requested_execution_date").notNull(),
    itemCount: integer("item_count").notNull(),
    controlSum: numeric("control_sum", { precision: 14, scale: 2 }).notNull(),
    idempotencyKey: text("idempotency_key"),
    preparedByUserId: uuid("prepared_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    approvedByUserId: uuid("approved_by_user_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    approvedAt: timestamp("approved_at"),
    approvalNote: text("approval_note"),
    exportedByUserId: uuid("exported_by_user_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    exportedAt: timestamp("exported_at"),
    exportSha256: text("export_sha256"),
    revision: integer("revision").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_payment_batches_company_number").on(
      table.companyId,
      table.batchNumber,
    ),
    unique("uq_payment_batches_company_idempotency").on(
      table.companyId,
      table.idempotencyKey,
    ),
    index("idx_payment_batches_company_status").on(
      table.companyId,
      table.status,
    ),
    index("idx_payment_batches_company_created").on(
      table.companyId,
      table.createdAt,
    ),
  ],
);

/**
 * Payment Batch Items table
 * Individual supplier bill payment instructions belonging to a payment batch.
 */
export const paymentBatchItems = pgTable(
  "payment_batch_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => paymentBatches.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    billId: uuid("bill_id")
      .notNull()
      .references(() => paymentBills.id, { onDelete: "restrict" }),
    supplierName: text("supplier_name").notNull(),
    billNumber: text("bill_number").notNull(),
    creditorIban: text("creditor_iban").notNull(),
    creditorBic: text("creditor_bic"),
    remittanceInfo: text("remittance_info").notNull(),
    endToEndId: text("end_to_end_id").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull(),
    billOpenAmountAtPrep: numeric("bill_open_amount_at_prep", {
      precision: 14,
      scale: 2,
    }).notNull(),
    /** Early-payment discount the amount keeps back; null when it has none. */
    discountAmount: numeric("discount_amount", { precision: 14, scale: 2 }),
    /** Last day of the supplier's terms for that discount. */
    discountUntil: date("discount_until"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_payment_batch_items_batch_bill").on(table.batchId, table.billId),
    index("idx_payment_batch_items_company_bill").on(
      table.companyId,
      table.billId,
    ),
    index("idx_payment_batch_items_batch").on(table.batchId),
  ],
);

export const insertPaymentBatchSchema = createInsertSchema(paymentBatches);
export const selectPaymentBatchSchema = createSelectSchema(paymentBatches);

export const insertPaymentBatchItemSchema =
  createInsertSchema(paymentBatchItems);
export const selectPaymentBatchItemSchema =
  createSelectSchema(paymentBatchItems);

export type PaymentBatch = z.infer<typeof selectPaymentBatchSchema>;
export type NewPaymentBatch = z.infer<typeof insertPaymentBatchSchema>;

export type PaymentBatchItem = z.infer<typeof selectPaymentBatchItemSchema>;
export type NewPaymentBatchItem = z.infer<typeof insertPaymentBatchItemSchema>;
