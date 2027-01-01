import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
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
import { InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { paymentInvoices } from "@/payment/db";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const receivableId = crypto.randomUUID();
const revenueId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const discountId = crypto.randomUUID();
const vatPayableId = crypto.randomUUID();
const advancesId = crypto.randomUUID();
const otherAdvancesId = crypto.randomUUID();
const partnerId = crypto.randomUUID();
const otherPartnerId = crypto.randomUUID();
const fxIncomeId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const paidAt = new Date("2026-11-20T10:00:00Z");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, name text, is_active boolean, country text);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    ${looseTable(paymentInvoices)}
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid,
      tax_rate numeric(12,4), tax_amount numeric(12,4), line_total numeric(12,4)
    );
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES payment_invoices(id),
      scope_id uuid NOT NULL, is_company_scope boolean NOT NULL, receipt_key text NOT NULL,
      request_digest text NOT NULL, journal_entry_id uuid, response jsonb NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(), UNIQUE(scope_id, is_company_scope, receipt_key)
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, subtype text, code text, type text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, period_id uuid,
      entry_number text, date timestamp, description text, memo text, status text,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp, updated_at timestamp
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      functional_amount numeric(14,4), functional_currency text, exchange_rate numeric(16,8),
      currency text, description text, sort_order int, created_at timestamp
    );

    CREATE TABLE exchange_rates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), base_currency text, quote_currency text,
      rate numeric(16,8), rate_date date, source text, company_id uuid,
      created_by_user_id uuid, created_at timestamp DEFAULT now()
    );

    INSERT INTO companies VALUES
      ('${companyId}', 'EUR', 'Company', true), ('${otherCompanyId}', 'EUR', 'Other', true);
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, subtype, code) VALUES
      ('${receivableId}', '${companyId}', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', '311'),
      ('${revenueId}', '${companyId}', '${AccountSubtype.REVENUE_SALES}', '602'),
      ('${bankId}', '${companyId}', '${AccountSubtype.BANK}', '221'),
      ('${discountId}', '${companyId}', '${AccountSubtype.FINANCIAL_EXPENSE}', '568'),
      ('${advancesId}', '${companyId}', '${AccountSubtype.CUSTOMER_ADVANCE}', '324'),
      ('${vatPayableId}', '${companyId}', '${AccountSubtype.VAT_PAYABLE}', '343'),
      ('${fxIncomeId}', '${companyId}', '${AccountSubtype.FINANCIAL_INCOME}', '668'),
      ('${otherAdvancesId}', '${otherCompanyId}', '${AccountSubtype.CUSTOMER_ADVANCE}', '324');
    UPDATE account_nodes SET type = '${AccountType.EXPENSE}' WHERE id = '${discountId}';
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await pg.exec(`
    ALTER TABLE bank_statement_lines ADD COLUMN IF NOT EXISTS matched_journal_line_id uuid;
    ALTER TABLE bank_statement_line_splits ADD COLUMN IF NOT EXISTS journal_line_id uuid;
  `);
});
afterAll(() => pg.close());

/** Issued invoice with its AR_INVOICE entry (Dr receivable / Cr revenue). */
async function insertOpenInvoice(
  amount: number,
  partner: string | null = partnerId,
): Promise<string> {
  const id = crypto.randomUUID();
  const journalId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, amount, currency, status, journal_entry_id, partner_id, invoice_number)
     VALUES ($1, $2, $3, $4, 'EUR', $5, $6, $7, $8)`,
    [
      id,
      accountantId,
      companyId,
      amount,
      InvoiceStatus.OPEN,
      journalId,
      partner,
      `INV-${id.slice(0, 4)}`,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [
      journalId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AR_INVOICE,
      id,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount)
     VALUES ($1, $2, $3, $4, 'EUR', $4), ($1, $5, $6, $4, 'EUR', $4)`,
    [journalId, receivableId, LineType.DEBIT, amount, revenueId, LineType.CREDIT],
  );
  return id;
}

