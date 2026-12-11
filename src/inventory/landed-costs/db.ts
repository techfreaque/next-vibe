/**
 * Landed costs: freight, duty and other purchase costs added onto received
 * stock lots after the goods arrived.
 *
 * One row per allocation (usually one freight or customs bill), one line per
 * lot it was spread over. The lot's unit cost (inventory_cost_lots) and the
 * moving-average cost of its stock level go up by the share still on hand;
 * the share of units already issued goes to cost of goods sold. The journal
 * entry (Dr Inventory, Dr COGS / Cr the account the bill was booked to) is
 * linked here; nothing else stores the allocation.
 */

import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "next-vibe/identity/user/db";

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { paymentBills } from "@/payment/db";
import { catalogProducts } from "@/products/db";

import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";
import { LandedCostMethodDB } from "./enum";

export const inventoryLandedCosts = pgTable(
  "inventory_landed_costs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    /** The freight / customs bill this cost comes from, when booked as one. */
    billId: uuid("bill_id").references(() => paymentBills.id, {
      onDelete: "set null",
    }),
    reference: text("reference").notNull(),
    method: text("method", { enum: LandedCostMethodDB }).notNull(),
    allocationDate: date("allocation_date", { mode: "string" }).notNull(),
    /** Company currency. */
    currency: text("currency").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    inventoryAmount: numeric("inventory_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    cogsAmount: numeric("cogs_amount", { precision: 14, scale: 2 }).notNull(),
    counterAccountId: uuid("counter_account_id").references(
      () => accountNodes.id,
      { onDelete: "set null" },
    ),
    journalEntryId: uuid("journal_entry_id").references(
      () => journalEntries.id,
      { onDelete: "set null" },
    ),
    /** Why no journal entry was posted (no accounts or no periods kept). */
    skipReason: text("skip_reason"),
    note: text("note"),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    index("idx_inventory_landed_costs_company").on(
      row.companyId,
      row.allocationDate,
    ),
    index("idx_inventory_landed_costs_bill").on(row.billId),
    check("ck_inventory_landed_costs_amount", sql`${row.amount} > 0`),
    check(
      "ck_inventory_landed_costs_split",
      sql`${row.inventoryAmount} >= 0 AND ${row.cogsAmount} >= 0 AND ${row.inventoryAmount} + ${row.cogsAmount} = ${row.amount}`,
    ),
  ],
);

export const inventoryLandedCostLines = pgTable(
  "inventory_landed_cost_lines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    landedCostId: uuid("landed_cost_id")
      .notNull()
      .references(() => inventoryLandedCosts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    lotId: uuid("lot_id")
      .notNull()
      .references(() => inventoryCostLots.id, { onDelete: "restrict" }),
    warehouseId: uuid("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => catalogProducts.id, { onDelete: "restrict" }),
    /** Value, quantity or weight the share was computed from. */
    basis: numeric("basis", { precision: 18, scale: 4 }).notNull(),
    receivedQty: numeric("received_qty", { precision: 12, scale: 4 }).notNull(),
    onHandQty: numeric("on_hand_qty", { precision: 12, scale: 4 }).notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    inventoryAmount: numeric("inventory_amount", {
      precision: 14,
      scale: 2,
    }).notNull(),
    cogsAmount: numeric("cogs_amount", { precision: 14, scale: 2 }).notNull(),
    unitCostBefore: numeric("unit_cost_before", { precision: 14, scale: 4 }),
    unitCostAfter: numeric("unit_cost_after", { precision: 14, scale: 4 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (row) => [
    index("idx_inventory_landed_cost_lines_cost").on(row.landedCostId),
    index("idx_inventory_landed_cost_lines_lot").on(row.lotId),
    check("ck_inventory_landed_cost_lines_amount", sql`${row.amount} >= 0`),
  ],
);

export type InventoryLandedCost = typeof inventoryLandedCosts.$inferSelect;
export type InventoryLandedCostLine =
  typeof inventoryLandedCostLines.$inferSelect;
