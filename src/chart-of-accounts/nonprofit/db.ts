/**
 * Non-profit settings per company: whether the company keeps non-profit
 * books, and which accounting dimension marks each activity sphere of its
 * country profile. Lines without such a dimension belong to the profile's
 * first sphere (the main, non-commercial activity).
 */

import {
  boolean,
  jsonb,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import type { NonprofitSphereType } from "./enum";

export const nonprofitSettings = pgTable("nonprofit_settings", {
  companyId: uuid("company_id")
    .primaryKey()
    .references(() => companies.id, { onDelete: "cascade" }),
  isNonprofit: boolean("is_nonprofit").notNull().default(true),
  /** Sphere -> accounting dimension id (same company). */
  sphereDimensions: jsonb("sphere_dimensions")
    .$type<Partial<Record<NonprofitSphereType, string>>>()
    .notNull()
    .default({}),
  updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type NonprofitSettings = typeof nonprofitSettings.$inferSelect;