/** Debit-positive balance per account over the whole company ledger. */
async function trialBalance(): Promise<Record<string, string>> {
  const { rows } = await pg.query<{ code: string; balance: string }>(
    `SELECT a.code,
       coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.amount ELSE -l.amount END), 0)::numeric(14,2)::text AS balance
     FROM account_nodes a
     LEFT JOIN journal_entry_lines l ON l.account_id = a.id
     WHERE a.company_id = $1
     GROUP BY a.code ORDER BY a.code`,
    [companyId],
  );
  return Object.fromEntries(rows.map((row) => [row.code, row.balance]));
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

async function invoiceStatus(id: string): Promise<string | undefined> {
  const { rows } = await pg.query<{ status: string }>(
    "SELECT status FROM payment_invoices WHERE id = $1",
    [id],
  );
  return rows[0]?.status;
}

it("keeps an over-payment as customer advance and applies it to the next invoice", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const { InvoiceApplyAdvanceRepository } =
    await import("../apply-advance/repository");
  const before = await trialBalance();
  const first = await insertOpenInvoice(100);
  const record = (
    data: Partial<
      Parameters<typeof InvoiceRecordPaymentRepository.recordPayment>[2]
    >,
    invoiceId = first,
  ): ReturnType<typeof InvoiceRecordPaymentRepository.recordPayment> =>
    InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      {
        amount: 110,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        ...data,
      },
      logger,
    );

  // Without the option an over-payment is still refused.
  expect(await record({})).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await record({ overpaymentAsAdvance: true })).toMatchObject({
    success: true,
  });
  expect(await invoiceStatus(first)).toBe(InvoiceStatus.PAID);
  const afterReceipt = await trialBalance();
  expect(Number(afterReceipt["311"]) - Number(before["311"] ?? 0)).toBe(0);
  expect(afterReceipt["221"]).toBe("110.00");
  expect(afterReceipt["324"]).toBe("-10.00");
  expect(await unbalancedEntries()).toBe(0);

  const second = await insertOpenInvoice(50);
  expect(
    await InvoiceApplyAdvanceRepository.getAdvance(
      accountantId,
      { invoiceId: second },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      currency: "EUR",
      openAmount: 50,
      availableAdvance: 10,
      hasCustomer: true,
    },
  });
  // Another company's member cannot read or use it.
  expect(
    await InvoiceApplyAdvanceRepository.getAdvance(
      outsiderId,
      { invoiceId: second },
      logger,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  expect(
    await InvoiceApplyAdvanceRepository.applyAdvance(
      outsiderId,
      { invoiceId: second },
      {},
      logger,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  // More than the advance is refused.
  expect(
    await InvoiceApplyAdvanceRepository.applyAdvance(
      accountantId,
      { invoiceId: second },
      { amount: 12, appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({ success: false });

  const applied = await InvoiceApplyAdvanceRepository.applyAdvance(
    accountantId,
    { invoiceId: second },
    { appliedAt: paidAt },
    logger,
  );
  expect(applied).toMatchObject({
    success: true,
    data: {
      appliedAmount: 10,
      openAmount: 40,
      availableAdvance: 0,
      status: InvoiceStatus.OPEN,
    },
  });
  const afterApply = await trialBalance();
  expect(afterApply["324"]).toBe("0.00");
  expect(afterApply["311"]).toBe("40.00");
  expect(afterApply["221"]).toBe("110.00");
  expect(await unbalancedEntries()).toBe(0);
  expect(await invoiceStatus(second)).toBe(InvoiceStatus.OPEN);

  // Nothing left to apply; the rest is paid normally.
  expect(
    await InvoiceApplyAdvanceRepository.applyAdvance(
      accountantId,
      { invoiceId: second },
      {},
      logger,
    ),
  ).toMatchObject({ success: false });
  expect(await record({ amount: 40 }, second)).toMatchObject({
    success: true,
  });
  expect(await invoiceStatus(second)).toBe(InvoiceStatus.PAID);
  expect((await trialBalance())["311"]).toBe("0.00");
});

it("keeps advances per customer", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const { InvoiceApplyAdvanceRepository } =
    await import("../apply-advance/repository");
  const paid = await insertOpenInvoice(100, otherPartnerId);
  expect(
    await InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId: paid },
      {
        amount: 105,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        overpaymentAsAdvance: true,
      },
      logger,
    ),
  ).toMatchObject({ success: true });
  const foreignCustomerInvoice = await insertOpenInvoice(20, partnerId);
  expect(
    await InvoiceApplyAdvanceRepository.getAdvance(
      accountantId,
      { invoiceId: foreignCustomerInvoice },
      logger,
    ),
  ).toMatchObject({ success: true, data: { availableAdvance: 0 } });
  const sameCustomer = await insertOpenInvoice(20, otherPartnerId);
  expect(
    await InvoiceApplyAdvanceRepository.getAdvance(
      accountantId,
      { invoiceId: sameCustomer },
      logger,
    ),
  ).toMatchObject({ success: true, data: { availableAdvance: 5 } });
});

it("refuses an advance for an invoice without customer", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const invoiceId = await insertOpenInvoice(100, null);
  expect(
    await InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      {
        amount: 110,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        overpaymentAsAdvance: true,
      },
      logger,
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await invoiceStatus(invoiceId)).toBe(InvoiceStatus.OPEN);
});

it("writes off a 2% early payment discount and refuses more than 5%", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const before = await trialBalance();
  const invoiceId = await insertOpenInvoice(200);
  const pay = (
    amount: number,
    writeOffAccountId = discountId,
  ): ReturnType<typeof InvoiceRecordPaymentRepository.recordPayment> =>
    InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      {
        amount,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        writeOffAccountId,
        writeOffReason: "2% early payment discount",
      },
      logger,
    );

  expect(await pay(189.99)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await pay(196, receivableId)).toMatchObject({ success: false });
  expect(await pay(196, advancesId)).toMatchObject({ success: false });
  expect(await pay(196, otherAdvancesId)).toMatchObject({ success: false });
  expect(await invoiceStatus(invoiceId)).toBe(InvoiceStatus.OPEN);

  expect(await pay(196)).toMatchObject({ success: true });
  expect(await invoiceStatus(invoiceId)).toBe(InvoiceStatus.PAID);
  const after = await trialBalance();
  const delta = (code: string): number =>
    Math.round((Number(after[code]) - Number(before[code] ?? 0)) * 100) / 100;
  expect(delta("311")).toBe(0);
  expect(delta("221")).toBe(196);
  expect(delta("568")).toBe(4);
  expect(delta("602")).toBe(-200);
  expect(await unbalancedEntries()).toBe(0);
});

