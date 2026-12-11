/**
 * Inventory Cost Lots & FIFO Allocations Database Schema
 *
 * Tables:
 * - inventory_cost_lots: Batch/lot and unique serial cost layers with optional bin & expiry
 * - inventory_fifo_allocations: Immutable FIFO consumption slices with per-company idempotency
 */

import { relations, sql } from "drizzle-orm";
import {
  check,
  customType,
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
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { companies } from "@/companies/db";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../bins/db";
import { warehouses } from "../db";
import { LOT_STATUSES, LOT_TRACKING_TYPES } from "./enum";

const numericNumber = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return "numeric(12, 4)";
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});

export const inventoryCostLots = pgTable(
  "inventory_cost_lots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => catalogProducts.id, { onDelete: "restrict" }),
    binId: uuid("bin_id").references(() => warehouseBins.id, {
      onDelete: "set null",
    }),
    trackingType: text("tracking_type", { enum: LOT_TRACKING_TYPES })
      .notNull()
      .default("BATCH_LOT"),
    lotNumber: text("lot_number").notNull(),
    serialNumber: text("serial_number"),
    receivedAt: timestamp("received_at").defaultNow().notNull(),
    expiresAt: date("expires_at"),
    initialQty: numericNumber("initial_qty").notNull(),
    remainingQty: numericNumber("remaining_qty").notNull(),
    unitCostCents: integer("unit_cost_cents").notNull(),
    currency: text("currency").notNull(),
    /**
     * Unit cost in the company currency at the receipt-date rate. Issues
     * leave Inventory at this historical cost (IAS 21), never at today's
     * rate. Null on lots received before it was stored.
     */
    functionalUnitCost: numeric("functional_unit_cost", {
      precision: 14,
      scale: 4,
    }),
    sourceReference: text("source_reference"),
    status: text("status", { enum: LOT_STATUSES }).notNull().default("OPEN"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_inventory_cost_lots_company_product_serial")
      .on(table.companyId, table.productId, table.serialNumber)
      .where(sql`${table.serialNumber} IS NOT NULL`),
    index("idx_inventory_cost_lots_fifo").on(
      table.companyId,
      table.warehouseId,
      table.productId,
      table.status,
      table.receivedAt,
      table.createdAt,
      table.id,
    ),
    index("idx_inventory_cost_lots_expiry").on(
      table.companyId,
      table.expiresAt,
    ),
    index("idx_inventory_cost_lots_bin").on(table.binId),
    check(
      "ck_inventory_cost_lots_initial_qty_pos",
      sql`${table.initialQty} > 0`,
    ),
    check(
      "ck_inventory_cost_lots_remaining_bounds",
      sql`${table.remainingQty} >= 0 AND ${table.remainingQty} <= ${table.initialQty}`,
    ),
    check(
      "ck_inventory_cost_lots_unit_cost_nonneg",
      sql`${table.unitCostCents} >= 0`,
    ),
    check(
      "ck_inventory_cost_lots_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
    check(
      "ck_inventory_cost_lots_serial_rule",
      sql`${table.trackingType} <> 'SERIAL' OR (${table.initialQty} = 1 AND ${table.serialNumber} IS NOT NULL AND length(btrim(${table.serialNumber})) > 0)`,
    ),
  ],
);

export const inventoryFifoAllocations = pgTable(
  "inventory_fifo_allocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    lotId: uuid("lot_id")
      .notNull()
      .references(() => inventoryCostLots.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => catalogProducts.id, { onDelete: "restrict" }),
    movementReference: text("movement_reference").notNull(),
    issuedAt: timestamp("issued_at").defaultNow().notNull(),
    quantityIssued: numericNumber("quantity_issued").notNull(),
    unitCostCents: integer("unit_cost_cents").notNull(),
    totalCostCents: integer("total_cost_cents").notNull(),
    currency: text("currency").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_inventory_fifo_alloc_company_idem_lot").on(
      table.companyId,
      table.idempotencyKey,
      table.lotId,
    ),
    index("idx_inventory_fifo_alloc_company_product").on(
      table.companyId,
      table.productId,
      table.issuedAt,
    ),
    index("idx_inventory_fifo_alloc_lot").on(table.lotId),
    check("ck_inventory_fifo_alloc_qty_pos", sql`${table.quantityIssued} > 0`),
    check(
      "ck_inventory_fifo_alloc_unit_cost_nonneg",
      sql`${table.unitCostCents} >= 0`,
    ),
    check(
      "ck_inventory_fifo_alloc_total_cost_nonneg",
      sql`${table.totalCostCents} >= 0`,
    ),
    check(
      "ck_inventory_fifo_alloc_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const inventoryCostLotsRelations = relations(
  inventoryCostLots,
  ({ one, many }) => ({
    company: one(companies, {
      fields: [inventoryCostLots.companyId],
      references: [companies.id],
    }),
    warehouse: one(warehouses, {
      fields: [inventoryCostLots.warehouseId],
      references: [warehouses.id],
    }),
    product: one(catalogProducts, {
      fields: [inventoryCostLots.productId],
      references: [catalogProducts.id],
    }),
    bin: one(warehouseBins, {
      fields: [inventoryCostLots.binId],
      references: [warehouseBins.id],
    }),
    createdByUser: one(users, {
      fields: [inventoryCostLots.createdByUserId],
      references: [users.id],
    }),
    allocations: many(inventoryFifoAllocations),
  }),
);

export const inventoryFifoAllocationsRelations = relations(
  inventoryFifoAllocations,
  ({ one }) => ({
    company: one(companies, {
      fields: [inventoryFifoAllocations.companyId],
      references: [companies.id],
    }),
    lot: one(inventoryCostLots, {
      fields: [inventoryFifoAllocations.lotId],
      references: [inventoryCostLots.id],
    }),
    warehouse: one(warehouses, {
      fields: [inventoryFifoAllocations.warehouseId],
      references: [warehouses.id],
    }),
    product: one(catalogProducts, {
      fields: [inventoryFifoAllocations.productId],
      references: [catalogProducts.id],
    }),
    createdByUser: one(users, {
      fields: [inventoryFifoAllocations.createdByUserId],
      references: [users.id],
    }),
  }),
);

export const selectInventoryCostLotSchema =
  createSelectSchema(inventoryCostLots);
export const insertInventoryCostLotSchema =
  createInsertSchema(inventoryCostLots);

export const selectInventoryFifoAllocationSchema = createSelectSchema(
  inventoryFifoAllocations,
);
export const insertInventoryFifoAllocationSchema = createInsertSchema(
  inventoryFifoAllocations,
);

export type InventoryCostLot = z.infer<typeof selectInventoryCostLotSchema>;
export type NewInventoryCostLot = z.infer<typeof insertInventoryCostLotSchema>;
export type InventoryFifoAllocation = z.infer<
  typeof selectInventoryFifoAllocationSchema
>;
export type NewInventoryFifoAllocation = z.infer<
  typeof insertInventoryFifoAllocationSchema
>;
