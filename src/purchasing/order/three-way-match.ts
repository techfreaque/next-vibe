/**
 * Three-way match: purchase order, goods receipts and supplier bills.
 *
 * Receipts book Dr Inventory / Cr GRNI at the PO unit price in functional
 * currency. Approving a bill linked to PO lines clears GRNI at that receipt
 * cost and books the difference between bill price and receipt cost by the
 * Odoo average-cost rule:
 * - the share of the billed quantity still on hand goes to Inventory and
 *   raises (or lowers) the moving-average unit cost of that stock,
 * - the share already sold or issued goes to cost of goods sold.
 *
 * Quantity check: billed quantity <= received quantity minus what approved
 * bills already billed. Price check: a bill unit price more than
 * PRICE_DIFFERENCE_TOLERANCE away from the PO unit price needs an explicit
 * acceptance.
 */

import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import { stockLevels, warehouses } from "@/inventory/db";
import { roundMoney } from "@/inventory/stock/valuation-posting";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import {
  purchaseOrderLines,
  purchaseOrders,
  purchaseReceiptLines,
  purchaseReceipts,
} from "../db";
import { PurchaseOrderStatus } from "../enum";

type MatchTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Relative deviation between bill and PO unit price that passes without an
 * explicit acceptance. No company setting exists yet.
 */
export const PRICE_DIFFERENCE_TOLERANCE = 0.02;

const QTY = 10_000;
const toUnits = (value: number): number => Math.round(value * QTY);

/** One entry per PO line in `payment_bills.metadata.grniCleared`. */
const grniClearedSchema = z.array(
  z.object({
    poLineId: z.uuid(),
    quantity: z.number(),
    amount: z.number(),
    /**
     * Billed units whose price difference went to Inventory. Later bills of
     * the same PO line revalue only the on-hand units not counted here.
     */
    inventoryQuantity: z.number().optional(),
  }),
);

export type GrniCleared = z.infer<typeof grniClearedSchema>;

export function readGrniCleared(
  metadata: (typeof paymentBills.$inferSelect)["metadata"],
): GrniCleared {
  const parsed = z
    .object({ grniCleared: grniClearedSchema })
    .safeParse(metadata);
  return parsed.success ? parsed.data.grniCleared : [];
}

export interface BilledTotals {
  quantity: number;
  net: number;
  tax: number;
}

/**
 * Quantities and amounts already billed per PO line. `approvedOnly` counts
 * only bills that reached the ledger (APPROVED or PAID).
 */
export async function billedByPoLine(
  tx: MatchTransaction,
  opts: {
    companyId: string;
    poLineIds: string[];
    excludeBillId?: string;
    approvedOnly?: boolean;
  },
): Promise<Map<string, BilledTotals>> {
  const result = new Map<string, BilledTotals>();
  if (opts.poLineIds.length === 0) {
    return result;
  }
  const rows = await tx
    .select({
      poLineId: paymentBillLines.purchaseOrderLineId,
      quantity: sql<string>`coalesce(sum(${paymentBillLines.quantity}), 0)`,
      net: sql<string>`coalesce(sum(${paymentBillLines.lineTotal} - ${paymentBillLines.taxAmount}), 0)`,
      tax: sql<string>`coalesce(sum(${paymentBillLines.taxAmount}), 0)`,
    })
    .from(paymentBillLines)
    .innerJoin(paymentBills, eq(paymentBills.id, paymentBillLines.billId))
    .where(
      and(
        eq(paymentBills.companyId, opts.companyId),
        inArray(paymentBillLines.purchaseOrderLineId, opts.poLineIds),
        // A voided bill never billed anything.
        ne(paymentBills.status, BillStatus.VOIDED),
        opts.excludeBillId
          ? ne(paymentBills.id, opts.excludeBillId)
          : undefined,
        opts.approvedOnly
          ? inArray(paymentBills.status, [BillStatus.APPROVED, BillStatus.PAID])
          : undefined,
      ),
    )
    .groupBy(paymentBillLines.purchaseOrderLineId);
  for (const row of rows) {
    if (row.poLineId) {
      result.set(row.poLineId, {
        quantity: Number(row.quantity),
        net: Number(row.net),
        tax: Number(row.tax),
      });
    }
  }
  return result;
}

