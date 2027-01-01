/**
 * Supplier credit note lines may only credit the company's own creditable
 * accounts and reference its own products, also on lines linked to a bill
 * line. Company B's account, company A's bank account and company B's
 * product are refused; the detail never shows another company's account.
 */

import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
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
import { BillStatus } from "@/payment/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const payableId = crypto.randomUUID();
const vatInId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const otherExpenseId = crypto.randomUUID();
const ownProductId = crypto.randomUUID();
const otherProductId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const issueDate = new Date("2026-11-15T00:00:00Z");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL, recorded_by uuid, recorded_at timestamp DEFAULT now(), PRIMARY KEY (company_id, effective_from));
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text,
      supplier_vat_number text, vendor_id uuid, purchase_order_id uuid,
      bill_number text, bill_date timestamp, due_date timestamp, currency text,
      status text, subtotal numeric(12,4), tax_amount numeric(12,4),
      total numeric(12,4), notes text, journal_entry_id uuid, paid_at timestamp,
      metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text,
      product_id uuid, purchase_order_line_id uuid, expense_account_id uuid, dimension_id uuid,
      quantity numeric(12,4), unit_price numeric(12,4), tax_rate numeric(12,4),
      tax_amount numeric(12,4), line_total numeric(12,4), sort_order int DEFAULT 0,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text, name text,
      is_active boolean DEFAULT true, is_postable boolean DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, period_id uuid,
      entry_number text, date timestamp, description text, memo text, status text,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp, posted_by_user_id uuid,
      source_type text, source_id uuid, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid REFERENCES journal_entries(id),
      account_id uuid REFERENCES account_nodes(id), type text, amount numeric(14,4),
      currency text, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text, sort_order int, created_at timestamp DEFAULT now()
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      base_currency text NOT NULL, quote_currency text NOT NULL, rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL, source text NOT NULL DEFAULT 'ECB'
    );

    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, owner_user_id uuid, name text);

    INSERT INTO companies (id, currency, country, name) VALUES
      ('${companyId}', 'EUR', 'DE', 'Alpine GmbH'), ('${otherCompanyId}', 'EUR', 'DE', 'Other GmbH');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code, name) VALUES
      ('${expenseId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4930', 'Office supplies'),
      ('${payableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '1600', 'Payables'),
      ('${vatInId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.VAT_RECEIVABLE}', '1576', 'Input VAT'),
      ('${bankId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '1200', 'Bank'),
      ('${otherExpenseId}', '${otherCompanyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '4999', 'Secret B account');
    INSERT INTO catalog_products (id, company_id, name) VALUES
      ('${ownProductId}', '${companyId}', 'Office chair'),
      ('${otherProductId}', '${otherCompanyId}', 'B product');
    INSERT INTO accounting_periods (company_id, start_date, end_date, status)
      VALUES ('${companyId}', '2026-01-01', '2026-12-31', '${PeriodStatus.OPEN}');
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

/** An approved bill: 2 chairs at 50 + 19 % VAT, Dr expense + VAT / Cr payables. */
async function insertBill(): Promise<{ billId: string; billLineId: string }> {
  const billId = crypto.randomUUID();
  const billLineId = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO journal_entries (id, company_id, status, source_type, source_id, date, entry_number)
      VALUES ('${billId}', '${companyId}', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AP_BILL}', '${billId}', '2026-11-01', 'BILL-${billId.slice(0, 6)}');
    INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate, description, sort_order) VALUES
      ('${billId}', '${expenseId}', '${LineType.DEBIT}', 100, 'EUR', 100, 'EUR', 1, 'Office chair', 0),
      ('${billId}', '${vatInId}', '${LineType.DEBIT}', 19, 'EUR', 19, 'EUR', 1, 'VAT receivable', 1),
      ('${billId}', '${payableId}', '${LineType.CREDIT}', 119, 'EUR', 119, 'EUR', 1, 'Office Supplies Ltd', 2);
    INSERT INTO payment_bills (id, company_id, supplier_name, bill_number, bill_date, currency, status, subtotal, tax_amount, total, journal_entry_id, metadata)
      VALUES ('${billId}', '${companyId}', 'Office Supplies Ltd', 'INV-${billId.slice(0, 6)}', '2026-11-01', 'EUR', '${BillStatus.APPROVED}', 100, 19, 119, '${billId}', '{"inputVatDeductible": true}');
    INSERT INTO payment_bill_lines (id, bill_id, description, quantity, unit_price, tax_rate, tax_amount, line_total)
      VALUES ('${billLineId}', '${billId}', 'Office chair', 2, 50, 0.19, 19, 119);
  `);
  return { billId, billLineId };
}

async function createBillLinked(
  line: { accountId?: string; productId?: string },
): ReturnType<
  (typeof import("./create/repository"))["VendorCreditCreateRepository"]["create"]
> {
  const { billId, billLineId } = await insertBill();
  const { VendorCreditCreateRepository } = await import("./create/repository");
  return VendorCreditCreateRepository.create(
    accountantId,
    {
      companyId,
      creditNoteNumber: `CN-${crypto.randomUUID().slice(0, 6)}`,
      issueDate,
      originalBillId: billId,
      lines: [{ originalBillLineId: billLineId, quantity: 1, ...line }],
    },
    logger,
  );
}

describe("supplier credit note lines stay inside the company", () => {
  it("refuses company B's account on a bill-linked line", async () => {
    expect(await createBillLinked({ accountId: otherExpenseId })).toMatchObject(
      { success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR },
    );
  });

  it("refuses the company's own bank account on a bill-linked line", async () => {
    expect(await createBillLinked({ accountId: bankId })).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  });

  it("refuses company B's product on a bill-linked line", async () => {
    expect(await createBillLinked({ productId: otherProductId })).toMatchObject(
      { success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR },
    );
  });

  it("accepts its own expense account and product, and the detail shows the account", async () => {
    const created = await createBillLinked({
      accountId: expenseId,
      productId: ownProductId,
    });
    expect(created).toMatchObject({ success: true });
    if (!created.success) {
      return;
    }
    const { VendorCreditGetRepository } = await import(
      "./[creditNoteId]/get/repository"
    );
    expect(
      await VendorCreditGetRepository.get(
        created.data.note.id,
        accountantId,
        logger,
      ),
    ).toMatchObject({
      success: true,
      data: {
        lines: [{ accountId: expenseId, accountName: "Office supplies" }],
      },
    });
  });

  it("never names another company's account on a stored line", async () => {
    // A row written before validation existed: the detail must not join it.
    const created = await createBillLinked({});
    expect(created).toMatchObject({ success: true });
    if (!created.success) {
      return;
    }
    await pg.query(
      "UPDATE vendor_credit_note_lines SET account_id = $1 WHERE credit_note_id = $2",
      [otherExpenseId, created.data.note.id],
    );
    const { VendorCreditGetRepository } = await import(
      "./[creditNoteId]/get/repository"
    );
    const detail = await VendorCreditGetRepository.get(
      created.data.note.id,
      accountantId,
      logger,
    );
    expect(detail.success).toBe(true);
    if (detail.success) {
      expect(detail.data.lines[0]?.accountName ?? null).toBeNull();
    }
  });
});