it("writes off a residual after an earlier part payment", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const invoiceId = await insertOpenInvoice(100);
  const pay = (
    data: Partial<
      Parameters<typeof InvoiceRecordPaymentRepository.recordPayment>[2]
    >,
  ): ReturnType<typeof InvoiceRecordPaymentRepository.recordPayment> =>
    InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      {
        amount: 1,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        ...data,
      },
      logger,
    );
  expect(await pay({ amount: 60 })).toMatchObject({ success: true });
  expect(await invoiceStatus(invoiceId)).toBe(InvoiceStatus.OPEN);
  expect(
    await pay({
      amount: 39.63,
      writeOffAccountId: discountId,
      writeOffReason: "Bank charge",
    }),
  ).toMatchObject({ success: true });
  expect(await invoiceStatus(invoiceId)).toBe(InvoiceStatus.PAID);
  const { rows } = await pg.query<{ written: string }>(
    `SELECT sum(l.amount)::numeric(14,2)::text AS written
     FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
     WHERE e.source_id = $1 AND l.account_id = $2`,
    [invoiceId, discountId],
  );
  expect(rows[0]?.written).toBe("0.37");
  expect(await unbalancedEntries()).toBe(0);
});

it("takes the VAT share of an early payment discount back from output VAT", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const before = await trialBalance();
  // 100.00 net at 19% + 50.00 net at 7%: 172.50 gross, 22.50 VAT.
  const invoiceId = await insertOpenInvoice(172.5);
  await pg.query(
    `INSERT INTO payment_invoice_lines (invoice_id, tax_rate, tax_amount, line_total)
     VALUES ($1, 0.19, 19, 119), ($1, 0.07, 3.5, 53.5)`,
    [invoiceId],
  );
  // 2% Skonto: 3.45 off, of which 0.45 is VAT.
  expect(
    await InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      {
        amount: 169.05,
        method: ManualPaymentMethod.BANK_TRANSFER,
        paidAt,
        writeOffAccountId: discountId,
        writeOffReason: "2% early payment discount",
      },
      logger,
    ),
  ).toMatchObject({ success: true });
  const after = await trialBalance();
  const delta = (code: string): number =>
    Math.round((Number(after[code]) - Number(before[code] ?? 0)) * 100) / 100;
  expect(delta("221")).toBe(169.05);
  expect(delta("568")).toBe(3);
  expect(delta("343")).toBe(0.45);
  expect(delta("311")).toBe(0);
  expect(await unbalancedEntries()).toBe(0);
});

