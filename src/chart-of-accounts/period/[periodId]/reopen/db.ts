import { sql } from "drizzle-orm";
import {
  check,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { accountingPeriods } from "../../../db";

export const accountingPeriodReopenings = pgTable(
  "accounting_period_reopenings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    periodId: uuid("period_id")
      .notNull()
      .references(() => accountingPeriods.id, { onDelete: "restrict" }),
    closedAt: timestamp("closed_at").notNull(),
    // Historical actor identifiers survive account removal.
    closedByUserId: uuid("closed_by_user_id").notNull(),
    reopenedByUserId: uuid("reopened_by_user_id").notNull(),
    reopenedAt: timestamp("reopened_at").notNull().defaultNow(),
    reason: text("reason").notNull(),
  },
  (table) => [
    unique("uq_accounting_period_reopening_lock").on(
      table.periodId,
      table.closedAt,
    ),
    check(
      "ck_accounting_period_reopening_reason",
      sql`length(btrim(${table.reason})) between 1 and 1000`,
    ),
  ],
);
