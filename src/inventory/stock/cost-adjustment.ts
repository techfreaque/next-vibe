/**
 * Average-cost split of a cost change on goods already received.
 *
 * A later change to the cost of received units (a supplier price credit, and
 * later a return at a different price) belongs partly to the units still on
 * hand and partly to the units already sold or issued. Under moving average
 * cost the on-hand share revalues Inventory and the average unit cost of the
 * stock levels; the rest goes to cost of goods sold.
 *
 * The share is on hand / received at the time of the change, capped at 1,
 * over the warehouses the goods were received into. The caller books the
 * amounts and applies the inventory part to the returned stock levels
 * (`revalueStock` in purchasing/order/three-way-match.ts).
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

import { stockLevels } from "../db";
import { roundMoney } from "./valuation-posting";

const QTY = 10_000;
const toUnits = (value: number): number => Math.round(value * QTY);

export interface OnHandLevel {
  warehouseId: string;
  productId: string;
  onHand: number;
}

export interface CostAdjustmentSplit {
  /** Fraction of the change that stays in Inventory, 0..1. */
  inventoryShare: number;
  /** Stock levels with quantity on hand, locked for update. */
  stock: OnHandLevel[];
}

/** Lock the product's stock levels and compute the on-hand share. */
export async function splitCostAdjustment(
  tx: LedgerTransaction,
  opts: {
    productId: string;
    warehouseIds: readonly string[];
    /** Quantity the changed cost applies to (the received quantity). */
    basisQuantity: number;
  },
): Promise<CostAdjustmentSplit> {
  const warehouseIds = [...new Set(opts.warehouseIds)].toSorted();
  const basisUnits = toUnits(opts.basisQuantity);
  if (warehouseIds.length === 0 || basisUnits <= 0) {
    return { inventoryShare: 0, stock: [] };
  }
  const levels = await tx
    .select({
      warehouseId: stockLevels.warehouseId,
      onHand: stockLevels.quantityOnHand,
    })
    .from(stockLevels)
    .where(
      and(
        eq(stockLevels.productId, opts.productId),
        inArray(stockLevels.warehouseId, warehouseIds),
      ),
    )
    .orderBy(stockLevels.warehouseId)
    .for("update");
  const stock = levels
    .filter((level) => level.onHand > 0)
    .map((level) => ({
      warehouseId: level.warehouseId,
      productId: opts.productId,
      onHand: level.onHand,
    }));
  const onHandUnits = stock.reduce(
    (sum, level) => sum + toUnits(level.onHand),
    0,
  );
  return {
    inventoryShare: Math.min(onHandUnits, basisUnits) / basisUnits,
    stock,
  };
}

/** Split an amount (functional currency) into Inventory and COGS parts. */
export function splitAmount(
  amount: number,
  inventoryShare: number,
): { inventory: number; cogs: number } {
  const inventory = roundMoney(amount * inventoryShare);
  return { inventory, cogs: roundMoney(amount - inventory) };
}