interface ReceiptValuation {
  quantity: number;
  value: number;
}

/** Valued (booked) receipt quantity and value per PO line. */
async function valuedReceiptsByPoLine(
  tx: MatchTransaction,
  poLineIds: string[],
): Promise<Map<string, ReceiptValuation>> {
  const result = new Map<string, ReceiptValuation>();
  if (poLineIds.length === 0) {
    return result;
  }
  const rows = await tx
    .select({
      poLineId: purchaseReceiptLines.poLineId,
      quantity: purchaseReceiptLines.quantityReceived,
      unitCost: purchaseReceiptLines.unitCost,
    })
    .from(purchaseReceiptLines)
    .innerJoin(
      purchaseReceipts,
      eq(purchaseReceipts.id, purchaseReceiptLines.receiptId),
    )
    .where(
      and(
        inArray(purchaseReceiptLines.poLineId, poLineIds),
        sql`${purchaseReceipts.journalEntryId} is not null`,
        sql`${purchaseReceiptLines.unitCost} is not null`,
      ),
    );
  for (const row of rows) {
    if (row.unitCost === null) {
      continue;
    }
    const entry = result.get(row.poLineId) ?? { quantity: 0, value: 0 };
    entry.quantity = (toUnits(entry.quantity) + toUnits(row.quantity)) / QTY;
    entry.value = roundMoney(
      entry.value + roundMoney(row.quantity * row.unitCost),
    );
    result.set(row.poLineId, entry);
  }
  return result;
}

interface ClearedTotals {
  quantity: number;
  amount: number;
  inventoryQuantity: number;
}

/** GRNI quantity and value already cleared per PO line by approved bills. */
async function clearedByPoLine(
  tx: MatchTransaction,
  companyId: string,
  poIds: string[],
  excludeBillId: string,
): Promise<Map<string, ClearedTotals>> {
  const result = new Map<string, ClearedTotals>();
  if (poIds.length === 0) {
    return result;
  }
  const bills = await tx
    .select({ metadata: paymentBills.metadata })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.purchaseOrderId, poIds),
        ne(paymentBills.id, excludeBillId),
        inArray(paymentBills.status, [BillStatus.APPROVED, BillStatus.PAID]),
      ),
    );
  for (const bill of bills) {
    for (const entry of readGrniCleared(bill.metadata)) {
      const prior = result.get(entry.poLineId) ?? {
        quantity: 0,
        amount: 0,
        inventoryQuantity: 0,
      };
      result.set(entry.poLineId, {
        quantity: (toUnits(prior.quantity) + toUnits(entry.quantity)) / QTY,
        amount: roundMoney(prior.amount + entry.amount),
        inventoryQuantity:
          (toUnits(prior.inventoryQuantity) +
            toUnits(entry.inventoryQuantity ?? 0)) /
          QTY,
      });
    }
  }
  return result;
}

export interface MatchBillLine {
  id: string;
  description: string;
  purchaseOrderLineId: string | null;
  quantity: number;
  unitPrice: number;
}

export interface MatchedLine {
  billLineId: string;
  poLineId: string;
  /** Billed quantity that clears GRNI (valued receipts not yet billed). */
  grniQuantity: number;
  /** Share of the bill line that clears GRNI, 0..1. */
  grniShare: number;
  /** GRNI amount to debit, functional currency. */
  grniAmount: number;
  /** Fraction of the price difference that goes to Inventory, 0..1. */
  inventoryShare: number;
  /** Billed units whose price difference goes to Inventory. */
  inventoryQuantity: number;
  /** Stock levels whose average cost absorbs the inventory share. */
  stock: Array<{ warehouseId: string; productId: string; onHand: number }>;
}

export type MatchIssue =
  | { kind: "foreignLine"; description: string }
  | { kind: "quantity"; description: string }
  | { kind: "price"; description: string };

/**
 * Check PO-linked bill lines and compute what each clears from GRNI.
 * Locks the PO lines and the stock levels it may revalue.
 */
