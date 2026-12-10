/**
 * Bill approval with a purchase price difference, on an isolated PGlite
 * ledger:
 *  - a posting failure (no payable account) rolls back the stock
 *    revaluation too; after the fix the retry revalues exactly once
 *    (10 on hand @ 100, billed @ 120 -> unit cost 120, never 140);
 *  - a downward difference larger than the value on hand floors the stock
 *    at 0 and books the rest to cost of goods sold
 *    (PO1 10 @ 100 + PO2 90 @ 10 -> 100 @ 19, sell 95 -> 5 @ 19 = 95;
 *     PO1 billed @ 10: difference -900, half on hand -> -450 capped at -95,
 *     COGS -805, unit cost 0).
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import {
  LEDGER_BALANCES_SQL,
  LEDGER_TEST_TABLES_SQL,
  UNBALANCED_ENTRIES_SQL,
} from "@/inventory/stock/ledger-test-schema";
import { BillStatus } from "@/payment/enum";
import { ProductType } from "@/products/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const user = crypto.randomUUID();
const company = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const vendor = crypto.randomUUID();
const warehouse = crypto.randomUUID();
const product = crypto.randomUUID();
const service = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL, recorded_by uuid, recorded_at timestamp DEFAULT now(), PRIMARY KEY (company_id, effective_from));
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE warehouses (id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL DEFAULT 'Main', code text NOT NULL DEFAULT 'MAIN', negative_stock_policy text NOT NULL DEFAULT 'BLOCK', is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, owner_user_id uuid, type text NOT NULL);
    CREATE TABLE stock_levels (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), warehouse_id uuid NOT NULL, product_id uuid NOT NULL, quantity_on_hand numeric(12,4) NOT NULL DEFAULT 0, quantity_reserved numeric(12,4) NOT NULL DEFAULT 0, quantity_on_order numeric(12,4) NOT NULL DEFAULT 0, reorder_point numeric(12,4), reorder_quantity numeric(12,4), unit_cost numeric(12,4), updated_at timestamp DEFAULT now() NOT NULL, UNIQUE (warehouse_id, product_id));
    CREATE TABLE stock_movements (id uuid PRIMARY KEY, warehouse_id uuid NOT NULL, product_id uuid NOT NULL, type text NOT NULL, quantity numeric(12,4) NOT NULL, unit_cost numeric(12,4), reference text, source_id uuid, source_type text, journal_entry_id uuid, notes text, created_by_user_id uuid NOT NULL, created_at timestamp DEFAULT now() NOT NULL);
    CREATE TABLE purchasing_vendors (id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL, vat_number text, default_payment_terms_days int, partner_id uuid, is_active boolean NOT NULL DEFAULT true, bank_counterparty_names jsonb NOT NULL DEFAULT '[]'::jsonb);
    CREATE TABLE bank_statement_lines (id uuid PRIMARY KEY, company_id uuid NOT NULL, booked_date date NOT NULL, amount numeric(14,4) NOT NULL, currency text NOT NULL, native_amount numeric(14,4), native_currency text, counterparty text, description text, supplier_bill_id uuid);
    CREATE TABLE bank_statement_line_splits (id uuid PRIMARY KEY, bank_statement_line_id uuid NOT NULL, company_id uuid NOT NULL, target_type text NOT NULL, account_id uuid, amount numeric(14,4) NOT NULL, created_journal_entry_id uuid);
    CREATE TABLE purchase_orders (id uuid PRIMARY KEY, company_id uuid NOT NULL, vendor_id uuid NOT NULL, po_number text NOT NULL, status text NOT NULL, currency text NOT NULL, delivery_warehouse_id uuid, bill_id uuid, received_at timestamp, updated_at timestamp);
    CREATE TABLE purchase_order_lines (id uuid PRIMARY KEY, po_id uuid NOT NULL, product_id uuid, description text NOT NULL, quantity numeric(12,4) NOT NULL, unit_price numeric(12,4) NOT NULL, tax_rate numeric(12,4) NOT NULL DEFAULT 0, tax_amount numeric(12,4) NOT NULL DEFAULT 0, line_total numeric(12,4) NOT NULL, quantity_received numeric(12,4) NOT NULL DEFAULT 0, quantity_billed numeric(12,4) NOT NULL DEFAULT 0, sort_order int DEFAULT 0);
    CREATE TABLE purchase_receipts (id uuid PRIMARY KEY, po_id uuid NOT NULL, warehouse_id uuid, received_by_user_id uuid NOT NULL, received_at timestamp DEFAULT now() NOT NULL, journal_entry_id uuid, notes text);
    CREATE TABLE purchase_receipt_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), receipt_id uuid NOT NULL, po_line_id uuid NOT NULL, quantity_received numeric(12,4) NOT NULL, unit_cost numeric(12,4));
    CREATE TABLE payment_bills (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, supplier_name text, supplier_vat_number text, vendor_id uuid, purchase_order_id uuid, bill_number text, bill_date timestamp, due_date timestamp, currency text, status text DEFAULT 'enums.billStatus.DRAFT', subtotal numeric(12,4) DEFAULT 0, tax_amount numeric(12,4) DEFAULT 0, total numeric(12,4) DEFAULT 0, notes text, journal_entry_id uuid, paid_at timestamp, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now());
    CREATE TABLE accounting_import_applications (company_id uuid, bill_id uuid);
    CREATE TABLE bill_mailbox_review (company_id uuid, bill_id uuid);
    CREATE TABLE payment_bill_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text, product_id uuid, purchase_order_line_id uuid, expense_account_id uuid, quantity numeric(12,4) DEFAULT 1, unit_price numeric(12,4) DEFAULT 0, tax_rate numeric(12,4) DEFAULT 0, tax_amount numeric(12,4) DEFAULT 0, line_total numeric(12,4) DEFAULT 0, sort_order int DEFAULT 0, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(), dimension_id uuid);
    ${LEDGER_TEST_TABLES_SQL}
  `);
  for (const migration of [
    "20261207002501_accounting_originals.sql",
    "20261207112640_bill_duplicate_review_queue.sql",
  ]) {
    const file = new URL(`../../../../../drizzle/${migration}`, import.meta.url);
    await pg.exec(await Bun.file(file).text());
  }
  await pg.query(
    `INSERT INTO companies (id, currency, country, name) VALUES ($1, 'EUR', 'SK', 'Buyer'), ($2, 'EUR', 'SK', 'Other')`,
    [company, otherCompany],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true)`,
    [company, user, CompanyMemberRole.OWNER],
  );
  await pg.query(`INSERT INTO warehouses (id, company_id) VALUES ($1, $2)`, [
    warehouse,
    company,
  ]);
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id, type) VALUES ($1, $3, $4, $5), ($2, $3, $4, $6)`,
    [product, service, company, user, ProductType.PHYSICAL, ProductType.SERVICE],
  );
  await pg.query(
    `INSERT INTO purchasing_vendors (id, company_id, name, default_payment_terms_days) VALUES ($1, $2, 'Box Supplier', 30)`,
    [vendor, company],
  );
  const accounts: Array<[string, string, string]> = [
    ["132", AccountType.ASSET, AccountSubtype.INVENTORY],
    ["326", AccountType.LIABILITY, AccountSubtype.GOODS_RECEIVED_NOT_INVOICED],
    ["321", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE],
    ["343", AccountType.ASSET, AccountSubtype.VAT_RECEIVABLE],
    ["504", AccountType.EXPENSE, AccountSubtype.COGS],
    ["518", AccountType.EXPENSE, AccountSubtype.OPEX],
  ];
  for (const [code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (company_id, code, type, subtype) VALUES ($1, $2, $3, $4)`,
      [company, code, type, subtype],
    );
  }
  await pg.query(
    `INSERT INTO accounting_periods (company_id, start_date, end_date, status) VALUES ($1, '2020-01-01', '2099-12-31', $2)`,
    [company, PeriodStatus.OPEN],
  );
});
afterAll(() => pg.close());

async function newOrder(
  lines: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>,
): Promise<{ poId: string; lineIds: string[] }> {
  const poId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO purchase_orders (id, company_id, vendor_id, po_number, status, currency, delivery_warehouse_id)
     VALUES ($1, $2, $3, $4, 'enums.poStatus.confirmed', 'EUR', $5)`,
    [poId, company, vendor, `PO-${poId.slice(0, 6)}`, warehouse],
  );
  const lineIds: string[] = [];
  for (const [index, line] of lines.entries()) {
    const id = crypto.randomUUID();
    lineIds.push(id);
    const net = line.quantity * line.unitPrice;
    const tax = Math.round(net * line.taxRate * 100) / 100;
    await pg.query(
      `INSERT INTO purchase_order_lines (id, po_id, product_id, description, quantity, unit_price, tax_rate, tax_amount, line_total, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        poId,
        line.productId,
        `Line ${index + 1}`,
        line.quantity,
        line.unitPrice,
        line.taxRate,
        tax,
        net + tax,
        index,
      ],
    );
  }
  return { poId, lineIds };
}

async function receive(
  poId: string,
  lines: Array<{ poLineId: string; quantityReceived: number }>,
): ReturnType<
  typeof import("@/purchasing/order/[poId]/receive/repository").OrderReceiveRepository.receiveOrder
> {
  const { OrderReceiveRepository } =
    await import("@/purchasing/order/[poId]/receive/repository");
  return OrderReceiveRepository.receiveOrder(
    poId,
    user,
    { lines, notes: undefined, warehouseId: undefined },
    logger,
  );
}

async function convert(poId: string): ReturnType<
  typeof import("@/purchasing/order/[poId]/convert-to-bill/repository").OrderConvertToBillRepository.convertToBill
> {
  const { OrderConvertToBillRepository } =
    await import("@/purchasing/order/[poId]/convert-to-bill/repository");
  return OrderConvertToBillRepository.convertToBill(poId, user, logger);
}

async function approve(
  billId: string,
  acceptPriceDifference?: boolean,
): ReturnType<
  typeof import("@/payment/bill/[billId]/approve/repository").BillApproveRepository.approveBill
> {
  const { BillApproveRepository } =
    await import("@/payment/bill/[billId]/approve/repository");
  return BillApproveRepository.approveBill(
    user,
    { billId },
    logger,
    defaultLocale,
    { acceptPriceDifference },
  );
}

interface PostedLine {
  code: string;
  type: string;
  amount: number;
}

async function entryLines(journalEntryId: string | null): Promise<PostedLine[]> {
  const { rows } = await pg.query<PostedLine>(
    `SELECT a.code, l.type, l.amount::float8 AS amount
     FROM journal_entry_lines l JOIN account_nodes a ON a.id = l.account_id
     WHERE l.journal_entry_id = $1 ORDER BY a.code, l.type`,
    [journalEntryId],
  );
  return rows;
}

async function balances(): Promise<Record<string, number>> {
  const { rows } = await pg.query<{ code: string; balance: number }>(
    LEDGER_BALANCES_SQL,
    [company],
  );
  return Object.fromEntries(rows.map((row) => [row.code, row.balance]));
}

async function unitCost(productId: string): Promise<number | null> {
  const { rows } = await pg.query<{ cost: number | null }>(
    `SELECT unit_cost::float8 AS cost FROM stock_levels WHERE warehouse_id = $1 AND product_id = $2`,
    [warehouse, productId],
  );
  return rows[0]?.cost ?? null;
}

async function newProduct(): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO catalog_products (id, company_id, owner_user_id, type) VALUES ($1, $2, $3, $4)`,
    [id, company, user, ProductType.PHYSICAL],
  );
  return id;
}

/** PO of `quantity` @ `price`, fully received, converted to a bill re-priced at `billedPrice`. */
async function receivedBill(
  productId: string,
  quantity: number,
  price: number,
  billedPrice: number,
): Promise<string> {
  const { poId, lineIds } = await newOrder([
    { productId, quantity, unitPrice: price, taxRate: 0 },
  ]);
  const poLineId = lineIds[0] ?? "";
  expect(
    (await receive(poId, [{ poLineId, quantityReceived: quantity }])).success,
  ).toBe(true);
  const bill = await convert(poId);
  expect(bill.success).toBe(true);
  const billId = bill.success ? bill.data.result.billId : "";
  const total = quantity * billedPrice;
  await pg.query(
    `UPDATE payment_bill_lines SET unit_price = $2, line_total = $3 WHERE bill_id = $1`,
    [billId, billedPrice, total],
  );
  await pg.query(
    `UPDATE payment_bills SET subtotal = $2, total = $2 WHERE id = $1`,
    [billId, total],
  );
  return billId;
}

