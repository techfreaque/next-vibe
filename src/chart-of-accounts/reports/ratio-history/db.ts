/**
 * Saved financial ratios per company and period.
 *
 * The ratio history is always computed live from the ledger; a snapshot
 * freezes one period's figures with the formula version that produced them,
 * so later comparisons show both the saved value and any change since (late
 * bookings, corrections, a new formula version).
 */

import {
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { RatioPeriodKindDB } from "./enum";

/** Ratio key -> value (null when the formula has no denominator). */
export type SavedRatios = Record<string, number | null>;

export const financialRatioSnapshots = pgTable(
  "financial_ratio_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    periodKind: text("period_kind", { enum: RatioPeriodKindDB }).notNull(),
    periodStart: date("period_start", { mode: "string" }).notNull(),
    periodEnd: date("period_end", { mode: "string" }).notNull(),
    formulaVersion: text("formula_version").notNull(),
    currency: text("currency").notNull(),
    ratios: jsonb("ratios").$type<SavedRatios>().notNull(),
    /** Base amounts the ratios came from (revenue, assets ...). */
    amounts: jsonb("amounts").$type<SavedRatios>().notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_financial_ratio_snapshots_period").on(
      row.companyId,
      row.periodKind,
      row.periodEnd,
      row.formulaVersion,
    ),
    index("idx_financial_ratio_snapshots_company").on(
      row.companyId,
      row.periodEnd,
    ),
  ],
);

export type FinancialRatioSnapshot =
  typeof financialRatioSnapshots.$inferSelect;
