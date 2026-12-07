/**
 * Inventory Stocktaking Sessions & Lines Database Schema
 *
 * Tables:
 * - inventory_stocktake_sessions: As-of count sessions (STK-YYYY-NNNN) with GL variance entry link
 * - inventory_stocktake_lines: Snapshot system vs counted quantities and integer-cent variances
 */

import { relations, sql } from "drizzle-orm";
import {
  check,
  customType,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "next-vibe/identity/user/db";
import type { z } from "zod";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../bins/db";
import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";
import { STOCKTAKE_STATUSES } from "./enum";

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

export const inventoryStocktakeSessions = pgTable(
  "inventory_stocktake_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    sessionNumber: text("session_number").notNull(),
    asOfDate: date("as_of_date").notNull(),
    currency: text("currency").notNull(),
    status: text("status", { enum: STOCKTAKE_STATUSES })
      .notNull()
      .default("DRAFT"),
    inventoryAssetAccountId: uuid("inventory_asset_account_id").references(
      () => accountNodes.id,
      { onDelete: "restrict" },
    ),
    varianceAccountId: uuid("variance_account_id").references(
      () => accountNodes.id,
      { onDelete: "restrict" },
    ),
    varianceJournalEntryId: uuid("variance_journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "restrict" },
    ),
    notes: text("notes"),
    idempotencyKey: text("idempotency_key"),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    postedByUserId: uuid("posted_by_user_id").references(() => users.id, {
      onDelete: "restrict",
    }),
    postedAt: timestamp("posted_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uq_stocktake_sessions_company_number").on(
      table.companyId,
      table.sessionNumber,
    ),
    uniqueIndex("uq_stocktake_sessions_company_idempotency")
      .on(table.companyId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    index("idx_stocktake_sessions_company_date").on(
      table.companyId,
      table.asOfDate,
    ),
    index("idx_stocktake_sessions_warehouse").on(table.warehouseId),
    check(
      "ck_stocktake_sessions_currency",
      sql`${table.currency} ~ '^[A-Z]{3}$'`,
    ),
  ],
);

export const inventoryStocktakeLines = pgTable(
  "inventory_stocktake_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => inventoryStocktakeSessions.id, {
        onDelete: "cascade",
      }),
    productId: uuid("product_id")
      .notNull()
      .references(() => catalogProducts.id, { onDelete: "restrict" }),
    binId: uuid("bin_id").references(() => warehouseBins.id, {
      onDelete: "set null",
    }),
    lotId: uuid("lot_id").references(() => inventoryCostLots.id, {
      onDelete: "set null",
    }),
    systemQty: numericNumber("system_qty").notNull(),
    countedQty: numericNumber("counted_qty").notNull(),
    varianceQty: numericNumber("variance_qty").notNull(),
    unitCostCents: integer("unit_cost_cents").notNull(),
    varianceValueCents: integer("variance_value_cents").notNull(),
    reason: text("reason"),
  },
  (table) => [
    index("idx_stocktake_lines_session").on(table.sessionId),
    index("idx_stocktake_lines_product").on(table.productId),
    check("ck_stocktake_lines_counted_nonneg", sql`${table.countedQty} >= 0`),
    check(
      "ck_stocktake_lines_unit_cost_nonneg",
      sql`${table.unitCostCents} >= 0`,
    ),
  ],
);

export const inventoryStocktakeSessionsRelations = relations(
  inventoryStocktakeSessions,
  ({ one, many }) => ({
    company: one(companies, {
      fields: [inventoryStocktakeSessions.companyId],
      references: [companies.id],
    }),
    warehouse: one(warehouses, {
      fields: [inventoryStocktakeSessions.warehouseId],
      references: [warehouses.id],
    }),
    inventoryAssetAccount: one(accountNodes, {
      fields: [inventoryStocktakeSessions.inventoryAssetAccountId],
      references: [accountNodes.id],
      relationName: "stocktakeAssetAccount",
    }),
    varianceAccount: one(accountNodes, {
      fields: [inventoryStocktakeSessions.varianceAccountId],
      references: [accountNodes.id],
      relationName: "stocktakeVarianceAccount",
    }),
    varianceJournalEntry: one(journalEntries, {
      fields: [inventoryStocktakeSessions.varianceJournalEntryId],
      references: [journalEntries.id],
    }),
    createdByUser: one(users, {
      fields: [inventoryStocktakeSessions.createdByUserId],
      references: [users.id],
      relationName: "stocktakeCreator",
    }),
    postedByUser: one(users, {
      fields: [inventoryStocktakeSessions.postedByUserId],
      references: [users.id],
      relationName: "stocktakePoster",
    }),
    lines: many(inventoryStocktakeLines),
  }),
);

export const inventoryStocktakeLinesRelations = relations(
  inventoryStocktakeLines,
  ({ one }) => ({
    session: one(inventoryStocktakeSessions, {
      fields: [inventoryStocktakeLines.sessionId],
      references: [inventoryStocktakeSessions.id],
    }),
    product: one(catalogProducts, {
      fields: [inventoryStocktakeLines.productId],
      references: [catalogProducts.id],
    }),
    bin: one(warehouseBins, {
      fields: [inventoryStocktakeLines.binId],
      references: [warehouseBins.id],
    }),
    lot: one(inventoryCostLots, {
      fields: [inventoryStocktakeLines.lotId],
      references: [inventoryCostLots.id],
    }),
  }),
);

export const selectInventoryStocktakeSessionSchema = createSelectSchema(
  inventoryStocktakeSessions,
);
export const insertInventoryStocktakeSessionSchema = createInsertSchema(
  inventoryStocktakeSessions,
);

export const selectInventoryStocktakeLineSchema = createSelectSchema(
  inventoryStocktakeLines,
);
export const insertInventoryStocktakeLineSchema = createInsertSchema(
  inventoryStocktakeLines,
);

export type InventoryStocktakeSession = z.infer<
  typeof selectInventoryStocktakeSessionSchema
>;
export type NewInventoryStocktakeSession = z.infer<
  typeof insertInventoryStocktakeSessionSchema
>;
export type InventoryStocktakeLine = z.infer<
  typeof selectInventoryStocktakeLineSchema
>;
export type NewInventoryStocktakeLine = z.infer<
  typeof insertInventoryStocktakeLineSchema
>;
