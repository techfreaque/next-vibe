/**
 * Provisions & Impairment Allowances Database Schema
 *
 * Country-profile-agnostic register for provisions (legal, warranty, tax,
 * unused vacation, other) and impairment allowances (bad-debt receivable,
 * inventory, fixed-asset) with atomic, idempotent GL journal linkage.
 */

import { sql } from "drizzle-orm";
import {
  bigint,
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

import { accountNodes, journalEntries } from "../db";
import {
  PROVISION_EVENT_TYPES,
  PROVISION_KINDS,
  PROVISION_STATUSES,
} from "./enum";

export {
  CURRENCY_CODE_REGEX,
  ISO_DATE_REGEX,
  PROVISION_EVENT_TYPES,
  PROVISION_KINDS,
  PROVISION_STATUSES,
  type ProvisionEventType,
  type ProvisionKind,
  type ProvisionStatus,
} from "./enum";

export const accountingProvisions = pgTable(
  "accounting_provisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    provisionNumber: text("provision_number").notNull(),
    kind: text("kind", { enum: PROVISION_KINDS }).notNull(),
    status: text("status", { enum: PROVISION_STATUSES })
      .notNull()
      .default("DRAFT"),
    title: text("title").notNull(),
    description: text("description"),
    basisSummary: text("basis_summary").notNull(),
    counterpartyName: text("counterparty_name"),
    sourceDocumentRef: text("source_document_ref"),
    currency: text("currency").notNull(),
    originalAmountCents: bigint("original_amount_cents", {
      mode: "number",
    }).notNull(),
    releasedAmountCents: bigint("released_amount_cents", { mode: "number" })
      .notNull()
      .default(0),
    utilizedAmountCents: bigint("utilized_amount_cents", { mode: "number" })
      .notNull()
      .default(0),
    expenseAccountId: uuid("expense_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    provisionAccountId: uuid("provision_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    effectiveDate: date("effective_date").notNull(),
    reviewDate: date("review_date"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_accounting_provisions_company_number").on(
      table.companyId,
      table.provisionNumber,
    ),
    index("idx_accounting_provisions_company_status").on(
      table.companyId,
      table.status,
    ),
    index("idx_accounting_provisions_company_kind").on(
      table.companyId,
      table.kind,
    ),
    check(
      "ck_accounting_provisions_original_positive",
      sql`${table.originalAmountCents} > 0`,
    ),
    check(
      "ck_accounting_provisions_released_nonneg",
      sql`${table.releasedAmountCents} >= 0`,
    ),
    check(
      "ck_accounting_provisions_utilized_nonneg",
      sql`${table.utilizedAmountCents} >= 0`,
    ),
    check(
      "ck_accounting_provisions_balance_bounds",
      sql`${table.releasedAmountCents} + ${table.utilizedAmountCents} <= ${table.originalAmountCents}`,
    ),
    check(
      "ck_accounting_provisions_distinct_accounts",
      sql`${table.expenseAccountId} <> ${table.provisionAccountId}`,
    ),
    check(
      "ck_accounting_provisions_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const accountingProvisionEvents = pgTable(
  "accounting_provision_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provisionId: uuid("provision_id")
      .notNull()
      .references(() => accountingProvisions.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    eventType: text("event_type", { enum: PROVISION_EVENT_TYPES }).notNull(),
    eventDate: date("event_date").notNull(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    counterAccountId: uuid("counter_account_id").references(
      () => accountNodes.id,
      { onDelete: "restrict" },
    ),
    journalEntryId: uuid("journal_entry_id")
      .notNull()
      .references(() => journalEntries.id, { onDelete: "restrict" }),
    notes: text("notes"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_accounting_provision_events_company_idempotency").on(
      table.companyId,
      table.idempotencyKey,
    ),
    index("idx_accounting_provision_events_provision_date").on(
      table.provisionId,
      table.eventDate,
    ),
    index("idx_accounting_provision_events_journal_entry").on(
      table.journalEntryId,
    ),
    check(
      "ck_accounting_provision_events_amount_positive",
      sql`${table.amountCents} > 0`,
    ),
  ],
);

export const insertAccountingProvisionSchema =
  createInsertSchema(accountingProvisions);
export const selectAccountingProvisionSchema =
  createSelectSchema(accountingProvisions);

export const insertAccountingProvisionEventSchema = createInsertSchema(
  accountingProvisionEvents,
);
export const selectAccountingProvisionEventSchema = createSelectSchema(
  accountingProvisionEvents,
);

export type AccountingProvision = z.infer<
  typeof selectAccountingProvisionSchema
>;
export type NewAccountingProvision = z.infer<
  typeof insertAccountingProvisionSchema
>;
export type AccountingProvisionEvent = z.infer<
  typeof selectAccountingProvisionEventSchema
>;
export type NewAccountingProvisionEvent = z.infer<
  typeof insertAccountingProvisionEventSchema
>;
