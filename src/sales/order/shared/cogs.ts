/**
 * What goods cost when they leave with a delivery or come back with a return,
 * and the journal entry for it.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { JournalSourceType } from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { stockMovements } from "@/inventory/db";
import {
  buildPosCogsLines,
  hasCogsAndInventoryAccounts,
} from "@/pos/order/shared/stock";

import { salesDeliveries } from "../../db";
import type { SalesTransaction } from "./orders";

/** Source type of the stock movements a delivery or a return makes. */
export const SALES_DELIVERY_SOURCE = "SALES_DELIVERY";

/** Cost of delivery lines at the unit cost they moved with, in cents. */
export function cogsFromLines(
  lines: readonly { quantity: number; unitCost: number | null }[],
): number {
  const units = lines.reduce(
    (sum, line) =>
      sum + Math.round(line.quantity * (line.unitCost ?? 0) * 10_000),
    0,
  );
  return Math.round(units / 100) / 100;
}

/**
 * Book the cost of a delivery (Dr cost of goods, Cr inventory) or of a return
 * (the other way round) and link the entry to the note and its stock
 * movements. A company without a chart moves stock unbooked. `costDifference`
 * is what goods sold short really cost, see `applyStockMovement`.
 */
export async function postGoodsCost(
  tx: SalesTransaction,
  params: {
    companyId: string;
    currency: string;
    deliveryId: string;
    description: string;
    totalCogs: number;
    costDifference?: number;
    reverse?: boolean;
    userId: string;
    logger: EndpointLogger;
  },
): Promise<
  | { journalEntryId: string | null; error?: undefined }
  | { error: "errors.noCogsAccounts" | "errors.posting" }
> {
  const { companyId, currency, deliveryId, description } = params;
  const costDifference = params.costDifference ?? 0;
  const lines = [
    ...buildPosCogsLines({
      totalCogs: params.totalCogs,
      currency,
      description,
      reverse: params.reverse,
    }),
    ...buildPosCogsLines({
      totalCogs: Math.abs(costDifference),
      currency,
      description,
      reverse: costDifference < 0,
    }),
  ];
  if (!lines.length) {
    return { journalEntryId: null };
  }
  const [chart] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(eq(accountNodes.companyId, companyId))
    .limit(1);
  if (!chart) {
    return { journalEntryId: null };
  }
  if (!(await hasCogsAndInventoryAccounts(tx, companyId))) {
    return { error: "errors.noCogsAccounts" };
  }
  const journalEntryId = await postJournalEntry(
    {
      companyId,
      date: new Date(),
      description,
      sourceType: JournalSourceType.SALES_DELIVERY,
      sourceId: deliveryId,
      postedByUserId: params.userId,
      lines,
      logger: params.logger,
    },
    tx,
  );
  if (!journalEntryId) {
    return { error: "errors.posting" };
  }
  await tx
    .update(salesDeliveries)
    .set({ journalEntryId })
    .where(eq(salesDeliveries.id, deliveryId));
  await tx
    .update(stockMovements)
    .set({ journalEntryId })
    .where(
      and(
        eq(stockMovements.sourceId, deliveryId),
        eq(stockMovements.sourceType, SALES_DELIVERY_SOURCE),
      ),
    );
  return { journalEntryId };
}
