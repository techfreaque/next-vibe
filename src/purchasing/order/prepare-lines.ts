import "server-only";

import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";

import { vendorPriceForLine } from "../vendor-price/line-price";
import { purchaseLineAmounts } from "./draft";

export interface PurchaseLineInput {
  productId?: string;
  description: string;
  quantity: number;
  /** Empty on a product line: the supplier's price for this quantity. */
  unitPrice?: number;
  taxRate?: number;
}

export interface PreparedPurchaseLine {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
}

/**
 * Prices and amounts of order lines, before anything is written. Names the
 * line that has no price or an amount out of range.
 */
export async function preparePurchaseLines(
  tx: DbTransaction,
  order: { companyId: string; vendorId: string; currency: string },
  lines: readonly PurchaseLineInput[],
): Promise<
  | { lines: PreparedPurchaseLine[] }
  | { refused: { description: string; reason: "price" | "amount" } }
> {
  const prepared: PreparedPurchaseLine[] = [];
  for (const line of lines) {
    const unitPrice =
      line.unitPrice ??
      (line.productId
        ? await vendorPriceForLine(tx, {
            companyId: order.companyId,
            vendorId: order.vendorId,
            productId: line.productId,
            currency: order.currency,
            quantity: line.quantity,
          })
        : undefined);
    if (unitPrice === undefined) {
      return { refused: { description: line.description, reason: "price" } };
    }
    const amounts = purchaseLineAmounts({ ...line, unitPrice });
    if (!amounts) {
      return { refused: { description: line.description, reason: "amount" } };
    }
    prepared.push({
      productId: line.productId ?? null,
      description: line.description,
      quantity: line.quantity,
      unitPrice,
      taxRate: line.taxRate ?? 0,
      ...amounts,
    });
  }
  return { lines: prepared };
}
