import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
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
import {
  insertPayingRun,
  setRunStatus,
} from "@/payment/bill/payment-batch/tests/paying-run";
import { BillStatus } from "@/payment/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const payableId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const discountId = crypto.randomUUID();
const supplierAdvanceId = crypto.randomUUID();
const vatReceivableId = crypto.randomUUID();
const equityId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const paidAt = new Date("2026-11-20T10:00:00Z");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text,
      supplier_vat_number text, bill_number text, bill_date timestamp,
      due_date timestamp, currency text, status text, subtotal numeric(12,4),
      tax_amount numeric(12,4), total numeric(12,4), notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp, updated_at timestamp,
      vendor_id uuid, purchase_order_id uuid
    );
    CREATE TABLE payment_settlement_requests (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      document_id uuid NOT NULL, request_key text NOT NULL, request_digest text NOT NULL,
      journal_entry_id uuid, response jsonb NOT NULL, created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (company_id, request_key)
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text,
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
      currency text, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text, sort_order int, created_at timestamp
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      base_currency text NOT NULL, quote_currency text NOT NULL, rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL, source text NOT NULL DEFAULT 'ECB'
    );

    INSERT INTO companies (id, currency, country) VALUES
      ('${companyId}', 'EUR', 'SK'), ('${otherCompanyId}', 'EUR', 'SK');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code) VALUES
      ('${expenseId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '501'),
      ('${payableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '321'),
      ('${bankId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '221'),
      ('${discountId}', '${companyId}', '${AccountType.REVENUE}', '${AccountSubtype.FINANCIAL_INCOME}', '668'),
      ('${supplierAdvanceId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.SUPPLIER_ADVANCE}', '314'),
      ('${vatReceivableId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.VAT_RECEIVABLE}', '343'),
      ('${equityId}', '${companyId}', '${AccountType.EQUITY}', '${AccountSubtype.RETAINED_EARNINGS}', '428');
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

/** Approved 100.00 bill with its AP_BILL entry (Dr expense / Cr payable). */
async function insertApprovedBill(total = 100): Promise<string> {
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_BILL, id],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount)
     VALUES ($1, $2, $3, $5, 'EUR', $5), ($1, $4, $6, $5, 'EUR', $5)`,
    [entryId, expenseId, LineType.DEBIT, payableId, total, LineType.CREDIT],
  );
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_date, currency, status, subtotal, tax_amount, total, journal_entry_id)
     VALUES ($1, $2, 'Supplier', '2026-11-01', 'EUR', $3, $4, 0, $4, $5)`,
    [id, companyId, BillStatus.APPROVED, total, entryId],
  );
  return id;
}

interface LedgerState {
  status: string;
  paidAt: Date | null;
  payments: number;
  unbalanced: number;
  payable: string;
  bank: string;
  discount: string;
  advance: string;
}

async function ledgerState(billId: string): Promise<LedgerState | undefined> {
  const balance = (account: string, sign: "debit" | "credit"): string => `
    (SELECT coalesce(sum(CASE WHEN l.type = '${sign === "debit" ? LineType.DEBIT : LineType.CREDIT}' THEN l.amount ELSE -l.amount END), 0)::numeric(14,2)::text
      FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
      WHERE e.source_id = $1 AND l.account_id = '${account}')`;
  const { rows } = await pg.query<LedgerState>(
    `SELECT status, paid_at AS "paidAt",
       (SELECT count(*)::int FROM journal_entries WHERE source_id = $1 AND source_type = '${JournalSourceType.AP_PAYMENT}') AS payments,
       (SELECT count(*)::int FROM (
          SELECT e.id FROM journal_entries e JOIN journal_entry_lines l ON l.journal_entry_id = e.id
          WHERE e.source_id = $1
          GROUP BY e.id
          HAVING sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END) <> 0
        ) x) AS unbalanced,
       ${balance(payableId, "credit")} AS payable,
       ${balance(bankId, "debit")} AS bank,
       ${balance(discountId, "credit")} AS discount,
       ${balance(supplierAdvanceId, "debit")} AS advance
     FROM payment_bills WHERE id = $1`,
    [billId],
  );
  return rows[0];
}

