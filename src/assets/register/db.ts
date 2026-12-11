/**
 * Fixed asset register operations: low-value policy, current department and
 * custodian, custody transfer history and dated physical counts.
 *
 * The asset itself stays in fixed_assets (one source per asset). Departments
 * and custodians reuse hr_departments and hr_employees.
 */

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
import { users } from "next-vibe/identity/user/db";

import { companies } from "@/companies/db";
import { hrDepartments, hrEmployees } from "@/hr/db";

import { fixedAssets } from "../db";
import {
  AssetCountResult,
  AssetCountResultDB,
  AssetCountStatus,
  AssetCountStatusDB,
  AssetTransferSourceDB,
} from "./enum";

/** Company accounting policy for low-value assets. One row per company. */
export const fixedAssetPolicies = pgTable(
  "fixed_asset_policies",
  {
    companyId: uuid("company_id")
      .primaryKey()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Assets costing at most this amount count as low-value. */
    lowValueThreshold: numeric("low_value_threshold", {
      precision: 14,
      scale: 4,
    }).notNull(),
    currency: text("currency").notNull(),
    revision: integer("revision").notNull().default(1),
    updatedByUserId: uuid("updated_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    check(
      "fixed_asset_policies_threshold_positive",
      sql`${row.lowValueThreshold} > 0`,
    ),
    check("fixed_asset_policies_currency", sql`${row.currency} ~ '^[A-Z]{3}$'`),
  ],
);

/** Current department and custodian of an asset. */
export const fixedAssetAssignments = pgTable(
  "fixed_asset_assignments",
  {
    assetId: uuid("asset_id")
      .primaryKey()
      .references(() => fixedAssets.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id").references(() => hrDepartments.id, {
      onDelete: "set null",
    }),
    custodianEmployeeId: uuid("custodian_employee_id").references(
      () => hrEmployees.id,
      { onDelete: "set null" },
    ),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    index("fixed_asset_assignments_company_department_idx").on(
      row.companyId,
      row.departmentId,
    ),
  ],
);

/** Append-only history of location, responsible person and department changes. */
export const fixedAssetTransfers = pgTable(
  "fixed_asset_transfers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => fixedAssets.id, { onDelete: "cascade" }),
    transferDate: date("transfer_date").notNull(),
    source: text("source", { enum: AssetTransferSourceDB }).notNull(),
    fromLocation: text("from_location").notNull(),
    toLocation: text("to_location").notNull(),
    fromResponsible: text("from_responsible").notNull(),
    toResponsible: text("to_responsible").notNull(),
    fromDepartmentId: uuid("from_department_id").references(
      () => hrDepartments.id,
      { onDelete: "set null" },
    ),
    toDepartmentId: uuid("to_department_id").references(
      () => hrDepartments.id,
      { onDelete: "set null" },
    ),
    fromEmployeeId: uuid("from_employee_id").references(() => hrEmployees.id, {
      onDelete: "set null",
    }),
    toEmployeeId: uuid("to_employee_id").references(() => hrEmployees.id, {
      onDelete: "set null",
    }),
    reason: text("reason").notNull(),
    countId: uuid("count_id"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    index("fixed_asset_transfers_company_asset_date_idx").on(
      row.companyId,
      row.assetId,
      row.transferDate,
    ),
    index("fixed_asset_transfers_company_date_idx").on(
      row.companyId,
      row.transferDate,
    ),
    check(
      "fixed_asset_transfers_reason",
      sql`length(btrim(${row.reason})) BETWEEN 1 AND 500`,
    ),
  ],
);

/** A dated physical count of the register (all assets or one location/department). */
export const fixedAssetCounts = pgTable(
  "fixed_asset_counts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    countNumber: text("count_number").notNull(),
    countDate: date("count_date").notNull(),
    scopeLocation: text("scope_location"),
    scopeDepartmentId: uuid("scope_department_id").references(
      () => hrDepartments.id,
      { onDelete: "set null" },
    ),
    status: text("status", { enum: AssetCountStatusDB })
      .notNull()
      .default(AssetCountStatus.OPEN),
    notes: text("notes"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedByUserId: uuid("approved_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at"),
    approvalNote: text("approval_note"),
    revision: integer("revision").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("fixed_asset_counts_company_number_unique").on(
      row.companyId,
      row.countNumber,
    ),
    index("fixed_asset_counts_company_date_idx").on(
      row.companyId,
      row.countDate,
    ),
    check(
      "fixed_asset_counts_approval",
      sql`(${row.status} = 'enums.countStatus.approved') = (${row.approvedAt} IS NOT NULL)`,
    ),
  ],
);

/** One expected asset (snapshot at count start) or one unregistered find. */
export const fixedAssetCountLines = pgTable(
  "fixed_asset_count_lines",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    countId: uuid("count_id")
      .notNull()
      .references(() => fixedAssetCounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** Null for an item found on site that is not in the register. */
    assetId: uuid("asset_id").references(() => fixedAssets.id, {
      onDelete: "cascade",
    }),
    inventoryNumber: text("inventory_number"),
    description: text("description").notNull(),
    expectedLocation: text("expected_location"),
    expectedResponsible: text("expected_responsible"),
    bookCost: numeric("book_cost", { precision: 14, scale: 4 }),
    currency: text("currency"),
    result: text("result", { enum: AssetCountResultDB })
      .notNull()
      .default(AssetCountResult.PENDING),
    observedLocation: text("observed_location"),
    note: text("note"),
    countedByUserId: uuid("counted_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    countedAt: timestamp("counted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    uniqueIndex("fixed_asset_count_lines_count_asset_unique").on(
      row.countId,
      row.assetId,
    ),
    index("fixed_asset_count_lines_count_idx").on(row.countId),
    check(
      "fixed_asset_count_lines_unregistered",
      sql`(${row.assetId} IS NULL) = (${row.result} = 'enums.countResult.unregistered')`,
    ),
    check(
      "fixed_asset_count_lines_moved",
      sql`${row.result} <> 'enums.countResult.moved' OR ${row.observedLocation} IS NOT NULL`,
    ),
  ],
);

export type FixedAssetCount = typeof fixedAssetCounts.$inferSelect;
export type FixedAssetCountLine = typeof fixedAssetCountLines.$inferSelect;
export type FixedAssetTransfer = typeof fixedAssetTransfers.$inferSelect;
