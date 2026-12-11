/**
 * Per-line revenue accounts and analytic dimensions on invoice and bill lines:
 * posting split, dimension tags, credit notes, void and the P&L by dimension.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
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
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

import { BillStatus, InvoiceStatus } from "../enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const foreignCompanyId = crypto.randomUUID();
const ownerId = crypto.randomUUID();
const receivableId = crypto.randomUUID();
const goodsRevenueId = crypto.randomUUID();
const serviceRevenueId = crypto.randomUUID();
const vatPayableId = crypto.randomUUID();
const vatReceivableId = crypto.randomUUID();
const payableId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const foreignRevenueId = crypto.randomUUID();
const projectA = crypto.randomUUID();
const projectB = crypto.randomUUID();
const foreignDimension = crypto.randomUUID();
const year = new Date().getUTCFullYear();
const today = new Date().toISOString().slice(0, 10);
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL, recorded_by uuid, recorded_at timestamp DEFAULT now(), PRIMARY KEY (company_id, effective_from));
    CREATE TABLE companies (
      id uuid PRIMARY KEY, currency text, name text, is_active boolean NOT NULL DEFAULT true,
      type text, owner_user_id uuid, fiscal_year_start int NOT NULL DEFAULT 1,
      address_line1 text, address_line2 text, city text, postal_code text, country text,
      registration_number text, tax_id text, vat_number text, email text, phone text
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE company_payment_settings (
      company_id uuid PRIMARY KEY, bank_account_holder text, bank_iban text, bank_bic text,
      stripe_enabled boolean NOT NULL DEFAULT false, stripe_account_label text,
      stripe_clearing_account_id uuid, auto_book_stripe_payments boolean NOT NULL DEFAULT true,
      recurring_invoices_enabled boolean NOT NULL DEFAULT false, updated_by_user_id uuid,
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, company_id uuid,
      invoice_date date DEFAULT CURRENT_DATE,
      provider_invoice_id text, invoice_number text, invoice_sequence_number int,
      amount numeric(10,2), currency text, status text, invoice_url text, invoice_pdf text,
      due_date timestamp, paid_at timestamp, callback_token text, notes text,
      journal_entry_id uuid, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp,
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, description text,
      product_id uuid, quantity numeric(12,4), unit_price numeric(12,4), tax_rate numeric(12,4),
      tax_amount numeric(12,4), line_total numeric(12,4), sort_order int, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now(), revenue_account_id uuid, dimension_id uuid
    );
    CREATE TABLE users (id uuid PRIMARY KEY, public_name text, private_name text);
    CREATE TABLE contact_partners (id uuid PRIMARY KEY, company_id uuid, name text, customer_payment_terms_id uuid, vendor_payment_terms_id uuid, pricelist_id uuid);
    CREATE TABLE payment_invoice_receipts (
      invoice_id uuid, scope_id uuid, is_company_scope boolean, receipt_key text, journal_entry_id uuid
    );
    CREATE TABLE payment_invoice_reminder_drafts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid, company_id uuid,
      prepared_at timestamp DEFAULT now(), due_date date, currency text, amount numeric(10,2), note text
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text,
      supplier_vat_number text, bill_number text, bill_date timestamp,
      due_date timestamp, currency text, status text, subtotal numeric(12,4),
      tax_amount numeric(12,4), total numeric(12,4), notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp, updated_at timestamp,
      vendor_id uuid, purchase_order_id uuid
    );
    CREATE TABLE accounting_import_applications (company_id uuid, bill_id uuid);
    CREATE TABLE bill_mailbox_review (company_id uuid, bill_id uuid);
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text,
      product_id uuid, expense_account_id uuid, quantity numeric(12,4),
      unit_price numeric(12,4), tax_rate numeric(12,4), tax_amount numeric(12,4),
      line_total numeric(12,4), sort_order int DEFAULT 0, created_at timestamp,
      updated_at timestamp, purchase_order_line_id uuid, dimension_id uuid
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text, name text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, name text,
      start_date timestamp, end_date timestamp, status text
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, period_id uuid,
      entry_number text, date timestamp, description text, memo text, status text,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp, updated_at timestamp
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      functional_amount numeric(14, 4), functional_currency text, exchange_rate numeric(16, 8),
      currency text, description text, sort_order int, created_at timestamp
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      base_currency text NOT NULL, quote_currency text NOT NULL, rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL, source text NOT NULL DEFAULT 'ECB'
    );
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      year_start date NOT NULL, year_end date NOT NULL, closing_period_id uuid NOT NULL,
      opening_period_id uuid NOT NULL, preview_token text NOT NULL, posted_by uuid NOT NULL,
      posted_at timestamp NOT NULL DEFAULT now(), evidence jsonb NOT NULL,
      snapshot jsonb NOT NULL, postings jsonb NOT NULL
    );
    CREATE TABLE accounting_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
      dimension_type text NOT NULL, code text NOT NULL, name text NOT NULL, description text,
      is_active boolean NOT NULL DEFAULT true, created_by_user_id uuid NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE journal_line_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
      journal_entry_line_id uuid NOT NULL REFERENCES journal_entry_lines(id) ON DELETE CASCADE,
      dimension_id uuid NOT NULL REFERENCES accounting_dimensions(id),
      amount numeric(14, 4) NOT NULL CHECK (amount > 0),
      percentage numeric(7, 4) NOT NULL CHECK (percentage > 0 AND percentage <= 100),
      assigned_by text NOT NULL DEFAULT 'MANUAL', assigned_by_user_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (journal_entry_line_id, dimension_id)
    );
    INSERT INTO companies (id, currency, name) VALUES
      ('${companyId}', 'EUR', 'Company'), ('${foreignCompanyId}', 'EUR', 'Other company');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${ownerId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code, name) VALUES
      ('${receivableId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', '1400', 'Receivables'),
      ('${goodsRevenueId}', '${companyId}', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}', '8400', 'Goods revenue'),
      ('${serviceRevenueId}', '${companyId}', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SERVICE}', '8337', 'Service revenue'),
      ('${vatPayableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.VAT_PAYABLE}', '1776', 'Output VAT'),
      ('${vatReceivableId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.VAT_RECEIVABLE}', '1576', 'Input VAT'),
      ('${payableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '1600', 'Payables'),
      ('${expenseId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4900', 'Other costs'),
      ('${foreignRevenueId}', '${foreignCompanyId}', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}', '8400', 'Foreign revenue');
    INSERT INTO accounting_periods (company_id, name, start_date, end_date, status) VALUES
      ('${companyId}', '${year}', '${year}-01-01', '${year}-12-31', '${PeriodStatus.OPEN}');
    INSERT INTO accounting_dimensions (id, company_id, dimension_type, code, name, created_by_user_id) VALUES
      ('${projectA}', '${companyId}', 'PROJECT', 'P-A', 'Project A', '${ownerId}'),
      ('${projectB}', '${companyId}', 'PROJECT', 'P-B', 'Project B', '${ownerId}'),
      ('${foreignDimension}', '${foreignCompanyId}', 'PROJECT', 'P-X', 'Foreign project', '${ownerId}');
  `);
  for (const migration of [
    "20261207002501_accounting_originals.sql",
    "20261207112640_bill_duplicate_review_queue.sql",
  ]) {
    const file = new URL(`../../../drizzle/${migration}`, import.meta.url);
    await pg.exec(await Bun.file(file).text());
  }
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

async function draftInvoice(): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, amount, currency, status)
      VALUES ($1, $2, $3, 0, 'EUR', $4)`,
    [id, ownerId, companyId, InvoiceStatus.DRAFT],
  );
  return id;
}

async function addLine(
  invoiceId: string,
  input: {
    description: string;
    unitPrice: number;
    revenueAccountId?: string;
    dimensionId?: string;
    taxRate?: number;
  },
): Promise<Awaited<
  ReturnType<
    (typeof import("./line/add/repository"))["InvoiceLineAddRepository"]["addLine"]
  >
>> {
  const { InvoiceLineAddRepository } = await import("./line/add/repository");
  return await InvoiceLineAddRepository.addLine(
    ownerId,
    { invoiceId, quantity: 1, taxRate: 0.19, ...input },
    logger,
  );
}

/** Goods 100 to 8400, service 50 to 8337 tagged Project A, VAT 19%. */
async function issuedMixedInvoice(): Promise<string> {
  const invoiceId = await draftInvoice();
  expect(
    (
      await addLine(invoiceId, {
        description: "Goods",
        unitPrice: 100,
        revenueAccountId: goodsRevenueId,
      })
    ).success,
  ).toBe(true);
  expect(
    (
      await addLine(invoiceId, {
        description: "Service",
        unitPrice: 50,
        revenueAccountId: serviceRevenueId,
        dimensionId: projectA,
      })
    ).success,
  ).toBe(true);
  const { InvoiceSendRepository } =
    await import("./[invoiceId]/send/repository");
  const sent = await InvoiceSendRepository.sendInvoice(
    ownerId,
    { invoiceId },
    logger,
  );
  expect(sent.success).toBe(true);
  return invoiceId;
}