export async function matchBillLines(
  tx: MatchTransaction,
  opts: {
    companyId: string;
    billId: string;
    currency: string;
    lines: MatchBillLine[];
    acceptPriceDifference: boolean;
  },
): Promise<{ issue: MatchIssue } | { matched: MatchedLine[] }> {
  const linked = opts.lines.filter(
    (line): line is MatchBillLine & { purchaseOrderLineId: string } =>
      line.purchaseOrderLineId !== null,
  );
  if (linked.length === 0) {
    return { matched: [] };
  }
  const poLineIds = [
    ...new Set(linked.map((line) => line.purchaseOrderLineId)),
  ];
  const poLines = await tx
    .select({
      id: purchaseOrderLines.id,
      poId: purchaseOrderLines.poId,
      productId: purchaseOrderLines.productId,
      unitPrice: purchaseOrderLines.unitPrice,
      quantityReceived: purchaseOrderLines.quantityReceived,
      currency: purchaseOrders.currency,
    })
    .from(purchaseOrderLines)
    .innerJoin(purchaseOrders, eq(purchaseOrders.id, purchaseOrderLines.poId))
    .where(
      and(
        inArray(purchaseOrderLines.id, poLineIds),
        eq(purchaseOrders.companyId, opts.companyId),
      ),
    )
    .orderBy(purchaseOrderLines.id)
    .for("update", { of: purchaseOrderLines });
  const poLineById = new Map(poLines.map((line) => [line.id, line]));

  const billedOthers = await billedByPoLine(tx, {
    companyId: opts.companyId,
    poLineIds,
    excludeBillId: opts.billId,
    approvedOnly: true,
  });
  const valued = await valuedReceiptsByPoLine(tx, poLineIds);
  const cleared = await clearedByPoLine(
    tx,
    opts.companyId,
    [...new Set(poLines.map((line) => line.poId))],
    opts.billId,
  );

  // Quantities this bill bills per PO line (a PO line may appear twice).
  const thisBill = new Map<string, number>();
  for (const line of linked) {
    const poLine = poLineById.get(line.purchaseOrderLineId);
    if (!poLine || poLine.currency !== opts.currency) {
      return { issue: { kind: "foreignLine", description: line.description } };
    }
    thisBill.set(
      poLine.id,
      (toUnits(thisBill.get(poLine.id) ?? 0) + toUnits(line.quantity)) / QTY,
    );
  }
  for (const line of linked) {
    const poLine = poLineById.get(line.purchaseOrderLineId);
    if (!poLine) {
      continue;
    }
    const available =
      toUnits(poLine.quantityReceived) -
      toUnits(billedOthers.get(poLine.id)?.quantity ?? 0);
    if (toUnits(thisBill.get(poLine.id) ?? 0) > available) {
      return { issue: { kind: "quantity", description: line.description } };
    }
    const deviation =
      poLine.unitPrice > 0
        ? Math.abs(line.unitPrice - poLine.unitPrice) / poLine.unitPrice
        : line.unitPrice > 0
          ? Number.POSITIVE_INFINITY
          : 0;
    if (
      deviation > PRICE_DIFFERENCE_TOLERANCE + 1e-9 &&
      !opts.acceptPriceDifference
    ) {
      return { issue: { kind: "price", description: line.description } };
    }
  }

  const matched: MatchedLine[] = [];
  // Running GRNI consumption per PO line inside this bill.
  const consumed = new Map<string, ClearedTotals>();
  for (const line of linked) {
    const poLine = poLineById.get(line.purchaseOrderLineId);
    const receipts = poLine ? valued.get(poLine.id) : undefined;
    if (!poLine || !poLine.productId || !receipts || receipts.quantity <= 0) {
      continue;
    }
    const before = cleared.get(poLine.id) ?? {
      quantity: 0,
      amount: 0,
      inventoryQuantity: 0,
    };
    const running = consumed.get(poLine.id) ?? {
      quantity: 0,
      amount: 0,
      inventoryQuantity: 0,
    };
    const clearedUnits = toUnits(before.quantity) + toUnits(running.quantity);
    const openUnits = Math.max(0, toUnits(receipts.quantity) - clearedUnits);
    const grniUnits = Math.min(toUnits(line.quantity), openUnits);
    if (grniUnits <= 0) {
      continue;
    }
    const clearedAmount = roundMoney(before.amount + running.amount);
    const grniAmount =
      clearedUnits + grniUnits === toUnits(receipts.quantity)
        ? roundMoney(receipts.value - clearedAmount)
        : roundMoney(((grniUnits / QTY) * receipts.value) / receipts.quantity);

    // Stock of the product in every active warehouse of the company: units
    // moved to another warehouse after receipt are still on hand.
    const levels = await tx
      .select({
        warehouseId: stockLevels.warehouseId,
        onHand: stockLevels.quantityOnHand,
      })
      .from(stockLevels)
      .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
      .where(
        and(
          eq(stockLevels.productId, poLine.productId),
          eq(warehouses.companyId, opts.companyId),
          eq(warehouses.isActive, true),
        ),
      )
      .orderBy(stockLevels.warehouseId)
      .for("update", { of: stockLevels });
    const stock = levels
      .filter((level) => level.onHand > 0)
      .map((level) => ({
        warehouseId: level.warehouseId,
        productId: poLine.productId ?? "",
        onHand: level.onHand,
      }));
    const onHandUnits = stock.reduce(
      (sum, level) => sum + toUnits(level.onHand),
      0,
    );
    // On-hand units already revalued by earlier bills (and lines) of this
    // PO line take no second price difference.
    const revaluedUnits =
      toUnits(before.inventoryQuantity) + toUnits(running.inventoryQuantity);
    const inventoryUnits = Math.min(
      Math.max(0, onHandUnits - revaluedUnits),
      grniUnits,
    );
    consumed.set(poLine.id, {
      quantity: (toUnits(running.quantity) + grniUnits) / QTY,
      amount: roundMoney(running.amount + grniAmount),
      inventoryQuantity:
        (toUnits(running.inventoryQuantity) + inventoryUnits) / QTY,
    });
    matched.push({
      billLineId: line.id,
      poLineId: poLine.id,
      grniQuantity: grniUnits / QTY,
      grniShare: line.quantity > 0 ? grniUnits / toUnits(line.quantity) : 0,
      grniAmount,
      inventoryShare: inventoryUnits / grniUnits,
      inventoryQuantity: inventoryUnits / QTY,
      stock,
    });
  }
  return { matched };
}

