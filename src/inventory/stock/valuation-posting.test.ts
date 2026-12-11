/**
 * Perpetual inventory valuation: every manual stock move books a balanced
 * Inventory entry at quantity x cost, in functional currency, or refuses the
 * whole move when the period is closed.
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
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import {
  LEDGER_BALANCES_SQL,
  LEDGER_TEST_TABLES_SQL,
  UNBALANCED_ENTRIES_SQL,
} from "./ledger-test-schema";
import { ValuationSkipReason } from "./valuation-enum";
import { movementValue, roundMoney } from "./valuation-posting";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const user = crypto.randomUUID();
const companyA = crypto.randomUUID(); // full chart, open period
const companyB = crypto.randomUUID(); // no Inventory account
const companyC = crypto.randomUUID(); // closed period
const warehouseA = crypto.randomUUID();
const warehouseB = crypto.randomUUID();
const warehouseC = crypto.randomUUID();
const productA = crypto.randomUUID();
const productLot = crypto.randomUUID();
const productB = crypto.randomUUID();
const productC = crypto.randomUUID();
const inventoryA = crypto.randomUUID();
const cogsA = crypto.randomUUID();
const opexA = crypto.randomUUID();
const foreignOpex = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Co', currency text, country text, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true, invited_by_user_id uuid, joined_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now());
    CREATE TABLE warehouses (id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL, code text NOT NULL, address text, negative_stock_policy text NOT NULL DEFAULT 'BLOCK', is_active boolean NOT NULL DEFAULT true, is_default boolean NOT NULL DEFAULT false, created_at timestamp DEFAULT now() NOT NULL, updated_at timestamp DEFAULT now() NOT NULL);
    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, owner_user_id uuid NOT NULL, name text NOT NULL DEFAULT 'Item', type text NOT NULL DEFAULT 'enums.productType.physical');
    CREATE TABLE stock_levels (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), warehouse_id uuid NOT NULL, product_id uuid NOT NULL, quantity_on_hand numeric(12,4) NOT NULL DEFAULT 0, quantity_reserved numeric(12,4) NOT NULL DEFAULT 0, quantity_on_order numeric(12,4) NOT NULL DEFAULT 0, reorder_point numeric(12,4), reorder_quantity numeric(12,4), unit_cost numeric(12,4), updated_at timestamp DEFAULT now() NOT NULL, UNIQUE (warehouse_id, product_id));
    CREATE TABLE stock_movements (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), warehouse_id uuid NOT NULL, product_id uuid NOT NULL, type text NOT NULL, quantity numeric(12,4) NOT NULL, unit_cost numeric(12,4), reference text, source_id uuid, source_type text, journal_entry_id uuid, notes text, created_by_user_id uuid NOT NULL, created_at timestamp DEFAULT now() NOT NULL);
    CREATE TABLE warehouse_transfers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, from_warehouse_id uuid NOT NULL, to_warehouse_id uuid NOT NULL, status text NOT NULL, reference text, notes text, created_by_user_id uuid NOT NULL, completed_at timestamp, created_at timestamp DEFAULT now() NOT NULL, updated_at timestamp DEFAULT now() NOT NULL);
    CREATE TABLE warehouse_transfer_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), transfer_id uuid NOT NULL, product_id uuid NOT NULL, quantity_requested numeric(12,4) NOT NULL, quantity_received numeric(12,4) NOT NULL DEFAULT 0);
    CREATE TABLE warehouse_bins (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, warehouse_id uuid NOT NULL, code text NOT NULL);
    CREATE TABLE inventory_cost_lots (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, warehouse_id uuid NOT NULL, product_id uuid NOT NULL, bin_id uuid, tracking_type text NOT NULL DEFAULT 'BATCH_LOT', lot_number text NOT NULL, serial_number text, received_at timestamp DEFAULT now() NOT NULL, expires_at date, initial_qty numeric(12,4) NOT NULL, remaining_qty numeric(12,4) NOT NULL, unit_cost_cents integer NOT NULL, currency text NOT NULL, functional_unit_cost numeric(14,4), source_reference text, status text NOT NULL DEFAULT 'OPEN', created_by_user_id uuid NOT NULL, created_at timestamp DEFAULT now() NOT NULL, updated_at timestamp DEFAULT now() NOT NULL);
    CREATE TABLE inventory_fifo_allocations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, lot_id uuid NOT NULL, warehouse_id uuid NOT NULL, product_id uuid NOT NULL, movement_reference text NOT NULL, issued_at timestamp DEFAULT now() NOT NULL, quantity_issued numeric(12,4) NOT NULL, unit_cost_cents integer NOT NULL, total_cost_cents integer NOT NULL, currency text NOT NULL, idempotency_key text NOT NULL, created_by_user_id uuid NOT NULL, created_at timestamp DEFAULT now() NOT NULL);
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await pg.query(
    `INSERT INTO companies (id, currency) VALUES ($1, 'EUR'), ($2, 'EUR'), ($3, 'EUR')`,
    [companyA, companyB, companyC],
  );
  for (const company of [companyA, companyB, companyC]) {
    await pg.query(
      `INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3)`,
      [company, user, CompanyMemberRole.OWNER],
    );
  }
  await pg.query(
    `INSERT INTO warehouses (id, company_id, name, code) VALUES
      ($1, $4, 'Main', 'A'), ($2, $5, 'Main', 'B'), ($3, $6, 'Main', 'C')`,
    [warehouseA, warehouseB, warehouseC, companyA, companyB, companyC],
  );
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id) VALUES
      ($1, $5, $8), ($2, $5, $8), ($3, $6, $8), ($4, $7, $8)`,
    [productA, productLot, productB, productC, companyA, companyB, companyC, user],
  );
  const accounts: Array<[string, string, string, string, string]> = [
    [inventoryA, companyA, "1140", AccountType.ASSET, AccountSubtype.INVENTORY],
    [cogsA, companyA, "5000", AccountType.EXPENSE, AccountSubtype.COGS],
    [opexA, companyA, "6000", AccountType.EXPENSE, AccountSubtype.OPEX],
    [foreignOpex, companyB, "6000", AccountType.EXPENSE, AccountSubtype.OPEX],
    [crypto.randomUUID(), companyB, "5000", AccountType.EXPENSE, AccountSubtype.COGS],
    [crypto.randomUUID(), companyC, "1140", AccountType.ASSET, AccountSubtype.INVENTORY],
    [crypto.randomUUID(), companyC, "5000", AccountType.EXPENSE, AccountSubtype.COGS],
  ];
  for (const [id, company, code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, type, subtype) VALUES ($1, $2, $3, $4, $5)`,
      [id, company, code, type, subtype],
    );
  }
  await pg.query(
    `INSERT INTO accounting_periods (company_id, start_date, end_date, status) VALUES
      ($1, '2020-01-01', '2099-12-31', $4), ($2, '2020-01-01', '2099-12-31', $4),
      ($3, '2020-01-01', '2099-12-31', $5)`,
    [companyA, companyB, companyC, PeriodStatus.OPEN, PeriodStatus.CLOSED],
  );
  await pg.query(
    `INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date) VALUES ('USD', 'EUR', 0.9, '2020-01-01')`,
  );
});
afterAll(() => pg.close());

interface PostedLine {
  code: string;
  type: string;
  amount: number;
}

async function entryLines(journalEntryId: string | null): Promise<PostedLine[]> {
  const { rows } = await pg.query<PostedLine>(
    `SELECT a.code, l.type, l.amount::float8 AS amount
     FROM journal_entry_lines l JOIN account_nodes a ON a.id = l.account_id
     WHERE l.journal_entry_id = $1 ORDER BY l.sort_order`,
    [journalEntryId],
  );
  return rows;
}

async function counts(warehouseId: string): Promise<{
  movements: number;
  entries: number;
}> {
  const { rows } = await pg.query<{ movements: number; entries: number }>(
    `SELECT (SELECT count(*)::int FROM stock_movements WHERE warehouse_id = $1) AS movements,
      (SELECT count(*)::int FROM journal_entries e JOIN warehouses w ON w.company_id = e.company_id WHERE w.id = $1) AS entries`,
    [warehouseId],
  );
  return rows[0] ?? { movements: -1, entries: -1 };
}

describe("stock valuation postings", () => {
  it("rounds values to cents from quantity x cost", () => {
    expect(movementValue(3, 3.3333)).toBe(10);
    expect(movementValue(-4, 4.25)).toBe(17);
    expect(roundMoney(0.125)).toBe(0.13);
  });

  it("receive books Dr Inventory / Cr COGS at qty x unit cost and links the movement", async () => {
    const { InventoryStockReceiveRepository } =
      await import("./receive/repository");
    const result = await InventoryStockReceiveRepository.receiveStock(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: 10,
        unitCost: 4.25,
        reference: "GR-1",
      },
      user,
      logger,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const valuation = result.data.result.valuation;
    expect(valuation.posted).toBe(true);
    expect(await entryLines(valuation.journalEntryId)).toEqual([
      { code: "1140", type: LineType.DEBIT, amount: 42.5 },
      { code: "5000", type: LineType.CREDIT, amount: 42.5 },
    ]);
    const { rows } = await pg.query<{ journalEntryId: string; sourceType: string }>(
      `SELECT m.journal_entry_id AS "journalEntryId", e.source_type AS "sourceType"
       FROM stock_movements m JOIN journal_entries e ON e.id = m.journal_entry_id WHERE m.id = $1`,
      [result.data.result.movementId],
    );
    expect(rows).toEqual([
      {
        journalEntryId: valuation.journalEntryId ?? "",
        sourceType: JournalSourceType.STOCK_MOVEMENT,
      },
    ]);
  });

  it("issue books Dr COGS / Cr Inventory at the moving average cost", async () => {
    const { InventoryStockIssueRepository } = await import("./issue/repository");
    const result = await InventoryStockIssueRepository.issueStock(
      { warehouseId: warehouseA, productId: productA, quantity: 4 },
      user,
      logger,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(
      await entryLines(result.data.result.valuation.journalEntryId),
    ).toEqual([
      { code: "5000", type: LineType.DEBIT, amount: 17 },
      { code: "1140", type: LineType.CREDIT, amount: 17 },
    ]);
  });

  it("adjust down books to the chosen counter account, adjust up at the given cost", async () => {
    const { InventoryStockAdjustRepository } =
      await import("./adjust/repository");
    const down = await InventoryStockAdjustRepository.adjustStock(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: -1,
        reason: "Broken",
        counterAccountId: opexA,
      },
      user,
      logger,
    );
    expect(down.success).toBe(true);
    const up = await InventoryStockAdjustRepository.adjustStock(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: 2,
        unitCost: 5,
        reason: "Found",
      },
      user,
      logger,
    );
    expect(up.success).toBe(true);
    if (!down.success || !up.success) {
      return;
    }
    expect(await entryLines(down.data.result.valuation.journalEntryId)).toEqual(
      [
        { code: "6000", type: LineType.DEBIT, amount: 4.25 },
        { code: "1140", type: LineType.CREDIT, amount: 4.25 },
      ],
    );
    expect(await entryLines(up.data.result.valuation.journalEntryId)).toEqual([
      { code: "1140", type: LineType.DEBIT, amount: 10 },
      { code: "5000", type: LineType.CREDIT, amount: 10 },
    ]);
  });

  it("refuses a counter account of another company without moving stock", async () => {
    const { InventoryStockIssueRepository } = await import("./issue/repository");
    const before = await counts(warehouseA);
    const result = await InventoryStockIssueRepository.issueStock(
      {
        warehouseId: warehouseA,
        productId: productA,
        quantity: 1,
        counterAccountId: foreignOpex,
      },
      user,
      logger,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
    expect(await counts(warehouseA)).toEqual(before);
  });

  it("lots book the functional value of a foreign-currency layer and the FIFO cost on issue", async () => {
    const { InventoryLotReceiveRepository } =
      await import("../lots/receive/repository");
    const { InventoryLotConsumeFifoRepository } =
      await import("../lots/consume-fifo/repository");
    const lot = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseA,
        productId: productLot,
        trackingType: "BATCH_LOT",
        lotNumber: "USD-1",
        quantity: 5,
        unitCostCents: 1000,
        currency: "USD",
      },
      user,
      logger,
    );
    expect(lot.success).toBe(true);
    if (!lot.success || !lot.data.valuation) {
      return;
    }
    // 5 x 10.00 USD x 0.9 = 45.00 EUR
    expect(await entryLines(lot.data.valuation.journalEntryId)).toEqual([
      { code: "1140", type: LineType.DEBIT, amount: 45 },
      { code: "5000", type: LineType.CREDIT, amount: 45 },
    ]);
    const { rows: level } = await pg.query<{ cost: number }>(
      `SELECT unit_cost::float8 AS cost FROM stock_levels WHERE warehouse_id = $1 AND product_id = $2`,
      [warehouseA, productLot],
    );
    expect(level).toEqual([{ cost: 9 }]);

    const issue = await InventoryLotConsumeFifoRepository.consumeFifo(
      {
        warehouseId: warehouseA,
        productId: productLot,
        quantity: 2,
        movementReference: "SO-1",
        idempotencyKey: "fifo-1",
        includeExpired: false,
      },
      user,
      logger,
    );
    expect(issue.success).toBe(true);
    if (!issue.success || !issue.data.valuation) {
      return;
    }
    // FIFO layer: 2 x 10.00 USD x 0.9 = 18.00 EUR
    expect(await entryLines(issue.data.valuation.journalEntryId)).toEqual([
      { code: "5000", type: LineType.DEBIT, amount: 18 },
      { code: "1140", type: LineType.CREDIT, amount: 18 },
    ]);
    const replay = await InventoryLotConsumeFifoRepository.consumeFifo(
      {
        warehouseId: warehouseA,
        productId: productLot,
        quantity: 2,
        movementReference: "SO-1",
        idempotencyKey: "fifo-1",
        includeExpired: false,
      },
      user,
      logger,
    );
    expect(replay.success && replay.data.valuation?.journalEntryId).toBe(
      issue.data.valuation.journalEntryId,
    );
  });

  it("keeps every entry balanced and Inventory equal to the stock value on hand", async () => {
    expect(
      (await pg.query(UNBALANCED_ENTRIES_SQL, [companyA])).rows,
    ).toEqual([]);
    const { rows } = await pg.query<{ code: string; balance: number }>(
      LEDGER_BALANCES_SQL,
      [companyA],
    );
    const inventory = rows.find((row) => row.code === "1140")?.balance;
    // productA: 10 x 4.25 - 4 x 4.25 - 1 x 4.25 + 2 x 5 = 31.25
    // productLot: 45 - 18 = 27
    expect(inventory).toBe(58.25);
  });

  it("moves stock without a booking when the chart has no Inventory account", async () => {
    const { InventoryStockReceiveRepository } =
      await import("./receive/repository");
    const result = await InventoryStockReceiveRepository.receiveStock(
      { warehouseId: warehouseB, productId: productB, quantity: 3, unitCost: 2 },
      user,
      logger,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.result.valuation).toEqual({
        posted: false,
        journalEntryId: null,
        reason: ValuationSkipReason.MISSING_ACCOUNTS,
      });
    }
    expect(await counts(warehouseB)).toEqual({ movements: 1, entries: 0 });
  });

  it("refuses a move into a closed period with zero writes", async () => {
    const { InventoryStockReceiveRepository } =
      await import("./receive/repository");
    const { InventoryLotReceiveRepository } =
      await import("../lots/receive/repository");
    const result = await InventoryStockReceiveRepository.receiveStock(
      { warehouseId: warehouseC, productId: productC, quantity: 3, unitCost: 2 },
      user,
      logger,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
    const lot = await InventoryLotReceiveRepository.receiveLot(
      {
        warehouseId: warehouseC,
        productId: productC,
        trackingType: "BATCH_LOT",
        lotNumber: "C-1",
        quantity: 1,
        unitCostCents: 100,
      },
      user,
      logger,
    );
    expect(lot.success).toBe(false);
    expect(await counts(warehouseC)).toEqual({ movements: 0, entries: 0 });
    const { rows } = await pg.query(
      `SELECT 1 FROM stock_levels WHERE warehouse_id = $1 UNION ALL SELECT 1 FROM inventory_cost_lots WHERE warehouse_id = $1`,
      [warehouseC],
    );
    expect(rows).toEqual([]);
  });

  it("refuses a move on a date no period covers when the company keeps periods (M18)", async () => {
    const companyD = crypto.randomUUID();
    const warehouseD = crypto.randomUUID();
    const productD = crypto.randomUUID();
    await pg.query(`INSERT INTO companies (id, currency) VALUES ($1, 'EUR')`, [
      companyD,
    ]);
    await pg.query(
      `INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3)`,
      [companyD, user, CompanyMemberRole.OWNER],
    );
    await pg.query(
      `INSERT INTO warehouses (id, company_id, name, code) VALUES ($1, $2, 'Main', 'D')`,
      [warehouseD, companyD],
    );
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id) VALUES ($1, $2, $3)`,
      [productD, companyD, user],
    );
    for (const [code, type, subtype] of [
      ["1140", AccountType.ASSET, AccountSubtype.INVENTORY],
      ["5000", AccountType.EXPENSE, AccountSubtype.COGS],
    ]) {
      await pg.query(
        `INSERT INTO account_nodes (company_id, code, type, subtype) VALUES ($1, $2, $3, $4)`,
        [companyD, code, type, subtype],
      );
    }
    // Only last century's year exists: today has no period.
    await pg.query(
      `INSERT INTO accounting_periods (company_id, start_date, end_date, status) VALUES ($1, '1999-01-01', '1999-12-31', $2)`,
      [companyD, PeriodStatus.OPEN],
    );
    const { InventoryStockReceiveRepository } =
      await import("./receive/repository");
    const result = await InventoryStockReceiveRepository.receiveStock(
      { warehouseId: warehouseD, productId: productD, quantity: 3, unitCost: 2 },
      user,
      logger,
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    expect(await counts(warehouseD)).toEqual({ movements: 0, entries: 0 });
  });

  it("books the cost catch-up when stock arrives over a negative level and stores the movement cost (M18)", async () => {
    const warehouseWarn = crypto.randomUUID();
    const productNeg = crypto.randomUUID();
    await pg.query(
      `INSERT INTO warehouses (id, company_id, name, code, negative_stock_policy) VALUES ($1, $2, 'Shop', 'A-WARN', 'WARN')`,
      [warehouseWarn, companyA],
    );
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id) VALUES ($1, $2, $3)`,
      [productNeg, companyA, user],
    );
    const { InventoryStockReceiveRepository } =
      await import("./receive/repository");
    const { InventoryStockIssueRepository } = await import("./issue/repository");
    const { InventoryStockAdjustRepository } =
      await import("./adjust/repository");
    const at = { warehouseId: warehouseWarn, productId: productNeg };
    expect(
      (
        await InventoryStockReceiveRepository.receiveStock(
          { ...at, quantity: 1, unitCost: 10 },
          user,
          logger,
        )
      ).success,
    ).toBe(true);
    // 6 out of 1 on hand: -5 units left at 10.00.
    expect(
      (
        await InventoryStockIssueRepository.issueStock(
          { ...at, quantity: 6 },
          user,
          logger,
        )
      ).success,
    ).toBe(true);
    const received = await InventoryStockReceiveRepository.receiveStock(
      { ...at, quantity: 10, unitCost: 20 },
      user,
      logger,
    );
    expect(received.success).toBe(true);
    // The 5 units issued short really cost 20.00, not 10.00: 50.00 to COGS.
    expect(
      await entryLines(
        received.success ? received.data.result.valuation.journalEntryId : null,
      ),
    ).toEqual([
      { code: "1140", type: LineType.DEBIT, amount: 200 },
      { code: "5000", type: LineType.CREDIT, amount: 200 },
      { code: "5000", type: LineType.DEBIT, amount: 50 },
      { code: "1140", type: LineType.CREDIT, amount: 50 },
    ]);
    // A positive adjustment without a cost keeps the average on the movement.
    expect(
      (
        await InventoryStockAdjustRepository.adjustStock(
          { ...at, quantity: 1, reason: "Found" },
          user,
          logger,
        )
      ).success,
    ).toBe(true);
    const { rows } = await pg.query<{ cost: number | null }>(
      `SELECT unit_cost::float8 AS cost FROM stock_movements WHERE warehouse_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [warehouseWarn],
    );
    expect(rows).toEqual([{ cost: 20 }]);
    // Ledger and stock agree: 6 units x 20.00 on hand.
    const { rows: value } = await pg.query<{ gl: number }>(
      `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.amount ELSE -l.amount END), 0)::float8 AS gl
       FROM journal_entry_lines l JOIN stock_movements m ON m.journal_entry_id = l.journal_entry_id
       WHERE m.warehouse_id = $1 AND l.account_id = $2`,
      [warehouseWarn, inventoryA],
    );
    expect(value).toEqual([{ gl: 120 }]);
  });
  it("issues lots at their historical functional cost and keeps the average of what is left (M17)", async () => {
    const { InventoryLotReceiveRepository } =
      await import("../lots/receive/repository");
    const { InventoryLotConsumeFifoRepository } =
      await import("../lots/consume-fifo/repository");
    const warehouseFifo = crypto.randomUUID();
    const productUsd = crypto.randomUUID();
    const productEur = crypto.randomUUID();
    await pg.query(
      `INSERT INTO warehouses (id, company_id, name, code) VALUES ($1, $2, 'Lots', 'A-FIFO')`,
      [warehouseFifo, companyA],
    );
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id) VALUES ($1, $3, $4), ($2, $3, $4)`,
      [productUsd, productEur, companyA, user],
    );
    // USD gets dearer after the receipt: 1 USD = 1.00 EUR from February.
    await pg.query(
      `INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date) VALUES ('USD', 'EUR', 1, '2026-02-01')`,
    );
    const receive = (
      productId: string,
      lotNumber: string,
      unitCostCents: number,
      currency: string,
      receivedAt: string,
    ): ReturnType<typeof InventoryLotReceiveRepository.receiveLot> =>
      InventoryLotReceiveRepository.receiveLot(
        {
          warehouseId: warehouseFifo,
          productId,
          trackingType: "BATCH_LOT",
          lotNumber,
          quantity: 10,
          unitCostCents,
          currency,
          receivedAt,
        },
        user,
        logger,
      );
    const consume = (
      productId: string,
      key: string,
    ): ReturnType<typeof InventoryLotConsumeFifoRepository.consumeFifo> =>
      InventoryLotConsumeFifoRepository.consumeFifo(
        {
          warehouseId: warehouseFifo,
          productId,
          quantity: 10,
          movementReference: key,
          idempotencyKey: key,
          includeExpired: false,
          issuedAt: "2026-02-15T10:00:00Z",
        },
        user,
        logger,
      );

    // 10 x 100 USD at 0.90 = 900 EUR in; out at the same 900, not 1,000.
    expect(
      (await receive(productUsd, "USD-M17", 10_000, "USD", "2026-01-10T10:00:00Z"))
        .success,
    ).toBe(true);
    const usdIssue = await consume(productUsd, "m17-usd");
    expect(
      await entryLines(
        usdIssue.success ? (usdIssue.data.valuation?.journalEntryId ?? null) : null,
      ),
    ).toEqual([
      { code: "5000", type: LineType.DEBIT, amount: 900 },
      { code: "1140", type: LineType.CREDIT, amount: 900 },
    ]);

    // Lots 10 @ 10 and 10 @ 20: issuing the first leaves 10 @ 20 on hand.
    expect(
      (await receive(productEur, "EUR-1", 1000, "EUR", "2026-01-10T10:00:00Z"))
        .success,
    ).toBe(true);
    expect(
      (await receive(productEur, "EUR-2", 2000, "EUR", "2026-01-11T10:00:00Z"))
        .success,
    ).toBe(true);
    expect((await consume(productEur, "m17-eur")).success).toBe(true);
    const { rows } = await pg.query<{ product: string; qty: number; cost: number }>(
      `SELECT product_id AS product, quantity_on_hand::float8 AS qty, unit_cost::float8 AS cost
       FROM stock_levels WHERE warehouse_id = $1 ORDER BY quantity_on_hand`,
      [warehouseFifo],
    );
    expect(rows).toEqual([
      { product: productUsd, qty: 0, cost: 90 },
      { product: productEur, qty: 10, cost: 20 },
    ]);
  });

  it("books the cost catch-up when a transfer arrives in a warehouse with negative stock (M18)", async () => {
    const { InventoryTransferReceiveRepository } =
      await import("../transfer/[transferId]/receive/repository");
    const { TransferStatus } = await import("../enum");
    const source = crypto.randomUUID();
    const target = crypto.randomUUID();
    const product = crypto.randomUUID();
    const transfer = crypto.randomUUID();
    await pg.query(
      `INSERT INTO warehouses (id, company_id, name, code, negative_stock_policy) VALUES
        ($1, $3, 'Store', 'A-SRC', 'WARN'), ($2, $3, 'Shop', 'A-DST', 'WARN')`,
      [source, target, companyA],
    );
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id) VALUES ($1, $2, $3)`,
      [product, companyA, user],
    );
    // The shop sold 5 it did not have, at its old average of 10.00.
    await pg.query(
      `INSERT INTO stock_levels (warehouse_id, product_id, quantity_on_hand, unit_cost) VALUES ($1, $2, -5, 10)`,
      [target, product],
    );
    // 10 units left the store at 20.00 and are on the way.
    await pg.query(
      `INSERT INTO warehouse_transfers (id, company_id, from_warehouse_id, to_warehouse_id, status, created_by_user_id) VALUES ($1, $2, $3, $4, $5, $6)`,
      [transfer, companyA, source, target, TransferStatus.IN_TRANSIT, user],
    );
    await pg.query(
      `INSERT INTO warehouse_transfer_items (transfer_id, product_id, quantity_requested) VALUES ($1, $2, 10)`,
      [transfer, product],
    );
    await pg.query(
      `INSERT INTO stock_movements (warehouse_id, product_id, type, quantity, unit_cost, source_id, source_type, created_by_user_id) VALUES ($1, $2, 'TRANSFER_OUT', -10, 20, $3, 'WAREHOUSE_TRANSFER', $4)`,
      [source, product, transfer, user],
    );
    const received = await InventoryTransferReceiveRepository.receiveTransfer(
      { transferId: transfer },
      user,
      logger,
    );
    expect(received.success).toBe(true);
    const { rows } = await pg.query<{ id: string; source: string }>(
      `SELECT id, source_type AS source FROM journal_entries WHERE source_id = $1`,
      [transfer],
    );
    expect(rows.map((row) => row.source)).toEqual([
      JournalSourceType.STOCK_MOVEMENT,
    ]);
    // The 5 units sold short really cost 20.00: 50.00 more to COGS.
    expect(await entryLines(rows[0]?.id ?? null)).toEqual([
      { code: "5000", type: LineType.DEBIT, amount: 50 },
      { code: "1140", type: LineType.CREDIT, amount: 50 },
    ]);
    const { rows: level } = await pg.query<{ qty: number; cost: number }>(
      `SELECT quantity_on_hand::float8 AS qty, unit_cost::float8 AS cost FROM stock_levels WHERE warehouse_id = $1 AND product_id = $2`,
      [target, product],
    );
    expect(level).toEqual([{ qty: 5, cost: 20 }]);
  });
});
