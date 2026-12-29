import { PGlite } from "@electric-sql/pglite";
import { beforeAll, afterAll, test, expect, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { supplierProviderBindings } from "@/finance/supplier-evidence/db";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../../bins/db";
import { stockLevels, warehouses } from "../../db";
import { inventoryCostLots } from "../../lots/db";

import { StockStatus } from "../../enum";
const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID(),
  other = crypto.randomUUID(),
  actor = crypto.randomUUID(),
  a = crypto.randomUUID(),
  b = crypto.randomUUID(),
  foreign = crypto.randomUUID(),
  item = crypto.randomUUID(),
  otherItem = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
beforeAll(async () => {
  for (const table of [
    companies,
    companyMembers,
    catalogProducts,
    warehouses,
    warehouseBins,
    stockLevels,
    inventoryCostLots,
    supplierProviderBindings,
  ]) {
    await pg.exec(looseTable(table));
  }
  await pg.exec(`
 INSERT INTO companies(id,is_active,currency) VALUES ('${company}',true,'EUR'),('${other}',true,'USD');
 INSERT INTO company_members(company_id,user_id,role,is_active) VALUES ('${company}','${actor}','${CompanyMemberRole.VIEWER}',true);
 INSERT INTO warehouses(id,company_id,is_active,name) VALUES ('${a}','${company}',true,'Main'),('${b}','${company}',true,'Annex'),('${foreign}','${other}',true,'Outside');
 INSERT INTO catalog_products(id,company_id,name,sku) VALUES ('${item}','${company}','Notebook','NB-1'),('${otherItem}','${other}','Outside product',null);
 INSERT INTO stock_levels(warehouse_id,product_id,quantity_on_hand,quantity_reserved,reorder_point,unit_cost) VALUES
 ('${a}','${item}',4.4,4.4,1,12.34),('${b}','${item}',8.2,2.1,2,12.34),('${a}','${otherItem}',1,1,null,3),('${foreign}','${otherItem}',10,0,null,15);
 `);
});
afterAll(() => pg.close());
test("stock list scopes warehouse, product names and currency and preserves decimal availability", async () => {
  const { InventoryStockListRepository } = await import("./repository");
  const read = (
    companyId?: string,
    warehouseId?: string,
  ): ReturnType<typeof InventoryStockListRepository.listStock> =>
    InventoryStockListRepository.listStock(
      { companyId, warehouseId, productId: undefined },
      actor,
      logger,
    );
  const result = await read(company);
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.stockLevels).toHaveLength(3);
  expect(
    result.data.stockLevels.find((row) => row.warehouseId === b),
  ).toMatchObject({
    productName: "Notebook",
    quantityAvailable: 6.1,
    stockValue: 101.188,
    currency: "EUR",
    isLowStock: false,
  });
  expect(
    result.data.stockLevels.find((row) => row.productId === otherItem)
      ?.productName,
  ).toBeNull();
  expect((await read(other)).success).toBe(false);
  expect((await read(company, foreign)).success).toBe(false);
  const all = await read();
  expect(all.success && all.data.stockLevels.length).toBe(3);
  expect(result.data.valueTotals).toEqual([
    { currency: "EUR", amount: "158.4840" },
  ]);
  const search = await InventoryStockListRepository.listStock(
    { companyId: company, search: "nb-1", status: StockStatus.IN_STOCK },
    actor,
    logger,
  );
  expect(
    search.success && search.data.stockLevels.map((row) => row.stockStatus),
  ).toEqual([StockStatus.IN_STOCK]);
});
