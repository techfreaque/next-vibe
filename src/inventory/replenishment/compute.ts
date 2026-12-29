/**
 * The replenishment proposal: every product/warehouse whose forecast
 * (on hand - reserved + on order) is below its minimum, with the quantity to
 * order and the vendor to order from.
 *
 * "On order" is computed from open purchase orders delivering to the
 * warehouse (draft, sent, confirmed, partly received; ordered minus
 * received), plus warehouse transfers in transit to it (dispatched, not yet
 * received). Drafts count, so creating draft orders from this report and
 * running it again proposes nothing twice. The `stock_levels.quantity_on_order`
 * column is not maintained by the purchase flow and is not used.
 */

import "server-only";

import { and, eq, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { companies } from "@/companies/db";
import { catalogProducts } from "@/products/db";
import { purchaseOrderLines, purchaseOrders } from "@/purchasing/db";
import { PURCHASE_ORDER_OPEN_STATUSES } from "@/purchasing/enum";
import {
  addDays,
  calendarDay,
  chooseReplenishmentPrice,
} from "@/purchasing/vendor-price/pick";
import { loadPriceCandidates } from "@/purchasing/vendor-price/shared";

import {
  stockLevels,
  warehouses,
  warehouseTransferItems,
  warehouseTransfers,
} from "../db";
import { TransferStatus } from "../enum";

type SelectClient = Pick<typeof db, "select">;

export interface ReplenishmentRow {
  id: string;
  warehouseId: string;
  warehouseName: string;
  productId: string;
  productName: string;
  sku: string | null;
  onHand: number;
  reserved: number;
  onOrder: number;
  projected: number;
  reorderPoint: number;
  reorderQuantity: number | null;
  suggestedQuantity: number;
  vendorId: string | null;
  vendorName: string | null;
  vendorPriceId: string | null;
  unitPrice: number | null;
  currency: string | null;
  leadTimeDays: number | null;
  expectedDate: string | null;
  noVendor: boolean;
}

export interface ReplenishmentFilters {
  warehouseId?: string;
  vendorId?: string;
  noVendor?: boolean;
  search?: string;
  stockLevelIds?: readonly string[];
}

/** Four-decimal quantity, the precision of the numeric columns. */
function quantity(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/** Compare the stock that can be sold, including deliveries, with its rule. */
export function reorderPosition(
  available: number,
  incoming: number,
  minimum: number,
): {
  projected: number;
  belowMinimum: boolean;
} {
  const projected = quantity(available + incoming);
  return { projected, belowMinimum: projected < minimum };
}

/** Open purchase order quantity per warehouse and product of a company. */
export async function openOrderQuantities(
  client: SelectClient,
  companyId: string,
): Promise<Map<string, number>> {
  const rows = await client
    .select({
      warehouseId: purchaseOrders.deliveryWarehouseId,
      productId: purchaseOrderLines.productId,
      open: sql<number>`coalesce(sum(greatest(${purchaseOrderLines.quantity} - ${purchaseOrderLines.quantityReceived}, 0)), 0)`.mapWith(
        Number,
      ),
    })
    .from(purchaseOrderLines)
    .innerJoin(purchaseOrders, eq(purchaseOrders.id, purchaseOrderLines.poId))
    .where(
      and(
        eq(purchaseOrders.companyId, companyId),
        inArray(purchaseOrders.status, [...PURCHASE_ORDER_OPEN_STATUSES]),
        isNotNull(purchaseOrders.deliveryWarehouseId),
        isNotNull(purchaseOrderLines.productId),
      ),
    )
    .groupBy(purchaseOrders.deliveryWarehouseId, purchaseOrderLines.productId);
  const onOrder = new Map(
    rows.map((row) => [`${row.warehouseId}:${row.productId}`, row.open]),
  );
  // Goods dispatched from another warehouse and not yet received are on
  // their way too: reordering them would double the stock.
  const inTransit = await client
    .select({
      warehouseId: warehouseTransfers.toWarehouseId,
      productId: warehouseTransferItems.productId,
      open: sql<number>`coalesce(sum(greatest(${warehouseTransferItems.quantityRequested} - ${warehouseTransferItems.quantityReceived}, 0)), 0)`.mapWith(
        Number,
      ),
    })
    .from(warehouseTransferItems)
    .innerJoin(
      warehouseTransfers,
      eq(warehouseTransfers.id, warehouseTransferItems.transferId),
    )
    .where(
      and(
        eq(warehouseTransfers.companyId, companyId),
        eq(warehouseTransfers.status, TransferStatus.IN_TRANSIT),
      ),
    )
    .groupBy(
      warehouseTransfers.toWarehouseId,
      warehouseTransferItems.productId,
    );
  for (const row of inTransit) {
    const key = `${row.warehouseId}:${row.productId}`;
    onOrder.set(key, quantity((onOrder.get(key) ?? 0) + row.open));
  }
  return onOrder;
}

export async function replenishmentRows(
  client: SelectClient,
  companyId: string,
  userId: string,
  filters: ReplenishmentFilters = {},
  today: string = calendarDay(new Date()),
): Promise<ReplenishmentRow[]> {
  const levels = await client
    .select({
      id: stockLevels.id,
      warehouseId: warehouses.id,
      warehouseName: warehouses.name,
      productId: stockLevels.productId,
      productName: catalogProducts.name,
      sku: catalogProducts.sku,
      onHand: stockLevels.quantityOnHand,
      reserved: stockLevels.quantityReserved,
      reorderPoint: stockLevels.reorderPoint,
      reorderQuantity: stockLevels.reorderQuantity,
    })
    .from(stockLevels)
    .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
    .innerJoin(
      catalogProducts,
      and(
        eq(catalogProducts.id, stockLevels.productId),
        or(
          eq(catalogProducts.companyId, companyId),
          and(
            isNull(catalogProducts.companyId),
            eq(catalogProducts.ownerUserId, userId),
          ),
        ),
      ),
    )
    .where(
      and(
        eq(warehouses.companyId, companyId),
        eq(warehouses.isActive, true),
        eq(catalogProducts.isActive, true),
        isNotNull(stockLevels.reorderPoint),
        filters.warehouseId
          ? eq(warehouses.id, filters.warehouseId)
          : undefined,
        filters.stockLevelIds
          ? inArray(stockLevels.id, [...filters.stockLevelIds])
          : undefined,
      ),
    );
  if (levels.length === 0) {
    return [];
  }
  const onOrderBy = await openOrderQuantities(client, companyId);
  const candidates = await loadPriceCandidates(client, companyId, [
    ...new Set(levels.map((level) => level.productId)),
  ]);
  // Vendor prices in other currencies are compared in the company currency.
  const [company] = await client
    .select({ currency: companies.currency })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  const companyCurrency = (company?.currency ?? "EUR").toUpperCase();
  const rates = new Map<string, number | null>();
  for (const currency of new Set(
    candidates.map((c) => c.currency.toUpperCase()),
  )) {
    rates.set(
      currency,
      currency === companyCurrency
        ? 1
        : ((
            await lookupExchangeRate(
              client,
              currency,
              companyCurrency,
              today,
              companyId,
            )
          )?.rate ?? null),
    );
  }
  const inCompanyCurrency = (candidate: {
    price: number;
    currency: string;
  }): number | null => {
    const rate = rates.get(candidate.currency.toUpperCase()) ?? null;
    return rate === null || !Number.isFinite(rate) || rate <= 0
      ? null
      : candidate.price * rate;
  };
  const term = filters.search?.trim().toLowerCase();
  const rows: ReplenishmentRow[] = [];
  for (const level of levels) {
    const reorderPoint = level.reorderPoint ?? 0;
    const onOrder = quantity(
      onOrderBy.get(`${level.warehouseId}:${level.productId}`) ?? 0,
    );
    const { projected, belowMinimum } = reorderPosition(
      level.onHand - level.reserved,
      onOrder,
      reorderPoint,
    );
    if (!belowMinimum) {
      continue;
    }
    const need = quantity(
      Math.max(level.reorderQuantity ?? 0, reorderPoint - projected),
    );
    const chosen = chooseReplenishmentPrice(
      candidates.filter((c) => c.productId === level.productId),
      need,
      today,
      inCompanyCurrency,
    );
    const row: ReplenishmentRow = {
      id: level.id,
      warehouseId: level.warehouseId,
      warehouseName: level.warehouseName,
      productId: level.productId,
      productName: level.productName,
      sku: level.sku,
      onHand: level.onHand,
      reserved: level.reserved,
      onOrder,
      projected,
      reorderPoint,
      reorderQuantity: level.reorderQuantity,
      suggestedQuantity: chosen ? quantity(chosen.quantity) : need,
      vendorId: chosen?.price.vendorId ?? null,
      vendorName: chosen?.price.vendorName ?? null,
      vendorPriceId: chosen?.price.id ?? null,
      unitPrice: chosen?.price.price ?? null,
      currency: chosen?.price.currency ?? null,
      leadTimeDays: chosen?.price.leadTimeDays ?? null,
      expectedDate: chosen ? addDays(today, chosen.price.leadTimeDays) : null,
      noVendor: !chosen,
    };
    if (
      (filters.vendorId && row.vendorId !== filters.vendorId) ||
      (filters.noVendor && !row.noVendor) ||
      (term &&
        ![row.productName, row.sku ?? "", row.warehouseName].some((value) =>
          value.toLowerCase().includes(term),
        ))
    ) {
      continue;
    }
    rows.push(row);
  }
  return rows.toSorted(
    (a, b) =>
      Number(a.noVendor) - Number(b.noVendor) ||
      (a.vendorName ?? "").localeCompare(b.vendorName ?? "") ||
      a.productName.localeCompare(b.productName) ||
      a.warehouseName.localeCompare(b.warehouseName),
  );
}
