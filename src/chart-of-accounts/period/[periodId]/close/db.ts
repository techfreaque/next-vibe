import { sql } from "drizzle-orm";
import {
  check,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

import { accountingPeriods } from "../../../db";
import type { CloseChecks } from "./model";

export const accountingPeriodCloseReceipts = pgTable(
  "accounting_period_close_receipts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    periodId: uuid("period_id")
      .notNull()
      .references(() => accountingPeriods.id, { onDelete: "restrict" }),
    closedAt: timestamp("closed_at").notNull(),
    closedByUserId: uuid("closed_by_user_id").notNull(),
    accrualEvidence: text("accrual_evidence").notNull(),
    checks: jsonb("checks").$type<CloseChecks>().notNull(),
  },
  (table) => [
    unique("uq_accounting_period_close_receipt_lock").on(
      table.periodId,
      table.closedAt,
    ),
    check(
      "ck_accounting_period_close_accrual_evidence",
      sql`length(btrim(${table.accrualEvidence})) between 1 and 200`,
    ),
  ],
);