interface PostedLine {
  id: string;
  account_id: string;
  type: string;
  amount: string;
}

async function postedLines(
  sourceId: string,
  sourceType: string,
  reversal = false,
): Promise<PostedLine[]> {
  const { rows } = await pg.query<PostedLine>(
    `SELECT journal_entry_lines.id, account_id, type, amount FROM journal_entry_lines
      JOIN journal_entries ON journal_entry_id = journal_entries.id
      WHERE source_id = $1 AND source_type = $2
        AND (reversal_of_id IS NOT NULL) = $3
      ORDER BY sort_order`,
    [sourceId, sourceType, reversal],
  );
  return rows;
}

async function dimensionRows(
  lineIds: readonly string[],
): Promise<{ journal_entry_line_id: string; dimension_id: string; amount: string; percentage: string }[]> {
  const { rows } = await pg.query<{
    journal_entry_line_id: string;
    dimension_id: string;
    amount: string;
    percentage: string;
  }>(
    `SELECT journal_entry_line_id, dimension_id, amount, percentage
      FROM journal_line_dimensions WHERE journal_entry_line_id = ANY($1::uuid[])`,
    [lineIds],
  );
  return rows;
}

const shape = (lines: PostedLine[]): Omit<PostedLine, "id">[] =>
  lines.map(({ account_id, type, amount }) => ({ account_id, type, amount }));

