/**
 * Pay-online links on issued invoices: created once, reused, and settled once.
 */

import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
} from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "@/payment/db";
import { InvoiceStatus, PaymentProvider } from "@/payment/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

// Loaded in beforeAll, after the database mock is registered.
let checkout: typeof import("./online-checkout") & typeof import("./online-settlement");

const logger = createEndpointLogger(false, defaultLocale);
const userId = crypto.randomUUID();
const companyId = crypto.randomUUID();
const disabledCompanyId = crypto.randomUUID();
const bankAccountId = crypto.randomUUID();
const arAccountId = crypto.randomUUID();

beforeAll(async () => {
  // The only open period is 2026, and a payment is booked today.
  setSystemTime(new Date("2026-11-30T12:00:00Z"));
  checkout = { ...(await import("./online-checkout")), ...(await import("./online-settlement")) };
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text, is_active boolean DEFAULT true,
      currency text DEFAULT 'EUR', country text DEFAULT 'DE', email text
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, code text NOT NULL, name text NOT NULL,
      type text NOT NULL, subtype text, is_active boolean DEFAULT true,
      is_postable boolean DEFAULT true, is_system boolean DEFAULT false,
      sort_order int DEFAULT 0
    );
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL, period_id uuid NOT NULL,
      entry_number text NOT NULL, date timestamp NOT NULL,
      description text NOT NULL, memo text, status text NOT NULL DEFAULT 'posted',
      source_type text NOT NULL DEFAULT 'manual', source_id uuid,
      reversal_of_id uuid, reversed_by_id uuid, posted_by_user_id uuid,
      posted_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL, account_id uuid NOT NULL,
      type text NOT NULL, amount numeric(14,4) NOT NULL,
      currency text NOT NULL DEFAULT 'EUR',
      functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text,
      sort_order int NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      base_currency text NOT NULL, quote_currency text NOT NULL,
      rate numeric(16,8) NOT NULL, rate_date date NOT NULL,
      source text NOT NULL DEFAULT 'ECB', created_by_user_id uuid,
      created_at timestamp DEFAULT now()
    );
    ${looseTable(paymentInvoices)}
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      invoice_id uuid NOT NULL, description text NOT NULL, product_id uuid,
      quantity numeric(12,4) NOT NULL, unit_price numeric(12,4) NOT NULL,
      tax_rate numeric(6,4), tax_amount numeric(12,4) NOT NULL DEFAULT 0,
      line_total numeric(12,4) NOT NULL, sort_order int DEFAULT 0,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      revenue_account_id uuid,
      dimension_id uuid
    );
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      invoice_id uuid NOT NULL, scope_id uuid NOT NULL,
      is_company_scope boolean NOT NULL DEFAULT true,
      receipt_key text NOT NULL, request_digest text NOT NULL,
      journal_entry_id uuid, response jsonb NOT NULL,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_credit_notes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, invoice_id uuid,
      credit_note_number text, amount numeric(12,4) NOT NULL,
      currency text NOT NULL DEFAULT 'EUR', status text NOT NULL,
      journal_entry_id uuid, created_at timestamp DEFAULT now()
    );
    CREATE TABLE company_payment_settings (
      company_id uuid PRIMARY KEY, bank_account_holder text,
      bank_iban text, bank_bic text, stripe_enabled boolean NOT NULL DEFAULT false,
      stripe_account_label text, stripe_clearing_account_id uuid,
      auto_book_stripe_payments boolean NOT NULL DEFAULT true,
      recurring_invoices_enabled boolean NOT NULL DEFAULT false,
      updated_by_user_id uuid, updated_at timestamp DEFAULT now()
    );
    INSERT INTO users VALUES ('${userId}');
    INSERT INTO companies (id, name, currency, country) VALUES
      ('${companyId}', 'Stripe GmbH', 'EUR', 'DE'),
      ('${disabledCompanyId}', 'OptOut GmbH', 'EUR', 'DE');
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ('${bankAccountId}', '${companyId}', '1200', 'Stripe Clearing', '${AccountType.ASSET}', '${AccountSubtype.BANK}'),
      ('${arAccountId}', '${companyId}', '1400', 'Accounts Receivable', '${AccountType.ASSET}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}');
    INSERT INTO accounting_periods (company_id, name, start_date, end_date, status) VALUES
      ('${companyId}', 'FY 2026', '2026-01-01T00:00:00Z', '2026-12-31T23:59:59Z', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});

