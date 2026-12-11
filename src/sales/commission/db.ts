/**
 * Commission plans: one rate per salesperson and company, plus an optional
 * company default (salesperson null). Who sold what is never stored here: the
 * commission report derives it from CRM opportunities and sales orders.
 */

import {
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

import { CommissionBasis, CommissionBasisDB } from "./enum";

export const salesCommissionPlans = pgTable(
  "sales_commission_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Null = the company default for every salesperson without own plan. */
    salespersonUserId: uuid("salesperson_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    /** Percent of the net amount (excl. VAT), e.g. 5.5. */
    ratePercent: numeric("rate_percent", { precision: 7, scale: 4 }).notNull(),
    basis: text("basis", { enum: CommissionBasisDB })
      .notNull()
      .default(CommissionBasis.INVOICED),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_sales_commission_plans_company_person")
      .on(table.companyId, table.salespersonUserId)
      .nullsNotDistinct(),
    index("idx_sales_commission_plans_company").on(table.companyId),
  ],
);

export type SalesCommissionPlan = typeof salesCommissionPlans.$inferSelect;
