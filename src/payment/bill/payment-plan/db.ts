/**
 * Payment plan overrides for supplier bills.
 *
 * The plan itself is computed from payment_bills (due date, open amount) and
 * the supplier's payment terms (early-payment discount). A row here exists
 * only when someone moved the pay date, changed the amount or put the bill on
 * hold. Paying runs through payment_batches; nothing here moves money.
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { paymentBills } from "@/payment/db";

export const paymentBillSchedules = pgTable(
  "payment_bill_schedules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    billId: uuid("bill_id")
      .notNull()
      .references(() => paymentBills.id, { onDelete: "cascade" }),
    /** Pay on this day instead of the computed date. */
    plannedDate: date("planned_date", { mode: "string" }),
    /** Pay only this much (part payment) instead of the open amount. */
    plannedAmount: numeric("planned_amount", { precision: 14, scale: 2 }),
    onHold: boolean("on_hold").notNull().default(false),
    holdReason: text("hold_reason"),
    note: text("note"),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("uq_payment_bill_schedules_bill").on(row.billId),
    index("idx_payment_bill_schedules_company").on(row.companyId),
    check(
      "payment_bill_schedules_amount",
      sql`${row.plannedAmount} IS NULL OR ${row.plannedAmount} > 0`,
    ),
  ],
);

export type PaymentBillSchedule = typeof paymentBillSchedules.$inferSelect;
