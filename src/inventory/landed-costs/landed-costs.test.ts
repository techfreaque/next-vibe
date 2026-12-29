import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Landed cost allocation (r183) on isolated PGlite with the real migration
 * SQL for inventory_landed_costs / _lines: the split math, preview vs book,
 * lot + stock-level unit cost, Dr Inventory + Dr COGS / Cr freight account,
 * the bill remainder guard and role checks.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { BillStatus } from "@/payment/enum";

import {
  LEDGER_BALANCES_SQL,
  LEDGER_TEST_TABLES_SQL,
  UNBALANCED_ENTRIES_SQL,
} from "../stock/ledger-test-schema";
import { allocateLandedCost, centsToAmount, parseLotRefs } from "./allocation";
import { LandedCostMethod } from "./enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

const company = crypto.randomUUID();
const owner = crypto.randomUUID();
const viewer = crypto.randomUUID();
const warehouse = crypto.randomUUID();
const productA = crypto.randomUUID();
const productB = crypto.randomUUID();
const lotA = crypto.randomUUID();
const lotB = crypto.randomUUID();
const bill = crypto.randomUUID();
const freightAccount = crypto.randomUUID();
const billEntry = crypto.randomUUID();

describe("allocation math", () => {
  it("splits to the cent by basis, largest remainder first", () => {
    const shares = allocateLandedCost(1000, [
      { lotId: "a", basis: 1, receivedQty: 10, onHandQty: 10 },
      { lotId: "b", basis: 1, receivedQty: 10, onHandQty: 10 },
      { lotId: "c", basis: 1, receivedQty: 10, onHandQty: 10 },
    ]);
    expect(shares.map((s) => s.cents)).toEqual([334, 333, 333]);
    expect(shares.reduce((sum, s) => sum + s.cents, 0)).toBe(1000);
  });

  it("puts the share of issued units into COGS", () => {
    const [share] = allocateLandedCost(10000, [
      { lotId: "a", basis: 500, receivedQty: 10, onHandQty: 4 },
    ]);
    expect(share).toEqual({
      lotId: "a",
      cents: 10000,
      inventoryCents: 4000,
      cogsCents: 6000,
    });
  });

  it("breaks exact decimal remainders by input order", () => {
    const shares = allocateLandedCost(67, [
      { lotId: "a", basis: 0.1, receivedQty: 1.2, onHandQty: 0.6 },
      { lotId: "b", basis: 0.3, receivedQty: 4, onHandQty: 3 },
    ]);
    expect(shares).toEqual([
      { lotId: "a", cents: 17, inventoryCents: 9, cogsCents: 8 },
      { lotId: "b", cents: 50, inventoryCents: 38, cogsCents: 12 },
    ]);
  });

  it("returns nothing for a zero basis or amount", () => {
    expect(
      allocateLandedCost(100, [
        { lotId: "a", basis: 0, receivedQty: 1, onHandQty: 1 },
      ]),
    ).toEqual([]);
    expect(allocateLandedCost(0, [])).toEqual([]);
  });

  it("parses lot lines with and without weights", () => {
    expect(parseLotRefs("L1 = 120\nL2;80,5")).toEqual([
      { ref: "L1", weight: 120 },
      { ref: "L2", weight: 80.5 },
    ]);
    expect(parseLotRefs("L1, L2")).toEqual([
      { ref: "L1", weight: null },
      { ref: "L2", weight: null },
    ]);
    expect(parseLotRefs("L1 = heavy")).toBeNull();
    expect(parseLotRefs(undefined)).toEqual([]);
    expect(centsToAmount(-1205)).toBe("-12.05");
  });
});

