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

import { BillApplyAdvanceRepository } from "../apply-advance/repository";
import { BillPayRepository } from "../pay/repository";
import { BillReversePaymentRepository } from "./repository";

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
const logger = createEndpointLogger(false, defaultLocale);
const paidAt = new Date("2026-11-20T10:00:00Z");
const reversalDate = new Date("2026-11-25T10:00:00Z");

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
      ('${supplierAdvanceId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.SUPPLIER_ADVANCE}', '314');
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await pg.exec(
    "ALTER TABLE bank_statement_lines ADD COLUMN IF NOT EXISTS company_id uuid, ADD COLUMN IF NOT EXISTS matched_journal_line_id uuid; ALTER TABLE bank_statement_line_splits ADD COLUMN IF NOT EXISTS journal_line_id uuid",
  );
});
afterAll(() => pg.close());

/** Approved bill with its AP_BILL entry (Dr expense / Cr payable). */
async function insertApprovedBill(
  total: number,
  supplierName = "Supplier",
): Promise<string> {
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
     VALUES ($1, $2, $3, '2026-11-01', 'EUR', $4, $5, 0, $5, $6)`,
    [id, companyId, supplierName, BillStatus.APPROVED, total, entryId],
  );
  return id;
}

async function paymentEntries(billId: string): Promise<string[]> {
  const { rows } = await pg.query<{ id: string }>(
    `SELECT id FROM journal_entries
     WHERE source_id = $1 AND source_type = '${JournalSourceType.AP_PAYMENT}' AND reversal_of_id IS NULL
     ORDER BY created_at, entry_number`,
    [billId],
  );
  return rows.map((row) => row.id);
}

async function balances(): Promise<{ advance: string; payable: string }> {
  const sum = (account: string): string => `
    (SELECT coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.amount ELSE -l.amount END), 0)::numeric(14,2)::text
      FROM journal_entry_lines l WHERE l.account_id = '${account}')`;
  const { rows } = await pg.query<{ advance: string; payable: string }>(
    `SELECT ${sum(supplierAdvanceId)} AS advance, ${sum(payableId)} AS payable`,
  );
  return rows[0] ?? { advance: "", payable: "" };
}

async function billStatus(billId: string): Promise<string | undefined> {
  const { rows } = await pg.query<{ status: string }>(
    "SELECT status FROM payment_bills WHERE id = $1",
    [billId],
  );
  return rows[0]?.status;
}

it("applies a supplier advance to another bill and reverses both payments in order", async () => {
  const first = await insertApprovedBill(100);
  const second = await insertApprovedBill(20);
  const foreignSupplier = await insertApprovedBill(20, "Someone else");

  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId: first },
      { amount: 120, paidAt, accountNodeId: bankId, overpaymentAsAdvance: true },
      logger,
    ),
  ).toMatchObject({ success: true, data: { advance: 20 } });
  // Payable carries the two other open bills (20 + 20).
  expect(await balances()).toMatchObject({ advance: "20.00", payable: "-40.00" });

  // Another supplier never sees this advance.
  expect(
    await BillApplyAdvanceRepository.getAdvance(
      accountantId,
      { billId: foreignSupplier },
      logger,
    ),
  ).toMatchObject({ success: true, data: { availableAdvance: 0 } });
  expect(
    await BillApplyAdvanceRepository.applyAdvance(
      accountantId,
      { billId: foreignSupplier },
      { appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
  expect(
    await BillApplyAdvanceRepository.applyAdvance(
      viewerId,
      { billId: second },
      { appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({ success: false });

  expect(
    await BillApplyAdvanceRepository.getAdvance(
      accountantId,
      { billId: second },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { availableAdvance: 20, openAmount: 20, hasSupplier: true },
  });
  expect(
    await BillApplyAdvanceRepository.applyAdvance(
      accountantId,
      { billId: second },
      { amount: 25, appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
  // The bank is paying this bill: the advance stays for the next one.
  const runId = await insertPayingRun(
    pg,
    { companyId, billId: second, amount: 20 },
    "EXPORTED",
    "PAY-ADVANCE",
  );
  expect(
    await BillApplyAdvanceRepository.applyAdvance(
      accountantId,
      { billId: second },
      { appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({
    success: false,
    message: expect.stringContaining("PAY-ADVANCE"),
  });
  await setRunStatus(pg, runId, "CANCELLED");
  expect(
    await BillApplyAdvanceRepository.applyAdvance(
      accountantId,
      { billId: second },
      { appliedAt: paidAt },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { appliedAmount: 20, openAmount: 0, availableAdvance: 0, status: BillStatus.PAID },
  });
  expect(await billStatus(second)).toBe(BillStatus.PAID);
  expect(await balances()).toMatchObject({ advance: "0.00", payable: "-20.00" });

  const [firstPayment] = await paymentEntries(first);
  const [applied] = await paymentEntries(second);
  expect(firstPayment).toBeString();
  expect(applied).toBeString();
  if (!firstPayment || !applied) {
    return;
  }
  const reverse = (
    billId: string,
    paymentEntryId: string,
    userId = accountantId,
  ): ReturnType<typeof BillReversePaymentRepository.reversePayment> =>
    BillReversePaymentRepository.reversePayment(
      billId,
      { paymentEntryId, reason: "Bank returned the transfer.", reversalDate },
      userId,
      logger,
      defaultLocale,
    );

  // The advance parked by the first payment is spent: refuse.
  expect(await reverse(first, firstPayment)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(await reverse(first, firstPayment, viewerId)).toMatchObject({
    success: false,
  });
  // A payment entry of another bill is not this bill's payment.
  expect(await reverse(first, applied)).toMatchObject({ success: false });

  const undoApply = await reverse(second, applied);
  expect(undoApply).toMatchObject({ success: true });
  expect(await billStatus(second)).toBe(BillStatus.APPROVED);
  expect(await balances()).toMatchObject({ advance: "20.00", payable: "-40.00" });
  // Idempotent: the same reversal comes back.
  expect(await reverse(second, applied)).toEqual(undoApply);

  expect(await reverse(first, firstPayment)).toMatchObject({ success: true });
  expect(await billStatus(first)).toBe(BillStatus.APPROVED);
  expect(await balances()).toMatchObject({ advance: "0.00", payable: "-140.00" });

  // The reopened bill can be paid again.
  expect(
    await BillPayRepository.payBill(
      accountantId,
      { billId: first },
      { amount: 100, paidAt: reversalDate, accountNodeId: bankId },
      logger,
    ),
  ).toMatchObject({ success: true, data: { status: BillStatus.PAID } });
});
