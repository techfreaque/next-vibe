/** A product in two warehouses counts once, and reserved pieces are not in stock. */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { catalogProducts } from "@/products/db";
import { purchaseOrderLines, purchaseOrders } from "@/purchasing/db";
import { PurchaseOrderStatus } from "@/purchasing/enum";

import { stockLevels, warehouses, warehouseTransferItems, warehouseTransfers } from "../db";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle({ client: pg }) }));

const USER = crypto.randomUUID();
const COMPANY = crypto.randomUUID();
const OTHER = crypto.randomUUID();
const MAIN = crypto.randomUUID();
const ANNEX = crypto.randomUUID();
const OUTSIDE = crypto.randomUUID();
const NOTEBOOK = crypto.randomUUID();
const PEN = crypto.randomUUID();

beforeAll(async () => {
  for (const table of [
    companies,
    companyMembers,
    catalogProducts,
    warehouses,
    stockLevels,
    warehouseTransfers,
    warehouseTransferItems,
    purchaseOrderLines,
    purchaseOrders,
  ]) {
    await pg.exec(looseTable(table));
  }
  await pg.exec(`
    INSERT INTO companies (id, is_active, currency) VALUES
      ('${COMPANY}', true, 'EUR'), ('${OTHER}', true, 'USD');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${COMPANY}', '${USER}', '${CompanyMemberRole.VIEWER}', true);
    INSERT INTO warehouses (id, company_id, is_active, name) VALUES
      ('${MAIN}', '${COMPANY}', true, 'Main'),
      ('${ANNEX}', '${COMPANY}', true, 'Annex'),
      ('${OUTSIDE}', '${OTHER}', true, 'Outside');
    INSERT INTO catalog_products (id, company_id, name, is_active) VALUES
      ('${NOTEBOOK}', '${COMPANY}', 'Notebook', true), ('${PEN}', '${COMPANY}', 'Pen', true);
    INSERT INTO stock_levels (warehouse_id, product_id, quantity_on_hand, quantity_reserved, reorder_point) VALUES
      ('${MAIN}', '${NOTEBOOK}', 4.4, 4.4, 1),
      ('${ANNEX}', '${NOTEBOOK}', 8.2, 2.1, 2),
      ('${MAIN}', '${PEN}', 1, 1, null),
      ('${OUTSIDE}', '${PEN}', 10, 0, null);
  `);
});
afterAll(async () => {
  await pg.close();
});

it("counts a product once across warehouses and leaves reserved pieces out", async () => {
  const { InventoryFiguresRepository } = await import("./repository");
  const answer = await InventoryFiguresRepository.read(
    USER,
    {
      companyId: COMPANY,
      figures: [
        "productsInStock",
        "productsOutOfStock",
        "productsLowOnStock",
        "transfersInTransit",
        "warehouses",
        "stockToWatch",
      ],
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  expect(answer).toMatchObject({
    success: true,
    data: {
      productsInStock: { current: { value: 1 } },
      productsOutOfStock: { current: { value: 1 } },
      productsLowOnStock: { current: { value: 1 } },
      transfersInTransit: { current: { value: 0 } },
      warehouses: { current: { value: 2 } },
      stockToWatch: {
        filteredTotal: 2,
        rows: [
          { cells: { product: "Notebook", reorder: "Reorder needed" } },
          { cells: { product: "Pen", reorder: "No minimum stock set" } },
        ],
      },
    },
  });
});

it("explains when a pending delivery covers a minimum despite zero available today", async () => {
  const orderId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO purchase_orders (id, company_id, delivery_warehouse_id, status) VALUES ($1, $2, $3, $4)",
    [orderId, COMPANY, MAIN, PurchaseOrderStatus.DRAFT],
  );
  await pg.query(
    "INSERT INTO purchase_order_lines (po_id, product_id, quantity, quantity_received) VALUES ($1, $2, 2, 0)",
    [orderId, NOTEBOOK],
  );
  const { InventoryFiguresRepository } = await import("./repository");
  const answer = await InventoryFiguresRepository.read(
    USER,
    { companyId: COMPANY, figures: ["stockToWatch"] },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  expect(answer).toMatchObject({
    success: true,
    data: {
      stockToWatch: {
        rows: [
          { cells: { product: "Notebook", available: 0, reorder: "Incoming stock covers the minimum" } },
          { cells: { product: "Pen", reorder: "No minimum stock set" } },
        ],
      },
    },
  });
});
