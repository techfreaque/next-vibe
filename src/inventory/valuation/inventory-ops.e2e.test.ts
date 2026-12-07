import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import { warehouseBins } from "../bins/db";
import binsListDef from "../bins/list/definition";
import { stockLevels, stockMovements, warehouses } from "../db";
import { inventoryCostLots, inventoryFifoAllocations } from "../lots/db";
import lotsListDef from "../lots/list/definition";
import {
  inventoryStocktakeLines,
  inventoryStocktakeSessions,
} from "../stocktake/db";
import stocktakeListDef from "../stocktake/list/definition";
import valuationDef from "./definition";

async function createCustomer(
  fixtures: E2EFixtures,
  tag: string,
): Promise<JwtPrivatePayloadType | undefined> {
  const account = await createTestUser(fixtures.uniqueEmail(tag));
  expect(account.success).toBe(true);
  if (!account.success) {
    return undefined;
  }
  fixtures.cleanup(async () => deleteTestUser(account.data.user.id));
  expect(account.data.user.roles).toContain(UserRole.CUSTOMER);
  expect(account.data.user.roles).not.toContain(UserRole.ADMIN);
  return account.data.user;
}

describe("E2E: inventory bins, FIFO lots/COGS, valuation & ageing report, and stocktaking with GL posting", () => {
  const e2e = useE2E("inventory/valuation/inventory-ops");

  e2e.it(
    "executes full bin -> 2 FIFO layers -> FIFO consume -> valuation/ageing -> stocktake & GL post workflow as ordinary CUSTOMER ACCOUNTANT",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "inv-ops-accountant");
      const viewer = await createCustomer(fixtures, "inv-ops-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Inventory Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Inventory Ops Co",
        accountant,
      );

      const warehouseId = crypto.randomUUID();
      const productId = crypto.randomUUID();
      const inventoryAssetAccId = crypto.randomUUID();
      const varianceAccId = crypto.randomUUID();
      const periodMarId = crypto.randomUUID();

      fixtures.cleanup(async () => {
        const sessions = await db
          .select({ id: inventoryStocktakeSessions.id })
          .from(inventoryStocktakeSessions)
          .where(eq(inventoryStocktakeSessions.companyId, companyId));
        for (const s of sessions) {
          await db
            .delete(inventoryStocktakeLines)
            .where(eq(inventoryStocktakeLines.sessionId, s.id));
        }
        await db
          .delete(inventoryStocktakeSessions)
          .where(eq(inventoryStocktakeSessions.companyId, companyId));
        await db
          .delete(inventoryFifoAllocations)
          .where(eq(inventoryFifoAllocations.companyId, companyId));
        await db
          .delete(inventoryCostLots)
          .where(eq(inventoryCostLots.companyId, companyId));
        await db
          .delete(warehouseBins)
          .where(eq(warehouseBins.companyId, companyId));
        await db
          .delete(stockMovements)
          .where(eq(stockMovements.warehouseId, warehouseId));
        await db
          .delete(stockLevels)
          .where(eq(stockLevels.warehouseId, warehouseId));
        await db
          .delete(catalogProducts)
          .where(eq(catalogProducts.id, productId));
        await db.delete(warehouses).where(eq(warehouses.id, warehouseId));
      });

      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, accountant.id),
          ),
        );
      await db.insert(companyMembers).values({
        companyId,
        userId: viewer.id,
        role: CompanyMemberRole.VIEWER,
      });

      await db.insert(warehouses).values({
        id: warehouseId,
        companyId,
        name: "E2E Bratislava Depot",
        code: "WH-E2E",
        isActive: true,
        isDefault: true,
      });

      await db.insert(catalogProducts).values({
        id: productId,
        companyId,
        ownerUserId: accountant.id,
        name: "E2E Espresso Roast",
        sku: "ESP-E2E",
        type: ProductType.PHYSICAL,
        currency: "EUR",
        basePrice: 15,
      });

      await db.insert(accountNodes).values([
        {
          id: inventoryAssetAccId,
          companyId,
          code: "132",
          name: "Merchandise Inventory",
          type: AccountType.ASSET,
          subtype: AccountSubtype.INVENTORY,
          isActive: true,
          isPostable: true,
        },
        {
          id: varianceAccId,
          companyId,
          code: "549",
          name: "Inventory Variance Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
          isActive: true,
          isPostable: true,
        },
      ]);

      await db.insert(accountingPeriods).values({
        id: periodMarId,
        companyId,
        name: "March 2026",
        startDate: new Date("2026-03-01T00:00:00.000Z"),
        endDate: new Date("2026-03-31T23:59:59.000Z"),
        status: PeriodStatus.OPEN,
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      // 1. Create a warehouse bin
      const binRes = await postAtlas(fixtures, "inventory/bins/create", {
        warehouseId,
        code: "Z1-A01-S1",
        zone: "Cold",
        aisle: "A01",
        shelf: "S1",
        isActive: true,
      });
      expect(binRes.ok).toBe(true);
      const binPayload = z
        .object({
          data: z.object({ id: z.uuid(), codeOut: z.string() }),
        })
        .parse(await binRes.json());
      expect(binPayload.data.codeOut).toBe("Z1-A01-S1");

      await fixtures.open(binsListDef.GET, {
        query: { companyId },
        ready: () => page.getByText("Z1-A01-S1").first().waitFor(),
      });

      // 2. Receive 2 FIFO cost layers (5 @ 10.00 EUR, 5 @ 15.00 EUR expiring soon)
      const lot1Res = await postAtlas(fixtures, "inventory/lots/receive", {
        warehouseId,
        productId,
        binId: binPayload.data.id,
        trackingType: "BATCH_LOT",
        lotNumber: "E2E-LOT-001",
        quantity: 5,
        unitCostCents: 1000,
        currency: "EUR",
        receivedAt: "2026-01-15T10:00:00.000Z",
        expiresAt: "2026-09-30",
        sourceReference: "PO-E2E-01",
      });
      expect(lot1Res.ok).toBe(true);

      const lot2Res = await postAtlas(fixtures, "inventory/lots/receive", {
        warehouseId,
        productId,
        binId: binPayload.data.id,
        trackingType: "BATCH_LOT",
        lotNumber: "E2E-LOT-002",
        quantity: 5,
        unitCostCents: 1500,
        currency: "EUR",
        receivedAt: "2026-03-10T10:00:00.000Z",
        expiresAt: "2026-04-15",
        sourceReference: "PO-E2E-02",
      });
      expect(lot2Res.ok).toBe(true);
      const lot2Payload = z
        .object({ data: z.object({ id: z.uuid() }) })
        .parse(await lot2Res.json());

      // 3. Consume 7 units in FIFO order (5 @ 10.00 + 2 @ 15.00 = 80.00 EUR COGS)
      const consumeRes = await postAtlas(
        fixtures,
        "inventory/lots/consume-fifo",
        {
          warehouseId,
          productId,
          quantity: 7,
          movementReference: "SO-E2E-001",
          idempotencyKey: `e2e-fifo-${companyId}`,
          issuedAt: "2026-03-20T12:00:00.000Z",
          includeExpired: false,
        },
      );
      expect(consumeRes.ok).toBe(true);
      const consumePayload = z
        .object({
          data: z.object({
            totalCostCents: z.number().int(),
            totalQuantityIssued: z.number(),
          }),
        })
        .parse(await consumeRes.json());
      expect(consumePayload.data.totalQuantityIssued).toBe(7);
      expect(consumePayload.data.totalCostCents).toBe(8000);

      // Verify lots list renders in real browser
      await fixtures.open(lotsListDef.GET, {
        query: { companyId },
        ready: () => page.getByText("E2E-LOT-002").first().waitFor(),
      });

      // 4. View FIFO Valuation & Inventory Ageing Report in real browser
      await fixtures.open(valuationDef.GET, {
        query: { companyId, asOfDate: "2026-03-31" },
        ready: () => page.getByText("E2E-LOT-002").first().waitFor(),
      });
      await page.getByText("E2E Espresso Roast").first().waitFor();

      // 5. Create & post stocktake session with shortage (-1 @ 1500 = -1500 cents)
      const stocktakeCreateRes = await postAtlas(
        fixtures,
        "inventory/stocktake/create",
        {
          companyId,
          warehouseId,
          asOfDate: "2026-03-31",
          inventoryAssetAccountId: inventoryAssetAccId,
          varianceAccountId: varianceAccId,
          notes: "E2E Q1 physical count",
          lines: [
            {
              productId,
              lotId: lot2Payload.data.id,
              countedQty: 2, // 3 -> 2 (-1 @ 15.00 EUR)
              reason: "E2E damaged bag",
            },
          ],
        },
      );
      expect(stocktakeCreateRes.ok).toBe(true);
      const stocktakeCreatePayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            sessionNumber: z.string(),
            netVarianceValueCents: z.number().int(),
          }),
        })
        .parse(await stocktakeCreateRes.json());
      expect(stocktakeCreatePayload.data.sessionNumber).toBe("STK-2026-0001");
      expect(stocktakeCreatePayload.data.netVarianceValueCents).toBe(-1500);

      const stocktakePostRes = await postAtlas(
        fixtures,
        `inventory/stocktake/${stocktakeCreatePayload.data.id}/post`,
        {
          idempotencyKey: `e2e-post-stk-${companyId}`,
        },
      );
      expect(stocktakePostRes.ok).toBe(true);
      const stocktakePostPayload = z
        .object({
          data: z.object({
            status: z.string(),
            varianceJournalEntryId: z.uuid().nullable(),
            varianceJournalEntryNumber: z.string().nullable(),
          }),
        })
        .parse(await stocktakePostRes.json());
      expect(stocktakePostPayload.data.status).toBe("POSTED");
      expect(stocktakePostPayload.data.varianceJournalEntryId).toBeTruthy();

      // Verify stocktake list renders posted session & journal entry in real browser
      await fixtures.open(stocktakeListDef.GET, {
        query: { companyId },
        ready: () => page.getByText("STK-2026-0001").first().waitFor(),
      });

      // Verify DB stock_levels (= 2) and balanced GL journal entry (Dr Variance 15.00 / Cr Inventory Asset 15.00)
      const [level] = await db
        .select()
        .from(stockLevels)
        .where(
          and(
            eq(stockLevels.warehouseId, warehouseId),
            eq(stockLevels.productId, productId),
          ),
        );
      expect(level?.quantityOnHand).toBe(2);

      const journalId = stocktakePostPayload.data.varianceJournalEntryId;
      if (journalId) {
        const [entry] = await db
          .select()
          .from(journalEntries)
          .where(eq(journalEntries.id, journalId));
        expect(entry?.status).toBe(JournalEntryStatus.POSTED);
        const legs = await db
          .select()
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, journalId))
          .orderBy(asc(journalEntryLines.sortOrder));
        expect(legs).toHaveLength(2);
        expect(legs[0]?.accountId).toBe(varianceAccId);
        expect(legs[0]?.type).toBe(LineType.DEBIT);
        expect(Number(legs[0]?.amount)).toBe(15);
        expect(legs[1]?.accountId).toBe(inventoryAssetAccId);
        expect(legs[1]?.type).toBe(LineType.CREDIT);
        expect(Number(legs[1]?.amount)).toBe(15);
      }

      // 6. Verify VIEWER read access and foreign tenant 403 isolation
      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerValuationRes = await getAtlasFixture(
        `${api}/inventory/valuation`,
        { companyId },
        viewerHeaders,
      );
      expect(viewerValuationRes.status).toBe(200);

      const foreignValuationRes = await getAtlasFixture(
        `${api}/inventory/valuation`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignValuationRes.status).toBe(403);
    },
  );
});