it("posts one revenue credit per account and tags the dimension line", async () => {
  const invoiceId = await issuedMixedInvoice();
  const lines = await postedLines(invoiceId, JournalSourceType.AR_INVOICE);
  expect(shape(lines)).toEqual([
    { account_id: receivableId, type: LineType.DEBIT, amount: "178.5000" },
    { account_id: goodsRevenueId, type: LineType.CREDIT, amount: "100.0000" },
    { account_id: serviceRevenueId, type: LineType.CREDIT, amount: "50.0000" },
    { account_id: vatPayableId, type: LineType.CREDIT, amount: "28.5000" },
  ]);
  const tags = await dimensionRows(lines.map((line) => line.id));
  expect(tags).toEqual([
    {
      journal_entry_line_id: lines[2]?.id ?? "",
      dimension_id: projectA,
      amount: "50.0000",
      percentage: "100.0000",
    },
  ]);
});

it("posts a single-account invoice exactly as before, without tags", async () => {
  const invoiceId = await draftInvoice();
  expect(
    (await addLine(invoiceId, { description: "Consulting", unitPrice: 80 }))
      .success,
  ).toBe(true);
  const { InvoiceSendRepository } =
    await import("./[invoiceId]/send/repository");
  expect(
    (await InvoiceSendRepository.sendInvoice(ownerId, { invoiceId }, logger))
      .success,
  ).toBe(true);
  const lines = await postedLines(invoiceId, JournalSourceType.AR_INVOICE);
  expect(shape(lines)).toEqual([
    { account_id: receivableId, type: LineType.DEBIT, amount: "95.2000" },
    { account_id: serviceRevenueId, type: LineType.CREDIT, amount: "80.0000" },
    { account_id: vatPayableId, type: LineType.CREDIT, amount: "15.2000" },
  ]);
  expect(await dimensionRows(lines.map((line) => line.id))).toEqual([]);
});

