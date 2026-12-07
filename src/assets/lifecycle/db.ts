/**
 * Fixed Asset Lifecycle GL Events Database Schema
 *
 * Stores auditable fixed asset lifecycle events (acquisition posting,
 * technical improvement capitalization, disposal by sale, disposal by scrap)
 * atomically linked to balanced posted GL journal entries with per-company
 * idempotency.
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
import { users } from "next-vibe/identity/user/db";

import { journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";

import { fixedAssets } from "../db";
import { ASSET_LIFECYCLE_EVENT_TYPES } from "./enum";

export const fixedAssetLifecycleEvents = pgTable(
  "fixed_asset_lifecycle_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "restrict" }),
    eventType: text("event_type", {
      enum: ASSET_LIFECYCLE_EVENT_TYPES,
    }).notNull(),
    eventDate: date("event_date").notNull(),
    currency: text("currency").notNull(),
    amountCents: integer("amount_cents").notNull(),
    accumulatedDepreciationCents: integer("accumulated_depreciation_cents")
      .notNull()
      .default(0),
    proceedsCents: integer("proceeds_cents").notNull().default(0),
    netBookValueCents: integer("net_book_value_cents").notNull().default(0),
    gainOrLossCents: integer("gain_or_loss_cents").notNull().default(0),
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
    uniqueIndex("uq_fixed_asset_lifecycle_company_idempotency").on(
      table.companyId,
      table.idempotencyKey,
    ),
    uniqueIndex("uq_fixed_asset_lifecycle_journal_entry").on(
      table.journalEntryId,
    ),
    index("idx_fixed_asset_lifecycle_company_asset_date").on(
      table.companyId,
      table.assetId,
      table.eventDate,
    ),
    check(
      "ck_fixed_asset_lifecycle_amount_positive",
      sql`${table.amountCents} > 0`,
    ),
    check(
      "ck_fixed_asset_lifecycle_non_negative",
      sql`${table.accumulatedDepreciationCents} >= 0
        AND ${table.proceedsCents} >= 0
        AND ${table.netBookValueCents} >= 0`,
    ),
    check(
      "ck_fixed_asset_lifecycle_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_fixed_asset_lifecycle_idempotency_key",
      sql`length(btrim(${table.idempotencyKey})) BETWEEN 1 AND 128`,
    ),
  ],
);

export type FixedAssetLifecycleEvent =
  typeof fixedAssetLifecycleEvents.$inferSelect;
export type NewFixedAssetLifecycleEvent =
  typeof fixedAssetLifecycleEvents.$inferInsert;