/** Current value (on hand x moving-average unit cost) of each stock level. */
async function levelValues(
  tx: MatchTransaction,
  stock: MatchedLine["stock"],
): Promise<number[]> {
  const values: number[] = [];
  for (const level of stock) {
    const [row] = await tx
      .select({
        onHand: stockLevels.quantityOnHand,
        unitCost: stockLevels.unitCost,
      })
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, level.warehouseId),
          eq(stockLevels.productId, level.productId),
        ),
      )
      .limit(1);
    values.push(
      row && row.onHand > 0
        ? Math.max(0, roundMoney(row.onHand * (row.unitCost ?? 0)))
        : 0,
    );
  }
  return values;
}

/**
 * Value of the matched stock levels: the most a downward price difference
 * may take out of Inventory. The rest belongs to cost of goods sold.
 */
export async function stockValue(
  tx: MatchTransaction,
  stock: MatchedLine["stock"],
): Promise<number> {
  return roundMoney(
    (await levelValues(tx, stock)).reduce((sum, value) => sum + value, 0),
  );
}

/**
 * Spread a price difference over the matched stock levels and move their
 * moving-average unit cost by the same value. An increase spreads by on-hand
 * quantity; a decrease spreads by level value, so a decrease of at most
 * `stockValue` (the caller caps it) never takes a level below a zero cost.
 */