afterAll(async () => {
  setSystemTime();
  await pg.close();
});

describe("Stripe ERP invoice checkout & webhook settlement", () => {
  it("creates, reuses, and settles an ERP invoice idempotently, and flags conflicts", async () => {
    await testDb.insert(companyPaymentSettings).values({
      companyId,
      stripeEnabled: true,
      stripeClearingAccountId: bankAccountId,
      autoBookStripePayments: true,
    });
    const invoiceId = crypto.randomUUID();
    await testDb.insert(paymentInvoices).values({
      id: invoiceId,
      userId,
      companyId,
      providerInvoiceId: `inv-${invoiceId}`,
      invoiceNumber: "INV-2026-0099",
      invoiceSequenceNumber: 99,
      amount: "119.00",
      currency: "EUR",
      status: InvoiceStatus.OPEN,
      metadata: { customerEmail: "buyer@example.com" },
    });

    let stripeCalls = 0;
    const mockStripe = {
      checkout: {
        sessions: {
          create: async () => {
            stripeCalls += 1;
            return {
              id: `cs_test_${stripeCalls}`,
              url: `https://checkout.stripe.com/c/pay/cs_test_${stripeCalls}`,
            };
          },
        },
      },
    };

    // First prepare creates a new checkout session
    const first = await checkout.prepareInvoiceCheckout(
      invoiceId,
      logger,
      defaultLocale,
      { stripeClient: mockStripe },
    );
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.reused).toBe(false);
    expect(first.data.amountCents).toBe(11900);
    expect(first.data.paymentUrl).toContain("cs_test_1");
    expect(stripeCalls).toBe(1);

    // Second prepare reuses the exact same session when open balance matches
    const second = await checkout.prepareInvoiceCheckout(
      invoiceId,
      logger,
      defaultLocale,
      { stripeClient: mockStripe },
    );
    expect(second.success).toBe(true);
    if (!second.success) {
      return;
    }
    expect(second.data.reused).toBe(true);
    expect(second.data.sessionId).toBe("cs_test_1");
    expect(stripeCalls).toBe(1);

    // Webhook routing guard
    const webhookEvent = {
      id: "cs_test_1",
      amount_total: 11900,
      currency: "eur",
      metadata: {
        type: checkout.ERP_INVOICE_CHECKOUT_TYPE,
        invoiceId,
        companyId,
      },
    };
    expect(checkout.isErpInvoiceWebhook(webhookEvent)).toBe(true);
    expect(checkout.isErpInvoiceWebhook({ id: "cs_other", metadata: {} })).toBe(
      false,
    );

    // Settle via webhook -> marks PAID and posts balanced journal entry
    const settled = await checkout.settleErpInvoicePayment(
      webhookEvent,
      PaymentProvider.STRIPE,
      logger,
    );
    expect(settled.success).toBe(true);
    if (!settled.success) {
      return;
    }
    expect(settled.data.handled).toBe(true);
    expect(settled.data.settled).toBe(true);
    expect(settled.data.conflict).toBe(false);
    expect(settled.data.journalEntryId).toBeTruthy();

    const [paidRow] = await testDb
      .select()
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId));
    expect(paidRow?.status).toBe(InvoiceStatus.PAID);

    // Replay of the exact same session is idempotent (no duplicate receipts or conflict)
    const replay = await checkout.settleErpInvoicePayment(
      webhookEvent,
      PaymentProvider.STRIPE,
      logger,
    );
    expect(replay.success).toBe(true);
    if (!replay.success) {
      return;
    }
    expect(replay.data.settled).toBe(true);
    expect(replay.data.conflict).toBe(false);

    const receipts = await testDb
      .select()
      .from(paymentInvoiceReceipts)
      .where(eq(paymentInvoiceReceipts.invoiceId, invoiceId));
    expect(receipts.length).toBe(1);

    // A DIFFERENT checkout session hitting the already-paid invoice flags a conflict
    const duplicatePay = await checkout.settleErpInvoicePayment(
      { ...webhookEvent, id: "cs_test_duplicate_2" },
      PaymentProvider.STRIPE,
      logger,
    );
    expect(duplicatePay.success).toBe(true);
    if (!duplicatePay.success) {
      return;
    }
    expect(duplicatePay.data.settled).toBe(false);
    expect(duplicatePay.data.conflict).toBe(true);
  });
});