it("pays a bill in two instalments and refuses more than the open amount", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const pay = (
    data: Parameters<typeof BillPayRepository.payBill>[2],
    userId = accountantId,
  ): ReturnType<typeof BillPayRepository.payBill> =>
    BillPayRepository.payBill(userId, { billId }, { paidAt, ...data }, logger);

  const first = await pay({ amount: 40, accountNodeId: bankId });
  expect(first).toMatchObject({
    success: true,
    data: {
      status: BillStatus.APPROVED,
      paidAtResponse: null,
      amountPaid: 40,
      openAmount: 60,
    },
  });
  expect(await ledgerState(billId)).toMatchObject({
    status: BillStatus.APPROVED,
    paidAt: null,
    payments: 1,
    unbalanced: 0,
    payable: "60.00",
    bank: "-40.00",
  });

  expect(await pay({ amount: 60.01 })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await pay({ amount: 10 }, viewerId)).toMatchObject({ success: false });
  expect(await pay({ amount: 10 }, outsiderId)).toMatchObject({
    success: false,
  });

  const second = await pay({
    amount: 60,
    accountNodeId: bankId,
    reference: "RE 4711",
  });
  const { rows: entries } = await pg.query<{ description: string }>(
    "SELECT description FROM journal_entries WHERE source_id = $1 AND source_type = $2 ORDER BY description",
    [billId, JournalSourceType.AP_PAYMENT],
  );
  expect(entries.map((entry) => entry.description)).toEqual([
    "AP payment: Supplier",
    "AP payment: Supplier · RE 4711",
  ]);
  expect(second).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, amountPaid: 100, openAmount: 0 },
  });
  expect(await ledgerState(billId)).toMatchObject({
    status: BillStatus.PAID,
    payments: 2,
    unbalanced: 0,
    payable: "0.00",
    bank: "-100.00",
  });
  expect(await pay({ amount: 1 })).toMatchObject({ success: false });
});

it("leaves a bill to the payment run it is in, until the run lets it go", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const pay = (
    run?: Parameters<typeof BillPayRepository.payBill>[5],
  ): ReturnType<typeof BillPayRepository.payBill> =>
    BillPayRepository.payBill(
      accountantId,
      { billId },
      { amount: 100, paidAt, accountNodeId: bankId },
      logger,
      undefined,
      run,
    );
  const batchId = await insertPayingRun(
    pg,
    { companyId, billId, amount: 100 },
    "DRAFT",
    "PAY-TWICE",
  );
  for (const status of [
    "DRAFT",
    "PENDING_APPROVAL",
    "APPROVED",
    "EXPORTED",
  ] as const) {
    await setRunStatus(pg, batchId, status);
    expect(await pay()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: expect.stringContaining("PAY-TWICE"),
    });
  }
  // The run itself pays what it saw, not what changed since.
  expect(await pay({ batchId, openCents: 9_000 })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(await ledgerState(billId)).toMatchObject({ payments: 0 });
  expect(await pay({ batchId, openCents: 10_000 })).toMatchObject({
    data: { status: BillStatus.PAID },
  });
  expect(await pay({ batchId, openCents: 10_000 })).toMatchObject({
    success: false,
  });
  expect(await ledgerState(billId)).toMatchObject({
    payments: 1,
    bank: "-100.00",
  });

  const released = await insertApprovedBill();
  await insertPayingRun(
    pg,
    { companyId, billId: released, amount: 100 },
    "CANCELLED",
  );
  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId: released },
      { amount: 100, paidAt },
      logger,
    ),
  ).toMatchObject({ success: true });
});

it("refuses 120 on a 100 bill without the advance option", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId },
      { amount: 120, paidAt },
      logger,
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await ledgerState(billId)).toMatchObject({
    status: BillStatus.APPROVED,
    payments: 0,
  });
});

it("parks an over-payment as supplier advance", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const result = await BillPayRepository.payBill(
    accountantId,
    { billId },
    { amount: 120, paidAt, overpaymentAsAdvance: true },
    logger,
  );
  expect(result).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, advance: 20, openAmount: 0 },
  });
  expect(await ledgerState(billId)).toMatchObject({
    status: BillStatus.PAID,
    unbalanced: 0,
    payable: "0.00",
    bank: "-120.00",
    advance: "20.00",
  });
});

it("writes off a 0.50 residual and refuses a 10.00 one", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const pay = (
    amount: number,
    writeOffAccountId = discountId,
  ): ReturnType<typeof BillPayRepository.payBill> =>
    BillPayRepository.payBill(
      accountantId,
      { billId },
      {
        amount,
        paidAt,
        writeOffAccountId,
        writeOffReason: "Supplier accepted the short payment",
      },
      logger,
    );

  expect(await pay(90)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await pay(99.5, payableId)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await pay(99.5, bankId)).toMatchObject({ success: false });
  // Equity, stock or tax accounts never close a residual.
  expect(await pay(99.5, equityId)).toMatchObject({ success: false });
  expect(await pay(99.5, vatReceivableId)).toMatchObject({ success: false });
  expect(await ledgerState(billId)).toMatchObject({ payments: 0 });

  expect(await pay(99.5)).toMatchObject({
    success: true,
    data: {
      status: BillStatus.PAID,
      amountPaid: 99.5,
      openAmount: 0,
      writtenOff: 0.5,
    },
  });
  expect(await ledgerState(billId)).toMatchObject({
    status: BillStatus.PAID,
    payments: 1,
    unbalanced: 0,
    payable: "0.00",
    bank: "-99.50",
    discount: "0.50",
  });
});

