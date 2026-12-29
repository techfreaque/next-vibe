/** The value of the stock is the valuation report, per currency and company. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../bins/db";
import { warehouses } from "../db";
import { inventoryCostLots } from "../lots/db";

const pg = new PGlite();
const testDb = drizzle({ client: pg });
void mock.module("next-vibe/database", () => ({ db: testDb }));

const USER = crypto.randomUUID();
const COMPANY = crypto.randomUUID();
const OTHER = crypto.randomUUID();
const PRODUCT = crypto.randomUUID();
const DAY = 86_400_000;

function inDays(days: number): Date {
  return new Date(Date.now() + days * DAY);
}

async function stock(
  companyId: string,
  lot: { quantity: number; cents: number; currency: string; expires?: number; age?: number },
): Promise<void> {
  const warehouseId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO warehouses (id, company_id, name, code) VALUES ($1, $2, 'Main', 'M')",
    [warehouseId, companyId],
  );
  await pg.query(
    `INSERT INTO inventory_cost_lots
      (id, company_id, warehouse_id, product_id, tracking_type, lot_number, received_at, expires_at,
       remaining_qty, unit_cost_cents, currency, status, created_at)
     VALUES ($1, $2, $3, $4, 'BATCH_LOT', 'L', $5, $6, $7, $8, $9, 'OPEN', now())`,
    [
      crypto.randomUUID(),
      companyId,
      warehouseId,
      PRODUCT,
      inDays(-(lot.age ?? 1)),
      lot.expires === undefined
        ? null
        : inDays(lot.expires).toISOString().slice(0, 10),
      lot.quantity,
      lot.cents,
      lot.currency,
    ],
  );
}

function amounts(result: SenseResult | undefined): (number | string | null)[] {
  return result?.kind === "scalar"
    ? [result.current.value, ...(result.more ?? []).map(({ value }) => value)]
    : [];
}

beforeAll(async () => {
  for (const table of [
    companies,
    companyMembers,
    catalogProducts,
    warehouses,
    warehouseBins,
    inventoryCostLots,
  ]) {
    await pg.exec(looseTable(table));
  }
  await testDb.insert(companies).values({
    id: COMPANY,
    name: "Fixture",
    ownerUserId: USER,
    currency: "EUR",
    type: CompanyType.B2B,
    isActive: true,
  });
  await testDb.insert(companyMembers).values({
    companyId: COMPANY,
    userId: USER,
    role: CompanyMemberRole.VIEWER,
    isActive: true,
  });
  await pg.query("INSERT INTO catalog_products (id, name) VALUES ($1, 'Beans')", [
    PRODUCT,
  ]);
  await stock(COMPANY, { quantity: 10, cents: 250, currency: "EUR", expires: 10 });
  await stock(COMPANY, { quantity: 4, cents: 100, currency: "EUR", expires: -2, age: 100 });
  await stock(COMPANY, { quantity: 3, cents: 500, currency: "USD" });
  await stock(OTHER, { quantity: 99, cents: 999, currency: "EUR" });
});
afterAll(async () => {
  await pg.close();
});

it("values the stock per currency and never counts another company", async () => {
  const { InventoryFiguresRepository } = await import("./repository");
  const answer = await InventoryFiguresRepository.read(
    USER,
    {
      companyId: COMPANY,
      figures: ["stockValue", "expiringValue", "expiredValue", "stockByAge"],
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  const { stockValue, expiringValue, expiredValue, stockByAge } = answer.data;
  expect(amounts(stockValue)).toEqual([29, 15]);
  expect(amounts(expiringValue)).toEqual([25]);
  expect(amounts(expiredValue)).toEqual([4]);
  expect(
    stockByAge?.rows.map(({ cells }) => [cells["age"], cells["value"], cells["currency"]]),
  ).toEqual([
    ["0–30 days", 25, "EUR"],
    ["91–180 days", 4, "EUR"],
    ["0–30 days", 15, "USD"],
  ]);
  expect(answer.data.productsInStock).toBeUndefined();
});
