import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "@/companies/db";

import { AssetStatus, AssetStatusDB, BOOK_POLICY } from "./enum";

export const fixedAssets = pgTable(
  "fixed_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    inventoryNumber: text("inventory_number").notNull(),
    name: text("name").notNull(),
    acquisitionCost: numeric("acquisition_cost", {
      precision: 14,
      scale: 4,
    }).notNull(),
    currency: text("currency").notNull(),
    acquiredOn: date("acquired_on").notNull(),
    location: text("location").notNull(),
    responsiblePerson: text("responsible_person").notNull(),
    status: text("status", { enum: AssetStatusDB })
      .notNull()
      .default(AssetStatus.ACQUIRED),
    commissionedOn: date("commissioned_on"),
    depreciationStartOn: date("depreciation_start_on"),
    usefulLifeMonths: integer("useful_life_months"),
    residualValue: numeric("residual_value", { precision: 14, scale: 4 }),
    fiscalStartMonth: integer("fiscal_start_month"),
    bookPolicy: text("book_policy", { enum: [BOOK_POLICY] }),
    retiredOn: date("retired_on"),
    retirementReason: text("retirement_reason"),
    revision: integer("revision").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (asset) => [
    uniqueIndex("fixed_assets_company_inventory_unique").on(
      asset.companyId,
      sql`lower(${asset.inventoryNumber})`,
    ),
    index("fixed_assets_company_acquired_idx").on(
      asset.companyId,
      asset.acquiredOn,
      asset.id,
    ),
    check("fixed_assets_cost_positive", sql`${asset.acquisitionCost} > 0`),
    check("fixed_assets_revision_positive", sql`${asset.revision} > 0`),
    check(
      "fixed_assets_book_lifecycle",
      sql`(
        ${asset.status} = 'status.acquired'
        AND ${asset.commissionedOn} IS NULL
        AND ${asset.depreciationStartOn} IS NULL
        AND ${asset.usefulLifeMonths} IS NULL
        AND ${asset.residualValue} IS NULL
        AND ${asset.fiscalStartMonth} IS NULL
        AND ${asset.bookPolicy} IS NULL
      ) OR (
        ${asset.status} IN ('status.commissioned', 'status.retired')
        AND ${asset.commissionedOn} IS NOT NULL
        AND ${asset.commissionedOn} >= ${asset.acquiredOn}
        AND ${asset.depreciationStartOn} IS NOT NULL
        AND ${asset.depreciationStartOn} >= ${asset.commissionedOn}
        AND ${asset.usefulLifeMonths} IS NOT NULL
        AND ${asset.usefulLifeMonths} BETWEEN 1 AND 1200
        AND ${asset.residualValue} IS NOT NULL
        AND ${asset.residualValue} BETWEEN 0 AND ${asset.acquisitionCost}
        AND ${asset.fiscalStartMonth} IS NOT NULL
        AND ${asset.fiscalStartMonth} BETWEEN 1 AND 12
        AND ${asset.bookPolicy} IS NOT NULL
        AND ${asset.bookPolicy} = 'daily-straight-line-v1'
      )`,
    ),
    check(
      "fixed_assets_retirement_lifecycle",
      sql`(
        ${asset.status} = 'status.retired'
        AND ${asset.retiredOn} IS NOT NULL
        AND ${asset.retiredOn} >= ${asset.commissionedOn}
        AND ${asset.retirementReason} IS NOT NULL
        AND length(trim(${asset.retirementReason})) > 0
      ) OR (
        ${asset.status} <> 'status.retired'
        AND ${asset.retiredOn} IS NULL
        AND ${asset.retirementReason} IS NULL
      )`,
    ),
  ],
);

export type FixedAsset = typeof fixedAssets.$inferSelect;
