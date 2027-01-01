/**
 * Supplier credit notes in the statutory purchase sections: German reverse
 * charge (UStVA/EÜR) and the Slovak control statement (B.1, C.2, B.3.1).
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { ExpenseReportStatus } from "@/expenses/enum";
import { BillStatus } from "@/payment/enum";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const start = new Date("2026-11-01T00:00:00Z");
const end = new Date("2026-12-01T00:00:00Z");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text, supplier_vat_number text,
      bill_number text, bill_date timestamp, currency text, status text, total numeric(14,4),
      journal_entry_id uuid, metadata jsonb
    );
    CREATE TABLE payment_bill_lines (bill_id uuid, tax_rate numeric(8,4), tax_amount numeric(14,4));
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid, date timestamp, status text,
      source_type text, source_id uuid, reversal_of_id uuid
    );
    CREATE TABLE vendor_credit_notes (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text, supplier_vat_number text,
      credit_note_number text, original_bill_id uuid, issue_date timestamp, currency text,
      status text, journal_entry_id uuid, metadata jsonb
    );
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, subtype text);
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entry_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid, account_id uuid, type text, amount numeric(14,4), description text);
    CREATE TABLE expense_reports (id uuid PRIMARY KEY, company_id uuid, currency text, status text, journal_entry_id uuid);
    CREATE TABLE expense_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), report_id uuid, amount numeric(14,4), tax_amount numeric(14,4));
    CREATE TABLE vendor_credit_note_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), credit_note_id uuid,
      tax_rate numeric(8,4), tax_amount numeric(14,4), line_total numeric(14,4)
    );
  `);
});
afterAll(() => pg.close());

const reverseCharge = (base: number, amount: number): object => ({
  base,
  amount,
  ratePercent: base > 0 ? Math.round((amount / base) * 100) : 0,
  eurBase: base,
  eurAmount: amount,
  scope: "eu",
  taxDate: "2026-11-10",
});

async function bill(input: {
  number: string;
  vatId: string | null;
  metadata: object;
}): Promise<string> {
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, date, status, source_type, source_id)
     VALUES ($1, $2, '2026-11-05', $3, $4, $5)`,
    [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_BILL, id],
  );
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, supplier_vat_number, bill_number, bill_date, currency, status, journal_entry_id, metadata)
     VALUES ($1, $2, 'Supplier', $3, $4, '2026-11-05', 'EUR', $5, $6, $7)`,
    [id, companyId, input.vatId, input.number, BillStatus.APPROVED, entryId, JSON.stringify(input.metadata)],
  );
  return id;
}

async function note(input: {
  number: string;
  billId: string;
  metadata: object;
  lines: { rate: number; net: number; tax: number }[];
  status?: string;
}): Promise<void> {
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, date, status, source_type, source_id)
     VALUES ($1, $2, '2026-11-12', $3, $4, $5)`,
    [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_CREDIT_NOTE, id],
  );
  await pg.query(
    `INSERT INTO vendor_credit_notes (id, company_id, supplier_name, credit_note_number, original_bill_id, issue_date, currency, status, journal_entry_id, metadata)
     VALUES ($1, $2, 'Supplier', $3, $4, '2026-11-12', 'EUR', $5, $6, $7)`,
    [id, companyId, input.number, input.billId, input.status ?? VendorCreditStatus.POSTED, entryId, JSON.stringify(input.metadata)],
  );
  for (const line of input.lines) {
    await pg.query(
      `INSERT INTO vendor_credit_note_lines (credit_note_id, tax_rate, tax_amount, line_total)
       VALUES ($1, $2, $3, $4)`,
      [id, line.rate, line.tax, line.net + line.tax],
    );
  }
}

it("takes back German reverse-charge VAT and the EÜR expense for a supplier credit note", async () => {
  const rcBill = await bill({
    number: "EU-1",
    vatId: "ATU12345678",
    metadata: { inputVatDeductible: true, reverseCharge: reverseCharge(1000, 190) },
  });
  await note({
    number: "CN-EU-1",
    billId: rcBill,
    metadata: { inputVatDeductible: true, reverseCharge: reverseCharge(1000, 190) },
    lines: [{ rate: 0, net: 1000, tax: 0 }],
  });
  // A voided note never counts.
  await note({
    number: "CN-EU-VOID",
    billId: rcBill,
    status: VendorCreditStatus.VOIDED,
    metadata: { inputVatDeductible: true, reverseCharge: reverseCharge(500, 95) },
    lines: [{ rate: 0, net: 500, tax: 0 }],
  });

  const { loadGermanReverseCharge } = await import("./de-purchases");
  const result = await loadGermanReverseCharge(companyId, start, end);
  const tax = result.rows.reduce((sum, row) => sum + row.taxAmount, 0);
  const base = result.rows.reduce((sum, row) => sum + row.taxableAmount, 0);
  expect(result.rows).toHaveLength(2);
  expect(base).toBe(0);
  expect(tax).toBe(0);
  expect(result.bookedExpense).toBe(0);
});

it("puts Slovak supplier credit notes in B.1, C.2 and B.3.1", async () => {
  const skBill = await bill({
    number: "SK-100",
    vatId: "SK2020123456",
    metadata: { inputVatDeductible: true },
  });
  await note({
    number: "DOB-1",
    billId: skBill,
    metadata: { inputVatDeductible: true },
    lines: [{ rate: 0.23, net: 50, tax: 11.5 }],
  });
  const otherBill = await bill({
    number: "X-7",
    vatId: null,
    metadata: { inputVatDeductible: true },
  });
  await note({
    number: "DOB-2",
    billId: otherBill,
    metadata: { inputVatDeductible: true },
    lines: [{ rate: 0.23, net: 10, tax: 2.3 }],
  });

  const { loadSlovakSupplierCredits } = await import("./sk-purchase-credits");
  const credits = await loadSlovakSupplierCredits(companyId, start, end);
  expect(credits.c2).toEqual([
    {
      partnerVatId: "SK2020123456",
      number: "DOB-1",
      originalNumber: "SK-100",
      baseDifference: -50,
      taxDifference: -11.5,
      ratePercent: 23,
      deductedDifference: -11.5,
    },
  ]);
  // The reverse-charge note of the German case is a negative B.1 row.
  expect(credits.b1).toMatchObject([
    { number: "CN-EU-1", base: -1000, tax: -190, deducted: -190 },
  ]);
  expect(credits.b31).toEqual({ base: -10, tax: -2.3, deducted: -2.3 });
});

it("adds posted expense receipts with VAT to the Slovak B.3.1 totals", async () => {
  const vatIn = crypto.randomUUID();
  const deducted = crypto.randomUUID();
  const kept = crypto.randomUUID();
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, subtype) VALUES ($1, $2, '${AccountSubtype.VAT_RECEIVABLE}')`,
    [vatIn, companyId],
  );
  for (const [reportId, deducts] of [
    [deducted, true],
    [kept, false],
  ] as const) {
    const entryId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, date, status, source_type, source_id)
       VALUES ($1, $2, '2026-11-20', $3, $4, $5)`,
      [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.EXPENSE_REPORT, reportId],
    );
    if (deducts) {
      await pg.query(
        "INSERT INTO journal_entry_lines (journal_entry_id, account_id) VALUES ($1, $2)",
        [entryId, vatIn],
      );
    }
    await pg.query(
      `INSERT INTO expense_reports (id, company_id, currency, status, journal_entry_id)
       VALUES ($1, $2, 'EUR', $3, $4)`,
      [reportId, companyId, ExpenseReportStatus.POSTED, entryId],
    );
    await pg.query(
      "INSERT INTO expense_lines (report_id, amount, tax_amount) VALUES ($1, 123, 23), ($1, 10, 0)",
      [reportId],
    );
  }
  const { loadSlovakExpenseReceipts } = await import("./sk-purchase-credits");
  expect(await loadSlovakExpenseReceipts(companyId, start, end)).toEqual({
    base: 200,
    tax: 46,
    deducted: 23,
  });
});
