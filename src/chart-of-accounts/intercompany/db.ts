/**
 * Intercompany accounting between companies of one owner.
 *
 * intercompany_links: per company and partner company, the receivable
 * ("due from") and payable ("due to") account in the company's own chart.
 * intercompany_transactions: one mirrored posting; the journal entry in each
 * company points back here (source INTERCOMPANY).
 */

import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { accountNodes, journalEntries } from "../db";

export const intercompanyLinks = pgTable(
  "intercompany_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    partnerCompanyId: uuid("partner_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Asset account: what the partner owes this company. */
    receivableAccountId: uuid("receivable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    /** Liability account: what this company owes the partner (may equal the receivable account for one clearing account). */
    payableAccountId: uuid("payable_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_intercompany_links_pair").on(
      table.companyId,
      table.partnerCompanyId,
    ),
    check(
      "ck_intercompany_links_not_self",
      sql`${table.companyId} <> ${table.partnerCompanyId}`,
    ),
  ],
);

export const intercompanyTransactions = pgTable(
  "intercompany_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Company that gets the receivable. */
    fromCompanyId: uuid("from_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Company that gets the payable. */
    toCompanyId: uuid("to_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull(),
    description: text("description").notNull(),
    /** Counter account in the from company (e.g. revenue, bank). */
    fromOffsetAccountId: uuid("from_offset_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    /** Counter account in the to company (e.g. expense, bank). */
    toOffsetAccountId: uuid("to_offset_account_id")
      .notNull()
      .references(() => accountNodes.id, { onDelete: "restrict" }),
    fromJournalEntryId: uuid("from_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "set null" },
    ),
    toJournalEntryId: uuid("to_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "set null" },
    ),
    reversedAt: timestamp("reversed_at"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_intercompany_transactions_from").on(
      table.fromCompanyId,
      table.date,
    ),
    index("idx_intercompany_transactions_to").on(table.toCompanyId, table.date),
    check(
      "ck_intercompany_transactions_amount",
      sql`${table.amount} > 0 AND ${table.fromCompanyId} <> ${table.toCompanyId}`,
    ),
  ],
);

export type IntercompanyLink = typeof intercompanyLinks.$inferSelect;
export type IntercompanyTransaction =
  typeof intercompanyTransactions.$inferSelect;
