import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { RecordClassDB, RecordMethodDB } from "./enum";

// Workspace elections are independent of VAT elections and global ledger routing.
export const taxRecordMethods = pgTable(
  "tax_record_methods",
  {
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    method: text("method", { enum: RecordMethodDB }).notNull(),
    profileCountry: text("profile_country").notNull(),
    eligibilityReference: text("eligibility_reference"),
    recordedBy: uuid("recorded_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.year] })],
);

export const taxRecordEntries = pgTable(
  "tax_record_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id").notNull(),
    year: integer("year").notNull(),
    cashDate: date("cash_date").notNull(),
    classification: text("classification", { enum: RecordClassDB }).notNull(),
    amount: numeric("amount", { precision: 20, scale: 4 }).notNull(),
    currency: text("currency").notNull(),
    reference: text("reference").notNull(),
    recordedBy: uuid("recorded_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      name: "tax_record_entries_method_fk",
      columns: [table.companyId, table.year],
      foreignColumns: [taxRecordMethods.companyId, taxRecordMethods.year],
    }).onDelete("cascade"),
    unique("tax_record_entries_source_key").on(
      table.companyId,
      table.year,
      table.cashDate,
      table.classification,
      table.reference,
      table.currency,
      table.amount,
    ),
    index("tax_record_entries_period_idx").on(
      table.companyId,
      table.year,
      table.cashDate,
      table.id,
    ),
    check("tax_record_entries_amount_positive", sql`${table.amount} > 0`),
    check(
      "tax_record_entries_currency_code",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "tax_record_entries_cash_year",
      sql`extract(year from ${table.cashDate}) = ${table.year}`,
    ),
  ],
);