describe("bill approval with a price difference", () => {
  it("rolls the stock revaluation back when the journal posting fails, and revalues once on retry", async () => {
    const productId = await newProduct();
    const billId = await receivedBill(productId, 10, 100, 120);
    expect(await unitCost(productId)).toBe(100);

    // No payable account: the journal entry cannot be posted.
    await pg.query(
      `UPDATE account_nodes SET subtype = $3 WHERE company_id = $1 AND code = $2`,
      [company, "321", AccountSubtype.OTHER],
    );
    const failed = await approve(billId, true);
    expect(failed.success).toBe(false);
    expect(await unitCost(productId)).toBe(100);
    const { rows: billRows } = await pg.query<{
      status: string;
      journal_entry_id: string | null;
    }>(`SELECT status, journal_entry_id FROM payment_bills WHERE id = $1`, [
      billId,
    ]);
    expect(billRows[0]?.status).toBe(BillStatus.RECEIVED);
    expect(billRows[0]?.journal_entry_id ?? null).toBeNull();
    const { rows: entries } = await pg.query(
      `SELECT id FROM journal_entries WHERE source_id = $1`,
      [billId],
    );
    expect(entries).toEqual([]);

    await pg.query(
      `UPDATE account_nodes SET subtype = $3 WHERE company_id = $1 AND code = $2`,
      [company, "321", AccountSubtype.ACCOUNTS_PAYABLE],
    );
    const approved = await approve(billId, true);
    expect(approved.success).toBe(true);
    if (!approved.success) {
      return;
    }
    expect(approved.data.status).toBe(BillStatus.APPROVED);
    // +200 on 10 units on hand, exactly once.
    expect(await unitCost(productId)).toBe(120);
    expect(await entryLines(approved.data.journalEntryId)).toEqual([
      { code: "132", type: LineType.DEBIT, amount: 200 },
      { code: "321", type: LineType.CREDIT, amount: 1200 },
      { code: "326", type: LineType.DEBIT, amount: 1000 },
    ]);
    expect((await pg.query(UNBALANCED_ENTRIES_SQL, [company])).rows).toEqual(
      [],
    );
  });

  it("never drives the stock value below zero on a downward price difference", async () => {
    const productId = await newProduct();
    const expensive = await newOrder([
      { productId, quantity: 10, unitPrice: 100, taxRate: 0 },
    ]);
    const cheap = await newOrder([
      { productId, quantity: 90, unitPrice: 10, taxRate: 0 },
    ]);
    for (const order of [expensive, cheap]) {
      const poLineId = order.lineIds[0] ?? "";
      const quantityReceived = order === expensive ? 10 : 90;
      expect(
        (await receive(order.poId, [{ poLineId, quantityReceived }])).success,
      ).toBe(true);
    }
    expect(await unitCost(productId)).toBe(19);
    const { InventoryStockIssueRepository } =
      await import("@/inventory/stock/issue/repository");
    expect(
      (
        await InventoryStockIssueRepository.issueStock(
          { warehouseId: warehouse, productId, quantity: 95 },
          user,
          logger,
        )
      ).success,
    ).toBe(true);

    const bill = await convert(expensive.poId);
    expect(bill.success).toBe(true);
    if (!bill.success) {
      return;
    }
    const billId = bill.data.result.billId;
    await pg.query(
      `UPDATE payment_bill_lines SET unit_price = 10, line_total = 100 WHERE bill_id = $1`,
      [billId],
    );
    await pg.query(
      `UPDATE payment_bills SET subtotal = 100, total = 100 WHERE id = $1`,
      [billId],
    );
    const before = (await balances())["132"] ?? 0;
    const approved = await approve(billId, true);
    expect(approved.success).toBe(true);
    if (!approved.success) {
      return;
    }
    // 5 left @ 19 = 95: Inventory gives up 95, never more; COGS takes 805.
    expect(await entryLines(approved.data.journalEntryId)).toEqual([
      { code: "132", type: LineType.CREDIT, amount: 95 },
      { code: "321", type: LineType.CREDIT, amount: 100 },
      { code: "326", type: LineType.DEBIT, amount: 1000 },
      { code: "504", type: LineType.CREDIT, amount: 805 },
    ]);
    expect(await unitCost(productId)).toBe(0);
    expect(Math.round(((await balances())["132"] ?? 0) * 100) / 100).toBe(
      Math.round((before - 95) * 100) / 100,
    );
    expect((await pg.query(UNBALANCED_ENTRIES_SQL, [company])).rows).toEqual(
      [],
    );
  });
});
