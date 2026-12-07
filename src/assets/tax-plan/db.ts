/**
 * Fixed Asset Tax Depreciation Profiles Database Schema
 *
 * Stores per-asset statutory tax depreciation configuration (country profile,
 * tax group, useful life years, method, tax cost basis in integer cents,
 * start year/month, and statutory interruption years).
 */

import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";

import { fixedAssets } from "../db";
import {
  TAX_COUNTRY_PROFILES,
  TAX_DEPRECIATION_GROUPS,
  TAX_DEPRECIATION_METHODS,
} from "./enum";

export const fixedAssetTaxProfiles = pgTable(
  "fixed_asset_tax_profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "restrict" }),
    countryProfile: text("country_profile", {
      enum: TAX_COUNTRY_PROFILES,
    }).notNull(),
    taxGroup: text("tax_group", { enum: TAX_DEPRECIATION_GROUPS }).notNull(),
    usefulLifeYears: integer("useful_life_years").notNull(),
    taxMethod: text("tax_method", { enum: TAX_DEPRECIATION_METHODS }).notNull(),
    taxCostBasisCents: integer("tax_cost_basis_cents").notNull(),
    taxStartYear: integer("tax_start_year").notNull(),
    taxStartMonth: integer("tax_start_month").notNull(),
    interruptedYears: jsonb("interrupted_years")
      .$type<number[]>()
      .notNull()
      .default([]),
    notes: text("notes"),
    updatedByUserId: uuid("updated_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_fixed_asset_tax_profiles_asset").on(table.assetId),
    index("idx_fixed_asset_tax_profiles_company").on(
      table.companyId,
      table.assetId,
    ),
    check(
      "ck_fixed_asset_tax_profiles_life_positive",
      sql`${table.usefulLifeYears} > 0 AND ${table.usefulLifeYears} <= 100`,
    ),
    check(
      "ck_fixed_asset_tax_profiles_basis_positive",
      sql`${table.taxCostBasisCents} > 0`,
    ),
    check(
      "ck_fixed_asset_tax_profiles_start_year",
      sql`${table.taxStartYear} BETWEEN 1900 AND 2999`,
    ),
    check(
      "ck_fixed_asset_tax_profiles_start_month",
      sql`${table.taxStartMonth} BETWEEN 1 AND 12`,
    ),
  ],
);

export type FixedAssetTaxProfile = typeof fixedAssetTaxProfiles.$inferSelect;
export type NewFixedAssetTaxProfile = typeof fixedAssetTaxProfiles.$inferInsert;
