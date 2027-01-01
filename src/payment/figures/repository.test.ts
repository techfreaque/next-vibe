import { PGlite } from "@electric-sql/pglite";
import { expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { BillStatus, InvoiceStatus } from "../enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

it("keeps amounts separated by currency and excludes bills already paid or still in draft", async () => {
  const pg = new PGlite();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  const companyId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  const invoiceId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  const paymentId = crypto.randomUUID();

  try {
    await pg.exec(`
      CREATE TABLE companies (id uuid PRIMARY KEY, currency text, is_active boolean NOT NULL DEFAULT true);
      CREATE TABLE company_members (
        id uuid DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
        role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
        created_at timestamp, updated_at timestamp
      );
      CREATE TABLE payment_invoices (
        id uuid DEFAULT gen_random_uuid(), company_id uuid, currency text, status text,
        amount numeric(10,2), invoice_number text, invoice_sequence_number int, due_date timestamp,
        metadata jsonb, created_at timestamp DEFAULT now(),
        partner_id uuid,
        payment_terms_id uuid
      );
      CREATE TABLE account_nodes (id uuid PRIMARY KEY, company_id uuid, subtype text);
    ${CHART_TEST_DDL}
      CREATE TABLE journal_entries (
        id uuid PRIMARY KEY, source_id uuid, company_id uuid, source_type text,
        status text, reversal_of_id uuid, reversed_by_id uuid
      );
      CREATE TABLE journal_entry_lines (journal_entry_id uuid, account_id uuid, currency text, type text, amount numeric(14,4));
      CREATE TABLE payment_bills (company_id uuid, currency text, status text, total numeric(12,4), vendor_id uuid, purchase_order_id uuid, id uuid DEFAULT gen_random_uuid(), paid_at timestamp, supplier_name text DEFAULT 'Mill', bill_number text, bill_date timestamp DEFAULT now(), created_at timestamp DEFAULT now());
      CREATE TABLE payment_estimates (
        id uuid DEFAULT gen_random_uuid(), company_id uuid, currency text, status text,
        total numeric(12,4), estimate_number text, customer_name text,
        valid_until timestamp, created_at timestamp,
        partner_id uuid,
        pricelist_id uuid
      );
      CREATE TABLE users (id uuid PRIMARY KEY, private_name text, public_name text);
      INSERT INTO companies (id, currency) VALUES ('${companyId}', 'EUR');
      INSERT INTO company_members (company_id, user_id, role, is_active)
        VALUES ('${companyId}', '${userId}', '${CompanyMemberRole.VIEWER}', true);
      INSERT INTO payment_invoices (company_id, currency, status, amount, due_date) VALUES
        ('${companyId}', 'USD', '${InvoiceStatus.OPEN}', 250, '2100-01-01'),
        ('${companyId}', 'EUR', '${InvoiceStatus.DRAFT}', 80, NULL),
        ('${companyId}', 'EUR', '${InvoiceStatus.PAID}', 60, NULL);
      INSERT INTO payment_invoices (id, company_id, currency, status, amount, due_date, invoice_number, metadata, created_at) VALUES
        ('${invoiceId}', '${companyId}', 'EUR', '${InvoiceStatus.OPEN}', 100, '2000-01-01', 'INV-7', '{"customerName": "Lipa Studio"}', '2001-01-01');
      INSERT INTO payment_invoices (company_id, currency, status, amount, metadata) VALUES
        ('${companyId}', 'EUR', '${InvoiceStatus.OPEN}', -10, '{"originalInvoiceId": "${invoiceId}"}');
      INSERT INTO account_nodes VALUES ('${accountId}', '${companyId}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}');
      INSERT INTO journal_entries (id, source_id, company_id, source_type, status) VALUES
        ('${paymentId}', '${invoiceId}', '${companyId}', '${JournalSourceType.AR_PAYMENT}', '${JournalEntryStatus.POSTED}');
      INSERT INTO journal_entry_lines VALUES
        ('${paymentId}', '${accountId}', 'EUR', '${LineType.CREDIT}', 20);
      INSERT INTO payment_bills VALUES
        ('${companyId}', 'EUR', '${BillStatus.APPROVED}', 45),
        ('${companyId}', 'EUR', '${BillStatus.DRAFT}', 900),
        ('${companyId}', 'EUR', '${BillStatus.PAID}', 700),
        ('${companyId}', 'PLN', '${BillStatus.RECEIVED}', 120);
    `);
    await pg.exec(`
      INSERT INTO payment_bills (company_id, currency, status, total, paid_at, bill_number, bill_date) VALUES
        ('${companyId}', 'EUR', '${BillStatus.PAID}', 11.19, now(), 'R-1', now()),
        ('${companyId}', 'EUR', '${BillStatus.PAID}', 7, '2001-01-01', 'R-0', '2001-01-01');
    `);
    await pg.exec(
      "ALTER TABLE payment_bills ADD COLUMN IF NOT EXISTS metadata jsonb; CREATE TABLE supplier_evidence_records (id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_id uuid, kind text NOT NULL)",
    );
    await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
    const { PaymentFiguresRepository } = await import("./repository");
    const logger = createEndpointLogger(false, defaultLocale);
    const response = await PaymentFiguresRepository.read(
      { id: userId, roles: [] },
      {
        companyId,
        // Credit control has its own test with its own tables.
        figures: [
          "openInvoices",
          "overdueInvoices",
          "unpaidBills",
          "billsToPay",
          "draftInvoices",
          "billsReceived",
          "billsSettled",
          "recentBills",
          "recentInvoices",
        ],
      },
      logger,
      defaultLocale,
    );
    expect(response).toMatchObject({
      success: true,
      data: {
        // The company's currency leads, the others stand beside it.
        openInvoices: {
          current: { value: 70 },
          unit: { currency: "EUR" },
          more: [{ value: 250, unit: { currency: "USD" } }],
          note: "2 documents",
        },
        overdueInvoices: { current: { value: 70 }, note: "1 document" },
        unpaidBills: {
          current: { value: 45 },
          more: [{ value: 120, unit: { currency: "PLN" } }],
          note: "2 documents",
        },
        // Only the approved one may be paid.
        billsToPay: { current: { value: 45 }, note: "1 document" },
        draftInvoices: { current: { value: 1 } },
        // Both follow the period, this month unless another one is asked for.
        billsReceived: { current: { value: 5 } },
        billsSettled: { current: { value: 11.19 }, note: "1 document" },
        recentBills: { filteredTotal: 5 },
      },
    });
    const recent = response.success ? response.data.recentInvoices : undefined;
    expect(recent?.rows.find((row) => row.key === invoiceId)).toMatchObject({
      tone: "critical",
      cells: { number: "INV-7", customer: "Lipa Studio", open: 70 },
    });
  } finally {
    await pg.close();
  }
});