it("merges an explicit default account with untagged default lines and puts rounding on the largest group", async () => {
  const invoiceId = await draftInvoice();
  for (const input of [
    { description: "A", unitPrice: 33.335 },
    {
      description: "B",
      unitPrice: 33.335,
      revenueAccountId: serviceRevenueId,
    },
    {
      description: "C",
      unitPrice: 33.335,
      revenueAccountId: goodsRevenueId,
    },
  ]) {
    expect((await addLine(invoiceId, input)).success).toBe(true);
  }
  const { InvoiceSendRepository } =
    await import("./[invoiceId]/send/repository");
  expect(
    (await InvoiceSendRepository.sendInvoice(ownerId, { invoiceId }, logger))
      .success,
  ).toBe(true);
  const lines = await postedLines(invoiceId, JournalSourceType.AR_INVOICE);
  const debit = lines
    .filter((line) => line.type === LineType.DEBIT)
    .reduce((sum, line) => sum + Math.round(Number(line.amount) * 100), 0);
  const credit = lines
    .filter((line) => line.type === LineType.CREDIT)
    .reduce((sum, line) => sum + Math.round(Number(line.amount) * 100), 0);
  expect(debit).toBe(credit);
  // Default (A) and explicit default (B) share one credit line.
  expect(lines.map((line) => line.account_id)).toEqual([
    receivableId,
    serviceRevenueId,
    goodsRevenueId,
    vatPayableId,
  ]);
  expect(Number(lines[1]?.amount)).toBeCloseTo(66.67, 2);
  expect(Number(lines[2]?.amount)).toBeCloseTo(33.34, 2);
});

