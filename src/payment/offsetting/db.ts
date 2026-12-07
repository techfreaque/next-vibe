/**
 * Mutual AR/AP Offsetting / Bilateral Netting Database Schema
 *
 * Stores balanced bilateral offset headers (`mutual_offsets`) and per-document
 * allocations (`mutual_offset_allocations`) linking open AR invoices and
 * approved AP bills to their atomic GL settlement & reversal journal entries.
 */

import { sql } from "drizzle-orm";
import {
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
import { paymentBills, paymentInvoices } from "@/payment/db";

import { MUTUAL_OFFSET_SIDES, MUTUAL_OFFSET_STATUSES } from "./enum";

export {
  MUTUAL_OFFSET_POST_ACTIONS,
  MUTUAL_OFFSET_SIDES,
  MUTUAL_OFFSET_STATUSES,
  type MutualOffsetPostAction,
  type MutualOffsetSide,
  type MutualOffsetStatus,
} from "./enum";

export const mutualOffsets = pgTable(
  "mutual_offsets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    offsetNumber: text("offset_number").notNull(),
    counterpartyName: text("counterparty_name").notNull(),
    counterpartyTaxId: text("counterparty_tax_id"),
    currency: text("currency").notNull(),
    offsetDate: date("offset_date").notNull(),
    totalOffsetCents: integer("total_offset_cents").notNull(),
    status: text("status", { enum: MUTUAL_OFFSET_STATUSES })
      .notNull()
      .default("DRAFT"),
    arAccountId: uuid("ar_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    apAccountId: uuid("ap_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    writtenNoticeReference: text("written_notice_reference"),
    notes: text("notes"),
    journalEntryId: uuid("journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    reversalJournalEntryId: uuid("reversal_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    postedByUserId: uuid("posted_by_user_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    postedAt: timestamp("posted_at"),
    reversedAt: timestamp("reversed_at"),
    idempotencyKey: text("idempotency_key"),
    postIdempotencyKey: text("post_idempotency_key"),
    reversalIdempotencyKey: text("reversal_idempotency_key"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_mutual_offsets_company_number").on(
      table.companyId,
      table.offsetNumber,
    ),
    uniqueIndex("uq_mutual_offsets_company_idempotency")
      .on(table.companyId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    uniqueIndex("uq_mutual_offsets_company_post_idempotency")
      .on(table.companyId, table.postIdempotencyKey)
      .where(sql`${table.postIdempotencyKey} IS NOT NULL`),
    uniqueIndex("uq_mutual_offsets_company_reversal_idempotency")
      .on(table.companyId, table.reversalIdempotencyKey)
      .where(sql`${table.reversalIdempotencyKey} IS NOT NULL`),
    index("idx_mutual_offsets_company_status").on(
      table.companyId,
      table.status,
    ),
    index("idx_mutual_offsets_company_date").on(
      table.companyId,
      table.offsetDate,
    ),
    check(
      "ck_mutual_offsets_total_positive",
      sql`${table.totalOffsetCents} > 0`,
    ),
    check("ck_mutual_offsets_currency", sql`${table.currency} ~ '^[A-Z]{3}$'`),
  ],
);

export const mutualOffsetAllocations = pgTable(
  "mutual_offset_allocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    offsetId: uuid("offset_id")
      .notNull()
      .references(() => mutualOffsets.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    side: text("side", { enum: MUTUAL_OFFSET_SIDES }).notNull(),
    invoiceId: uuid("invoice_id").references(() => paymentInvoices.id, {
      onDelete: "restrict",
    }),
    billId: uuid("bill_id").references(() => paymentBills.id, {
      onDelete: "restrict",
    }),
    documentNumber: text("document_number").notNull(),
    allocatedCents: integer("allocated_cents").notNull(),
    openBeforeCents: integer("open_before_cents").notNull(),
    settlementJournalEntryId: uuid("settlement_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_mutual_offset_allocations_offset").on(table.offsetId),
    index("idx_mutual_offset_allocations_company_invoice").on(
      table.companyId,
      table.invoiceId,
    ),
    index("idx_mutual_offset_allocations_company_bill").on(
      table.companyId,
      table.billId,
    ),
    check(
      "ck_mutual_offset_allocations_positive",
      sql`${table.allocatedCents} > 0`,
    ),
    check(
      "ck_mutual_offset_allocations_open_nonneg",
      sql`${table.openBeforeCents} >= 0`,
    ),
    check(
      "ck_mutual_offset_allocations_side_fk",
      sql`(${table.side} = 'RECEIVABLE' AND ${table.invoiceId} IS NOT NULL AND ${table.billId} IS NULL) OR (${table.side} = 'PAYABLE' AND ${table.billId} IS NOT NULL AND ${table.invoiceId} IS NULL)`,
    ),
  ],
);

export const insertMutualOffsetSchema = createInsertSchema(mutualOffsets);
export const selectMutualOffsetSchema = createSelectSchema(mutualOffsets);

export const insertMutualOffsetAllocationSchema = createInsertSchema(
  mutualOffsetAllocations,
);
export const selectMutualOffsetAllocationSchema = createSelectSchema(
  mutualOffsetAllocations,
);

export type MutualOffset = z.infer<typeof selectMutualOffsetSchema>;
export type NewMutualOffset = z.infer<typeof insertMutualOffsetSchema>;

export type MutualOffsetAllocation = z.infer<
  typeof selectMutualOffsetAllocationSchema
>;
export type NewMutualOffsetAllocation = z.infer<
  typeof insertMutualOffsetAllocationSchema
>;
