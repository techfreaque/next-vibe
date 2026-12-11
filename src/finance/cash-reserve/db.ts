/**
 * Minimum cash reserve policy per company.
 *
 * The reserve itself is computed on every read from the ledger (bank and
 * cash balances, average monthly running costs), the bill payment plan and
 * open customer invoices; only the company's policy is stored.
 */

import { sql } from "drizzle-orm";
import {
  check,
  integer,
  numeric,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

export const cashReservePolicies = pgTable(
  "cash_reserve_policies",
  {
    companyId: uuid("company_id")
      .primaryKey()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Months of average running costs to keep in the bank. */
    reserveMonths: numeric("reserve_months", { precision: 5, scale: 2 })
      .notNull()
      .default("1"),
    /** Floor in company currency, whatever the running costs are. */
    minimumAmount: numeric("minimum_amount", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    /** Days ahead the payment plan and receivables are looked at. */
    horizonDays: integer("horizon_days").notNull().default(30),
    /** Extra margin on planned bill payments, in percent. */
    outflowBufferPercent: numeric("outflow_buffer_percent", {
      precision: 5,
      scale: 2,
    })
      .notNull()
      .default("10"),
    /** Share of receivables due in the horizon that is counted, in percent. */
    receivablesPercent: numeric("receivables_percent", {
      precision: 5,
      scale: 2,
    })
      .notNull()
      .default("0"),
    /** Months of history the running-cost average uses. */
    averageMonths: integer("average_months").notNull().default(3),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    check(
      "ck_cash_reserve_policies_ranges",
      sql`${row.reserveMonths} >= 0 AND ${row.minimumAmount} >= 0 AND ${row.horizonDays} BETWEEN 1 AND 365 AND ${row.outflowBufferPercent} BETWEEN 0 AND 100 AND ${row.receivablesPercent} BETWEEN 0 AND 100 AND ${row.averageMonths} BETWEEN 1 AND 24`,
    ),
  ],
);

export type CashReservePolicy = typeof cashReservePolicies.$inferSelect;
