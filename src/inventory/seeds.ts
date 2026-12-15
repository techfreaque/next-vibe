import { and, eq, inArray, notInArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  demoRecordId,
  findDemoCompany,
} from "@/companies/demo-company.repository";
import {
  DEMO_STOCK_SKU,
  findDemoProduct,
} from "@/products/catalog/demo-products";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import {
  stockLevels,
  stockMovements,
  warehouses,
  warehouseTransferItems,
  warehouseTransfers,
} from "./db";
import { DEMO_MAIN_WAREHOUSE_CODE } from "./demo-warehouse";
import { TransferStatus } from "./enum";
import { InventoryTransferDispatchRepository } from "./transfer/[transferId]/dispatch/repository";
import { InventoryTransferReceiveRepository } from "./transfer/[transferId]/receive/repository";

export const priority = 25;

const SECONDARY_WAREHOUSE_CODE = "WH-02";
const DAY = 24 * 60 * 60 * 1000;

/** [quantity, reorder point] per warehouse; a few sit below their reorder point. */
const DEMO_STOCK: {
  sku: string;
  main: [number, number];
  secondary?: [number, number];
  reorderQuantity: number;
}[] = [
  { sku: "PRT-BC500", main: [4, 5], secondary: [6, 3], reorderQuantity: 20 },
  { sku: "PRT-FLY-A5", main: [18, 6], secondary: [5, 3], reorderQuantity: 10 },
  {
    sku: "PRT-POS-A2",
    main: [60, 10],
    secondary: [2, 5],
    reorderQuantity: 40,
  },
  { sku: "PRT-CARDS", main: [45, 10], secondary: [12, 5], reorderQuantity: 30 },
  {
    sku: "PRT-NOTE-A5",
    main: [38, 10],
    secondary: [8, 5],
    reorderQuantity: 30,
  },
  { sku: "PRT-SKETCHBOOK", main: [25, 8], reorderQuantity: 20 },
  {
    sku: DEMO_STOCK_SKU,
    main: [24, 5],
    secondary: [3, 2],
    reorderQuantity: 12,
  },
  { sku: "MER-TOTE", main: [70, 15], secondary: [20, 10], reorderQuantity: 50 },
  { sku: "MER-MUG", main: [3, 6], secondary: [9, 4], reorderQuantity: 24 },
  {
    sku: "MER-STICKERS",
    main: [140, 30],
    secondary: [4, 10],
    reorderQuantity: 100,
  },
];

const DEMO_TRANSFERS: {
  key: string;
  reference: string;
  notes: string;
  status: "draft" | "inTransit" | "received";
  items: { sku: string; quantity: number }[];
}[] = [
  {
    key: "transfer:studio-restock",
    reference: "DEMO-TR-001",
    notes: "Restock the workshop ahead of the next event.",
    status: "draft",
    items: [{ sku: DEMO_STOCK_SKU, quantity: 5 }],
  },
  {
    key: "transfer:market-stall",
    reference: "DEMO-TR-002",
    notes: "Posters and stickers for the Saturday design market.",
    status: "inTransit",
    items: [
      { sku: "PRT-POS-A2", quantity: 10 },
      { sku: "MER-STICKERS", quantity: 20 },
    ],
  },
  {
    key: "transfer:tote-refill",
    reference: "DEMO-TR-003",
    notes: "Tote bags for the workshop shelf.",
    status: "received",
    items: [{ sku: "MER-TOTE", quantity: 15 }],
  },
];

