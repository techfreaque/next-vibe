import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { BillStatus, InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/tests/contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const ids = {
  bank: crypto.randomUUID(),
  receivable: crypto.randomUUID(),
  payable: crypto.randomUUID(),
  equity: crypto.randomUUID(),
  group: crypto.randomUUID(),
};
const customerId = crypto.randomUUID();
const vendorId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const goLiveDate = new Date("2027-01-01T00:00:00.000Z");
const accountant: JwtPrivatePayloadType = {
  id: accountantId,
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const balancedTrialBalance = [
  "accountCode;debit;credit",
  "1000;2500,00;0",
  "1200;120.00;",
  "1600;;80",
  "2900;0;2540.00",
].join("\n");
const openItems = [
  "type;partnerName;partnerVat;documentNumber;issueDate;dueDate;currency;openAmount;originalAmount",
  "INVOICE;Example Customer Ltd;;INV-2026-0412;2026-11-20;2026-12-20;EUR;120.00;150.00",
  "BILL;Example Supplier GmbH;DE 123 456 789;R-7781;2026-11-25;2027-01-25;EUR;80.00;",
].join("\n");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, public_name text);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, currency text, country text,
      is_active boolean DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, template_node_id uuid,
      code text NOT NULL, name text NOT NULL, type text, subtype text NOT NULL,
      parent_id uuid, is_postable boolean DEFAULT true NOT NULL,
      is_active boolean DEFAULT true NOT NULL, is_system boolean DEFAULT false,
      description text, sort_order int DEFAULT 0, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, name text,
      start_date timestamp, end_date timestamp, status text, closed_at timestamp,
      closed_by_user_id uuid, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid, entry_number text NOT NULL, date timestamp NOT NULL,
      description text NOT NULL, memo text, status text NOT NULL,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp,
      posted_by_user_id uuid, source_type text NOT NULL, source_id uuid,
      created_at timestamp DEFAULT clock_timestamp() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
      account_id uuid NOT NULL REFERENCES account_nodes(id), type text NOT NULL,
      amount numeric(14,4) NOT NULL, currency text NOT NULL,
      functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text, sort_order int DEFAULT 0,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), from_currency text, to_currency text,
      rate numeric(16,8), rate_date date, source text, created_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, user_id uuid, company_id uuid,
      provider_invoice_id text NOT NULL, invoice_number text, invoice_sequence_number int,
      amount numeric(10,2) NOT NULL, currency text NOT NULL, status text NOT NULL,
      invoice_url text, invoice_pdf text, invoice_date date DEFAULT CURRENT_DATE NOT NULL,
      due_date timestamp, paid_at timestamp,
      callback_token text, notes text, journal_entry_id uuid, partner_id uuid,
      metadata jsonb, created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      payment_terms_id uuid
    );
    CREATE TABLE payment_invoice_receipts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES payment_invoices(id),
      scope_id uuid NOT NULL, is_company_scope boolean NOT NULL, receipt_key text NOT NULL,
      request_digest text NOT NULL, journal_entry_id uuid, response jsonb NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      supplier_name text NOT NULL, supplier_vat_number text, vendor_id uuid,
      purchase_order_id uuid, bill_number text, bill_date timestamp NOT NULL,
      due_date timestamp, currency text NOT NULL, status text NOT NULL,
      subtotal numeric(12,4) NOT NULL, tax_amount numeric(12,4) NOT NULL,
      total numeric(12,4) NOT NULL, notes text, journal_entry_id uuid,
      paid_at timestamp, metadata jsonb, created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    ${CONTACT_PARTNERS_TEST_DDL}
    

    INSERT INTO users (id, public_name) VALUES
      ('${accountantId}', ''), ('${viewerId}', ''), ('${outsiderId}', '');
    INSERT INTO companies (id, name, currency, country) VALUES
      ('${companyId}', 'Opening Co', 'EUR', 'DE'),
      ('${otherCompanyId}', 'Other Co', 'EUR', 'AT');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true),
      ('${otherCompanyId}', '${outsiderId}', '${CompanyMemberRole.OWNER}', true);
    INSERT INTO account_nodes (id, company_id, code, name, subtype, is_postable) VALUES
      ('${ids.bank}', '${companyId}', '1000', 'Bank', '${AccountSubtype.BANK}', true),
      ('${ids.receivable}', '${companyId}', '1200', 'Receivables', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', true),
      ('${ids.payable}', '${companyId}', '1600', 'Payables', '${AccountSubtype.ACCOUNTS_PAYABLE}', true),
      ('${ids.equity}', '${companyId}', '2900', 'Retained earnings', '${AccountSubtype.RETAINED_EARNINGS}', true),
      ('${ids.group}', '${companyId}', '1', 'Assets', '${AccountSubtype.CURRENT_ASSET}', false);
    INSERT INTO accounting_periods (company_id, name, start_date, end_date, status) VALUES
      ('${companyId}', '2027', '2027-01-01', '2027-12-31', '${PeriodStatus.OPEN}');
    INSERT INTO contact_partners (id, company_id, name) VALUES
      ('${customerId}', '${companyId}', 'Example Customer Ltd');
    INSERT INTO contact_partners (id, company_id, name, vat_number, is_vendor) VALUES
      ('${vendorId}', '${companyId}', 'Supplier with VAT', 'DE123456789', true);
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

type Input = Parameters<
  typeof import("./repository").OpeningBalanceRepository.preview
>[0];

function input(overrides: Partial<Input> = {}): Input {
  return {
    companyId,
    goLiveDate,
    trialBalance: balancedTrialBalance,
    openItems,
    ...overrides,
  };
}

/** Debit-positive ledger balance per account code (posted and reversed alike). */
async function ledger(): Promise<Record<string, number>> {
  const { rows } = await pg.query<{ code: string; balance: string }>(
    `SELECT a.code,
       coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END), 0)::text AS balance
     FROM account_nodes a LEFT JOIN journal_entry_lines l ON l.account_id = a.id
     WHERE a.company_id = $1 GROUP BY a.code ORDER BY a.code`,
    [companyId],
  );
  return Object.fromEntries(rows.map((row) => [row.code, Number(row.balance)]));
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

async function receivablesAgingTotal(): Promise<number> {
  const { ReceivablesAgingRepository } =
    await import("@/chart-of-accounts/reports/receivables-aging/repository");
  const aging = await ReceivablesAgingRepository.getReceivablesAging(
    { companyId, asOfDate: "2027-01-10" },
    logger,
    accountant,
    defaultLocale,
  );
  expect(aging.success).toBe(true);
  return aging.success ? aging.data.totalsTotal : -1;
}

it("refuses viewers and members of other companies", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  for (const userId of [viewerId, outsiderId]) {
    expect(
      await OpeningBalanceRepository.preview(input(), userId, logger, defaultLocale),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(
      await OpeningBalanceRepository.apply(
        { ...input(), confirmed: true },
        userId,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
  }
  // Viewers may read the import history; outsiders may not.
  expect(
    (await OpeningBalanceRepository.list(companyId, viewerId, logger, defaultLocale))
      .success,
  ).toBe(true);
  expect(
    await OpeningBalanceRepository.list(companyId, outsiderId, logger, defaultLocale),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
});

it("refuses an unbalanced trial balance and unknown or group accounts", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const unbalanced = input({
    trialBalance: balancedTrialBalance.replace("2900;0;2540.00", "2900;0;2500.00"),
  });
  const preview = await OpeningBalanceRepository.preview(
    unbalanced,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(preview.success).toBe(true);
  if (!preview.success) {
    return;
  }
  expect(preview.data.preview.ready).toBe(false);
  expect(preview.data.preview.issues).toContain("unbalanced");
  expect(preview.data.preview.totals).toEqual({
    debit: 2620,
    credit: 2580,
    difference: 40,
  });
  expect(
    await OpeningBalanceRepository.apply(
      { ...unbalanced, confirmed: true },
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

  const unknown = await OpeningBalanceRepository.preview(
    input({ trialBalance: `${balancedTrialBalance}\n9999;10;0\n1;0;10` }),
    accountantId,
    logger,
    defaultLocale,
  );
  expect(unknown.success && unknown.data.preview.ready).toBe(false);
  expect(
    unknown.success &&
      unknown.data.preview.accounts.map(({ accountCode, issue }) => [
        accountCode,
        issue,
      ]),
  ).toEqual([
    ["1000", null],
    ["1200", null],
    ["1600", null],
    ["2900", null],
    ["9999", "unknownAccount"],
    ["1", "notPostable"],
  ]);
  expect(
    await OpeningBalanceRepository.apply(
      {
        ...input({ trialBalance: `${balancedTrialBalance}\n9999;10;0\n1;0;10` }),
        confirmed: true,
      },
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

  expect(
    await OpeningBalanceRepository.preview(
      input({ trialBalance: 'accountCode;debit\n"1000;5' }),
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });
  const { rows } = await pg.query("SELECT id FROM journal_entries");
  expect(rows).toHaveLength(0);
});

it("blocks a receivables tie-out difference unless a reason is given", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const mismatched = input({
    openItems: openItems.replace(";EUR;120.00;150.00", ";EUR;100.00;150.00"),
  });
  const blocked = await OpeningBalanceRepository.preview(
    mismatched,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(blocked.success).toBe(true);
  if (!blocked.success) {
    return;
  }
  expect(blocked.data.preview.receivable).toEqual({
    ledger: 120,
    items: 100,
    difference: 20,
  });
  expect(blocked.data.preview.payable).toEqual({
    ledger: 80,
    items: 80,
    difference: 0,
  });
  expect(blocked.data.preview.issues).toEqual(["receivableMismatch"]);
  expect(
    await OpeningBalanceRepository.apply(
      { ...mismatched, confirmed: true },
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.VALIDATION_ERROR });

  const noReason = await OpeningBalanceRepository.preview(
    { ...mismatched, acceptDifference: true, differenceReason: "  " },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(noReason.success && noReason.data.preview.issues).toEqual([
    "reasonRequired",
    "receivableMismatch",
  ]);
  const accepted = await OpeningBalanceRepository.preview(
    {
      ...mismatched,
      acceptDifference: true,
      differenceReason: "Customer disputes 20.00, credit note follows",
    },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(accepted.success && accepted.data.preview.ready).toBe(true);
  expect(accepted.success && accepted.data.preview.issues).toEqual([]);
});

it("posts one balanced opening entry and the open items, then reverses it", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const preview = await OpeningBalanceRepository.preview(
    input(),
    accountantId,
    logger,
    defaultLocale,
  );
  expect(preview.success && preview.data.preview.ready).toBe(true);
  expect(
    preview.success &&
      preview.data.preview.items.map(({ partnerId, issue }) => [partnerId, issue]),
  ).toEqual([
    [customerId, null],
    [vendorId, null],
  ]);
  const unconfirmed = await OpeningBalanceRepository.apply(
    { ...input(), confirmed: false },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(unconfirmed.success).toBe(false);

  const applied = await OpeningBalanceRepository.apply(
    { ...input(), confirmed: true },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(applied.success).toBe(true);
  if (!applied.success) {
    return;
  }
  const { receipt } = applied.data;
  expect(receipt).toMatchObject({
    invoiceCount: 1,
    billCount: 1,
    alreadyApplied: false,
  });

  // Exactly one opening entry with the trial balance lines.
  const opening = await pg.query<{
    id: string;
    source_id: string;
    status: string;
    date: Date;
  }>(
    `SELECT id, source_id, status, date FROM journal_entries WHERE source_type = $1`,
    [JournalSourceType.OPENING_BALANCE],
  );
  expect(opening.rows).toHaveLength(1);
  expect(opening.rows[0]).toMatchObject({
    id: receipt.entryId,
    source_id: receipt.importId,
    status: JournalEntryStatus.POSTED,
  });
  expect(opening.rows[0]?.date.toISOString()).toBe("2027-01-01T00:00:00.000Z");
  const lines = await pg.query<{ code: string; type: string; amount: string }>(
    `SELECT a.code, l.type, l.amount::numeric(14,2)::text AS amount
     FROM journal_entry_lines l JOIN account_nodes a ON a.id = l.account_id
     WHERE l.journal_entry_id = $1 ORDER BY a.code`,
    [receipt.entryId],
  );
  expect(lines.rows).toEqual([
    { code: "1000", type: LineType.DEBIT, amount: "2500.00" },
    { code: "1200", type: LineType.DEBIT, amount: "120.00" },
    { code: "1600", type: LineType.CREDIT, amount: "80.00" },
    { code: "2900", type: LineType.CREDIT, amount: "2540.00" },
  ]);
  expect(await unbalancedEntries()).toBe(0);
  // Anchor entries carry no balance: the ledger equals the trial balance.
  expect(await ledger()).toEqual({
    "1": 0,
    "1000": 2500,
    "1200": 120,
    "1600": -80,
    "2900": -2540,
  });

  const invoice = await pg.query<{
    id: string;
    status: string;
    amount: string;
    invoice_number: string;
    partner_id: string;
    journal_entry_id: string;
    metadata: { customerName: string; openingItem: { importId: string; originalAmount: number; openingEntryId: string } };
  }>("SELECT * FROM payment_invoices");
  expect(invoice.rows).toHaveLength(1);
  const [openInvoice] = invoice.rows;
  expect(openInvoice).toMatchObject({
    status: InvoiceStatus.OPEN,
    amount: "120.00",
    invoice_number: "INV-2026-0412",
    partner_id: customerId,
  });
  expect(openInvoice?.metadata.customerName).toBe("Example Customer Ltd");
  expect(openInvoice?.metadata.openingItem).toMatchObject({
    importId: receipt.importId,
    originalAmount: 150,
    openingEntryId: receipt.entryId,
  });
  const anchor = await pg.query<{ source_type: string; source_id: string }>(
    "SELECT source_type, source_id FROM journal_entries WHERE id = $1",
    [openInvoice?.journal_entry_id],
  );
  expect(anchor.rows[0]).toEqual({
    source_type: JournalSourceType.AR_INVOICE,
    source_id: openInvoice?.id,
  });
  const bill = await pg.query<{
    status: string;
    total: string;
    vendor_id: string;
    supplier_vat_number: string;
    bill_date: Date;
  }>("SELECT * FROM payment_bills");
  expect(bill.rows).toHaveLength(1);
  expect(bill.rows[0]).toMatchObject({
    status: BillStatus.APPROVED,
    total: "80.0000",
    vendor_id: vendorId,
    supplier_vat_number: "DE 123 456 789",
  });
  expect(bill.rows[0]?.bill_date.toISOString()).toBe("2026-11-25T00:00:00.000Z");
  expect(await receivablesAgingTotal()).toBe(120);

  // Same input again: the existing import, no second posting.
  const again = await OpeningBalanceRepository.apply(
    { ...input(), confirmed: true },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(again.success && again.data.receipt).toEqual({
    ...receipt,
    alreadyApplied: true,
  });
  // A different second import is refused until the first is reversed.
  const second = await OpeningBalanceRepository.apply(
    {
      ...input({ trialBalance: balancedTrialBalance.replace("2500,00", "2600,00").replace("2540.00", "2640.00") }),
      confirmed: true,
    },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(second).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(
    (await pg.query("SELECT id FROM journal_entries WHERE source_type = $1", [
      JournalSourceType.OPENING_BALANCE,
    ])).rows,
  ).toHaveLength(1);

  // Other companies cannot see or reverse the import.
  expect(
    await OpeningBalanceRepository.reverse(
      receipt.importId,
      true,
      outsiderId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });

  const reversed = await OpeningBalanceRepository.reverse(
    receipt.importId,
    true,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(reversed.success && reversed.data.result).toMatchObject({
    importId: receipt.importId,
    voidedInvoices: 1,
    removedBills: 1,
  });
  expect(await ledger()).toEqual({
    "1": 0,
    "1000": 0,
    "1200": 0,
    "1600": 0,
    "2900": 0,
  });
  expect(await unbalancedEntries()).toBe(0);
  expect(
    (await pg.query<{ status: string }>("SELECT status FROM payment_invoices")).rows,
  ).toEqual([{ status: InvoiceStatus.VOID }]);
  // Voided, not deleted: other records may still point at the bill.
  expect(
    (await pg.query<{ status: string }>("SELECT status FROM payment_bills")).rows,
  ).toEqual([{ status: BillStatus.VOIDED }]);
  expect(await receivablesAgingTotal()).toBe(0);
  expect(
    await OpeningBalanceRepository.reverse(
      receipt.importId,
      true,
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });

  const history = await OpeningBalanceRepository.list(
    companyId,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(history.success && history.data.imports).toEqual([
    expect.objectContaining({
      importId: receipt.importId,
      status: "reversed",
      invoiceCount: 1,
      billCount: 1,
      debitTotal: 2620,
    }),
  ]);
});

it("lets record-payment and bill pay settle imported items to zero", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const { InvoiceRecordPaymentRepository } =
    await import("@/payment/invoice/[invoiceId]/record-payment/repository");
  const { BillPayRepository } =
    await import("@/payment/bill/[billId]/pay/repository");
  const applied = await OpeningBalanceRepository.apply(
    {
      ...input(),
      acceptDifference: true,
      differenceReason: "Re-import after reversal",
      confirmed: true,
    },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(applied.success).toBe(true);
  if (!applied.success) {
    return;
  }
  expect(await receivablesAgingTotal()).toBe(120);
  const invoice = await pg.query<{ id: string }>(
    "SELECT id FROM payment_invoices WHERE status = $1",
    [InvoiceStatus.OPEN],
  );
  const invoiceId = invoice.rows[0]?.id ?? "";
  // Voiding an imported item would leave its receivable in the opening entry.
  const { InvoiceVoidRepository } =
    await import("@/payment/invoice/[invoiceId]/void/repository");
  const voided = await InvoiceVoidRepository.voidInvoice(
    accountantId,
    { invoiceId },
    logger,
  );
  expect(voided.success).toBe(false);
  if (!voided.success) {
    expect(voided.errorType).toBe(ErrorResponseTypes.CONFLICT);
    expect(voided.message).toContain("opening balances");
  }
  expect(await receivablesAgingTotal()).toBe(120);
  const paid = await InvoiceRecordPaymentRepository.recordPayment(
    accountantId,
    { invoiceId },
    {
      amount: 120,
      method: ManualPaymentMethod.BANK_TRANSFER,
      paidAt: new Date("2027-01-05T10:00:00Z"),
    },
    logger,
  );
  expect(paid.success).toBe(true);
  const bill = await pg.query<{ id: string }>(
    "SELECT id FROM payment_bills WHERE status = $1",
    [BillStatus.APPROVED],
  );
  const billPaid = await BillPayRepository.payBill(
    accountantId,
    { billId: bill.rows[0]?.id ?? "" },
    { paidAt: new Date("2027-01-06T10:00:00Z") },
    logger,
  );
  expect(billPaid.success).toBe(true);

  expect(
    (
      await pg.query<{ status: string }>(
        "SELECT status FROM payment_invoices WHERE id = $1",
        [invoiceId],
      )
    ).rows[0]?.status,
  ).toBe(InvoiceStatus.PAID);
  expect(
    (
      await pg.query<{ status: string }>(
        "SELECT status FROM payment_bills WHERE id = $1",
        [bill.rows[0]?.id],
      )
    ).rows[0]?.status,
  ).toBe(BillStatus.PAID);
  expect(await receivablesAgingTotal()).toBe(0);
  // Receivables and payables net to zero; the bank holds 2500 + 120 - 80.
  expect(await ledger()).toEqual({
    "1": 0,
    "1000": 2540,
    "1200": 0,
    "1600": 0,
    "2900": -2540,
  });
  expect(await unbalancedEntries()).toBe(0);

  // A paid import can no longer be reversed.
  expect(
    await OpeningBalanceRepository.reverse(
      applied.data.receipt.importId,
      true,
      accountantId,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
  const history = await OpeningBalanceRepository.list(
    companyId,
    accountantId,
    logger,
    defaultLocale,
  );
  expect(history.success && history.data.imports[0]).toMatchObject({
    importId: applied.data.receipt.importId,
    status: "posted",
    differenceReason: "Re-import after reversal",
  });
});

it("translates foreign-currency open items at the given rate", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const preview = await OpeningBalanceRepository.preview(
    input({
      openItems: [
        "type;partnerName;documentNumber;issueDate;currency;openAmount;exchangeRate",
        "INVOICE;US Client Inc;US-1;2026-12-01;USD;100;0.9",
        "INVOICE;US Client Inc;US-2;2026-12-02;USD;33.33;0.9",
        "BILL;Example Supplier GmbH;R-1;2026-12-03;EUR;80;",
      ].join("\n"),
      trialBalance: balancedTrialBalance
        .replace("1200;120.00;", "1200;120.00;")
        .replace("2500,00", "2500,00"),
    }),
    accountantId,
    logger,
    defaultLocale,
  );
  expect(preview.success).toBe(true);
  if (!preview.success) {
    return;
  }
  // 90.00 + 30.00 (33.33 * 0.9 = 29.997) = 120.00 ties out to the 120 ledger.
  expect(preview.data.preview.items.map((row) => row.functionalAmount)).toEqual([
    90, 30, 80,
  ]);
  expect(preview.data.preview.receivable.difference).toBe(0);
  // An import exists already, so this one is blocked.
  expect(preview.data.preview.issues).toEqual(["alreadyImported"]);
});

it("anchors each open item to the receivables account it names (M6)", async () => {
  const { OpeningBalanceRepository } = await import("./repository");
  const { InvoiceRecordPaymentRepository } =
    await import("@/payment/invoice/[invoiceId]/record-payment/repository");
  const split = crypto.randomUUID();
  const domestic = crypto.randomUUID();
  const foreign = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO companies (id, name, currency, country) VALUES ('${split}', 'Split AR Co', 'EUR', 'DE');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${split}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true);
    INSERT INTO account_nodes (id, company_id, code, name, subtype, is_postable) VALUES
      (gen_random_uuid(), '${split}', '1000', 'Bank', '${AccountSubtype.BANK}', true),
      ('${domestic}', '${split}', '1200', 'Domestic receivables', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', true),
      ('${foreign}', '${split}', '1210', 'Foreign receivables', '${AccountSubtype.ACCOUNTS_RECEIVABLE}', true),
      (gen_random_uuid(), '${split}', '2900', 'Retained earnings', '${AccountSubtype.RETAINED_EARNINGS}', true);
    INSERT INTO accounting_periods (company_id, name, start_date, end_date, status) VALUES
      ('${split}', '2027', '2027-01-01', '2027-12-31', '${PeriodStatus.OPEN}');
  `);
  const trialBalance = [
    "accountCode;debit;credit",
    "1200;1000;0",
    "1210;500;0",
    "2900;0;1500",
  ].join("\n");
  const unnamed = [
    "type;partnerName;documentNumber;issueDate;currency;openAmount",
    "INVOICE;Home Customer;D-1;2026-12-01;EUR;1000",
    "INVOICE;Export Customer;F-1;2026-12-02;EUR;500",
  ].join("\n");
  const blocked = await OpeningBalanceRepository.preview(
    { companyId: split, goLiveDate, trialBalance, openItems: unnamed },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(
    blocked.success && blocked.data.preview.items.map(({ issue }) => issue),
  ).toEqual(["itemAccountRequired", "itemAccountRequired"]);
  // Named on the wrong account: each account is off, the total is not.
  const swapped = await OpeningBalanceRepository.preview(
    {
      companyId: split,
      goLiveDate,
      trialBalance,
      openItems: [
        "type;partnerName;documentNumber;issueDate;currency;openAmount;accountCode",
        "INVOICE;Home Customer;D-1;2026-12-01;EUR;1000;1210",
        "INVOICE;Export Customer;F-1;2026-12-02;EUR;500;1200",
      ].join("\n"),
    },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(swapped.success && swapped.data.preview.issues).toEqual([
    "receivableMismatch",
  ]);
  const named = [
    "type;partnerName;documentNumber;issueDate;currency;openAmount;accountCode",
    "INVOICE;Home Customer;D-1;2026-12-01;EUR;1000;1200",
    "INVOICE;Export Customer;F-1;2026-12-02;EUR;500;1210",
  ].join("\n");
  const applied = await OpeningBalanceRepository.apply(
    {
      companyId: split,
      goLiveDate,
      trialBalance,
      openItems: named,
      confirmed: true,
    },
    accountantId,
    logger,
    defaultLocale,
  );
  expect(applied.success, applied.success ? "" : applied.message).toBe(true);
  const { rows } = await pg.query<{ id: string; number: string }>(
    "SELECT id, invoice_number AS number FROM payment_invoices WHERE company_id = $1 ORDER BY invoice_number",
    [split],
  );
  const exportInvoice = rows.find(({ number }) => number === "F-1");
  const paid = await InvoiceRecordPaymentRepository.recordPayment(
    accountantId,
    { invoiceId: exportInvoice?.id ?? "" },
    {
      amount: 500,
      method: ManualPaymentMethod.BANK_TRANSFER,
      paidAt: new Date("2027-01-05T10:00:00Z"),
    },
    logger,
  );
  expect(paid.success).toBe(true);
  // The export payment clears the foreign receivables account, not 1200.
  const { rows: balances } = await pg.query<{ code: string; balance: number }>(
    `SELECT a.code,
       coalesce(sum(CASE WHEN l.type = '${LineType.DEBIT}' THEN l.functional_amount ELSE -l.functional_amount END), 0)::float8 AS balance
     FROM account_nodes a LEFT JOIN journal_entry_lines l ON l.account_id = a.id
     WHERE a.company_id = $1 AND a.code IN ('1200', '1210') GROUP BY a.code ORDER BY a.code`,
    [split],
  );
  expect(balances).toEqual([
    { code: "1200", balance: 1000 },
    { code: "1210", balance: 0 },
  ]);
});