it("keeps the input VAT of a Skonto until the corrected invoice arrives (SK profile)", async () => {
  const { BillPayRepository } = await import("./repository");
  // 119.00 bill: 100.00 expense + 19.00 deducted input VAT.
  const id = crypto.randomUUID();
  const entryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-01')`,
    [entryId, companyId, JournalEntryStatus.POSTED, JournalSourceType.AP_BILL, id],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount)
     VALUES ($1, $2, $3, 100, 'EUR', 100), ($1, $4, $3, 19, 'EUR', 19), ($1, $5, $6, 119, 'EUR', 119)`,
    [entryId, expenseId, LineType.DEBIT, vatReceivableId, payableId, LineType.CREDIT],
  );
  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, bill_date, currency, status, subtotal, tax_amount, total, journal_entry_id)
     VALUES ($1, $2, 'Supplier', '2026-11-01', 'EUR', $3, 100, 19, 119, $4)`,
    [id, companyId, BillStatus.APPROVED, entryId],
  );
  // 2% Skonto: pay 116.62, 2.38 written off. Its 0.38 of VAT goes back with
  // the supplier's corrected invoice (§ 53 of the Slovak VAT act), not now.
  const paid = await BillPayRepository.payBill(
    accountantId,
    { billId: id },
    {
      amount: 116.62,
      paidAt,
      writeOffAccountId: discountId,
      writeOffReason: "2% Skonto",
    },
    logger,
  );
  expect(paid).toMatchObject({ success: true, data: { writtenOff: 2.38 } });
  expect(await ledgerState(id)).toMatchObject({
    status: BillStatus.PAID,
    unbalanced: 0,
    payable: "0.00",
    discount: "2.38",
  });
  const { rows } = await pg.query<{ vat: string }>(
    `SELECT coalesce(sum(CASE WHEN l.type = '${LineType.CREDIT}' THEN l.amount ELSE -l.amount END), 0)::numeric(14,2)::text AS vat
       FROM journal_entry_lines l JOIN journal_entries e ON e.id = l.journal_entry_id
      WHERE e.source_id = $1 AND e.source_type = '${JournalSourceType.AP_PAYMENT}' AND l.account_id = '${vatReceivableId}'`,
    [id],
  );
  expect(rows[0]?.vat).toBe("0.00");
});

it("rejects a write-off without a reason or combined with an advance", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId },
      { amount: 99.5, writeOffAccountId: discountId },
      logger,
    ),
  ).toMatchObject({ success: false });
  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId },
      {
        amount: 99.5,
        writeOffAccountId: discountId,
        writeOffReason: "x",
        overpaymentAsAdvance: true,
      },
      logger,
    ),
  ).toMatchObject({ success: false });
});

it("counts a bank split allocation toward the open amount", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const lineId = crypto.randomUUID();
  const splitEntryId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date)
     VALUES ($1, $2, $3, $4, $5, '2026-11-10')`,
    [
      splitEntryId,
      companyId,
      JournalEntryStatus.POSTED,
      JournalSourceType.BANK_RECONCILIATION,
      lineId,
    ],
  );
  await pg.query(
    `INSERT INTO bank_statement_lines (id, currency) VALUES ($1, 'EUR')`,
    [lineId],
  );
  await pg.query(
    `INSERT INTO bank_statement_line_splits
       (bank_statement_line_id, company_id, target_type, bill_id, amount, created_journal_entry_id)
     VALUES ($1, $2, 'bill', $3, -30, $4)`,
    [lineId, companyId, billId, splitEntryId],
  );
  const result = await BillPayRepository.payBill(
    accountantId,
    { billId },
    { paidAt },
    logger,
  );
  expect(result).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, amountPaid: 100, openAmount: 0 },
  });
  expect(await ledgerState(billId)).toMatchObject({ bank: "-70.00" });
});

it("books a keyed partial payment once and replays it on retry (M8)", async () => {
  const { BillPayRepository } = await import("./repository");
  const billId = await insertApprovedBill();
  const pay = (
    data: Parameters<typeof BillPayRepository.payBill>[2],
  ): ReturnType<typeof BillPayRepository.payBill> =>
    BillPayRepository.payBill(
      accountantId,
      { billId },
      { paidAt, accountNodeId: bankId, ...data },
      logger,
    );

  const first = await pay({ amount: 40, requestKey: "bank-line-7" });
  expect(first).toMatchObject({
    success: true,
    data: { amountPaid: 40, openAmount: 60 },
  });
  const retry = await pay({ amount: 40, requestKey: "bank-line-7" });
  expect(retry).toEqual(first);
  expect(await ledgerState(billId)).toMatchObject({
    payments: 1,
    payable: "60.00",
    bank: "-40.00",
  });
  expect(await pay({ amount: 50, requestKey: "bank-line-7" })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(await pay({ amount: 60, requestKey: "bank-line-8" })).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, openAmount: 0 },
  });
  expect(await ledgerState(billId)).toMatchObject({ payments: 2 });
});
