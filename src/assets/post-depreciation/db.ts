import { sql } from "drizzle-orm";
import {
  check,
  date,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";

import { fixedAssets } from "../db";

export const assetDepreciationApprovals = pgTable(
  "asset_depreciation_approvals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "restrict" }),
    country: text("country").notNull(),
    currency: text("currency").notNull(),
    firstMonth: date("first_month").notNull(),
    expenseAccountId: uuid("expense_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    accumulatedAccountId: uuid("accumulated_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    expenseCode: text("expense_code").notNull(),
    accumulatedCode: text("accumulated_code").notNull(),
    approvalReference: text("approval_reference").notNull(),
    approvedBy: uuid("approved_by").notNull(),
    approvedAt: timestamp("approved_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("uq_asset_depr_active_approval_month")
      .on(t.companyId, t.assetId, t.country, t.firstMonth)
      .where(sql`${t.revokedAt} IS NULL`),
    check(
      "ck_asset_depr_approval_month",
      sql`extract(day from ${t.firstMonth}) = 1`,
    ),
    check(
      "ck_asset_depr_approval_scope",
      sql`${t.country} ~ '^[A-Z]{2}$' AND ${t.country} <> 'XX'
        AND ${t.currency} ~ '^[A-Z]{3}$'
        AND ${t.expenseAccountId} <> ${t.accumulatedAccountId}`,
    ),
    check(
      "ck_asset_depr_approval_evidence",
      sql`length(trim(${t.approvalReference})) BETWEEN 1 AND 200
        AND trim(${t.expenseCode}) <> '' AND trim(${t.accumulatedCode}) <> ''
        AND (${t.revokedAt} IS NULL OR ${t.revokedAt} >= ${t.approvedAt})`,
    ),
  ],
);

export const assetDepreciationPostings = pgTable(
  "asset_depreciation_postings",
  {
    id: uuid("id").primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "restrict" }),
    bookMonth: date("book_month").notNull(),
    approvalId: uuid("approval_id")
      .notNull()
      .references(() => assetDepreciationApprovals.id, {
        onDelete: "restrict",
      }),
    journalEntryId: uuid("journal_entry_id")
      .notNull()
      .references(() => journalEntries.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 4 }).notNull(),
    currency: text("currency").notNull(),
    previewToken: text("preview_token").notNull(),
    postedBy: uuid("posted_by").notNull(),
  },
  (t) => [
    unique("uq_asset_depr_posting_month").on(
      t.companyId,
      t.assetId,
      t.bookMonth,
    ),
    unique("uq_asset_depr_posting_journal").on(t.journalEntryId),
    check(
      "ck_asset_depr_posting_values",
      sql`extract(day from ${t.bookMonth}) = 1 AND ${t.amount} > 0
        AND ${t.currency} ~ '^[A-Z]{3}$' AND ${t.previewToken} ~ '^[a-f0-9]{64}$'`,
    ),
  ],
);
