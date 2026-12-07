/**
 * Numbered Internal Vouchers Database Schema
 *
 * Stores auditable internal vouchers (IV-YYYY-NNNN) atomically linked to
 * posted GL journal entries, with per-company idempotency and optional
 * journal template provenance.
 */

import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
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

import { journalEntries } from "../../db";
import { journalTemplates } from "../templates/db";
import { INTERNAL_VOUCHER_STATUSES, INTERNAL_VOUCHER_TYPES } from "./enum";

export {
  INTERNAL_VOUCHER_STATUSES,
  INTERNAL_VOUCHER_TYPES,
  type InternalVoucherStatus,
  type InternalVoucherType,
} from "./enum";

export const internalVouchers = pgTable(
  "internal_vouchers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    voucherNumber: text("voucher_number").notNull(),
    templateId: uuid("template_id").references(() => journalTemplates.id, {
      onDelete: "set null",
    }),
    voucherType: text("voucher_type", { enum: INTERNAL_VOUCHER_TYPES })
      .notNull()
      .default("GENERAL"),
    accountingDate: date("accounting_date").notNull(),
    currency: text("currency").notNull(),
    description: text("description").notNull(),
    evidenceReference: text("evidence_reference").notNull(),
    idempotencyKey: text("idempotency_key"),
    journalEntryId: uuid("journal_entry_id")
      .notNull()
      .references(() => journalEntries.id, { onDelete: "restrict" }),
    status: text("status", { enum: INTERNAL_VOUCHER_STATUSES })
      .notNull()
      .default("POSTED"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_internal_vouchers_company_number").on(
      table.companyId,
      table.voucherNumber,
    ),
    uniqueIndex("uq_internal_vouchers_company_idempotency")
      .on(table.companyId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    uniqueIndex("uq_internal_vouchers_journal_entry").on(table.journalEntryId),
    index("idx_internal_vouchers_company_date").on(
      table.companyId,
      table.accountingDate,
    ),
    check(
      "ck_internal_vouchers_evidence_ref",
      sql`length(btrim(${table.evidenceReference})) between 1 and 200`,
    ),
    check(
      "ck_internal_vouchers_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const insertInternalVoucherSchema = createInsertSchema(internalVouchers);
export const selectInternalVoucherSchema = createSelectSchema(internalVouchers);

export type InternalVoucher = z.infer<typeof selectInternalVoucherSchema>;
export type NewInternalVoucher = z.infer<typeof insertInternalVoucherSchema>;
