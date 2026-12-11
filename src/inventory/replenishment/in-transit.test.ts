/**
 * Goods on their way from another warehouse count as on order for the
 * receiving warehouse (ERP review M21): replenishment must not reorder them.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "@/sales/tests/fixture";

import {
  warehouses,
  warehouseTransferItems,
  warehouseTransfers,
} from "../db";
import { TransferStatus } from "../enum";
import { openOrderQuantities } from "./compute";

const TIMEOUT = 60_000;

describe("replenishment on order", () => {
  let fixture: SalesFixture;
  let ownerId = "";

  beforeAll(async () => {
    const owner = await resolveTestAdminUser();
    ownerId = owner.id;
    const created = await createSalesFixture({
      ownerUserId: owner.id,
      name: `In transit ${crypto.randomUUID().slice(0, 8)}`,
      withChart: false,
    });
    expect(created).not.toBeNull();
    if (created) {
      fixture = created;
    }
  }, TIMEOUT);

  afterAll(async () => {
    if (!fixture) {
      return;
    }
    await db.execute(
      sql`delete from warehouse_transfers where company_id = ${fixture.companyId}`,
    );
    await deleteSalesFixture(fixture.companyId);
  }, TIMEOUT);

  it(
    "counts the open part of transfers in transit to a warehouse",
    async () => {
      const [branch] = await db
        .insert(warehouses)
        .values({ companyId: fixture.companyId, name: "Branch", code: "WH-2" })
        .returning({ id: warehouses.id });
      const branchId = branch?.id ?? "";
      const transfer = async (
        status: (typeof TransferStatus)[keyof typeof TransferStatus],
        requested: number,
        received: number,
      ): Promise<void> => {
        const [row] = await db
          .insert(warehouseTransfers)
          .values({
            companyId: fixture.companyId,
            fromWarehouseId: fixture.warehouseId,
            toWarehouseId: branchId,
            status,
            createdByUserId: ownerId,
          })
          .returning({ id: warehouseTransfers.id });
        await db.insert(warehouseTransferItems).values({
          transferId: row?.id ?? "",
          productId: fixture.goodsProductId,
          quantityRequested: requested,
          quantityReceived: received,
        });
      };
      await transfer(TransferStatus.IN_TRANSIT, 20, 5);
      // A draft has not left the source yet.
      await transfer(TransferStatus.DRAFT, 7, 0);

      const onOrder = await openOrderQuantities(db, fixture.companyId);
      expect(onOrder.get(`${branchId}:${fixture.goodsProductId}`)).toBe(15);
    },
    TIMEOUT,
  );
});
