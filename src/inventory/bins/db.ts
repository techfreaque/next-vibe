/**
 * Warehouse Bins Database Schema
 *
 * Stores physical warehouse bin locations (zone, aisle, shelf, code)
 * scoped to a company and warehouse with unique (warehouseId, code).
 */

import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

import { companies } from "@/companies/db";

import { warehouses } from "../db";

export const warehouseBins = pgTable(
  "warehouse_bins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    zone: text("zone"),
    aisle: text("aisle"),
    shelf: text("shelf"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("uq_warehouse_bins_warehouse_code").on(
      table.warehouseId,
      table.code,
    ),
    index("idx_warehouse_bins_company").on(table.companyId),
    index("idx_warehouse_bins_warehouse").on(table.warehouseId),
    check(
      "ck_warehouse_bins_code_nonempty",
      sql`length(btrim(${table.code})) between 1 and 64`,
    ),
  ],
);

export const warehouseBinsRelations = relations(warehouseBins, ({ one }) => ({
  company: one(companies, {
    fields: [warehouseBins.companyId],
    references: [companies.id],
  }),
  warehouse: one(warehouses, {
    fields: [warehouseBins.warehouseId],
    references: [warehouses.id],
  }),
}));

export const selectWarehouseBinSchema = createSelectSchema(warehouseBins);
export const insertWarehouseBinSchema = createInsertSchema(warehouseBins);

export type WarehouseBin = z.infer<typeof selectWarehouseBinSchema>;
export type NewWarehouseBin = z.infer<typeof insertWarehouseBinSchema>;
