import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { BillStatus } from "../../enum";
import { calculateBillLine, summarizeBillLines } from "./amounts";
import type { BillCreateRequestOutput } from "./definition";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const companyId = crypto.randomUUID();
const foreignCompanyId = crypto.randomUUID();
const userId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const foreignVendorId = crypto.randomUUID();
const ownExpenseId = crypto.randomUUID();
const foreignExpenseId = crypto.randomUUID();
const ownProductId = crypto.randomUUID();
const foreignProductId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, name text, is_active boolean, country text, fiscal_year_start integer DEFAULT 1);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid, source_id uuid, source_type text,
      reversal_of_id uuid, status text
    );
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, type text, is_active boolean DEFAULT true, is_postable boolean DEFAULT true);
    ${CHART_TEST_DDL}
    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, owner_user_id uuid);
    ${CONTACT_PARTNERS_TEST_DDL}
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, supplier_name text,
      supplier_vat_number text, bill_number text, bill_date timestamp, due_date timestamp,
      currency text, status text DEFAULT '${BillStatus.DRAFT}', subtotal numeric(12,4),
      tax_amount numeric(12,4), total numeric(12,4), notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid REFERENCES payment_bills(id),
      description text CHECK (description <> 'Reject this line'), product_id uuid,
      expense_account_id uuid, quantity numeric(12,4), unit_price numeric(12,4),
      tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4),
      sort_order int, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      purchase_order_line_id uuid,
      dimension_id uuid
    );
    INSERT INTO companies (id, currency, name, is_active) VALUES ('${companyId}', 'EUR', 'Manual company', true);
    INSERT INTO company_members (company_id, user_id, role, is_active)
      VALUES ('${companyId}', '${userId}', '${CompanyMemberRole.ACCOUNTANT}', true);
    INSERT INTO account_nodes (id, company_id, type) VALUES ('${ownExpenseId}', '${companyId}', '${AccountType.EXPENSE}'), ('${foreignExpenseId}', '${foreignCompanyId}', '${AccountType.EXPENSE}');
    INSERT INTO catalog_products VALUES ('${ownProductId}', '${companyId}', null), ('${foreignProductId}', '${foreignCompanyId}', null);
    INSERT INTO contact_partners (id, company_id, name, vat_number, is_active, vendor_payment_terms_days, is_vendor) VALUES
      ('${vendorId}', '${companyId}', 'Synthetic Parts Supplier', 'ATU12345678', true, 30, true),
      ('${foreignVendorId}', '${foreignCompanyId}', 'Foreign supplier', 'DE123456789', true, 60, true);
  `);
  const archiveMigration = readTestMigrations().find((ddl) =>
    /CREATE TABLE "accounting_originals"/u.test(ddl),
  );
  expect(archiveMigration).toBeDefined();
  if (archiveMigration) {
    await pg.exec(archiveMigration);
  }
});
afterAll(() => pg.close());

function base(): BillCreateRequestOutput {
  return {
    companyId,
    supplierName: "Manual supplier",
    billDate: new Date("2026-11-25"),
    dueDate: new Date("2026-12-25"),
    currency: "EUR",
    billNumber: "BILL-42",
  };
}

it("distinguishes unfinished fields from a bill that exceeds the total limit", () => {
  const withTax = (unitPrice: number, taxRate: number): ReturnType<typeof calculateBillLine> =>
    calculateBillLine({ quantity: 1, unitPrice, taxRate }, LINE_SETTLEMENT_V1);

  expect(summarizeBillLines([withTax(80, Number.NaN)])).toMatchObject({
    valid: false,
    exceedsLimit: false,
  });
  expect(summarizeBillLines([withTax(80, 0.19)])).toMatchObject({
    valid: true,
    exceedsLimit: false,
    total: 95.2,
  });
  expect(summarizeBillLines([withTax(90_000_000, 0.19)])).toMatchObject({
    valid: false,
    exceedsLimit: true,
  });
});

it("saves supplier snapshot, item rows and settled cent totals together", async () => {
  const { BillCreateRepository } = await import("./repository");
  const result = await BillCreateRepository.createBill(
    userId,
    {
      ...base(),
      vendorId,
      supplierName: undefined,
      lineItems: [
        {
          description: "Components",
          quantity: 2,
          unitPrice: 12.3456,
          taxRate: 0.2,
        },
        {
          description: "Handling",
          quantity: 1.5,
          unitPrice: 4.0102,
          taxRate: 0.1,
        },
      ],
    },
    logger,
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      supplierNameResponse: "Synthetic Parts Supplier",
      status: BillStatus.DRAFT,
      subtotal: 30.71,
      taxAmount: 5.54,
      total: 36.25,
      currencyResponse: "EUR",
    },
  });
  if (result.success) {
    const bill = await pg.query<{
      supplier_vat_number: string;
      metadata: { vendorId: string; lineSettlement: typeof LINE_SETTLEMENT_V1 };
    }>(
      "SELECT supplier_vat_number, metadata FROM payment_bills WHERE id = $1",
      [result.data.id],
    );
    expect(bill.rows).toEqual([
      {
        supplier_vat_number: "ATU12345678",
        metadata: { vendorId, lineSettlement: LINE_SETTLEMENT_V1 },
      },
    ]);
    const lines = await pg.query<{
      description: string;
      tax_amount: string;
      line_total: string;
    }>(
      "SELECT description, tax_amount, line_total FROM payment_bill_lines WHERE bill_id = $1 ORDER BY sort_order",
      [result.data.id],
    );
    expect(lines.rows).toEqual([
      {
        description: "Components",
        tax_amount: "4.9400",
        line_total: "29.6300",
      },
      { description: "Handling", tax_amount: "0.6000", line_total: "6.6200" },
    ]);
  }
});

it("keeps no-line creation compatible and rejects wrong-scope suppliers and invalid amounts", async () => {
  const { BillCreateRepository } = await import("./repository");
  const submit = (data: BillCreateRequestOutput) =>
    BillCreateRepository.createBill(userId, data, logger);
  expect(await submit(base())).toMatchObject({
    success: true,
    data: {
      supplierNameResponse: "Manual supplier",
      subtotal: 0,
      taxAmount: 0,
      total: 0,
    },
  });
  expect(await submit({ ...base(), vendorId: foreignVendorId })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(await submit({ ...base(), supplierName: undefined })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  const line = {
    description: "Invalid",
    quantity: 1,
    unitPrice: 1,
    taxRate: 0.2,
  };
  for (const invalid of [
    { ...line, quantity: 0.00001 },
    { ...line, quantity: 99_999_999, unitPrice: 2 },
    { ...line, unitPrice: -1 },
    { ...line, taxRate: 1.2 },
  ]) {
    expect(await submit({ ...base(), lineItems: [invalid] })).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  expect(
    await submit({ ...base(), billDate: new Date("invalid") }),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});

it("defaults missing bill and due dates from the UTC day and selected supplier terms", async () => {
  const { BillCreateRepository } = await import("./repository");
  const dayBefore = new Date().toISOString().slice(0, 10);
  const result = await BillCreateRepository.createBill(
    userId,
    {
      ...base(),
      billNumber: undefined,
      billDate: undefined,
      dueDate: undefined,
      vendorId,
    },
    logger,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const { rows } = await pg.query<{
    bill_day: string;
    due_day: string;
    terms_days: number;
  }>(
    "SELECT bill_date::date::text AS bill_day, due_date::date::text AS due_day, (due_date::date - bill_date::date)::int AS terms_days FROM payment_bills WHERE id = $1",
    [result.data.id],
  );
  expect(rows[0]).toMatchObject({ terms_days: 30 });
  expect([dayBefore, new Date().toISOString().slice(0, 10)]).toContain(
    rows[0]?.bill_day,
  );
  expect(rows[0]?.due_day).not.toBe(rows[0]?.bill_day);
});

it("preserves explicit due dates including a deliberately unset supplier due date", async () => {
  const { BillCreateRepository } = await import("./repository");
  for (const dueDate of [new Date("2026-11-28"), null]) {
    const result = await BillCreateRepository.createBill(
      userId,
      { ...base(), billNumber: undefined, dueDate, vendorId },
      logger,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      const { rows } = await pg.query<{ due_day: string | null }>(
        "SELECT due_date::date::text AS due_day FROM payment_bills WHERE id = $1",
        [result.data.id],
      );
      expect(rows[0]?.due_day).toBe(
        dueDate?.toISOString().slice(0, 10) ?? null,
      );
    }
  }
});

it("rolls back the bill and all lines when an item insert fails", async () => {
  const { BillCreateRepository } = await import("./repository");
  const log = {
    ...logger,
    error: mock(logger.error).mockImplementation(() => undefined),
  };
  const rejected = await BillCreateRepository.createBill(
    userId,
    {
      ...base(),
      billNumber: "ROLLBACK-BILL",
      lineItems: [
        {
          description: "Allowed line",
          quantity: 1,
          unitPrice: 20,
          taxRate: 0.23,
        },
        {
          description: "Reject this line",
          quantity: 1,
          unitPrice: 30,
          taxRate: 0.1,
        },
      ],
    },
    log,
  );
  expect(rejected).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
  expect(
    await pg.query(
      "SELECT id FROM payment_bills WHERE bill_number = 'ROLLBACK-BILL'",
    ),
  ).toMatchObject({ rows: [] });
  expect(
    await pg.query(
      "SELECT id FROM payment_bill_lines WHERE description = 'Allowed line'",
    ),
  ).toMatchObject({ rows: [] });
});

it("checks normalized manual references against linked vendors and permits a corrected reversal", async () => {
  const { BillCreateRepository } = await import("./repository");
  const create = (
    data: BillCreateRequestOutput,
  ): ReturnType<typeof BillCreateRepository.createBill> =>
    BillCreateRepository.createBill(userId, data, logger);
  const input = {
    ...base(),
    billNumber: " ［Fixture］ / 90 ",
    supplierName: "  synthetic  parts supplier ",
    supplierVatNumber: "ATU 12345678",
  };
  const manual = await create(input);
  expect(manual.success).toBe(true);
  if (!manual.success) {
    return;
  }
  const normalized = {
    ...input,
    vendorId,
    supplierName: undefined,
    billNumber: "[FIXTURE]/90",
  };
  expect(await create(normalized)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });

  await pg.query(
    `INSERT INTO journal_entries (id, company_id, source_id, source_type, status)
      VALUES (gen_random_uuid(), $1, $2, $3, $4)`,
    [
      companyId,
      manual.data.id,
      JournalSourceType.AP_BILL,
      JournalEntryStatus.REVERSED,
    ],
  );
  expect((await create(normalized)).success).toBe(true);
});

it("keeps bill lines on the company's own products and expense accounts", async () => {
  const { BillCreateRepository } = await import("./repository");
  const create = (line: {
    productId?: string;
    expenseAccountId?: string;
  }): ReturnType<typeof BillCreateRepository.createBill> =>
    BillCreateRepository.createBill(
      userId,
      {
        ...base(),
        billNumber: `REF-${crypto.randomUUID().slice(0, 8)}`,
        lineItems: [
          { description: "Paper", quantity: 1, unitPrice: 10, taxRate: 0, ...line },
        ],
      },
      logger,
    );
  for (const foreign of [
    { expenseAccountId: foreignExpenseId },
    { productId: foreignProductId },
  ]) {
    expect(await create(foreign)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  expect(
    await create({ expenseAccountId: ownExpenseId, productId: ownProductId }),
  ).toMatchObject({ success: true });
});

it("saves the original with its bill and rolls back if the original is invalid", async () => {
  const { BillCreateRepository } = await import("./repository");
  const file = Buffer.from("%PDF-1.4\n%%EOF\n").toString("base64");
  const original = { filename: "repair.pdf", file };
  const attached = await BillCreateRepository.createBill(
    userId,
    { ...base(), billNumber: "ORIGINAL-1", original },
    logger,
  );
  expect(attached.success).toBe(true);
  if (!attached.success) {
    return;
  }
  expect(
    (await pg.query(
      "SELECT filename, encode(contents, 'base64') AS contents FROM accounting_originals WHERE bill_id = $1",
      [attached.data.id],
    )).rows,
  ).toEqual([{ filename: original.filename, contents: file }]);

  const invalid = await BillCreateRepository.createBill(
    userId,
    {
      ...base(),
      billNumber: "ORIGINAL-2",
      original: { ...original, filename: "repair.png" },
      lineItems: [{ description: "Repair", quantity: 1, unitPrice: 40, taxRate: 0.19 }],
    },
    logger,
  );
  expect(invalid.success).toBe(false);
  expect(
    (await pg.query("SELECT id FROM payment_bills WHERE bill_number = $1", ["ORIGINAL-2"])).rows,
  ).toEqual([]);
  expect(
    (await pg.query("SELECT id FROM payment_bill_lines WHERE description = $1", ["Repair"])).rows,
  ).toEqual([]);
});
