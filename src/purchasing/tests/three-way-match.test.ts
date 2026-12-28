/**
 * Three-way match workflow, in process on an isolated PGlite ledger:
 * PO 10 @ 5.00 -> receive 6 -> bill 6 @ 5.00 -> receive 4 -> bill 4 @ 5.20
 * (refused without, approved with the price-difference flag) -> PO BILLED.
 * The trial balance ends with GRNI = 0, Inventory = value on hand, AP = bills.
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
import { PurchaseOrderStatus } from "@/purchasing/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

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
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE bank_statement_lines (id uuid PRIMARY KEY, company_id uuid NOT NULL, booked_date date NOT NULL, amount numeric(14,4) NOT NULL, currency text NOT NULL, native_amount numeric(14,4), native_currency text, counterparty text, description text, supplier_bill_id uuid);
    CREATE TABLE bank_statement_line_splits (id uuid PRIMARY KEY, bank_statement_line_id uuid NOT NULL, company_id uuid NOT NULL, target_type text NOT NULL, account_id uuid, amount numeric(14,4) NOT NULL, created_journal_entry_id uuid);
    CREATE TABLE purchase_orders (id uuid PRIMARY KEY, company_id uuid NOT NULL, vendor_id uuid NOT NULL, po_number text NOT NULL, status text NOT NULL, currency text NOT NULL, delivery_warehouse_id uuid, bill_id uuid, received_at timestamp, updated_at timestamp);
    CREATE TABLE purchase_order_lines (id uuid PRIMARY KEY, po_id uuid NOT NULL, product_id uuid, description text NOT NULL, quantity numeric(12,4) NOT NULL, unit_price numeric(12,4) NOT NULL, tax_rate numeric(12,4) NOT NULL DEFAULT 0, tax_amount numeric(12,4) NOT NULL DEFAULT 0, line_total numeric(12,4) NOT NULL, quantity_received numeric(12,4) NOT NULL DEFAULT 0, quantity_billed numeric(12,4) NOT NULL DEFAULT 0, sort_order int DEFAULT 0);
    CREATE TABLE purchase_receipts (id uuid PRIMARY KEY, po_id uuid NOT NULL, warehouse_id uuid, received_by_user_id uuid NOT NULL, received_at timestamp DEFAULT now() NOT NULL, journal_entry_id uuid, notes text);
    CREATE TABLE purchase_receipt_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), receipt_id uuid NOT NULL, po_line_id uuid NOT NULL, quantity_received numeric(12,4) NOT NULL, unit_cost numeric(12,4));
    CREATE TABLE payment_bills (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, supplier_name text, supplier_vat_number text, vendor_id uuid, purchase_order_id uuid, bill_number text, bill_date timestamp, due_date timestamp, currency text, status text DEFAULT 'enums.billStatus.DRAFT', subtotal numeric(12,4) DEFAULT 0, tax_amount numeric(12,4) DEFAULT 0, total numeric(12,4) DEFAULT 0, notes text, journal_entry_id uuid, paid_at timestamp, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now());
    CREATE TABLE accounting_import_applications (company_id uuid, bill_id uuid);
    CREATE TABLE bill_mailbox_review (
      namespace text, uid_validity text, uid text, issue text, evidence text,
      company_id uuid, vendor_id uuid, bill_id uuid, status text
    );
    CREATE TABLE payment_bill_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text, product_id uuid, purchase_order_line_id uuid, expense_account_id uuid, quantity numeric(12,4) DEFAULT 1, unit_price numeric(12,4) DEFAULT 0, tax_rate numeric(12,4) DEFAULT 0, tax_amount numeric(12,4) DEFAULT 0, line_total numeric(12,4) DEFAULT 0, sort_order int DEFAULT 0, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(), dimension_id uuid);
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  for (const migration of [
    "20261207002501_accounting_originals.sql",
    "20261207112640_bill_duplicate_review_queue.sql",
  ]) {
    const file = new URL(`../../../drizzle/${migration}`, import.meta.url);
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
    `INSERT INTO contact_partners (id, company_id, name, vendor_payment_terms_days, is_vendor) VALUES ($1, $2, 'Box Supplier', 30, true)`,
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
  typeof import("../order/[poId]/receive/repository").OrderReceiveRepository.receiveOrder
> {
  const { OrderReceiveRepository } =
    await import("../order/[poId]/receive/repository");
  return OrderReceiveRepository.receiveOrder(
    poId,
    user,
    { lines, notes: undefined, warehouseId: undefined },
    logger,
  );
}

async function convert(poId: string): ReturnType<
  typeof import("../order/[poId]/convert-to-bill/repository").OrderConvertToBillRepository.convertToBill
> {
  const { OrderConvertToBillRepository } =
    await import("../order/[poId]/convert-to-bill/repository");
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

describe("purchase three-way match", () => {
  it("receives, bills in two steps with a price difference and ends with GRNI at zero", async () => {
    const { poId, lineIds } = await newOrder([
      { productId: product, quantity: 10, unitPrice: 5, taxRate: 0.2 },
    ]);
    const poLineId = lineIds[0] ?? "";

    // Nothing received yet: nothing to bill.
    expect((await convert(poId)).success).toBe(false);

    // Receive 6: Dr Inventory 30 / Cr GRNI 30.
    const first = await receive(poId, [{ poLineId, quantityReceived: 6 }]);
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.result.valuation?.posted).toBe(true);
    expect(
      await entryLines(first.data.result.valuation?.journalEntryId ?? null),
    ).toEqual([
      { code: "132", type: LineType.DEBIT, amount: 30 },
      { code: "326", type: LineType.CREDIT, amount: 30 },
    ]);
    const { rows: receiptRows } = await pg.query<{
      cost: number;
      linked: boolean;
    }>(
      `SELECT l.unit_cost::float8 AS cost, r.journal_entry_id IS NOT NULL AS linked
       FROM purchase_receipt_lines l JOIN purchase_receipts r ON r.id = l.receipt_id WHERE r.po_id = $1`,
      [poId],
    );
    expect(receiptRows).toEqual([{ cost: 5, linked: true }]);

    // Bill the 6 received units at the PO price.
    const firstBill = await convert(poId);
    expect(firstBill.success).toBe(true);
    if (!firstBill.success) {
      return;
    }
    expect(firstBill.data.result.fullyBilled).toBe(false);
    const firstBillId = firstBill.data.result.billId;
    const { rows: firstBillRows } = await pg.query(
      `SELECT b.vendor_id, b.purchase_order_id, b.total::float8 AS total, l.quantity::float8 AS qty, l.purchase_order_line_id
       FROM payment_bills b JOIN payment_bill_lines l ON l.bill_id = b.id WHERE b.id = $1`,
      [firstBillId],
    );
    expect(firstBillRows).toEqual([
      {
        vendor_id: vendor,
        purchase_order_id: poId,
        total: 36,
        qty: 6,
        purchase_order_line_id: poLineId,
      },
    ]);
    // Everything received is billed: a second conversion has nothing to bill.
    expect((await convert(poId)).success).toBe(false);

    // Approve: GRNI cleared 30, VAT 6, AP 36.
    const firstApproval = await approve(firstBillId);
    expect(firstApproval.success).toBe(true);
    if (!firstApproval.success) {
      return;
    }
    expect(await entryLines(firstApproval.data.journalEntryId)).toEqual([
      { code: "321", type: LineType.CREDIT, amount: 36 },
      { code: "326", type: LineType.DEBIT, amount: 30 },
      { code: "343", type: LineType.DEBIT, amount: 6 },
    ]);

    // Receive the remaining 4: PO fully received.
    const second = await receive(poId, [{ poLineId, quantityReceived: 4 }]);
    expect(second.success && second.data.result.status).toBe("enums.poStatus.received");

    // Bill the 4, the supplier charges 5.20 instead of 5.00.
    const secondBill = await convert(poId);
    expect(secondBill.success).toBe(true);
    if (!secondBill.success) {
      return;
    }
    expect(secondBill.data.result.fullyBilled).toBe(true);
    const secondBillId = secondBill.data.result.billId;
    expect(secondBill.data.result.billNumber.endsWith("-2")).toBe(true);
    await pg.query(
      `UPDATE payment_bill_lines SET unit_price = 5.2, tax_amount = 4.16, line_total = 24.96 WHERE bill_id = $1`,
      [secondBillId],
    );
    await pg.query(
      `UPDATE payment_bills SET subtotal = 20.8, tax_amount = 4.16, total = 24.96 WHERE id = $1`,
      [secondBillId],
    );

    // 4% above the PO price: refused without the explicit flag, nothing posted.
    const refused = await approve(secondBillId);
    expect(refused.success).toBe(false);
    if (!refused.success) {
      expect(refused.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
      expect(refused.message).toContain("Line 1");
    }
    const { rows: stillReceived } = await pg.query(
      `SELECT status, journal_entry_id FROM payment_bills WHERE id = $1`,
      [secondBillId],
    );
    expect(stillReceived).toEqual([
      { status: BillStatus.RECEIVED, journal_entry_id: null },
    ]);

    // With the flag: all 10 units are on hand, so the 0.80 difference
    // revalues Inventory and the moving average cost becomes 5.08.
    const accepted = await approve(secondBillId, true);
    expect(accepted.success).toBe(true);
    if (!accepted.success) {
      return;
    }
    expect(await entryLines(accepted.data.journalEntryId)).toEqual([
      { code: "132", type: LineType.DEBIT, amount: 0.8 },
      { code: "321", type: LineType.CREDIT, amount: 24.96 },
      { code: "326", type: LineType.DEBIT, amount: 20 },
      { code: "343", type: LineType.DEBIT, amount: 4.16 },
    ]);
    const { rows: level } = await pg.query<{ qty: number; cost: number }>(
      `SELECT quantity_on_hand::float8 AS qty, unit_cost::float8 AS cost FROM stock_levels WHERE warehouse_id = $1 AND product_id = $2`,
      [warehouse, product],
    );
    expect(level).toEqual([{ qty: 10, cost: 5.08 }]);

    const { rows: order } = await pg.query(
      `SELECT o.status, o.bill_id, l.quantity_billed::float8 AS billed
       FROM purchase_orders o JOIN purchase_order_lines l ON l.po_id = o.id WHERE o.id = $1`,
      [poId],
    );
    expect(order).toEqual([
      { status: "enums.poStatus.billed", bill_id: secondBillId, billed: 10 },
    ]);

    // Trial balance: GRNI 0, Inventory = 10 x 5.08, AP = 36 + 24.96.
    expect((await pg.query(UNBALANCED_ENTRIES_SQL, [company])).rows).toEqual(
      [],
    );
    expect(await balances()).toEqual({
      "132": 50.8,
      "321": -60.96,
      "326": 0,
      "343": 10.16,
    });
  });

  it("refuses to bill more than was received and not billed yet", async () => {
    const { BillCreateRepository } =
      await import("@/payment/bill/create/repository");
    const { poId, lineIds } = await newOrder([
      { productId: product, quantity: 5, unitPrice: 2, taxRate: 0 },
    ]);
    const poLineId = lineIds[0] ?? "";
    expect(
      (await receive(poId, [{ poLineId, quantityReceived: 2 }])).success,
    ).toBe(true);
    const bill = await BillCreateRepository.createBill(
      user,
      {
        companyId: company,
        purchaseOrderId: poId,
        billNumber: "SUP-77",
        currency: "EUR",
        lineItems: [
          {
            description: "Boxes",
            quantity: 3,
            unitPrice: 2,
            taxRate: 0,
            purchaseOrderLineId: poLineId,
          },
        ],
      },
      logger,
    );
    expect(bill.success).toBe(true);
    if (!bill.success) {
      return;
    }
    const { rows: linked } = await pg.query(
      `SELECT b.vendor_id, b.purchase_order_id, l.quantity_billed::float8 AS billed
       FROM payment_bills b JOIN purchase_order_lines l ON l.po_id = b.purchase_order_id WHERE b.id = $1`,
      [bill.data.id],
    );
    expect(linked).toEqual([
      { vendor_id: vendor, purchase_order_id: poId, billed: 3 },
    ]);
    // DRAFT -> RECEIVED, then the approval runs the quantity check.
    const { BillApproveRepository } =
      await import("@/payment/bill/[billId]/approve/repository");
    expect(
      (
        await BillApproveRepository.approveBill(
          user,
          { billId: bill.data.id },
          logger,
          defaultLocale,
          { expectedStatus: BillStatus.DRAFT },
        )
      ).success,
    ).toBe(true);
    const overBilled = await approve(bill.data.id);
    expect(overBilled.success).toBe(false);
    if (!overBilled.success) {
      expect(overBilled.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
    const { rows } = await pg.query(
      `SELECT count(*)::int AS n FROM journal_entries WHERE source_id = $1`,
      [bill.data.id],
    );
    expect(rows).toEqual([{ n: 0 }]);
  });

  it("books the price difference of units already sold to cost of goods sold", async () => {
    const { poId, lineIds } = await newOrder([
      { productId: product, quantity: 4, unitPrice: 10, taxRate: 0 },
    ]);
    const poLineId = lineIds[0] ?? "";
    expect(
      (await receive(poId, [{ poLineId, quantityReceived: 4 }])).success,
    ).toBe(true);
    // Sell everything on hand (the 10 earlier units and these 4) except 1.
    const { InventoryStockIssueRepository } =
      await import("@/inventory/stock/issue/repository");
    expect(
      (
        await InventoryStockIssueRepository.issueStock(
          { warehouseId: warehouse, productId: product, quantity: 15 },
          user,
          logger,
        )
      ).success,
    ).toBe(true);
    const bill = await convert(poId);
    expect(bill.success).toBe(true);
    if (!bill.success) {
      return;
    }
    await pg.query(
      `UPDATE payment_bill_lines SET unit_price = 11, line_total = 44 WHERE bill_id = $1`,
      [bill.data.result.billId],
    );
    await pg.query(
      `UPDATE payment_bills SET subtotal = 44, total = 44 WHERE id = $1`,
      [bill.data.result.billId],
    );
    const approved = await approve(bill.data.result.billId, true);
    expect(approved.success).toBe(true);
    if (!approved.success) {
      return;
    }
    // Difference 4.00: 1 of 4 billed units still on hand -> 1.00 Inventory, 3.00 COGS.
    expect(await entryLines(approved.data.journalEntryId)).toEqual([
      { code: "132", type: LineType.DEBIT, amount: 1 },
      { code: "321", type: LineType.CREDIT, amount: 44 },
      { code: "326", type: LineType.DEBIT, amount: 40 },
      { code: "504", type: LineType.DEBIT, amount: 3 },
    ]);
    expect((await pg.query(UNBALANCED_ENTRIES_SQL, [company])).rows).toEqual(
      [],
    );
    // This order is fully cleared; only the 2 units of the refused
    // over-billing test (2 x 2.00) are still received and not invoiced.
    expect((await balances())["326"]).toBe(-4);
  });

  it("does not value service lines and refuses another company's order on a bill", async () => {
    const { poId, lineIds } = await newOrder([
      { productId: service, quantity: 1, unitPrice: 100, taxRate: 0 },
    ]);
    const received = await receive(poId, [
      { poLineId: lineIds[0] ?? "", quantityReceived: 1 },
    ]);
    expect(received.success && received.data.result.valuation).toBeNull();
    const { rows } = await pg.query(
      `SELECT count(*)::int AS n FROM stock_movements WHERE product_id = $1`,
      [service],
    );
    expect(rows).toEqual([{ n: 0 }]);

    const { BillCreateRepository } =
      await import("@/payment/bill/create/repository");
    await pg.query(
      `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true)`,
      [otherCompany, user, CompanyMemberRole.OWNER],
    );
    const foreign = await BillCreateRepository.createBill(
      user,
      {
        companyId: otherCompany,
        purchaseOrderId: poId,
        supplierName: "Someone",
        currency: "EUR",
      },
      logger,
    );
    expect(foreign.success).toBe(false);
  });

  /** Bill the order's received, unbilled units at `unitPrice` (optionally fewer). */
  async function billAt(
    poId: string,
    unitPrice: number,
    quantity?: number,
  ): Promise<string> {
    const bill = await convert(poId);
    expect(bill.success).toBe(true);
    const billId = bill.success ? bill.data.result.billId : "";
    await pg.query(
      `UPDATE payment_bill_lines SET unit_price = $2, quantity = coalesce($3, quantity),
         line_total = $2 * coalesce($3, quantity) WHERE bill_id = $1`,
      [billId, unitPrice, quantity ?? null],
    );
    await pg.query(
      `UPDATE payment_bills SET subtotal = s.t, total = s.t
       FROM (SELECT sum(line_total) AS t FROM payment_bill_lines WHERE bill_id = $1) s
       WHERE id = $1`,
      [billId],
    );
    if (quantity !== undefined) {
      // A partial bill leaves the order open for the next one.
      await pg.query(
        `UPDATE purchase_orders SET status = $2 WHERE id = $1`,
        [poId, PurchaseOrderStatus.RECEIVED],
      );
    }
    return billId;
  }

  async function newProduct(): Promise<string> {
    const id = crypto.randomUUID();
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, owner_user_id, type) VALUES ($1, $2, $3, $4)`,
      [id, company, user, ProductType.PHYSICAL],
    );
    return id;
  }

  it("revalues stock moved to another warehouse instead of expensing it (M15)", async () => {
    const moved = await newProduct();
    const otherWarehouse = crypto.randomUUID();
    await pg.query(
      `INSERT INTO warehouses (id, company_id, code) VALUES ($1, $2, 'WH-B')`,
      [otherWarehouse, company],
    );
    const { poId, lineIds } = await newOrder([
      { productId: moved, quantity: 10, unitPrice: 10, taxRate: 0 },
    ]);
    expect(
      (await receive(poId, [{ poLineId: lineIds[0] ?? "", quantityReceived: 10 }]))
        .success,
    ).toBe(true);
    // All 10 units now sit in the second warehouse.
    await pg.query(
      `UPDATE stock_levels SET warehouse_id = $1 WHERE product_id = $2`,
      [otherWarehouse, moved],
    );
    const approved = await approve(await billAt(poId, 11), true);
    expect(approved.success).toBe(true);
    // Difference 10.00, all units on hand -> Inventory, nothing to COGS.
    expect(
      await entryLines(approved.success ? approved.data.journalEntryId : null),
    ).toEqual([
      { code: "132", type: LineType.DEBIT, amount: 10 },
      { code: "321", type: LineType.CREDIT, amount: 110 },
      { code: "326", type: LineType.DEBIT, amount: 100 },
    ]);
    const { rows } = await pg.query<{ cost: number }>(
      `SELECT unit_cost::float8 AS cost FROM stock_levels WHERE product_id = $1`,
      [moved],
    );
    expect(rows).toEqual([{ cost: 11 }]);
  });

  it("revalues the remaining units only once across sequential bills (M15)", async () => {
    const sold = await newProduct();
    const { poId, lineIds } = await newOrder([
      { productId: sold, quantity: 10, unitPrice: 100, taxRate: 0 },
    ]);
    expect(
      (await receive(poId, [{ poLineId: lineIds[0] ?? "", quantityReceived: 10 }]))
        .success,
    ).toBe(true);
    const { InventoryStockIssueRepository } =
      await import("@/inventory/stock/issue/repository");
    expect(
      (
        await InventoryStockIssueRepository.issueStock(
          { warehouseId: warehouse, productId: sold, quantity: 5 },
          user,
          logger,
        )
      ).success,
    ).toBe(true);
    const first = await approve(await billAt(poId, 120, 5), true);
    expect(first.success).toBe(true);
    const second = await approve(await billAt(poId, 120), true);
    expect(second.success).toBe(true);
    // 10 units x 20.00 = 200.00: the 5 on hand take 100.00, the 5 sold 100.00.
    expect(
      await entryLines(second.success ? second.data.journalEntryId : null),
    ).toEqual([
      { code: "321", type: LineType.CREDIT, amount: 600 },
      { code: "326", type: LineType.DEBIT, amount: 500 },
      { code: "504", type: LineType.DEBIT, amount: 100 },
    ]);
    const { rows } = await pg.query<{ onHand: number; cost: number }>(
      `SELECT quantity_on_hand::float8 AS "onHand", unit_cost::float8 AS cost FROM stock_levels WHERE product_id = $1`,
      [sold],
    );
    expect(rows).toEqual([{ onHand: 5, cost: 120 }]);
    expect((await pg.query(UNBALANCED_ENTRIES_SQL, [company])).rows).toEqual(
      [],
    );
  });

  it("voids an unapproved PO bill and frees its quantities for the next bill (M16)", async () => {
    const { BillVoidRepository } =
      await import("@/payment/bill/[billId]/void/repository");
    const voidBill = (
      billId: string,
    ): ReturnType<typeof BillVoidRepository.voidBill> =>
      BillVoidRepository.voidBill(
        billId,
        { reason: "Entered for the wrong order" },
        user,
        logger,
        defaultLocale,
      );
    const item = await newProduct();
    const { poId, lineIds } = await newOrder([
      { productId: item, quantity: 3, unitPrice: 7, taxRate: 0 },
    ]);
    const poLineId = lineIds[0] ?? "";
    expect(
      (await receive(poId, [{ poLineId, quantityReceived: 3 }])).success,
    ).toBe(true);
    const wrong = await convert(poId);
    expect(wrong.success).toBe(true);
    const wrongId = wrong.success ? wrong.data.result.billId : "";
    // The draft holds every received unit: nothing left to convert.
    expect(await convert(poId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });

    expect(await voidBill(wrongId)).toMatchObject({
      success: true,
      data: { status: BillStatus.VOIDED },
    });
    const { rows } = await pg.query<{ billed: number; status: string }>(
      `SELECT l.quantity_billed::float8 AS billed, o.status
       FROM purchase_order_lines l JOIN purchase_orders o ON o.id = l.po_id WHERE l.id = $1`,
      [poLineId],
    );
    expect(rows).toEqual([{ billed: 0, status: PurchaseOrderStatus.RECEIVED }]);
    // Voiding twice is refused.
    expect(await voidBill(wrongId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });

    const right = await convert(poId);
    expect(right.success).toBe(true);
    const rightId = right.success ? right.data.result.billId : "";
    expect((await approve(rightId)).success).toBe(true);
    // An approved bill is corrected with a credit note, not voided.
    expect(await voidBill(rightId)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  });
});
