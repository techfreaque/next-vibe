import { sql } from "drizzle-orm";
import {
  check,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

import type { TemplateLine } from "./model";

export const journalTemplates = pgTable(
  "journal_templates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    country: text("country"),
    currency: text("currency").notNull(),
    description: text("description").notNull(),
    memo: text("memo"),
    // The array preserves posting order. Revalidate account IDs against the
    // current chart on use so archived accounts can still be deactivated.
    lines: jsonb("lines").$type<TemplateLine[]>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_journal_template_company_name").on(
      table.companyId,
      sql`lower(${table.name})`,
    ),
    check(
      "ck_journal_template_name",
      sql`length(btrim(${table.name})) between 1 and 120`,
    ),
    check(
      "ck_journal_template_lines",
      sql`case when jsonb_typeof(${table.lines}) = 'array' then jsonb_array_length(${table.lines}) between 2 and 200 else false end`,
    ),
    check(
      "ck_journal_template_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);
