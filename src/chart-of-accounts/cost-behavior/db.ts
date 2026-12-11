/**
 * Cost behaviour of a P&L account: variable, fixed or left out of the
 * break-even analysis, and direct or indirect cost. One row per account that
 * has a stored choice; an account without a row (or with a null column)
 * follows the suggestion from its subtype.
 */

import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { accountNodes } from "../db";
import { CostBehaviorDB, CostClassDB } from "./enum";

export const accountCostProfiles = pgTable(
  "account_cost_profiles",
  {
    accountId: uuid("account_id")
      .primaryKey()
      .references(() => accountNodes.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    costBehavior: text("cost_behavior", { enum: CostBehaviorDB }),
    costClass: text("cost_class", { enum: CostClassDB }),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("idx_account_cost_profiles_company").on(table.companyId)],
);

export type AccountCostProfile = typeof accountCostProfiles.$inferSelect;
