import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { ExpenseReportStatus } from "@/expenses/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";
import { PosOrderStatus } from "@/pos/enum";

import { CompanyTaxRegime } from "../regime/enum";
import { TaxReportDirection } from "./enum";

const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
const companyId = id(1);
const otherCompanyId = id(2);
const userId = id(3);
const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, currency text, name text, is_active boolean NOT NULL DEFAULT true
    );
    ${looseTable(companyMembers)}
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, company_id uuid, date timestamp, status text, source_type text, source_id uuid, reversal_of_id uuid);
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, company_id uuid, provider_invoice_id text, created_at timestamp,
      journal_entry_id uuid, currency text, status text,
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE payment_invoice_lines (invoice_id uuid, tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4), revenue_account_id uuid, dimension_id uuid);
    CREATE TABLE company_tax_regimes (company_id uuid, effective_from date, regime text);
    CREATE TABLE payment_bills (id uuid PRIMARY KEY, company_id uuid, bill_date timestamp, currency text, status text, metadata jsonb, journal_entry_id uuid, vendor_id uuid, purchase_order_id uuid, total numeric(14,4));
    CREATE TABLE payment_bill_lines (bill_id uuid, tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4), purchase_order_line_id uuid, dimension_id uuid);
    CREATE TABLE pos_terminals (id uuid PRIMARY KEY, company_id uuid);
    CREATE TABLE pos_sessions (id uuid PRIMARY KEY, terminal_id uuid);
    CREATE TABLE pos_orders (
      id uuid PRIMARY KEY, session_id uuid, currency text, status text,
      updated_at timestamp, journal_entry_id uuid
    );
    CREATE TABLE pos_order_items (order_id uuid, tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4), id uuid);
    CREATE TABLE pos_refunds (id uuid PRIMARY KEY, order_id uuid, currency text, created_at timestamp);
    CREATE TABLE pos_refund_lines (refund_id uuid, order_item_id uuid, line_total numeric(12,4), tax_amount numeric(12,4));
    CREATE TABLE pos_payments (order_id uuid, amount numeric(12,4));
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, subtype text);
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entry_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid, account_id uuid, type text, amount numeric(14,4), description text);
    CREATE TABLE expense_reports (
      id uuid PRIMARY KEY, company_id uuid, report_number text, currency text, status text,
      tax_amount numeric(14,4), journal_entry_id uuid
    );
    CREATE TABLE expense_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), report_id uuid, amount numeric(14,4),
      tax_rate numeric(7,4), tax_amount numeric(14,4)
    );

    INSERT INTO companies (id, currency, name) VALUES
      ('${companyId}', 'EUR', 'Alpha Company'), ('${otherCompanyId}', 'EUR', 'Beta Company');
    INSERT INTO company_members (company_id, user_id, is_active, role) VALUES
      ('${companyId}', '${userId}', true, '${CompanyMemberRole.ACCOUNTANT}'),
      ('${otherCompanyId}', '${userId}', false, '${CompanyMemberRole.ACCOUNTANT}');
    INSERT INTO journal_entries VALUES
      ('${id(41)}', '${companyId}', '2026-02-28 23:59:59', '${JournalEntryStatus.REVERSED}', '${JournalSourceType.AR_INVOICE}', '${id(11)}'),
      ('${id(42)}', '${otherCompanyId}', '2026-02-28', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_INVOICE}', '${id(17)}');
    INSERT INTO payment_invoices VALUES
      ('${id(11)}', '${companyId}', 'INV-11', '2026-01-01', '${id(41)}', 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(12)}', '${companyId}', 'CN-12', '2026-02-28 18:00:00', null, 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(13)}', '${companyId}', 'INV-13', '2026-02-28', null, 'USD', '${InvoiceStatus.PAID}'),
      ('${id(14)}', '${companyId}', 'INV-14', '2026-02-28', null, 'EUR', '${InvoiceStatus.DRAFT}'),
      ('${id(15)}', '${companyId}', 'INV-15', '2026-02-28', null, 'EUR', '${InvoiceStatus.VOID}'),
      ('${id(16)}', '${otherCompanyId}', 'INV-16', '2026-02-28', null, 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(17)}', '${companyId}', 'INV-17', '2026-01-01', '${id(42)}', 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(18)}', '${companyId}', 'INV-18', '2026-03-01', null, 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(19)}', '${companyId}', 'INV-19', '2026-02-01', null, 'EUR', '${InvoiceStatus.UNCOLLECTIBLE}');
    INSERT INTO payment_invoice_lines VALUES
      ('${id(11)}', 0.2, 20, 120),
      ('${id(11)}', 0, 0, 50),
      ('${id(12)}', 20, -4, -24),
      ('${id(12)}', 0.2, -6, -36),
      ('${id(12)}', 0.8, -0.8, -100.8),
      ('${id(12)}', 0.8, 0, 0),
      ('${id(13)}', 0.15, 15, 115),
      ('${id(14)}', 0.2, 18, 108),
      ('${id(15)}', 0.2, 18, 108),
      ('${id(16)}', 0.2, 18, 108),
      ('${id(17)}', 0.2, 18, 108),
      ('${id(18)}', 0.2, 18, 108),
      ('${id(19)}', 0.2, 2.2222, 13.3333);
    INSERT INTO payment_bills VALUES
      ('${id(31)}', '${companyId}', '2026-02-28 23:59:59', 'EUR', '${BillStatus.APPROVED}'),
      ('${id(32)}', '${companyId}', '2026-02-28', 'EUR', '${BillStatus.DRAFT}'),
      ('${id(33)}', '${otherCompanyId}', '2026-02-28', 'EUR', '${BillStatus.PAID}');
    INSERT INTO payment_bill_lines VALUES
      ('${id(31)}', 0.2, 10, 60),
      ('${id(32)}', 0.2, 11, 66),
      ('${id(33)}', 0.2, 12, 72);

    INSERT INTO pos_terminals VALUES ('${id(51)}', '${companyId}'), ('${id(52)}', '${otherCompanyId}');
    INSERT INTO pos_sessions VALUES ('${id(53)}', '${id(51)}'), ('${id(54)}', '${id(52)}');
    INSERT INTO pos_orders VALUES
      ('${id(61)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-04-30 23:59:59.999', null),
      ('${id(62)}', '${id(53)}', 'EUR', '${PosOrderStatus.OPEN}', '2026-04-30', null),
      ('${id(63)}', '${id(53)}', 'EUR', '${PosOrderStatus.VOIDED}', '2026-04-30', null),
      ('${id(64)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-05-01', null),
      ('${id(65)}', '${id(54)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-04-30', null),
      ('${id(66)}', '${id(53)}', 'USD', '${PosOrderStatus.COMPLETED}', '2026-04-30', null),
      ('${id(67)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-04-01', '${id(71)}'),
      ('${id(68)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-04-01', '${id(72)}'),
      ('${id(69)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-03-31 23:59:59.999', null);
    INSERT INTO pos_order_items VALUES
      ('${id(61)}', 0.2, 2.2222, 13.3333),
      ('${id(61)}', 0.2, 0.0001, 0.0006),
      ('${id(61)}', 0, 0, 50),
      ('${id(62)}', 0.2, 20, 120),
      ('${id(63)}', 0.2, 20, 120),
      ('${id(64)}', 0.2, 20, 120),
      ('${id(65)}', 0.2, 20, 120),
      ('${id(66)}', 0.15, 15, 115),
      ('${id(67)}', 0.2, 20, 120),
      ('${id(68)}', 0.1, 3, 33),
      ('${id(69)}', 0.2, 20, 120);
    INSERT INTO pos_payments VALUES ('${id(61)}', 20), ('${id(61)}', 43.3339);
    INSERT INTO journal_entries VALUES
      ('${id(71)}', '${companyId}', '2026-04-01', '${JournalEntryStatus.POSTED}', '${JournalSourceType.POS_ORDER}', '${id(67)}'),
      ('${id(72)}', '${companyId}', '2026-04-01', '${JournalEntryStatus.POSTED}', '${JournalSourceType.POS_ORDER}', '${id(68)}');
    INSERT INTO payment_invoices VALUES
      ('${id(73)}', '${companyId}', 'INV-73', '2026-04-30', '${id(71)}', 'EUR', '${InvoiceStatus.PAID}'),
      ('${id(74)}', '${companyId}', 'INV-74', '2026-04-30', '${id(72)}', 'EUR', '${InvoiceStatus.OPEN}'),
      ('${id(75)}', '${otherCompanyId}', 'INV-75', '2026-04-30', '${id(72)}', 'EUR', '${InvoiceStatus.OPEN}');
    INSERT INTO payment_invoice_lines VALUES
      ('${id(73)}', 0.2, 20, 120),
      ('${id(75)}', 0.1, 3, 33);
  `);
  // The VAT return also reads posted supplier credit notes.
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await pg.exec(`
    ALTER TABLE payment_invoices ADD COLUMN invoice_number text;
    ALTER TABLE payment_bills ADD COLUMN bill_number text, ADD COLUMN supplier_name text;
    ALTER TABLE pos_orders ADD COLUMN order_number text;
    ALTER TABLE pos_refunds ADD COLUMN refund_number text;
    ALTER TABLE vendor_credit_notes ADD COLUMN IF NOT EXISTS credit_note_number text;
    UPDATE pos_orders SET order_number = 'Sale 61' WHERE id = '${id(61)}';
    ALTER TABLE payment_invoices ADD COLUMN IF NOT EXISTS invoice_date date;
    UPDATE payment_invoices SET invoice_date = created_at::date;
    -- Imported months after the sale: the invoice date decides the period.
    UPDATE payment_invoices SET created_at = '2026-12-30' WHERE id = '${id(19)}';
  `);
});

test("counts completed till lines once in the selected currency and UTC range", async () => {
  const { TaxReportRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const filters = {
    companyId,
    dateFrom: new Date("2026-04-01"),
    dateTo: new Date("2026-04-30"),
  };
  const euro = await TaxReportRepository.getReport(
    filters,
    userId,
    logger,
    defaultLocale,
  );
  expect(euro.success).toBe(true);
  if (!euro.success) {
    return;
  }
  expect(euro.data.rows).toHaveLength(3);
  expect(euro.data.rows).toContainEqual({
    direction: TaxReportDirection.POS_SALES,
    rate: 0.1,
    taxableAmount: 30,
    taxAmount: 3,
  });
  expect(euro.data.rows).toContainEqual({
    direction: TaxReportDirection.POS_SALES,
    rate: 0.2,
    taxableAmount: 11.1116,
    taxAmount: 2.2223,
  });
  expect(euro.data.rows).toContainEqual({
    direction: TaxReportDirection.SALES,
    rate: 0.2,
    taxableAmount: 100,
    taxAmount: 20,
  });
  expect(euro.data.totals).toHaveLength(2);
  expect(euro.data.totals).toContainEqual({
    direction: TaxReportDirection.POS_SALES,
    taxableAmount: 41.1116,
    taxAmount: 5.2223,
  });
  const evidenced = await TaxReportRepository.getReport(
    { ...filters, includeDocuments: true },
    userId,
    logger,
    defaultLocale,
  );
  expect(evidenced.success).toBe(true);
  if (evidenced.success) {
    expect(evidenced.data.rows).toEqual(euro.data.rows);
    expect(evidenced.data.totals).toEqual(euro.data.totals);
    expect(evidenced.data.documents).toHaveLength(3);
    expect(evidenced.data.documents).toContainEqual({
      kind: "tillSale",
      id: id(61),
      reference: "Sale 61",
      date: "2026-04-30",
      rate: 0.2,
      direction: TaxReportDirection.POS_SALES,
      taxableAmount: 11.1116,
      taxAmount: 2.2223,
    });
    expect(evidenced.data.documents).toContainEqual({
      kind: "invoice",
      id: id(73),
      reference: "INV-73",
      date: "2026-04-30",
      rate: 0.2,
      direction: TaxReportDirection.SALES,
      taxableAmount: 100,
      taxAmount: 20,
    });
  }
  const fixture = process.env.ERP_POS_TAX_FIXTURE;
  if (fixture) {
    await Bun.write(fixture, JSON.stringify(euro.data));
  }

  const usd = await TaxReportRepository.getReport(
    { ...filters, currency: "USD" },
    userId,
    logger,
    defaultLocale,
  );
  expect(usd).toMatchObject({
    success: true,
    data: {
      reportCurrency: "USD",
      rows: [
        {
          direction: TaxReportDirection.POS_SALES,
          rate: 0.15,
          taxableAmount: 100,
          taxAmount: 15,
        },
      ],
    },
  });
});

afterAll(async () => {
  await pg.close();
});

test("POS refunds give back output VAT in the refund period", async () => {
  await pg.exec(`
    INSERT INTO pos_orders VALUES
      ('${id(81)}', '${id(53)}', 'EUR', '${PosOrderStatus.COMPLETED}', '2026-05-15', null);
    INSERT INTO pos_order_items VALUES ('${id(81)}', 0.2, 20, 120, '${id(82)}');
    INSERT INTO pos_refunds VALUES
      ('${id(83)}', '${id(81)}', 'EUR', '2026-06-10'),
      ('${id(84)}', '${id(81)}', 'EUR', '2026-07-01');
    INSERT INTO pos_refund_lines VALUES
      ('${id(83)}', '${id(82)}', 60, 10),
      ('${id(84)}', '${id(82)}', 60, 10);
  `);
  const { TaxReportRepository } = await import("./repository");
  const june = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: new Date("2026-06-01"),
      dateTo: new Date("2026-06-30"),
    },
    userId,
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  expect(june).toMatchObject({
    success: true,
    data: {
      rows: [
        {
          direction: TaxReportDirection.POS_SALES,
          rate: 0.2,
          taxableAmount: -50,
          taxAmount: -10,
        },
      ],
    },
  });
});

test("groups saved document-line tax by direction and rate within the company, date, and currency", async () => {
  const { TaxReportRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const filters = {
    companyId,
    dateFrom: new Date("2026-02-01"),
    dateTo: new Date("2026-02-28"),
  };
  const result = await TaxReportRepository.getReport(
    filters,
    userId,
    logger,
    defaultLocale,
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      reportCompanyId: companyId,
      reportCompanyName: "Alpha Company",
      reportCurrency: "EUR",
      reportDateFrom: "2026-02-01",
      reportDateTo: "2026-02-28",
      totals: [
        {
          direction: TaxReportDirection.CREDIT_NOTES,
          taxableAmount: -150,
          taxAmount: -10.8,
        },
        {
          direction: TaxReportDirection.PURCHASES,
          taxableAmount: 50,
          taxAmount: 10,
        },
        {
          direction: TaxReportDirection.SALES,
          taxableAmount: 161.1111,
          taxAmount: 22.2222,
        },
      ],
      rows: [
        {
          direction: TaxReportDirection.CREDIT_NOTES,
          rate: 0.008,
          taxableAmount: -100,
          taxAmount: -0.8,
        },
        {
          direction: TaxReportDirection.CREDIT_NOTES,
          rate: 0.2,
          taxableAmount: -50,
          taxAmount: -10,
        },
        {
          direction: TaxReportDirection.CREDIT_NOTES,
          rate: null,
          taxableAmount: 0,
          taxAmount: 0,
        },
        {
          direction: TaxReportDirection.PURCHASES,
          rate: 0.2,
          taxableAmount: 50,
          taxAmount: 10,
        },
        {
          direction: TaxReportDirection.SALES,
          rate: 0,
          taxableAmount: 50,
          taxAmount: 0,
        },
        {
          direction: TaxReportDirection.SALES,
          rate: 0.2,
          taxableAmount: 111.1111,
          taxAmount: 22.2222,
        },
      ],
    },
  });

  const usd = await TaxReportRepository.getReport(
    { ...filters, currency: "USD" },
    userId,
    logger,
    defaultLocale,
  );
  expect(usd).toMatchObject({
    success: true,
    data: {
      reportCurrency: "USD",
      rows: [
        {
          direction: TaxReportDirection.SALES,
          rate: 0.15,
          taxableAmount: 100,
          taxAmount: 15,
        },
      ],
    },
  });

  const unauthorized = await TaxReportRepository.getReport(
    { ...filters, companyId: otherCompanyId },
    userId,
    logger,
    defaultLocale,
  );
  expect(unauthorized).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  const inverted = await TaxReportRepository.getReport(
    { ...filters, dateFrom: new Date("2026-03-01") },
    userId,
    logger,
    defaultLocale,
  );
  expect(inverted.success).toBe(false);
});

test("defaults to a single active company and asks for selection when ambiguous", async () => {
  const { TaxReportRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const implicit = await TaxReportRepository.getReport(
    {},
    userId,
    logger,
    defaultLocale,
  );
  expect(implicit).toMatchObject({
    success: true,
    data: { reportCompanyId: companyId, reportCurrency: "EUR" },
  });

  await pg.query(
    "update company_members set is_active = true where company_id = $1",
    [otherCompanyId],
  );
  const ambiguous = await TaxReportRepository.getReport(
    {},
    userId,
    logger,
    defaultLocale,
  );
  expect(ambiguous).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});

test("the endpoint normalizes date-picker values to the same UTC day as date-only input", async () => {
  const { default: definitions } = await import("./definition");
  const formSchema = definitions.GET.formSchema;
  const pickerValue = new Date(2026, 1, 28);
  const valid = formSchema.safeParse({
    companyId,
    dateFrom: pickerValue,
    dateTo: "2026-02-28",
  });
  expect(valid.success).toBe(true);
  expect(
    formSchema.safeParse({ companyId, dateFrom: "2026-02-30" }).success,
  ).toBe(false);
  if (valid.success) {
    expect(valid.data.dateFrom).toEqual(new Date("2026-02-28T00:00:00Z"));
    expect(valid.data.dateTo).toEqual(new Date("2026-02-28T00:00:00Z"));
  }
});

test("uses the election on a pending bill date and preserves posted input VAT snapshots", async () => {
  await pg.exec(`
    INSERT INTO company_tax_regimes VALUES
      ('${companyId}', '2026-08-10', '${CompanyTaxRegime.DE_SMALL_BUSINESS}'),
      ('${companyId}', '2026-08-20', '${CompanyTaxRegime.STANDARD}');
    INSERT INTO payment_bills (id, company_id, bill_date, currency, status, metadata) VALUES
      ('${id(81)}', '${companyId}', '2026-08-09', 'EUR', '${BillStatus.RECEIVED}', null),
      ('${id(82)}', '${companyId}', '2026-08-10', 'EUR', '${BillStatus.RECEIVED}', null),
      ('${id(83)}', '${companyId}', '2026-08-15', 'EUR', '${BillStatus.APPROVED}', '{"inputVatDeductible":true}'),
      ('${id(84)}', '${companyId}', '2026-08-20', 'EUR', '${BillStatus.DISPUTED}', null);
    INSERT INTO payment_bill_lines VALUES
      ('${id(81)}', 0.19, 19, 119), ('${id(82)}', 0.19, 19, 119),
      ('${id(83)}', 0.19, 19, 119), ('${id(84)}', 0.19, 19, 119);
  `);
  const { TaxReportRepository } = await import("./repository");
  const result = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: new Date("2026-08-01"),
      dateTo: new Date("2026-08-31"),
    },
    userId,
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  expect(result.success && result.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.NON_DEDUCTIBLE,
        taxableAmount: 100,
        taxAmount: 19,
      },
      {
        direction: TaxReportDirection.PURCHASES,
        taxableAmount: 300,
        taxAmount: 57,
      },
    ]),
  );
});

test("gives back input VAT for posted supplier credit notes in their issue period", async () => {
  await pg.exec(`
    INSERT INTO vendor_credit_notes (id, company_id, issue_date, currency, status, metadata) VALUES
      ('${id(91)}', '${companyId}', '2026-10-12', 'EUR', '${VendorCreditStatus.POSTED}', '{"inputVatDeductible":true}'),
      ('${id(92)}', '${companyId}', '2026-10-13', 'EUR', '${VendorCreditStatus.POSTED}', '{"inputVatDeductible":false}'),
      ('${id(93)}', '${companyId}', '2026-10-14', 'EUR', '${VendorCreditStatus.VOIDED}', '{"inputVatDeductible":true}'),
      ('${id(94)}', '${companyId}', '2026-10-15', 'EUR', '${VendorCreditStatus.DRAFT}', null);
    INSERT INTO vendor_credit_note_lines (credit_note_id, tax_rate, tax_amount, line_total) VALUES
      ('${id(91)}', 0.19, 9.5, 59.5), ('${id(92)}', 0.19, 1.9, 11.9),
      ('${id(93)}', 0.19, 19, 119), ('${id(94)}', 0.19, 19, 119);
  `);
  const { TaxReportRepository } = await import("./repository");
  const result = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: new Date("2026-10-01"),
      dateTo: new Date("2026-10-31"),
    },
    userId,
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  expect(result.success && result.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.PURCHASES,
        taxableAmount: -50,
        taxAmount: -9.5,
      },
      {
        direction: TaxReportDirection.NON_DEDUCTIBLE,
        taxableAmount: -10,
        taxAmount: -1.9,
      },
    ]),
  );
});

test("reports receipt VAT of posted expense reports in the posting period", async () => {
  await pg.exec(`
    INSERT INTO account_nodes VALUES ('${id(101)}', '${companyId}', '${AccountSubtype.VAT_RECEIVABLE}');
    INSERT INTO journal_entries VALUES
      ('${id(111)}', '${companyId}', '2026-09-20', '${JournalEntryStatus.POSTED}', '${JournalSourceType.EXPENSE_REPORT}', '${id(121)}'),
      ('${id(112)}', '${companyId}', '2026-09-21', '${JournalEntryStatus.POSTED}', '${JournalSourceType.EXPENSE_REPORT}', '${id(122)}'),
      ('${id(113)}', '${companyId}', '2026-10-02', '${JournalEntryStatus.POSTED}', '${JournalSourceType.EXPENSE_REPORT}', '${id(123)}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount) VALUES
      ('${id(111)}', '${id(101)}', 'DEBIT', 22.5);
    INSERT INTO expense_reports VALUES
      ('${id(121)}', '${companyId}', 'EXP-1', 'EUR', '${ExpenseReportStatus.PAID}', 22.5, '${id(111)}'),
      ('${id(122)}', '${companyId}', 'EXP-2', 'EUR', '${ExpenseReportStatus.POSTED}', 1.9, '${id(112)}'),
      ('${id(123)}', '${companyId}', 'EXP-3', 'EUR', '${ExpenseReportStatus.POSTED}', 19, '${id(113)}'),
      ('${id(124)}', '${companyId}', 'EXP-4', 'EUR', '${ExpenseReportStatus.APPROVED}', 19, null);
    INSERT INTO expense_lines (report_id, amount, tax_rate, tax_amount) VALUES
      ('${id(121)}', 119, 19, 19), ('${id(121)}', 53.5, 7, 3.5),
      ('${id(122)}', 11.9, 19, 1.9),
      ('${id(123)}', 119, 19, 19), ('${id(124)}', 119, 19, 19);
  `);
  const { TaxReportRepository } = await import("./repository");
  const result = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: new Date("2026-09-01"),
      dateTo: new Date("2026-09-30"),
    },
    userId,
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  // EXP-1 deducted 19% + 7% (22.50), EXP-2 kept its VAT in the expense,
  // EXP-3 is booked in October, EXP-4 is not posted.
  expect(result.success && result.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.PURCHASES,
        taxableAmount: 150,
        taxAmount: 22.5,
      },
      {
        direction: TaxReportDirection.NON_DEDUCTIBLE,
        taxableAmount: 10,
        taxAmount: 1.9,
      },
    ]),
  );
});

test("gives back output VAT of an early payment discount in the payment period", async () => {
  await pg.exec(`
    INSERT INTO account_nodes VALUES ('${id(133)}', '${companyId}', '${AccountSubtype.VAT_PAYABLE}');
    INSERT INTO payment_invoices VALUES
      ('${id(131)}', '${companyId}', 'INV-131', '2026-08-10', null, 'EUR', '${InvoiceStatus.PAID}');
    UPDATE payment_invoices SET invoice_date = created_at::date WHERE id = '${id(131)}';
    INSERT INTO payment_invoice_lines VALUES
      ('${id(131)}', 0.19, 19, 119), ('${id(131)}', 0.07, 3.5, 53.5);
    INSERT INTO journal_entries VALUES
      ('${id(132)}', '${companyId}', '2026-09-03', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}', '${id(131)}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount) VALUES
      ('${id(132)}', '${id(133)}', '${LineType.DEBIT}', 0.45);
  `);
  const { TaxReportRepository } = await import("./repository");
  const report = (
    dateFrom: string,
    dateTo: string,
  ): ReturnType<typeof TaxReportRepository.getReport> =>
    TaxReportRepository.getReport(
      { companyId, dateFrom: new Date(dateFrom), dateTo: new Date(dateTo) },
      userId,
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
    );
  const august = await report("2026-08-01", "2026-08-31");
  expect(august.success && august.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.SALES,
        taxableAmount: 150,
        taxAmount: 22.5,
      },
    ]),
  );
  // 2% Skonto on 172.50 in September: 0.38 at 19% and 0.07 at 7%.
  const september = await report("2026-09-01", "2026-09-30");
  expect(september.success && september.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.SALES,
        taxableAmount: -3,
        taxAmount: -0.45,
      },
    ]),
  );
});

test("gives back input VAT of a supplier bill discount in the payment period", async () => {
  await pg.exec(`
    INSERT INTO account_nodes VALUES ('${id(143)}', '${companyId}', '${AccountSubtype.VAT_RECEIVABLE}');
    INSERT INTO payment_bills VALUES
      ('${id(141)}', '${companyId}', '2026-10-12', 'EUR', '${BillStatus.PAID}');
    INSERT INTO payment_bill_lines VALUES ('${id(141)}', 0.19, 19, 119);
    INSERT INTO journal_entries VALUES
      ('${id(142)}', '${companyId}', '2026-11-04', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AP_PAYMENT}', '${id(141)}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount) VALUES
      ('${id(142)}', '${id(143)}', '${LineType.CREDIT}', 0.38);
  `);
  const { TaxReportRepository } = await import("./repository");
  // 2% Skonto on 119.00 in November: 2.00 net, 0.38 input VAT back.
  const november = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: new Date("2026-11-01"),
      dateTo: new Date("2026-11-30"),
    },
    userId,
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  expect(november.success && november.data.totals).toEqual(
    expect.arrayContaining([
      {
        direction: TaxReportDirection.PURCHASES,
        taxableAmount: -2,
        taxAmount: -0.38,
      },
    ]),
  );
});