async function runLandedCostMigration(): Promise<void> {
  await applyTestMigrationStatements(
    pg,
    "20261211173519_landed_costs_direct_debit_cash_reserve_ratios",
    (statement) => statement.includes("inventory_landed_cost"),
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE warehouses (id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL DEFAULT 'Main', code text NOT NULL DEFAULT 'MAIN', negative_stock_policy text NOT NULL DEFAULT 'BLOCK', is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, owner_user_id uuid, name text NOT NULL DEFAULT 'Product', type text NOT NULL DEFAULT 'PHYSICAL');
    CREATE TABLE stock_levels (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), warehouse_id uuid NOT NULL, product_id uuid NOT NULL, quantity_on_hand numeric(12,4) NOT NULL DEFAULT 0, quantity_reserved numeric(12,4) NOT NULL DEFAULT 0, quantity_on_order numeric(12,4) NOT NULL DEFAULT 0, reorder_point numeric(12,4), reorder_quantity numeric(12,4), unit_cost numeric(12,4), updated_at timestamp DEFAULT now() NOT NULL, UNIQUE (warehouse_id, product_id));
    CREATE TABLE inventory_cost_lots (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, warehouse_id uuid NOT NULL, product_id uuid NOT NULL, bin_id uuid,
      tracking_type text NOT NULL DEFAULT 'BATCH_LOT', lot_number text NOT NULL, serial_number text,
      received_at timestamp DEFAULT now() NOT NULL, expires_at date,
      initial_qty numeric(12,4) NOT NULL, remaining_qty numeric(12,4) NOT NULL,
      unit_cost_cents integer NOT NULL, currency text NOT NULL, functional_unit_cost numeric(14,4),
      source_reference text, status text NOT NULL DEFAULT 'OPEN', created_by_user_id uuid NOT NULL,
      created_at timestamp DEFAULT now() NOT NULL, updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE payment_bills (id uuid PRIMARY KEY, company_id uuid, supplier_name text, bill_number text, currency text, status text, subtotal numeric(12,4) DEFAULT 0, tax_amount numeric(12,4) DEFAULT 0, total numeric(12,4) DEFAULT 0, journal_entry_id uuid);
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await runLandedCostMigration();

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2)`, [owner, viewer]);
  await pg.query(
    `INSERT INTO companies (id, currency, country, name) VALUES ($1, 'EUR', 'DE', 'Importer')`,
    [company],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true), ($1, $4, $5, true)`,
    [company, owner, CompanyMemberRole.OWNER, viewer, CompanyMemberRole.VIEWER],
  );
  await pg.query(`INSERT INTO warehouses (id, company_id) VALUES ($1, $2)`, [
    warehouse,
    company,
  ]);
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id, name) VALUES ($1, $3, $4, 'Chairs'), ($2, $3, $4, 'Tables')`,
    [productA, productB, company, owner],
  );
  // Lot A: 10 chairs at 50.00, 4 still on hand. Lot B: 5 tables at 100.00, all on hand.
  await pg.query(
    `INSERT INTO inventory_cost_lots (id, company_id, warehouse_id, product_id, lot_number, initial_qty, remaining_qty, unit_cost_cents, currency, source_reference, created_by_user_id)
     VALUES ($1, $3, $4, $5, 'LOT-A', 10, 4, 5000, 'EUR', 'GR-1', $7),
            ($2, $3, $4, $6, 'LOT-B', 5, 5, 10000, 'EUR', 'GR-1', $7)`,
    [lotA, lotB, company, warehouse, productA, productB, owner],
  );
  await pg.query(
    `INSERT INTO stock_levels (warehouse_id, product_id, quantity_on_hand, unit_cost) VALUES ($1, $2, 4, 50), ($1, $3, 5, 100)`,
    [warehouse, productA, productB],
  );
  const accounts: Array<[string | null, string, string, string]> = [
    [null, "131", AccountType.ASSET, AccountSubtype.INVENTORY],
    [null, "504", AccountType.EXPENSE, AccountSubtype.COGS],
    [null, "321", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE],
    [freightAccount, "518", AccountType.EXPENSE, AccountSubtype.OPEX],
  ];
  for (const [id, code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, type, subtype) VALUES (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5)`,
      [id, company, code, type, subtype],
    );
  }
  await pg.query(
    `INSERT INTO accounting_periods (company_id, start_date, end_date, status) VALUES ($1, '2020-01-01', '2099-12-31', $2)`,
    [company, PeriodStatus.OPEN],
  );
  // Freight bill: 200.00 net booked to 518 / 321.
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, date, description, status)
     VALUES ($1, $2, 'JE-1', now(), 'Freight bill', $3)`,
    [billEntry, company, JournalEntryStatus.POSTED],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency)
     VALUES ($1, $2, $3, 200, 'EUR'),
            ($1, (SELECT id FROM account_nodes WHERE company_id = $4 AND code = '321'), $5, 200, 'EUR')`,
    [billEntry, freightAccount, LineType.DEBIT, company, LineType.CREDIT],
  );
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, currency, status, subtotal, total, journal_entry_id)
     VALUES ($1, $2, 'Freight GmbH', 'FR-77', 'EUR', $3, 200, 200, $4)`,
    [bill, company, BillStatus.RECEIVED, billEntry],
  );
});

afterAll(() => pg.close());

describe("landed cost allocation on the ledger", () => {
  it("previews without changing anything, viewers included", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        billId: bill,
        method: LandedCostMethod.VALUE,
        receipt: "GR-1",
        preview: true,
      },
      viewer,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    // Basis 500 vs 500: 100.00 each. Lot A has 4 of 10 on hand.
    expect(result.data.total).toBe("200.00");
    expect(result.data.inventoryAmount).toBe("140.00");
    expect(result.data.cogsAmount).toBe("60.00");
    expect(result.data.journalEntryId).toBeNull();
    expect(result.data.counterAccountName).toContain("518");
    const stored = await pg.query(`SELECT 1 FROM inventory_landed_costs`);
    expect(stored.rows).toHaveLength(0);
  });

  it("rounds a half cent and allocates only to the selected lot on a shared receipt", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        billId: bill,
        amount: 1.005,
        method: LandedCostMethod.VALUE,
        lots: lotA,
        preview: true,
      },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.total).toBe("1.01");
      expect(result.data.inventoryAmount).toBe("0.40");
      expect(result.data.cogsAmount).toBe("0.61");
      expect(result.data.lines).toHaveLength(1);
      expect(result.data.lines[0]).toMatchObject({
        lotId: lotA,
        unitCostBefore: "50.0000",
        unitCostAfter: "50.1000",
      });
    }
  });

  it("refuses booking for a viewer", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        billId: bill,
        method: LandedCostMethod.VALUE,
        receipt: "GR-1",
        preview: false,
      },
      viewer,
      logger,
      locale,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });

  it("books Dr Inventory + Dr COGS / Cr freight and raises unit costs", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        billId: bill,
        method: LandedCostMethod.VALUE,
        receipt: "GR-1",
        preview: false,
      },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.journalEntryId).not.toBeNull();
    expect(result.data.landedCostId).not.toBeNull();

    const balances = await pg.query<{ code: string; balance: number }>(
      LEDGER_BALANCES_SQL,
      [company],
    );
    const byCode = Object.fromEntries(
      balances.rows.map((row) => [row.code, row.balance]),
    );
    expect(byCode["131"]).toBe(140);
    expect(byCode["504"]).toBe(60);
    expect(byCode["518"]).toBe(0);
    expect(byCode["321"]).toBe(-200);
    const unbalanced = await pg.query(UNBALANCED_ENTRIES_SQL, [company]);
    expect(unbalanced.rows).toHaveLength(0);

    const lots = await pg.query<{
      lot_number: string;
      functional_unit_cost: string;
      unit_cost_cents: number;
    }>(
      `SELECT lot_number, functional_unit_cost, unit_cost_cents FROM inventory_cost_lots ORDER BY lot_number`,
    );
    // +100 over 10 received chairs = +10.00; +100 over 5 tables = +20.00.
    expect(Number(lots.rows[0]?.functional_unit_cost)).toBe(60);
    expect(lots.rows[0]?.unit_cost_cents).toBe(6000);
    expect(Number(lots.rows[1]?.functional_unit_cost)).toBe(120);

    const levels = await pg.query<{ product_id: string; unit_cost: string }>(
      `SELECT product_id, unit_cost FROM stock_levels`,
    );
    const cost = Object.fromEntries(
      levels.rows.map((row) => [row.product_id, Number(row.unit_cost)]),
    );
    // Chairs: (4 * 50 + 40) / 4 = 60. Tables: (5 * 100 + 100) / 5 = 120.
    expect(cost[productA]).toBe(60);
    expect(cost[productB]).toBe(120);

    const lines = await pg.query(
      `SELECT amount, inventory_amount, cogs_amount FROM inventory_landed_cost_lines ORDER BY amount`,
    );
    expect(lines.rows).toHaveLength(2);
  });

  it("opens the posted allocation from its searchable list row", async () => {
    const { LandedCostsRepository } = await import("./repository");
    const list = await LandedCostsRepository.list(
      { companyId: company, search: "freight gmbh", page: 2, pageSize: 1 },
      viewer,
      logger,
      locale,
    );
    expect(list.success).toBe(true);
    if (!list.success) {
      return;
    }
    expect(list.data.total).toBe(1);
    expect(list.data.appliedPage).toBe(1);
    expect(list.data.appliedPageSize).toBe(1);
    expect(list.data.canManage).toBe(false);
    const [row] = list.data.rows;
    expect(row?.reference).toBe("FR-77");
    if (!row) {
      return;
    }
    const record = await LandedCostsRepository.get(
      row.id,
      viewer,
      logger,
      locale,
    );
    expect(record.success).toBe(true);
    if (record.success) {
      expect(record.data).toMatchObject({
        journalEntryId: row.journalEntryId,
        counterAccountName: expect.stringContaining("518"),
        amount: "200.00",
        inventoryAmount: "140.00",
        cogsAmount: "60.00",
      });
      expect(record.data.lines).toHaveLength(2);
    }
  });

  it("stops a second allocation beyond the bill's net amount", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        billId: bill,
        method: LandedCostMethod.QUANTITY,
        lots: "LOT-B",
        preview: true,
      },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
  });

  it("needs a weight per lot for the weight method", async () => {
    const { LandedCostAllocateRepository } =
      await import("./allocate/repository");
    const result = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        amount: 50,
        counterAccountId: freightAccount,
        method: LandedCostMethod.WEIGHT,
        lots: "LOT-A = 30\nLOT-B",
        preview: true,
      },
      owner,
      logger,
      locale,
    );
    expect(result.success).toBe(false);

    const weighted = await LandedCostAllocateRepository.allocate(
      {
        companyId: company,
        amount: 50,
        counterAccountId: freightAccount,
        method: LandedCostMethod.WEIGHT,
        lots: "LOT-A = 30\nLOT-B = 20",
        preview: true,
      },
      owner,
      logger,
      locale,
    );
    expect(weighted.success).toBe(true);
    if (weighted.success) {
      const byLot = Object.fromEntries(
        weighted.data.lines.map((line) => [line.lotNumber, line.amount]),
      );
      expect(byLot).toEqual({ "LOT-A": "30.00", "LOT-B": "20.00" });
    }
  });

  it("enforces the inventory + COGS = amount check in the table", async () => {
    let failed = false;
    try {
      await pg.query(
        `INSERT INTO inventory_landed_costs (company_id, reference, method, currency, amount, inventory_amount, cogs_amount, allocation_date, counter_account_id, created_by_user_id)
         VALUES ($1, 'X', 'enums.method.value', 'EUR', 10, 5, 4, '2026-12-01', $2, $3)`,
        [company, freightAccount, owner],
      );
    } catch {
      failed = true;
    }
    expect(failed).toBe(true);
  });
});