export async function revalueStock(
  tx: MatchTransaction,
  stock: MatchedLine["stock"],
  amount: number,
): Promise<void> {
  const totalUnits = stock.reduce(
    (sum, level) => sum + toUnits(level.onHand),
    0,
  );
  if (amount === 0 || totalUnits <= 0) {
    return;
  }
  const values = amount < 0 ? await levelValues(tx, stock) : [];
  const totalValue = values.reduce((sum, value) => sum + value, 0);
  const weights =
    amount < 0 && totalValue > 0
      ? values
      : stock.map((level) => toUnits(level.onHand));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let remaining = roundMoney(amount);
  for (const [index, level] of stock.entries()) {
    const part =
      index === stock.length - 1
        ? remaining
        : roundMoney((amount * (weights[index] ?? 0)) / totalWeight);
    remaining = roundMoney(remaining - part);
    await tx
      .update(stockLevels)
      .set({
        unitCost: sql`round(((${stockLevels.quantityOnHand} * coalesce(${stockLevels.unitCost}, 0)) + ${part}::numeric) / ${stockLevels.quantityOnHand}, 4)`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(stockLevels.warehouseId, level.warehouseId),
          eq(stockLevels.productId, level.productId),
          sql`${stockLevels.quantityOnHand} > 0`,
        ),
      );
  }
}

/**
 * Recompute `quantity_billed` per PO line from the bills linked to it and
 * move the PO to BILLED once every ordered quantity is billed. The PO keeps
 * pointing at the latest bill. Without `latestBillId` (a bill was voided) a
 * BILLED order that is no longer fully billed goes back to its receipt
 * status and points at its newest live bill.
 */
export async function refreshPurchaseOrderBilling(
  tx: MatchTransaction,
  opts: { companyId: string; poId: string; latestBillId?: string },
): Promise<{ fullyBilled: boolean }> {
  const [order] = await tx
    .select({ status: purchaseOrders.status, billId: purchaseOrders.billId })
    .from(purchaseOrders)
    .where(
      and(
        eq(purchaseOrders.id, opts.poId),
        eq(purchaseOrders.companyId, opts.companyId),
      ),
    )
    .for("update");
  if (!order) {
    return { fullyBilled: false };
  }
  const lines = await tx
    .select({
      id: purchaseOrderLines.id,
      quantity: purchaseOrderLines.quantity,
      quantityReceived: purchaseOrderLines.quantityReceived,
      quantityBilled: purchaseOrderLines.quantityBilled,
    })
    .from(purchaseOrderLines)
    .where(eq(purchaseOrderLines.poId, opts.poId))
    .orderBy(purchaseOrderLines.id)
    .for("update");
  const billed = await billedByPoLine(tx, {
    companyId: opts.companyId,
    poLineIds: lines.map((line) => line.id),
  });
  let fullyBilled = lines.length > 0;
  for (const line of lines) {
    const quantity = billed.get(line.id)?.quantity ?? 0;
    if (toUnits(quantity) < toUnits(line.quantity)) {
      fullyBilled = false;
    }
    if (toUnits(quantity) !== toUnits(line.quantityBilled)) {
      await tx
        .update(purchaseOrderLines)
        .set({ quantityBilled: quantity })
        .where(eq(purchaseOrderLines.id, line.id));
    }
  }
  const billedStatus =
    fullyBilled &&
    (order.status === PurchaseOrderStatus.PARTIALLY_RECEIVED ||
      order.status === PurchaseOrderStatus.RECEIVED);
  const receivedAll = lines.every(
    (line) => toUnits(line.quantityReceived) >= toUnits(line.quantity),
  );
  const status = billedStatus
    ? PurchaseOrderStatus.BILLED
    : order.status === PurchaseOrderStatus.BILLED && !fullyBilled
      ? receivedAll
        ? PurchaseOrderStatus.RECEIVED
        : PurchaseOrderStatus.PARTIALLY_RECEIVED
      : order.status;
  let billId = opts.latestBillId ?? order.billId;
  if (!opts.latestBillId) {
    const [latest] = await tx
      .select({ id: paymentBills.id })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, opts.companyId),
          eq(paymentBills.purchaseOrderId, opts.poId),
          ne(paymentBills.status, BillStatus.VOIDED),
        ),
      )
      .orderBy(sql`${paymentBills.createdAt} desc`)
      .limit(1);
    billId = latest?.id ?? null;
  }
  await tx
    .update(purchaseOrders)
    .set({ billId, status, updatedAt: new Date() })
    .where(eq(purchaseOrders.id, opts.poId));
  return { fullyBilled: billedStatus };
}