it("refuses foreign or non-revenue accounts and foreign dimensions", async () => {
  const invoiceId = await draftInvoice();
  for (const input of [
    { description: "X", unitPrice: 10, revenueAccountId: foreignRevenueId },
    { description: "X", unitPrice: 10, revenueAccountId: expenseId },
    { description: "X", unitPrice: 10, dimensionId: foreignDimension },
  ]) {
    expect(await addLine(invoiceId, input)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const { rows } = await pg.query(
    "SELECT id FROM payment_invoice_lines WHERE invoice_id = $1",
    [invoiceId],
  );
  expect(rows).toHaveLength(0);
});

it("credits half of a split invoice back per account with its dimension", async () => {
  const invoiceId = await issuedMixedInvoice();
  const { CreditNoteCreateRepository } =
    await import("../credit-note/create/repository");
  const credit = await CreditNoteCreateRepository.createCreditNote(
    ownerId,
    {
      companyId,
      invoiceId,
      reason: "Half returned",
      lineItems: [
        { description: "Half", quantity: 1, unitPrice: 75, taxRate: 19 },
      ],
    },
    logger,
  );
  expect(credit.success).toBe(true);
  if (!credit.success) {
    return;
  }
  const lines = await postedLines(
    credit.data.creditNote.id,
    JournalSourceType.AR_INVOICE,
  );
  expect(shape(lines)).toEqual([
    { account_id: receivableId, type: LineType.CREDIT, amount: "89.2500" },
    { account_id: goodsRevenueId, type: LineType.DEBIT, amount: "50.0000" },
    { account_id: serviceRevenueId, type: LineType.DEBIT, amount: "25.0000" },
    { account_id: vatPayableId, type: LineType.DEBIT, amount: "14.2500" },
  ]);
  expect(await dimensionRows(lines.map((line) => line.id))).toEqual([
    {
      journal_entry_line_id: lines[2]?.id ?? "",
      dimension_id: projectA,
      amount: "25.0000",
      percentage: "100.0000",
    },
  ]);
});

it("credits a returned 19% item only against the revenue of the 19% lines", async () => {
  const invoiceId = await draftInvoice();
  expect(
    (
      await addLine(invoiceId, {
        description: "Goods",
        unitPrice: 100,
        revenueAccountId: goodsRevenueId,
      })
    ).success,
  ).toBe(true);
  expect(
    (
      await addLine(invoiceId, {
        description: "Consulting",
        unitPrice: 100,
        revenueAccountId: serviceRevenueId,
        taxRate: 0.07,
      })
    ).success,
  ).toBe(true);
  const { InvoiceSendRepository } =
    await import("./[invoiceId]/send/repository");
  expect(
    (await InvoiceSendRepository.sendInvoice(ownerId, { invoiceId }, logger))
      .success,
  ).toBe(true);
  const { CreditNoteCreateRepository } =
    await import("../credit-note/create/repository");
  const credit = await CreditNoteCreateRepository.createCreditNote(
    ownerId,
    {
      companyId,
      invoiceId,
      reason: "Goods returned",
      lineItems: [
        { description: "Goods", quantity: 1, unitPrice: 100, taxRate: 19 },
      ],
    },
    logger,
  );
  expect(credit.success).toBe(true);
  if (!credit.success) {
    return;
  }
  const lines = await postedLines(
    credit.data.creditNote.id,
    JournalSourceType.AR_INVOICE,
  );
  expect(shape(lines)).toEqual([
    { account_id: receivableId, type: LineType.CREDIT, amount: "119.0000" },
    { account_id: goodsRevenueId, type: LineType.DEBIT, amount: "100.0000" },
    { account_id: vatPayableId, type: LineType.DEBIT, amount: "19.0000" },
  ]);
});

it("voids a split invoice by reversing every line and its dimension tag", async () => {
  const invoiceId = await issuedMixedInvoice();
  const { InvoiceVoidRepository } =
    await import("./[invoiceId]/void/repository");
  expect(
    (await InvoiceVoidRepository.voidInvoice(ownerId, { invoiceId }, logger))
      .success,
  ).toBe(true);
  const reversal = await postedLines(
    invoiceId,
    JournalSourceType.AR_INVOICE,
    true,
  );
  expect(shape(reversal)).toEqual([
    { account_id: receivableId, type: LineType.CREDIT, amount: "178.5000" },
    { account_id: goodsRevenueId, type: LineType.DEBIT, amount: "100.0000" },
    { account_id: serviceRevenueId, type: LineType.DEBIT, amount: "50.0000" },
    { account_id: vatPayableId, type: LineType.DEBIT, amount: "28.5000" },
  ]);
  expect(await dimensionRows(reversal.map((line) => line.id))).toEqual([
    {
      journal_entry_line_id: reversal[2]?.id ?? "",
      dimension_id: projectA,
      amount: "50.0000",
      percentage: "100.0000",
    },
  ]);
});

it("keeps bill lines on one expense account apart by dimension and reports cost and revenue per dimension", async () => {
  const billId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_bills
      (id, company_id, supplier_name, bill_date, currency, status, subtotal, tax_amount, total)
      VALUES ($1, $2, 'Supplier', $3, 'EUR', $4, 150, 28.5, 178.5)`,
    [billId, companyId, `${today}T12:00:00Z`, BillStatus.RECEIVED],
  );
  await pg.query(
    `INSERT INTO payment_bill_lines
      (bill_id, description, expense_account_id, dimension_id, quantity, unit_price, tax_rate, tax_amount, line_total, sort_order)
      VALUES ($1, 'Material A', $2, $3, 1, 100, .19, 19, 119, 0),
             ($1, 'Material B', $2, $4, 1, 50, .19, 9.5, 59.5, 1)`,
    [billId, expenseId, projectA, projectB],
  );
  const { BillApproveRepository } =
    await import("../bill/[billId]/approve/repository");
  const approved = await BillApproveRepository.approveBill(
    ownerId,
    { billId },
    logger,
  );
  expect(approved.success).toBe(true);
  const lines = await postedLines(billId, JournalSourceType.AP_BILL);
  expect(shape(lines)).toEqual([
    { account_id: expenseId, type: LineType.DEBIT, amount: "100.0000" },
    { account_id: expenseId, type: LineType.DEBIT, amount: "50.0000" },
    { account_id: vatReceivableId, type: LineType.DEBIT, amount: "28.5000" },
    { account_id: payableId, type: LineType.CREDIT, amount: "178.5000" },
  ]);
  const tags = await dimensionRows(lines.map((line) => line.id));
  expect(
    tags
      .map((tag) => [tag.journal_entry_line_id, tag.dimension_id, tag.amount])
      .toSorted((a, b) => String(a[2]).localeCompare(String(b[2]))),
  ).toEqual([
    [lines[0]?.id, projectA, "100.0000"],
    [lines[1]?.id, projectB, "50.0000"],
  ]);

  const { DimensionReportRepository } =
    await import("@/chart-of-accounts/dimensions/report/repository");
  const report = await DimensionReportRepository.getReport(
    {
      companyId,
      from: new Date(`${year}-01-01T00:00:00.000Z`),
      to: new Date(`${year}-12-31T00:00:00.000Z`),
    },
    ownerId,
    logger,
    defaultLocale,
  );
  expect(report.success).toBe(true);
  if (!report.success) {
    return;
  }
  const a = report.data.dimensions.find((d) => d.code === "P-A");
  const b = report.data.dimensions.find((d) => d.code === "P-B");
  // Project A revenue: three issued service lines (3 x 50), minus the half
  // credit (25), minus the voided invoice (50).
  expect(a?.revenue).toBe(75);
  expect(a?.expenses).toBe(100);
  expect(b?.revenue).toBe(0);
  expect(b?.expenses).toBe(50);
  expect(report.data.reconciles).toBe(true);
});

it("voids a foreign invoice at its booked rate, not today's", async () => {
  const invoiceId = await issuedMixedInvoice();
  // Book it as a USD invoice at 0.90 EUR; today's rate is 0.95.
  await pg.query(
    `UPDATE payment_invoices SET currency = 'USD' WHERE id = $1`,
    [invoiceId],
  );
  await pg.query(
    `UPDATE journal_entry_lines SET currency = 'USD', functional_currency = 'EUR',
       exchange_rate = 0.9, functional_amount = round(amount * 0.9, 4)
     WHERE journal_entry_id IN (SELECT id FROM journal_entries WHERE source_id = $1)`,
    [invoiceId],
  );
  await pg.query(
    `INSERT INTO exchange_rates (company_id, base_currency, quote_currency, rate, rate_date)
     VALUES (NULL, 'USD', 'EUR', 0.95, CURRENT_DATE), (NULL, 'EUR', 'USD', 1.05263158, CURRENT_DATE)`,
  );
  const { InvoiceVoidRepository } =
    await import("./[invoiceId]/void/repository");
  const voided = await InvoiceVoidRepository.voidInvoice(
    ownerId,
    { invoiceId },
    logger,
  );
  expect(voided.success, voided.success ? "" : voided.message).toBe(true);
  // Every account nets to zero in EUR across the invoice and its void.
  const { rows } = await pg.query<{ account_id: string; net: string }>(
    `SELECT l.account_id,
       sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END)::numeric(14,2)::text AS net
     FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
     WHERE e.source_id = $1 OR e.reversal_of_id IN (SELECT id FROM journal_entries WHERE source_id = $1)
     GROUP BY l.account_id`,
    [invoiceId],
  );
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((row) => row.net === "0.00")).toBe(true);
});
