import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

import { accountingPeriods } from "../db";
import type { YearEndEvidence, YearEndPosting, YearEndSnapshot } from "./model";

export const accountingYearClosings = pgTable(
  "accounting_year_closings",
  {
    id: uuid("id").primaryKey(),
    companyId: uuid("company_id").notNull(),
    yearStart: date("year_start").notNull(),
    yearEnd: date("year_end").notNull(),
    closingPeriodId: uuid("closing_period_id").notNull(),
    openingPeriodId: uuid("opening_period_id").notNull(),
    previewToken: text("preview_token").notNull(),
    // Preserve the actor ID after account removal.
    postedBy: uuid("posted_by").notNull(),
    postedAt: timestamp("posted_at", { withTimezone: true }).notNull(),
    evidence: jsonb("evidence").$type<YearEndEvidence>().notNull(),
    snapshot: jsonb("snapshot").$type<YearEndSnapshot>().notNull(),
    postings: jsonb("postings").$type<YearEndPosting[]>().notNull(),
  },
  (table) => [
    foreignKey({
      name: "fk_year_closing_company",
      columns: [table.companyId],
      foreignColumns: [companies.id],
    }).onDelete("restrict"),
    foreignKey({
      name: "fk_year_closing_close_period",
      columns: [table.closingPeriodId],
      foreignColumns: [accountingPeriods.id],
    }).onDelete("restrict"),
    foreignKey({
      name: "fk_year_closing_open_period",
      columns: [table.openingPeriodId],
      foreignColumns: [accountingPeriods.id],
    }).onDelete("restrict"),
    unique("uq_accounting_year_closing_scope").on(
      table.companyId,
      table.yearStart,
    ),
    unique("uq_accounting_year_closing_period").on(table.closingPeriodId),
    unique("uq_accounting_year_opening_period").on(table.openingPeriodId),
    check(
      "ck_accounting_year_closing_dates",
      sql`${table.yearStart} <= ${table.yearEnd}`,
    ),
  ],
);
