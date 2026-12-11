/**
 * Cross-currency receipts and bill payments of a EUR company. Every amount is
 * checked against hand-computed values (ledger precision 4 decimals):
 *
 * USD invoice 1,000 booked at 1 EUR = 1.10 USD -> receivable EUR 909.0909.
 * - Paid USD 1,000 at 1.05: bank EUR 952.3810, FX gain 43.2901.
 * - Paid USD 1,000 at 1.15: bank EUR 869.5652, FX loss 39.5257.
 * - Paid EUR 900 at an entered 1.10: settles USD 990.00 (receivable relief
 *   EUR 900.0000), USD 10.00 stays open; with a write-off it closes and the
 *   write-off takes USD 10.00 = EUR 9.0909.
 * EUR invoice 1,000 paid USD 1,100 at an entered 0.90909091: settles EUR
 * 1,000.00, bank line USD 1,100 = EUR 1,000.0000, no FX difference.
 * USD bill 500 booked at 1.10 (payable EUR 454.5455) paid EUR 476.19 at the
 * stored 1.05: settles USD 500.00, FX loss 21.6445.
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
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { BillStatus, InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const partnerId = crypto.randomUUID();
const acc = {
  receivable: crypto.randomUUID(),
  revenue: crypto.randomUUID(),
  bankEur: crypto.randomUUID(),
  bankUsd: crypto.randomUUID(),
  fxIncome: crypto.randomUUID(),
  fxExpense: crypto.randomUUID(),
  bankCharges: crypto.randomUUID(),
  advances: crypto.randomUUID(),
  payable: crypto.randomUUID(),
  expense: crypto.randomUUID(),
};
const logger = createEndpointLogger(false, defaultLocale);
const day20 = new Date("2026-11-20T10:00:00Z");
const day25 = new Date("2026-11-25T10:00:00Z");
/** 1 USD = 1/1.10 EUR as stored by the ledger (8 decimals). */
const USD_AT_110 = 0.90909091;

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, user_id uuid, company_id uuid,
      provider_invoice_id text, invoice_number text, invoice_sequence_number int,
      amount numeric(10,2), currency text, status text, invoice_url text, invoice_pdf text,
      invoice_date timestamp, due_date timestamp, paid_at timestamp, callback_token text, notes text,
      journal_entry_id uuid, metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp,
      partner_id uuid, payment_terms_id uuid
    );
    CREATE TABLE payment_invoice_lines (invoice_id uuid, tax_amount numeric(12,4), line_total numeric(12,4));
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES payment_invoices(id),
      scope_id uuid NOT NULL, is_company_scope boolean NOT NULL, receipt_key text NOT NULL,
      request_digest text NOT NULL, journal_entry_id uuid, response jsonb NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(), UNIQUE(scope_id, is_company_scope, receipt_key)
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text,
      supplier_vat_number text, bill_number text, bill_date timestamp,
      due_date timestamp, currency text, status text, subtotal numeric(12,4),
      tax_amount numeric(12,4), total numeric(12,4), notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp, updated_at timestamp,
      vendor_id uuid, purchase_order_id uuid
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid,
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
      currency text, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text, sort_order int, created_at timestamp
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      base_currency text NOT NULL, quote_currency text NOT NULL, rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL, source text NOT NULL DEFAULT 'ECB'
    );
    CREATE TABLE bank_statements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, account_id uuid NOT NULL,
      start_date date NOT NULL, end_date date NOT NULL, currency text NOT NULL,
      opening_balance numeric(14,4) NOT NULL, closing_balance numeric(14,4) NOT NULL, source_format text NOT NULL
    );

    INSERT INTO companies (id, currency, country) VALUES
      ('${companyId}', 'EUR', 'DE'), ('${otherCompanyId}', 'EUR', 'DE');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code) VALUES
      ('${acc.receivable}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', '1400'),
      ('${acc.revenue}', '${companyId}', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}', '8400'),
      ('${acc.bankEur}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '1200'),
      ('${acc.bankUsd}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '1210'),
      ('${acc.fxIncome}', '${companyId}', '${AccountType.REVENUE}', '${AccountSubtype.FINANCIAL_INCOME}', '2660'),
      ('${acc.fxExpense}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.FINANCIAL_EXPENSE}', '2150'),
      ('${acc.bankCharges}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4970'),
      ('${acc.advances}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.CUSTOMER_ADVANCE}', '1718'),
      ('${acc.payable}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '1600'),
      ('${acc.expense}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4900');
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
    INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date) VALUES
      ('EUR', 'USD', 1.10, '2026-11-01'),
      ('EUR', 'USD', 1.05, '2026-11-20'),
      ('EUR', 'USD', 1.15, '2026-11-25');
    INSERT INTO bank_statements (company_id, account_id, start_date, end_date, currency, opening_balance, closing_balance, source_format)
      VALUES ('${companyId}', '${acc.bankUsd}', '2026-11-01', '2026-11-30', 'USD', 0, 0, 'camt053');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

/** Issued invoice with its AR_INVOICE entry booked at `rate` (1 doc = rate EUR). */
async function insertInvoice(
  amount: number,
  currency: string,
  rate: number,
): Promise<string> {
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  const functional = Math.round(amount * rate * 10_000) / 10_000;
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, amount, currency, status, journal_entry_id, partner_id, invoice_number)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      accountantId,
      companyId,
      amount,
      currency,
      InvoiceStatus.OPEN,
      entryId,
      partnerId,
      `INV-${id.slice(0, 6)}`,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [
      entryId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AR_INVOICE,
      id,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate)
     VALUES ($1, $2, $3, $4, $5, $6, 'EUR', $7), ($1, $8, $9, $4, $5, $6, 'EUR', $7)`,
    [
      entryId,
      acc.receivable,
      LineType.DEBIT,
      amount,
      currency,
      functional,
      rate,
      acc.revenue,
      LineType.CREDIT,
    ],
  );
  return id;
}

/** Approved bill with its AP_BILL entry booked at `rate`. */
async function insertBill(
  total: number,
  currency: string,
  rate: number,
): Promise<string> {
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  const functional = Math.round(total * rate * 10_000) / 10_000;
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_BILL, id],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate)
     VALUES ($1, $2, $3, $4, $5, $6, 'EUR', $7), ($1, $8, $9, $4, $5, $6, 'EUR', $7)`,
    [
      entryId,
      acc.expense,
      LineType.DEBIT,
      total,
      currency,
      functional,
      rate,
      acc.payable,
      LineType.CREDIT,
    ],
  );
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_date, currency, status, subtotal, tax_amount, total, journal_entry_id)
     VALUES ($1, $2, 'Supplier Inc.', '2026-11-01', $3, $4, $5, 0, $5, $6)`,
    [id, companyId, currency, BillStatus.APPROVED, total, entryId],
  );
  return id;
}

interface PostedLine {
  account: string;
  type: string;
  amount: number;
  currency: string;
  functional: number;
  rate: number;
  description: string | null;
}

const accountName = new Map(Object.entries(acc).map(([k, v]) => [v, k]));

/** Lines of the payment entries of a document, in posting order. */
async function paymentLines(
  sourceId: string,
  sourceType: string,
): Promise<PostedLine[]> {
  const { rows } = await pg.query<{
    account_id: string;
    type: string;
    amount: string;
    currency: string;
    functional_amount: string;
    exchange_rate: string;
    description: string | null;
  }>(
    `SELECT l.account_id, l.type, l.amount, l.currency, l.functional_amount, l.exchange_rate, l.description
     FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
     WHERE e.source_id = $1 AND e.source_type = $2
     ORDER BY e.entry_number, l.sort_order`,
    [sourceId, sourceType],
  );
  return rows.map((row) => ({
    account: accountName.get(row.account_id) ?? row.account_id,
    type: row.type,
    amount: Number(row.amount),
    currency: row.currency,
    functional: Number(row.functional_amount),
    rate: Number(row.exchange_rate),
    description: row.description,
  }));
}

/** Debit-positive functional balance of one account across the ledger. */
async function functionalBalance(accountId: string): Promise<number> {
  const { rows } = await pg.query<{ balance: string }>(
    `SELECT coalesce(sum(CASE WHEN type = '${LineType.DEBIT}' THEN functional_amount ELSE -functional_amount END), 0)::text AS balance
     FROM journal_entry_lines WHERE account_id = $1`,
    [accountId],
  );
  return Number(rows[0]?.balance ?? 0);
}

async function unbalancedEntries(): Promise<number> {
  const { rows } = await pg.query<{ n: number }>(
    `SELECT count(*)::int AS n FROM (
       SELECT e.id FROM journal_entries e JOIN journal_entry_lines l ON l.journal_entry_id = e.id
       WHERE e.company_id = $1 GROUP BY e.id
       HAVING sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END) <> 0
     ) x`,
    [companyId],
  );
  return rows[0]?.n ?? -1;
}

async function entryCount(): Promise<number> {
  const { rows } = await pg.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM journal_entries",
  );
  return rows[0]?.n ?? -1;
}

/** Open balance as the receivables aging computes it. */
async function invoiceOpen(
  invoiceId: string,
): Promise<{ status: string; open: number; currency: string }> {
  const { db } = await import("next-vibe/database");
  const { eq } = await import("drizzle-orm");
  const { paymentInvoices } = await import("@/payment/db");
  const { getInvoiceOpenBalanceParts } =
    await import("@/finance/document-balance");
  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(db, companyId);
  const [row] = await db
    .select({
      status: paymentInvoices.status,
      currency: paymentInvoices.currency,
      open: openAmount,
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(eq(paymentInvoices.id, invoiceId));
  return {
    status: row?.status ?? "",
    currency: row?.currency ?? "",
    open: Number(row?.open ?? -1),
  };
}

async function recordPayment(
  invoiceId: string,
  data: Partial<
    Parameters<
      typeof import("@/payment/invoice/[invoiceId]/record-payment/repository").InvoiceRecordPaymentRepository.recordPayment
    >[2]
  >,
): ReturnType<
  typeof import("@/payment/invoice/[invoiceId]/record-payment/repository").InvoiceRecordPaymentRepository.recordPayment
> {
  const { InvoiceRecordPaymentRepository } =
    await import("@/payment/invoice/[invoiceId]/record-payment/repository");
  return InvoiceRecordPaymentRepository.recordPayment(
    accountantId,
    { invoiceId },
    { method: ManualPaymentMethod.BANK_TRANSFER, paidAt: day20, ...data },
    logger,
  );
}

async function payBill(
  billId: string,
  data: Partial<
    Parameters<
      typeof import("@/payment/bill/[billId]/pay/repository").BillPayRepository.payBill
    >[2]
  >,
  userId = accountantId,
): ReturnType<
  typeof import("@/payment/bill/[billId]/pay/repository").BillPayRepository.payBill
> {
  const { BillPayRepository } =
    await import("@/payment/bill/[billId]/pay/repository");
  return BillPayRepository.payBill(
    userId,
    { billId },
    { paidAt: day20, ...data },
    logger,
  );
}

describe("invoice receipts across currencies", () => {
  it("clears a USD receivable at its booked value and books the FX gain", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);
    const fxIncomeBefore = await functionalBalance(acc.fxIncome);

    // A USD payment cannot land on a EUR-labelled statement account and the
    // reverse: the USD account's statements are in USD.
    expect(
      await recordPayment(invoiceId, {
        amount: 1000,
        paymentCurrency: "EUR",
        paymentAmount: 900,
        accountNodeId: acc.bankUsd,
      }),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    expect(
      await recordPayment(invoiceId, {
        amount: 1000,
        paymentCurrency: "USD",
        accountNodeId: acc.bankUsd,
      }),
    ).toMatchObject({ success: true });

    expect(
      await paymentLines(invoiceId, JournalSourceType.AR_PAYMENT),
    ).toEqual([
      {
        account: "bankUsd",
        type: LineType.DEBIT,
        amount: 1000,
        currency: "USD",
        functional: 952.381,
        rate: 0.95238095,
        description: null,
      },
      {
        account: "receivable",
        type: LineType.CREDIT,
        amount: 1000,
        currency: "USD",
        functional: 909.0909,
        rate: USD_AT_110,
        description: null,
      },
      {
        account: "fxIncome",
        type: LineType.CREDIT,
        amount: 43.2901,
        currency: "EUR",
        functional: 43.2901,
        rate: 1,
        description: "Realized FX gain (USD/EUR)",
      },
    ]);
    // P&L: financial income grows by the gain (credit = negative here).
    expect(
      Math.round(
        ((await functionalBalance(acc.fxIncome)) - fxIncomeBefore) * 10_000,
      ),
    ).toBe(-432_901);
    expect(await invoiceOpen(invoiceId)).toEqual({
      status: InvoiceStatus.PAID,
      currency: "USD",
      open: 0,
    });
    expect(await unbalancedEntries()).toBe(0);
  });

  it("books an FX loss when the dollar fell", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);
    const fxExpenseBefore = await functionalBalance(acc.fxExpense);
    expect(
      await recordPayment(invoiceId, {
        amount: 1000,
        paymentCurrency: "USD",
        accountNodeId: acc.bankUsd,
        paidAt: day25,
      }),
    ).toMatchObject({ success: true });
    const lines = await paymentLines(invoiceId, JournalSourceType.AR_PAYMENT);
    expect(lines.map((l) => [l.account, l.type, l.functional])).toEqual([
      ["bankUsd", LineType.DEBIT, 869.5652],
      ["receivable", LineType.CREDIT, 909.0909],
      ["fxExpense", LineType.DEBIT, 39.5257],
    ]);
    expect(
      Math.round(
        ((await functionalBalance(acc.fxExpense)) - fxExpenseBefore) * 10_000,
      ),
    ).toBe(395_257);
    expect((await invoiceOpen(invoiceId)).open).toBe(0);
    expect(await unbalancedEntries()).toBe(0);
  });

  it("settles USD 990 from EUR 900 at an entered rate and leaves USD 10 open", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);

    // The invoice amount, when given, must match the conversion.
    expect(
      await recordPayment(invoiceId, {
        amount: 1000,
        paymentCurrency: "EUR",
        paymentAmount: 900,
        exchangeRate: 1.1,
        accountNodeId: acc.bankEur,
      }),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    expect(
      await recordPayment(invoiceId, {
        paymentCurrency: "EUR",
        paymentAmount: 900,
        exchangeRate: 1.1,
        accountNodeId: acc.bankEur,
      }),
    ).toMatchObject({ success: true });
    expect(
      await paymentLines(invoiceId, JournalSourceType.AR_PAYMENT),
    ).toEqual([
      {
        account: "bankEur",
        type: LineType.DEBIT,
        amount: 900,
        currency: "EUR",
        functional: 900,
        rate: 1,
        description:
          "EUR 900.00 = USD 990.00 at 1 EUR = 1.1 USD (entered rate)",
      },
      {
        account: "receivable",
        type: LineType.CREDIT,
        amount: 990,
        currency: "USD",
        functional: 900,
        rate: USD_AT_110,
        description: null,
      },
    ]);
    // Aging: USD 10 still open on the invoice.
    expect(await invoiceOpen(invoiceId)).toEqual({
      status: InvoiceStatus.OPEN,
      currency: "USD",
      open: 10,
    });
    expect(await unbalancedEntries()).toBe(0);
  });

  it("closes the USD 10 difference with a write-off", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);
    expect(
      await recordPayment(invoiceId, {
        paymentCurrency: "EUR",
        paymentAmount: 900,
        exchangeRate: 1.1,
        accountNodeId: acc.bankEur,
        writeOffAccountId: acc.bankCharges,
        writeOffReason: "Bank charge",
      }),
    ).toMatchObject({ success: true });
    const lines = await paymentLines(invoiceId, JournalSourceType.AR_PAYMENT);
    expect(
      lines.map((l) => [l.account, l.type, l.amount, l.currency, l.functional]),
    ).toEqual([
      ["bankEur", LineType.DEBIT, 900, "EUR", 900],
      ["receivable", LineType.CREDIT, 1000, "USD", 909.0909],
      ["bankCharges", LineType.DEBIT, 10, "USD", 9.0909],
    ]);
    expect(await invoiceOpen(invoiceId)).toEqual({
      status: InvoiceStatus.PAID,
      currency: "USD",
      open: 0,
    });
    expect(await unbalancedEntries()).toBe(0);
  });

  it("uses and stores the rate entered for a EUR invoice paid in USD", async () => {
    const invoiceId = await insertInvoice(1000, "EUR", 1);
    expect(
      await recordPayment(invoiceId, {
        paymentCurrency: "USD",
        paymentAmount: 1100,
        exchangeRate: USD_AT_110,
        accountNodeId: acc.bankUsd,
      }),
    ).toMatchObject({ success: true });
    // The stored 2026-11-20 rate (0.95238095) is ignored.
    expect(
      await paymentLines(invoiceId, JournalSourceType.AR_PAYMENT),
    ).toEqual([
      {
        account: "bankUsd",
        type: LineType.DEBIT,
        amount: 1100,
        currency: "USD",
        functional: 1000,
        rate: USD_AT_110,
        description: `USD 1100.00 = EUR 1000.00 at 1 USD = ${USD_AT_110} EUR (entered rate)`,
      },
      {
        account: "receivable",
        type: LineType.CREDIT,
        amount: 1000,
        currency: "EUR",
        functional: 1000,
        rate: 1,
        description: null,
      },
    ]);
    expect(await invoiceOpen(invoiceId)).toEqual({
      status: InvoiceStatus.PAID,
      currency: "EUR",
      open: 0,
    });
  });

  it("refuses a payment without a rate and names the pair and day", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);
    const before = await entryCount();
    const refused = await recordPayment(invoiceId, {
      paymentCurrency: "CHF",
      paymentAmount: 900,
    });
    expect(refused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(refused.success ? "" : refused.message).toContain("CHF");
    expect(refused.success ? "" : refused.message).toContain("USD");
    expect(refused.success ? "" : refused.message).toContain("2026-11-20");

    // Same currency, but no JPY/EUR rate for the payment day.
    const jpyInvoice = await insertInvoice(100_000, "JPY", 0.0061);
    const refusedJpy = await recordPayment(jpyInvoice, { amount: 100_000 });
    expect(refusedJpy).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(refusedJpy.success ? "" : refusedJpy.message).toContain("JPY");
    expect(refusedJpy.success ? "" : refusedJpy.message).toContain(
      "2026-11-20",
    );

    expect(await entryCount()).toBe(before + 1); // only the JPY issuance
    expect((await invoiceOpen(invoiceId)).status).toBe(InvoiceStatus.OPEN);
    expect((await invoiceOpen(jpyInvoice)).status).toBe(InvoiceStatus.OPEN);
  });

  it("refuses another company's member", async () => {
    const invoiceId = await insertInvoice(1000, "USD", USD_AT_110);
    const { InvoiceRecordPaymentRepository } =
      await import("@/payment/invoice/[invoiceId]/record-payment/repository");
    expect(
      await InvoiceRecordPaymentRepository.recordPayment(
        outsiderId,
        { invoiceId },
        {
          method: ManualPaymentMethod.BANK_TRANSFER,
          paymentCurrency: "EUR",
          paymentAmount: 900,
          exchangeRate: 1.1,
        },
        logger,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  });
});

describe("bill payments across currencies", () => {
  it("pays a USD bill from the EUR bank and books the FX loss", async () => {
    const billId = await insertBill(500, "USD", USD_AT_110);
    const fxExpenseBefore = await functionalBalance(acc.fxExpense);
    const paid = await payBill(billId, {
      paymentCurrency: "EUR",
      paymentAmount: 476.19,
      accountNodeId: acc.bankEur,
    });
    expect(paid).toMatchObject({
      success: true,
      data: {
        status: BillStatus.PAID,
        amountPaid: 500,
        openAmount: 0,
        writtenOff: 0,
        advance: 0,
      },
    });
    expect(await paymentLines(billId, JournalSourceType.AP_PAYMENT)).toEqual([
      {
        account: "payable",
        type: LineType.DEBIT,
        amount: 500,
        currency: "USD",
        functional: 454.5455,
        rate: USD_AT_110,
        description: null,
      },
      {
        account: "bankEur",
        type: LineType.CREDIT,
        amount: 476.19,
        currency: "EUR",
        functional: 476.19,
        rate: 1,
        description: "EUR 476.19 = USD 500.00 at 1 EUR = 1.05 USD (ecb rate)",
      },
      {
        account: "fxExpense",
        type: LineType.DEBIT,
        amount: 21.6445,
        currency: "EUR",
        functional: 21.6445,
        rate: 1,
        description: "Realized FX loss (USD/EUR)",
      },
    ]);
    expect(
      Math.round(
        ((await functionalBalance(acc.fxExpense)) - fxExpenseBefore) * 10_000,
      ),
    ).toBe(216_445);
    expect(await unbalancedEntries()).toBe(0);
  });

  it("refuses a bill payment without a rate and writes nothing", async () => {
    const billId = await insertBill(500, "USD", USD_AT_110);
    const before = await entryCount();
    const refused = await payBill(billId, {
      paymentCurrency: "GBP",
      paymentAmount: 400,
    });
    expect(refused).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(refused.success ? "" : refused.message).toContain("GBP");
    expect(refused.success ? "" : refused.message).toContain("2026-11-20");
    expect(await entryCount()).toBe(before);
    const { rows } = await pg.query<{ status: string }>(
      "SELECT status FROM payment_bills WHERE id = $1",
      [billId],
    );
    expect(rows[0]?.status).toBe(BillStatus.APPROVED);
  });

  it("refuses another company's member", async () => {
    const billId = await insertBill(500, "USD", USD_AT_110);
    expect(
      await payBill(
        billId,
        { paymentCurrency: "EUR", paymentAmount: 476.19 },
        outsiderId,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  });
});