export async function dev(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  const company = await findDemoCompany();
  if (!company) {
    logger.warn("Inventory seed requires the demo company");
    return;
  }
  const { id: companyId, adminId } = company;
  const created = await db.transaction(async (tx) => {
    await tx
      .insert(warehouses)
      .values([
        {
          companyId,
          name: "Main Warehouse",
          code: DEMO_MAIN_WAREHOUSE_CODE,
          address: "Berlin Studio",
          isDefault: true,
        },
        {
          companyId,
          name: "Secondary Warehouse",
          code: SECONDARY_WAREHOUSE_CODE,
          address: "Berlin Workshop",
        },
      ])
      .onConflictDoNothing();
    const locations = await tx
      .select({ id: warehouses.id, code: warehouses.code })
      .from(warehouses)
      .where(eq(warehouses.companyId, companyId));
    const main = locations.find(
      ({ code }) => code === DEMO_MAIN_WAREHOUSE_CODE,
    );
    const secondary = locations.find(
      ({ code }) => code === SECONDARY_WAREHOUSE_CODE,
    );
    const products = await tx
      .select({
        id: catalogProducts.id,
        sku: catalogProducts.sku,
        type: catalogProducts.type,
      })
      .from(catalogProducts)
      .where(eq(catalogProducts.companyId, companyId));
    if (!main || !secondary) {
      return [];
    }

    // Older runs left stock rows for demo products in other companies'
    // warehouses and on-hand counts for services; neither belongs in stock.
    const productIds = products.map(({ id }) => id);
    const nonStockIds = products
      .filter(({ type }) => type !== ProductType.PHYSICAL)
      .map(({ id }) => id);
    const ownWarehouseIds = locations.map(({ id }) => id);
    if (productIds.length > 0) {
      await tx
        .delete(stockLevels)
        .where(
          and(
            inArray(stockLevels.productId, productIds),
            notInArray(stockLevels.warehouseId, ownWarehouseIds),
          ),
        );
    }
    if (nonStockIds.length > 0) {
      await tx
        .delete(stockLevels)
        .where(
          and(
            inArray(stockLevels.productId, nonStockIds),
            inArray(stockLevels.warehouseId, ownWarehouseIds),
          ),
        );
      await tx
        .delete(stockMovements)
        .where(
          and(
            inArray(stockMovements.productId, nonStockIds),
            inArray(stockMovements.warehouseId, ownWarehouseIds),
          ),
        );
    }

    const openingDate = new Date(Date.now() - 75 * DAY);
    for (const stock of DEMO_STOCK) {
      const product = products.find(({ sku }) => sku === stock.sku);
      const unitCost = findDemoProduct(stock.sku)?.cost;
      if (!product) {
        continue;
      }
      const rows: { warehouseId: string; level: [number, number] }[] = [
        { warehouseId: main.id, level: stock.main },
      ];
      if (stock.secondary) {
        rows.push({ warehouseId: secondary.id, level: stock.secondary });
      }
      for (const {
        warehouseId,
        level: [quantity, reorderPoint],
      } of rows) {
        const [level] = await tx
          .insert(stockLevels)
          .values({
            warehouseId,
            productId: product.id,
            quantityOnHand: quantity,
            reorderPoint,
            reorderQuantity: stock.reorderQuantity,
            unitCost,
          })
          .onConflictDoNothing()
          .returning({ id: stockLevels.id });
        if (level) {
          await tx.insert(stockMovements).values({
            warehouseId,
            productId: product.id,
            type: "RECEIPT",
            quantity,
            unitCost,
            reference: "DEMO-OPENING-STOCK",
            notes: "Opening stock",
            createdByUserId: adminId,
            createdAt: openingDate,
          });
        } else {
          // Keep the reorder settings current on rows from older runs.
          await tx
            .update(stockLevels)
            .set({ reorderPoint, reorderQuantity: stock.reorderQuantity })
            .where(
              and(
                eq(stockLevels.warehouseId, warehouseId),
                eq(stockLevels.productId, product.id),
              ),
            );
        }
      }
    }

    const fresh: { id: string; status: "draft" | "inTransit" | "received" }[] =
      [];
    for (const [index, plan] of DEMO_TRANSFERS.entries()) {
      const transferId = demoRecordId(companyId, plan.key);
      const items = plan.items.flatMap((item) => {
        const product = products.find(({ sku }) => sku === item.sku);
        return product
          ? [
              {
                transferId,
                productId: product.id,
                quantityRequested: item.quantity,
              },
            ]
          : [];
      });
      if (items.length === 0) {
        continue;
      }
      const [transfer] = await tx
        .insert(warehouseTransfers)
        .values({
          id: transferId,
          companyId,
          fromWarehouseId: main.id,
          toWarehouseId: secondary.id,
          status: TransferStatus.DRAFT,
          reference: plan.reference,
          notes: plan.notes,
          createdByUserId: adminId,
          createdAt: new Date(Date.now() - (6 - index * 2) * DAY),
        })
        .onConflictDoNothing()
        .returning({ id: warehouseTransfers.id });
      if (transfer) {
        await tx.insert(warehouseTransferItems).values(items);
        fresh.push({ id: transferId, status: plan.status });
      }
    }
    return fresh;
  });

  // Dispatch and receive through the real workflow so movements post.
  for (const transfer of created) {
    if (transfer.status === "draft") {
      continue;
    }
    const dispatched =
      await InventoryTransferDispatchRepository.dispatchTransfer(
        { transferId: transfer.id },
        adminId,
        logger,
        locale,
      );
    if (!dispatched.success) {
      logger.warn("Demo transfer could not be dispatched", {
        transferId: transfer.id,
      });
      continue;
    }
    if (transfer.status === "received") {
      const received = await InventoryTransferReceiveRepository.receiveTransfer(
        { transferId: transfer.id },
        adminId,
        logger,
        locale,
      );
      if (!received.success) {
        logger.warn("Demo transfer could not be received", {
          transferId: transfer.id,
        });
      }
    }
  }
  logger.debug("ERP demo inventory is ready", { companyId });
}