/** Issued USD invoice whose receivable carries `functional` EUR at `rate`. */
async function insertUsdInvoice(
  amount: number,
  functional: number,
  rate: number,
): Promise<string> {
  const id = crypto.randomUUID();
  const journalId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, amount, currency, status, journal_entry_id, partner_id, invoice_number)
     VALUES ($1, $2, $3, $4, 'USD', $5, $6, $7, $8)`,
    [
      id,
      accountantId,
      companyId,
      amount,
      InvoiceStatus.OPEN,
      journalId,
      partnerId,
      `USD-${id.slice(0, 4)}`,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [
      journalId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AR_INVOICE,
      id,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate)
     VALUES ($1, $2, $3, $4, 'USD', $5, 'EUR', $6), ($1, $7, $8, $4, 'USD', $5, 'EUR', $6)`,
    [
      journalId,
      receivableId,
      LineType.DEBIT,
      amount,
      functional,
      rate,
      revenueId,
      LineType.CREDIT,
    ],
  );
  return id;
}

/** Functional (EUR) balance the invoice still leaves on the receivable. */
async function functionalReceivable(invoiceId: string): Promise<number> {
  const { rows } = await pg.query<{ balance: string }>(
    `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END), 0)::text AS balance
     FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
     WHERE e.source_id = $1 AND l.account_id = $2`,
    [invoiceId, receivableId],
  );
  return Number(rows[0]?.balance ?? Number.NaN);
}

it("clears a foreign invoice's exact functional amount on the closing receipt (M1)", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  await pg.query(
    `INSERT INTO exchange_rates (base_currency, quote_currency, rate, rate_date, source, company_id)
     VALUES ('USD', 'EUR', 0.912345, '2026-11-20', 'MANUAL', $1)`,
    [companyId],
  );
  const pay = (
    invoiceId: string,
    amount: number,
  ): ReturnType<typeof InvoiceRecordPaymentRepository.recordPayment> =>
    InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId },
      { amount, method: ManualPaymentMethod.BANK_TRANSFER, paidAt },
      logger,
    );

  // Opening item: 33.33 USD booked as 30.00 EUR at a stated rate of 0.9.
  const opening = await insertUsdInvoice(33.33, 30, 0.9);
  expect(await pay(opening, 33.33)).toMatchObject({ success: true });
  expect(await invoiceStatus(opening)).toBe(InvoiceStatus.PAID);
  expect(await functionalReceivable(opening)).toBe(0);

  // Three part payments at a 6-decimal rate: each rounds to 4 decimals.
  const split = await insertUsdInvoice(100, 91.2345, 0.912345);
  expect(await pay(split, 33.33)).toMatchObject({ success: true });
  expect(await pay(split, 33.33)).toMatchObject({ success: true });
  expect(await functionalReceivable(split)).not.toBe(0);
  expect(await pay(split, 33.34)).toMatchObject({ success: true });
  expect(await invoiceStatus(split)).toBe(InvoiceStatus.PAID);
  expect(await functionalReceivable(split)).toBe(0);
  expect(await unbalancedEntries()).toBe(0);
});

