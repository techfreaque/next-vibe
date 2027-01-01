import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { InvoiceStatus } from "@/payment/enum";

import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../../enum";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID();
const other = crypto.randomUUID();
const customer = crypto.randomUUID();
const partner = crypto.randomUUID();
const openInvoice = crypto.randomUUID();
const account = crypto.randomUUID();
const receipt = crypto.randomUUID();
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.ADMIN],
  isPublic: false,
};
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, name text, currency text, country text, is_active boolean);
    ${looseTable(companyMembers)}
    CREATE TABLE users (id uuid PRIMARY KEY, private_name text, public_name text);
    CREATE TABLE payment_invoices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, invoice_number text,
      invoice_sequence_number int, amount numeric(10,2), currency text, status text, due_date timestamp, metadata jsonb,
      partner_id uuid,
      payment_terms_id uuid);
    CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, subtype text);
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, source_id uuid, source_type text, company_id uuid, status text, reversal_of_id uuid, reversed_by_id uuid);
    CREATE TABLE journal_entry_lines (account_id uuid, journal_entry_id uuid, amount numeric, currency text, type text);
    INSERT INTO companies (id, name, currency, is_active) VALUES ('${company}', 'Demo Co', 'EUR', true), ('${other}', 'Another Co', 'EUR', true);
    INSERT INTO company_members (company_id, user_id, is_active, role) VALUES ('${company}', '${user.id}', true, '${CompanyMemberRole.VIEWER}');
    INSERT INTO users VALUES ('${customer}', 'Atelier Nord');
    INSERT INTO payment_invoices (id, company_id, amount, currency, status, due_date, metadata, invoice_sequence_number)
      VALUES ('${openInvoice}', '${company}', 100.99, 'EUR', '${InvoiceStatus.OPEN}', '2026-11-24 20:59', '{"customerId":"${customer}"}', 42);
    INSERT INTO payment_invoices (company_id, amount, currency, status, due_date, metadata) VALUES
      ('${company}', -10.10, 'EUR', '${InvoiceStatus.OPEN}', null, '{"originalInvoiceId":"${openInvoice}"}'),
      ('${other}', -80, 'EUR', '${InvoiceStatus.OPEN}', null, '{"originalInvoiceId":"${openInvoice}"}'),
      ('${company}', 0.10, 'EUR', '${InvoiceStatus.OPEN}', '2026-11-25 23:59', null),
      ('${company}', 0.20, 'EUR', '${InvoiceStatus.OPEN}', null, null),
      ('${company}', 95, 'USD', '${InvoiceStatus.OPEN}', '2026-08-01', null),
      ('${other}', 1000, 'EUR', '${InvoiceStatus.OPEN}', null, null),
      ('${company}', 500, 'EUR', '${InvoiceStatus.DRAFT}', null, null),
      ('${company}', 500, 'EUR', '${InvoiceStatus.VOID}', null, null),
      ('${company}', 500, 'EUR', '${InvoiceStatus.PAID}', null, null);
    UPDATE payment_invoices SET partner_id = '${partner}' WHERE company_id = '${company}' AND amount IN (0.10, 0.20);
    INSERT INTO account_nodes VALUES ('${account}', '${company}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}');
    INSERT INTO journal_entries VALUES ('${receipt}', '${openInvoice}', '${JournalSourceType.AR_PAYMENT}', '${company}', '${JournalEntryStatus.POSTED}', null, null);
    INSERT INTO journal_entry_lines VALUES ('${account}', '${receipt}', 22.22, 'EUR', '${LineType.CREDIT}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

test("reports unpaid amounts in company currency after linked credits and partial receipts", async () => {
  const { ReceivablesAgingRepository } = await import("./repository");
  const result = await ReceivablesAgingRepository.getReceivablesAging(
    { asOfDate: "2026-11-25" },
    logger,
    user,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.reportCurrency).toBe("EUR");
  expect(result.data.totalsTotal).toBe(68.97);
  expect(result.data.totalsCurrent).toBe(0.3);
  expect(result.data.bucketsCurrentItems.map((row) => row.customerKey)).toEqual([
    `partner:${partner}`,
    `partner:${partner}`,
  ]);
  expect(result.data.bucketsCurrentItems.map((row) => row.dueDate)).toContain(
    null,
  );
  expect(result.data.bucketsDays1to30Items).toMatchObject([
    {
      invoiceId: openInvoice,
      invoiceNumber: "INV-42",
      customerId: customer,
      customerName: "Atelier Nord",
      amount: 68.67,
    },
  ]);
});

test("switches denomination explicitly and refuses an unowned company", async () => {
  const { ReceivablesAgingRepository } = await import("./repository");
  const result = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId: company, currency: "USD", asOfDate: "2026-11-25" },
    logger,
    user,
    defaultLocale,
  );
  expect(result.success && result.data.reportCurrency).toBe("USD");
  expect(result.success && result.data.totalsOver90).toBe(95);
  const forbidden = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId: other },
    logger,
    user,
    defaultLocale,
  );
  expect(forbidden.success).toBe(false);
});

test("asks for an explicit company when the user owns multiple sets of books", async () => {
  const { ReceivablesAgingRepository } = await import("./repository");
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, is_active, role) VALUES ($1,$2,true,$3)",
    [other, user.id, CompanyMemberRole.VIEWER],
  );
  const result = await ReceivablesAgingRepository.getReceivablesAging(
    {},
    logger,
    user,
    defaultLocale,
  );
  expect(result.success && result.data.reportCompanyId).toBe(null);
  expect(result.success && result.data.reportCurrency).toBe(null);
  expect(result.success && result.data.totalsTotal).toBe(0);
});

test("ages each open instalment of a payment schedule from its own due date", async () => {
  const invoice = crypto.randomUUID();
  const payment = crypto.randomUUID();
  const schedule = JSON.stringify({
    paymentSchedule: [
      { dueDate: "2026-09-01", amount: 100 },
      { dueDate: "2026-10-20", amount: 100 },
      { dueDate: "2026-12-31", amount: 100 },
    ],
  });
  await pg.exec(`
    INSERT INTO payment_invoices (id, company_id, amount, currency, status, due_date, metadata, invoice_sequence_number)
      VALUES ('${invoice}', '${company}', 300, 'GBP', '${InvoiceStatus.OPEN}', '2026-12-31', '${schedule}', 77);
    INSERT INTO journal_entries VALUES ('${payment}', '${invoice}', '${JournalSourceType.AR_PAYMENT}', '${company}', '${JournalEntryStatus.POSTED}', null, null);
    INSERT INTO journal_entry_lines VALUES ('${account}', '${payment}', 50, 'GBP', '${LineType.CREDIT}');
  `);
  const { ReceivablesAgingRepository } = await import("./repository");
  const result = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId: company, currency: "GBP", asOfDate: "2026-11-25" },
    logger,
    user,
    defaultLocale,
  );
  expect(result.success, result.success ? "" : result.message).toBe(true);
  if (!result.success) {
    return;
  }
  // The 50.00 receipt settles the first instalment first.
  expect(result.data).toMatchObject({
    totalsTotal: 250,
    totalsDays61to90: 50,
    totalsDays31to60: 100,
    totalsCurrent: 100,
  });
  expect(result.data.bucketsDays61to90Items).toMatchObject([
    { invoiceId: invoice, invoiceNumber: "INV-77", amount: 50 },
  ]);
});