/** Credit note over part of an issued invoice (Dr revenue / Cr receivable). */
async function insertCreditNote(source: string, amount: number): Promise<void> {
  const id = crypto.randomUUID();
  const journalId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, amount, currency, status, journal_entry_id, partner_id, metadata)
     VALUES ($1, $2, $3, $4, 'EUR', $5, $6, $7, $8)`,
    [
      id,
      accountantId,
      companyId,
      -amount,
      InvoiceStatus.OPEN,
      journalId,
      partnerId,
      JSON.stringify({ originalInvoiceId: source }),
    ],
  );
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-21')`,
    [
      journalId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.AR_INVOICE,
      id,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount)
     VALUES ($1, $2, $3, $4, 'EUR', $4), ($1, $5, $6, $4, 'EUR', $4)`,
    [journalId, revenueId, LineType.DEBIT, amount, receivableId, LineType.CREDIT],
  );
}

it("pays credit of a paid invoice back or keeps it for the next one", async () => {
  const { InvoiceRecordPaymentRepository } = await import("./repository");
  const { InvoiceRefundRepository } = await import("../refund/repository");
  const { CustomerCreditUse } = await import("../refund/enum");
  const { InvoiceApplyAdvanceRepository } =
    await import("../apply-advance/repository");
  const { getInvoiceOpenBalanceParts, readCustomerCreditCents } =
    await import("@/finance/document-balance");
  const { hasManagedJournalDocument } =
    await import("@/chart-of-accounts/journal/[entryId]/reverse/managed-document");
  const { journalEntries } = await import("@/chart-of-accounts/db");
  const { db } = await import("next-vibe/database");
  const before = await trialBalance();
  const paid = await insertOpenInvoice(100);
  const creditOf = (id: string): Promise<number> =>
    readCustomerCreditCents(db, { id, companyId, currency: "EUR" });
  const refund = (
    data: Partial<Parameters<typeof InvoiceRefundRepository.refund>[2]>,
    userId = accountantId,
  ): ReturnType<typeof InvoiceRefundRepository.refund> =>
    InvoiceRefundRepository.refund(
      paid,
      userId,
      {
        use: CustomerCreditUse.PAY_BACK,
        date: new Date("2026-11-22T00:00:00Z"),
        ...data,
      },
      logger,
      defaultLocale,
    );

  expect(await creditOf(paid)).toBe(0);
  expect(await refund({})).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(
    await InvoiceRecordPaymentRepository.recordPayment(
      accountantId,
      { invoiceId: paid },
      { amount: 100, method: ManualPaymentMethod.BANK_TRANSFER, paidAt },
      logger,
    ),
  ).toMatchObject({ success: true });
  await insertCreditNote(paid, 30);
  expect(await creditOf(paid)).toBe(3000);

  expect(await refund({}, outsiderId)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  for (const data of [
    { amount: 30.01 },
    { amount: 0.001 },
    { accountNodeId: revenueId },
    { date: new Date(Date.now() + 3 * 86_400_000) },
  ]) {
    expect(await refund(data)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  expect(await refund({ amount: 12 })).toMatchObject({
    success: true,
    data: { settledAmount: 12, remainingCredit: 18 },
  });
  expect(await refund({ use: CustomerCreditUse.NEXT_INVOICE })).toMatchObject({
    success: true,
    data: { settledAmount: 18, remainingCredit: 0 },
  });
  expect(await creditOf(paid)).toBe(0);
  expect(await refund({})).toMatchObject({ success: false });

  // Bank kept 88, the customer has 18 to spend, nothing is left receivable.
  const after = await trialBalance();
  const moved = (code: string): number =>
    Math.round((Number(after[code]) - Number(before[code] ?? 0)) * 100) / 100;
  expect(moved("221")).toBe(88);
  expect(moved("324")).toBe(-18);
  expect(moved("311")).toBe(0);
  expect(await unbalancedEntries()).toBe(0);
  const parts = getInvoiceOpenBalanceParts(db, companyId, "EUR");
  const { eq } = await import("drizzle-orm");
  const [open] = await db
    .select({ paid: parts.amountPaid, open: parts.openAmount })
    .from(paymentInvoices)
    .leftJoin(parts.payments, parts.paymentJoin)
    .leftJoin(parts.credits, parts.creditJoin)
    .where(eq(paymentInvoices.id, paid));
  expect(Number(open?.paid)).toBe(70);
  expect(Number(open?.open)).toBe(0);

  // The kept credit can be undone until another invoice used it.
  const kept = async (): Promise<boolean[]> => {
    const entries = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.sourceType, JournalSourceType.AR_REFUND));
    const answers: boolean[] = [];
    for (const entry of entries) {
      answers.push(
        await db.transaction((tx) => hasManagedJournalDocument(tx, entry)),
      );
    }
    return answers.toSorted();
  };
  expect(await kept()).toEqual([false, false]);
  const next = await insertOpenInvoice(50);
  expect(
    await InvoiceApplyAdvanceRepository.applyAdvance(
      accountantId,
      { invoiceId: next },
      { appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({ success: true, data: { appliedAmount: 18 } });
  expect(await kept()).toEqual([false, true]);
});
