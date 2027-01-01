import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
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
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";

import { BillStatus } from "../enum";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "../vendor-credit/enum";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { billMailboxReview } from "@/messenger/system-mailbox/bills/db";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({
  db: drizzle(pg),
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));

const companyId = crypto.randomUUID();
const foreignCompanyId = crypto.randomUUID();
const userId = crypto.randomUUID();
const payableId = crypto.randomUUID();
const expenseId = crypto.randomUUID();
const vatId = crypto.randomUUID();
const bankId = crypto.randomUUID();
const foreignBankId = crypto.randomUUID();
const priorPeriod = crypto.randomUUID();
const validPeriod = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL, recorded_by uuid, recorded_at timestamp DEFAULT now(), PRIMARY KEY (company_id, effective_from));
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
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE accounting_import_applications (company_id uuid, bill_id uuid);
    ${looseTable(billMailboxReview)}
    ${looseTable(supplierEvidenceRecords)}
    CREATE TABLE payment_bill_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bill_id uuid, description text,
      product_id uuid, expense_account_id uuid, quantity numeric(12,4),
      unit_price numeric(12,4), tax_rate numeric(12,4), tax_amount numeric(12,4),
      line_total numeric(12,4), sort_order int DEFAULT 0, created_at timestamp,
      updated_at timestamp,
      purchase_order_line_id uuid,
      dimension_id uuid
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, type text, subtype text, code text, name text NOT NULL,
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
      ('${companyId}', 'EUR', 'SK'), ('${foreignCompanyId}', 'EUR', 'AT');
    INSERT INTO company_members (company_id, user_id, role, is_active)
      VALUES ('${companyId}', '${userId}', '${CompanyMemberRole.ACCOUNTANT}', true);
    INSERT INTO account_nodes (id, company_id, type, subtype, code, name) VALUES
      ('${expenseId}', '${companyId}', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}', '500', 'Operating expenses'),
      ('${payableId}', '${companyId}', '${AccountType.LIABILITY}', '${AccountSubtype.ACCOUNTS_PAYABLE}', '321', 'Accounts payable'),
      ('${vatId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.VAT_RECEIVABLE}', '343', 'VAT receivable'),
      ('${bankId}', '${companyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '221', 'Bank account'),
      ('${foreignBankId}', '${foreignCompanyId}', '${AccountType.ASSET}', '${AccountSubtype.BANK}', '221', 'Bank account');
    INSERT INTO accounting_periods (id, company_id, start_date, end_date, status) VALUES
      ('${priorPeriod}', '${companyId}', '2026-10-01', '2026-10-31', '${PeriodStatus.OPEN}'),
      ('${validPeriod}', '${companyId}', '2026-11-01', '2026-11-30', '${PeriodStatus.OPEN}');
  `);
  await applyTestMigrations(pg, "20261207002501_accounting_originals");
  await applyTestMigrations(pg, "20261207112640_bill_duplicate_review_queue");
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

async function insertReceivedBill(currency = "EUR"): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_bills
      (id, company_id, supplier_name, bill_date, currency, status, subtotal, tax_amount, total)
      VALUES ($1, $2, 'Supplier', '2026-11-30T15:00:00Z', $3, $4, 100.005, 23.0012, 123.0062)`,
    [id, companyId, currency, BillStatus.RECEIVED],
  );
  await pg.query(
    `INSERT INTO payment_bill_lines (bill_id, description, expense_account_id, tax_amount, line_total)
      VALUES ($1, 'Inventory handling', $2, 23.0012, 123.0062)`,
    [id, expenseId],
  );
  return id;
}

type BillPosting = {
  status: string;
  entryCount: number;
  lineCount: number;
};

async function getBillPosting(
  billId: string,
): Promise<BillPosting | undefined> {
  const { rows } = await pg.query<BillPosting>(
    `SELECT status,
      (SELECT COUNT(*)::int FROM journal_entries WHERE source_id = $1) AS "entryCount",
      (SELECT COUNT(*)::int FROM journal_entry_lines JOIN journal_entries
        ON journal_entry_id = journal_entries.id WHERE source_id = $1) AS "lineCount"
      FROM payment_bills WHERE id = $1`,
    [billId],
  );
  return rows[0];
}

it("posts approval and payment exactly once into the period covering each date", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { BillPayRepository } = await import("./[billId]/pay/repository");
  const billId = await insertReceivedBill();
  const approve = (): ReturnType<typeof BillApproveRepository.approveBill> =>
    BillApproveRepository.approveBill(userId, { billId }, logger);
  const approvals = await Promise.all([approve(), approve()]);
  expect(approvals.filter(({ success }) => success)).toHaveLength(1);
  expect(await getBillPosting(billId)).toEqual({
    status: BillStatus.APPROVED,
    entryCount: 1,
    lineCount: 3,
  });

  const foreign = await BillPayRepository.payBill(
    userId,
    { billId },
    { accountNodeId: foreignBankId, paidAt: new Date("2026-11-30T16:00:00Z") },
    logger,
  );
  expect(foreign.success).toBe(false);
  const noPeriod = await BillPayRepository.payBill(
    userId,
    { billId },
    // Before the books begin: a later date would open the following period.
    { paidAt: new Date("2026-09-30") },
    logger,
  );
  expect(noPeriod.success).toBe(false);
  expect(await getBillPosting(billId)).toEqual({
    status: BillStatus.APPROVED,
    entryCount: 1,
    lineCount: 3,
  });

  const pay = (): ReturnType<typeof BillPayRepository.payBill> =>
    BillPayRepository.payBill(
      userId,
      { billId },
      { accountNodeId: bankId, paidAt: new Date("2026-11-30T16:00:00Z") },
      logger,
    );
  const payments = await Promise.all([pay(), pay()]);
  expect(payments.filter(({ success }) => success)).toHaveLength(1);
  expect(await getBillPosting(billId)).toEqual({
    status: BillStatus.PAID,
    entryCount: 2,
    lineCount: 5,
  });

  const { rows } = await pg.query<{ period_id: string; source_type: string }>(
    "SELECT period_id, source_type FROM journal_entries WHERE source_id = $1 ORDER BY entry_number",
    [billId],
  );
  expect(rows).toEqual([
    { period_id: validPeriod, source_type: JournalSourceType.AP_BILL },
    { period_id: validPeriod, source_type: JournalSourceType.AP_PAYMENT },
  ]);
});

it("leaves a bill unchanged when VAT posting is unavailable, currency differs, or the journal lines fail to insert", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const approve = (
    billId: string,
  ): ReturnType<typeof BillApproveRepository.approveBill> =>
    BillApproveRepository.approveBill(userId, { billId }, logger);
  const notPosted = {
    status: BillStatus.RECEIVED,
    entryCount: 0,
    lineCount: 0,
  };

  await pg.query("UPDATE account_nodes SET is_postable = false WHERE id = $1", [
    vatId,
  ]);
  const missingVatBill = await insertReceivedBill();
  expect((await approve(missingVatBill)).success).toBe(false);
  expect(await getBillPosting(missingVatBill)).toEqual(notPosted);
  await pg.query("UPDATE account_nodes SET is_postable = true WHERE id = $1", [
    vatId,
  ]);

  const foreignCurrencyBill = await insertReceivedBill("USD");
  expect(await approve(foreignCurrencyBill)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await getBillPosting(foreignCurrencyBill)).toEqual(notPosted);

  const failingBill = await insertReceivedBill();
  await pg.exec(
    "ALTER TABLE journal_entry_lines ADD CONSTRAINT limit_test_line CHECK (amount < 100) NOT VALID",
  );
  try {
    expect((await approve(failingBill)).success).toBe(false);
    expect(await getBillPosting(failingBill)).toEqual(notPosted);
  } finally {
    await pg.exec(
      "ALTER TABLE journal_entry_lines DROP CONSTRAINT limit_test_line",
    );
  }
});

it("does not repost a received bill that already has a legacy approval entry", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const billId = await insertReceivedBill();
  await pg.query(
    `INSERT INTO journal_entries (company_id, source_type, source_id, status, entry_number)
      VALUES ($1, $2, $3, $4, 'LEGACY')`,
    [companyId, JournalSourceType.AP_BILL, billId, JournalEntryStatus.POSTED],
  );
  expect(
    (await BillApproveRepository.approveBill(userId, { billId }, logger))
      .success,
  ).toBe(false);
  expect(await getBillPosting(billId)).toEqual({
    status: BillStatus.RECEIVED,
    entryCount: 1,
    lineCount: 0,
  });
});

async function labelReceivedBill(
  billId: string,
  reference: string,
  vendorId: string,
  fromEvidence = false,
): Promise<void> {
  const metadata = fromEvidence
    ? { vendorId, supplierEvidenceId: crypto.randomUUID() }
    : { vendorId };
  await pg.query(
    `UPDATE payment_bills SET bill_number = $2, metadata = $3::jsonb WHERE id = $1`,
    [billId, reference, JSON.stringify(metadata)],
  );
}

it("posts only one of two concurrent bills sharing an archived original and keeps a balanced journal", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { readBillDuplicates } = await import("./shared/duplicates");
  const { ArchiveRepository } =
    await import("@/finance/document-archive/repository");
  const { db: dbForMatcher } = await import("next-vibe/database");
  const first = await insertReceivedBill();
  const second = await insertReceivedBill();
  const vendor = crypto.randomUUID();
  await labelReceivedBill(first, "RACE-MANUAL-A", vendor);
  await labelReceivedBill(second, "RACE-EVIDENCE-Z", vendor, true);
  const file = Buffer.from("%PDF-1.4\n% Synthetic supplier bill\n").toString(
    "base64",
  );
  const actor = {
    actor: userId,
    platform: Platform.NEXT_API,
    locale: defaultLocale,
    logger,
  };
  expect(
    (
      await ArchiveRepository.register(
        {
          companyId,
          billId: first,
          filename: "manual-original.pdf",
          file,
          accountingDocument: false,
        },
        actor,
      )
    ).success,
  ).toBe(true);
  expect(
    (
      await ArchiveRepository.register(
        {
          companyId,
          billId: second,
          filename: "other-intake.pdf",
          file,
          accountingDocument: false,
        },
        actor,
      )
    ).success,
  ).toBe(true);

  const approvals = await Promise.all([
    BillApproveRepository.approveBill(userId, { billId: first }, logger),
    BillApproveRepository.approveBill(userId, { billId: second }, logger),
  ]);
  expect(approvals.filter(({ success }) => success)).toHaveLength(1);
  expect(approvals.find(({ success }) => !success)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  const posts = await pg.query<{
    account_id: string;
    type: string;
    amount: string;
  }>(
    `SELECT account_id, type, amount::text FROM journal_entry_lines lines
      JOIN journal_entries entry ON entry.id = lines.journal_entry_id
      WHERE entry.source_id IN ($1, $2) AND entry.source_type = $3
      ORDER BY account_id`,
    [first, second, JournalSourceType.AP_BILL],
  );
  expect(posts.rows).toEqual(
    [
      { account_id: expenseId, type: LineType.DEBIT, amount: "100.0050" },
      { account_id: vatId, type: LineType.DEBIT, amount: "23.0012" },
      { account_id: payableId, type: LineType.CREDIT, amount: "123.0062" },
    ].toSorted((left, right) =>
      left.account_id.localeCompare(right.account_id),
    ),
  );
  const { pairs } = await readBillDuplicates(dbForMatcher, {
    companyId,
    billIds: [first],
    limit: 5,
  });
  expect(pairs).toContainEqual(
    expect.objectContaining({
      first: expect.objectContaining({ id: first, source: "manual" }),
      second: expect.objectContaining({
        id: second,
        source: "supplierEvidence",
      }),
      evidence: expect.objectContaining({ original: true }),
      exact: true,
    }),
  );
});

it("warns for close references but books both and excludes identical foreign and unrelated bills", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { hasPostedBillDuplicate, readBillDuplicates } =
    await import("./shared/duplicates");
  const { db: dbForMatcher } = await import("next-vibe/database");
  const vendor = crypto.randomUUID();
  const first = await insertReceivedBill();
  const second = await insertReceivedBill();
  const foreign = await insertReceivedBill();
  const unrelated = await insertReceivedBill();
  const otherCurrency = await insertReceivedBill("USD");
  await labelReceivedBill(first, "SEP-43821", vendor);
  await labelReceivedBill(second, "SEP-43812", vendor, true);
  await labelReceivedBill(foreign, "SEP-43821", vendor, true);
  await labelReceivedBill(unrelated, "OTHER-7890", vendor);
  await labelReceivedBill(otherCurrency, "SEP-43811", vendor);
  await pg.query(
    `UPDATE payment_bills SET company_id = $1, status = $3 WHERE id = $2`,
    [foreignCompanyId, foreign, BillStatus.APPROVED],
  );
  expect(await hasPostedBillDuplicate(dbForMatcher, companyId, first)).toBe(
    false,
  );
  const { pairs } = await readBillDuplicates(dbForMatcher, {
    companyId,
    billIds: [first],
    limit: 25,
  });
  expect(
    pairs.some(({ second: bill }) =>
      [foreign, unrelated, otherCurrency].includes(bill.id),
    ),
  ).toBe(false);
  expect(pairs).toContainEqual(
    expect.objectContaining({
      second: expect.objectContaining({ id: second }),
      evidence: expect.objectContaining({ referenceVariant: true }),
      exact: false,
    }),
  );
  expect(
    (await BillApproveRepository.approveBill(userId, { billId: first }, logger))
      .success,
  ).toBe(true);
  expect(
    (
      await BillApproveRepository.approveBill(
        userId,
        { billId: second },
        logger,
      )
    ).success,
  ).toBe(true);
  expect(await getBillPosting(first)).toMatchObject({
    status: BillStatus.APPROVED,
    entryCount: 1,
  });
  expect(await getBillPosting(second)).toMatchObject({
    status: BillStatus.APPROVED,
    entryCount: 1,
  });
});

it("restricts duplicate evidence and posting to active company accountants", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { BillGetRepository } = await import("./[billId]/get/repository");
  const { BillListRepository } = await import("./list/repository");
  const viewerId = crypto.randomUUID();
  const inactiveId = crypto.randomUUID();
  const billId = await insertReceivedBill();
  const foreignBillId = await insertReceivedBill();
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active)
      VALUES ($1, $2, $3, true), ($1, $4, $5, false)`,
    [
      companyId,
      viewerId,
      CompanyMemberRole.VIEWER,
      inactiveId,
      CompanyMemberRole.ACCOUNTANT,
    ],
  );
  await pg.query("UPDATE payment_bills SET company_id = $1 WHERE id = $2", [
    foreignCompanyId,
    foreignBillId,
  ]);
  const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
  const draft = await BillGetRepository.getBill(viewerId, { billId }, logger);
  expect(draft).toMatchObject({
    success: true,
    data: { canManage: false, duplicateCandidates: undefined },
  });
  const review = (actor: string, scope: string) =>
    BillListRepository.listBills(
      actor,
      { companyId: scope, duplicateReview: true, page: 1, pageSize: 20 },
      logger,
    );
  expect((await review(userId, companyId)).success).toBe(true);
  expect(await review(viewerId, companyId)).toMatchObject(forbidden);
  expect(await review(inactiveId, companyId)).toMatchObject(forbidden);
  expect(await review(userId, foreignCompanyId)).toMatchObject(forbidden);
  expect(
    await BillGetRepository.getBill(userId, { billId: foreignBillId }, logger),
  ).toMatchObject(forbidden);
  expect(
    await BillApproveRepository.approveBill(
      userId,
      { billId: foreignBillId },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await BillApproveRepository.approveBill(viewerId, { billId }, logger),
  ).toMatchObject(forbidden);
  expect(
    await BillApproveRepository.approveBill(inactiveId, { billId }, logger),
  ).toMatchObject(forbidden);
});

it("shows the paid amount, refunds and corrected cost without counting a credit twice", async () => {
  const { BillGetRepository } = await import("./[billId]/get/repository");
  const billId = await insertReceivedBill();
  const otherBillId = await insertReceivedBill();
  await pg.query(
    "UPDATE payment_bills SET status = $1, subtotal = 130, tax_amount = 24.7, total = 154.7 WHERE id = $2",
    [BillStatus.PAID, billId],
  );
  const paymentId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO journal_entries (id, company_id, source_id, source_type, status) VALUES ($1, $2, $3, $4, $5)",
    [paymentId, companyId, billId, JournalSourceType.AP_PAYMENT, JournalEntryStatus.POSTED],
  );
  await pg.query(
    "INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency) VALUES ($1, $2, $3, 154.7, 'EUR'), ($1, $4, $5, 154.7, 'EUR')",
    [paymentId, payableId, LineType.DEBIT, bankId, LineType.CREDIT],
  );
  const read = () => BillGetRepository.getBill(userId, { billId }, logger);
  expect(await read()).toMatchObject({
    success: true,
    data: { costSummary: undefined, amountPaid: 154.7 },
  });

  const noteId = crypto.randomUUID();
  const unrelatedNote = crypto.randomUUID();
  const draftNote = crypto.randomUUID();
  await pg.query(
    `INSERT INTO vendor_credit_notes
        (id, company_id, original_bill_id, credit_note_number, status, total)
      VALUES ($1, $2, $3, 'C-101', $4, 11.90),
             ($5, $2, $6, 'C-102', $4, 25.30),
             ($7, $2, $3, 'C-103', $8, 8.00)`,
    [noteId, companyId, billId, VendorCreditStatus.POSTED, unrelatedNote, otherBillId, draftNote, VendorCreditStatus.DRAFT],
  );
  expect(await read()).toMatchObject({
    success: true,
    data: { costSummary: { paid: 154.7, refunded: 0, realCost: 142.8 } },
  });

  await pg.query(
    `INSERT INTO vendor_credit_allocations
        (company_id, credit_note_id, kind, bill_id, amount, reversed_at)
      VALUES ($1, $2, $3, NULL, 11.90, NULL),
             ($1, $2, $3, NULL, 11.90, now()),
             ($1, $4, $3, NULL, 10.00, NULL),
             ($1, $4, $5, $6, 15.30, now())`,
    [companyId, noteId, VendorCreditAllocationKind.REFUND, unrelatedNote, VendorCreditAllocationKind.BILL, billId],
  );
  expect(await read()).toMatchObject({
    success: true,
    data: {
      amountCredited: 0,
      costSummary: { paid: 154.7, refunded: 11.9, realCost: 142.8 },
      creditNotes: expect.arrayContaining([
        expect.objectContaining({ id: noteId, refunded: 11.9 }),
        expect.objectContaining({ id: unrelatedNote, refunded: 0 }),
      ]),
    },
  });
  await pg.query(
    "UPDATE vendor_credit_allocations SET reversed_at = now() WHERE credit_note_id = $1",
    [noteId],
  );
  expect(await read()).toMatchObject({
    success: true,
    data: { costSummary: { paid: 154.7, refunded: 0, realCost: 142.8 } },
  });
});

it("approves a draft in one step only when asked to", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const id = await insertReceivedBill();
  await pg.query("UPDATE payment_bills SET status = $1 WHERE id = $2", [
    BillStatus.DRAFT,
    id,
  ]);
  const approved = await BillApproveRepository.approveBill(
    userId,
    { billId: id },
    logger,
    defaultLocale,
    { expectedStatus: BillStatus.DRAFT, approveNow: true },
  );
  expect(approved).toMatchObject({
    success: true,
    data: { status: BillStatus.APPROVED, journalEntryId: expect.any(String) },
  });
});

it("requires a fresh approval intent after a sequential receive retry", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { default: approval } = await import("./[billId]/approve/definition");
  const id = await insertReceivedBill();
  await pg.query("UPDATE payment_bills SET status = $1 WHERE id = $2", [
    BillStatus.DRAFT,
    id,
  ]);
  const advance = (
    expectedStatus: typeof BillStatus.DRAFT | typeof BillStatus.RECEIVED,
  ) =>
    BillApproveRepository.approveBill(
      userId,
      { billId: id },
      logger,
      defaultLocale,
      { expectedStatus },
    );
  const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
  expect(approval.POST.requestSchema.safeParse({}).success).toBe(false);
  expect(
    approval.POST.requestSchema.safeParse({
      expectedStatus: BillStatus.APPROVED,
    }).success,
  ).toBe(false);
  expect(
    approval.POST.requestSchema.safeParse({ expectedStatus: BillStatus.DRAFT })
      .success,
  ).toBe(true);
  expect(await advance(BillStatus.RECEIVED)).toMatchObject(conflict);
  expect(await advance(BillStatus.DRAFT)).toMatchObject({
    success: true,
    data: { status: BillStatus.RECEIVED, journalEntryId: null },
  });
  expect(await advance(BillStatus.DRAFT)).toMatchObject(conflict);
  expect(await getBillPosting(id)).toEqual({
    status: BillStatus.RECEIVED,
    entryCount: 0,
    lineCount: 0,
  });
  expect((await advance(BillStatus.RECEIVED)).success).toBe(true);
  expect(await advance(BillStatus.RECEIVED)).toMatchObject(conflict);
  expect(await getBillPosting(id)).toEqual({
    status: BillStatus.APPROVED,
    entryCount: 1,
    lineCount: 3,
  });
});

it("filters the month-close bill drill by inclusive bill days, both review statuses and company", async () => {
  const { BillListRepository } = await import("./list/repository");
  const { default: list } = await import("./list/definition");
  const [first, last, before, after, approved, foreign, otherSupplier] =
    Array.from({ length: 7 }, () => crypto.randomUUID());
  await pg.query(
    `INSERT INTO payment_bills
      (id, company_id, supplier_name, bill_date, bill_number, due_date, currency, status, total, created_at)
      VALUES
        ($1, $8, 'Close fixture', '2026-12-01 00:00:00', 'CLOSE-FIRST', null, 'EUR', $10, 1, now()),
        ($2, $8, 'Close fixture', '2026-12-31 23:59:59.999999', 'CLOSE-LAST', now(), 'EUR', $11, 2, now()),
        ($3, $8, 'Close fixture', '2026-11-30 23:59:59.999999', 'CLOSE-BEFORE', null, 'EUR', $10, 3, now()),
        ($4, $8, 'Close fixture', '2027-01-01 00:00:00', 'CLOSE-AFTER', null, 'EUR', $11, 4, now()),
        ($5, $8, 'Close fixture', '2026-12-15 12:00:00', 'CLOSE-APPROVED', null, 'EUR', $12, 5, now()),
        ($6, $9, 'Close fixture', '2026-12-15 12:00:00', 'CLOSE-FOREIGN', null, 'EUR', $10, 6, now()),
        ($7, $8, 'Another supplier', '2026-12-16 12:00:00', 'OTHER', null, 'EUR', $10, 7, now())`,
    [
      first,
      last,
      before,
      after,
      approved,
      foreign,
      otherSupplier,
      companyId,
      foreignCompanyId,
      BillStatus.DRAFT,
      BillStatus.RECEIVED,
      BillStatus.APPROVED,
    ],
  );

  const request = list.GET.requestSchema.parse({
    companyId,
    dateFrom: "2026-12-01",
    dateTo: "2026-12-31",
    needsReview: true,
    search: "CLOSE-",
    pageSize: 1,
  });
  const one = await BillListRepository.listBills(userId, request, logger);
  const two = await BillListRepository.listBills(
    userId,
    { ...request, page: 2 },
    logger,
  );
  expect(one).toMatchObject({
    success: true,
    data: {
      totalCount: 2,
      pageCount: 2,
      bills: [{ id: last, status: BillStatus.RECEIVED }],
    },
  });
  expect(two).toMatchObject({
    success: true,
    data: {
      totalCount: 2,
      pageCount: 2,
      bills: [{ id: first, status: BillStatus.DRAFT }],
    },
  });
  expect(
    await BillListRepository.listBills(
      userId,
      {
        ...request,
        companyId: undefined,
        pageSize: 20,
        status: BillStatus.DRAFT,
      },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { totalCount: 1, bills: [{ id: first }] },
  });
  expect(
    await BillListRepository.listBills(
      userId,
      {
        ...request,
        needsReview: undefined,
        dateFrom: undefined,
        dateTo: undefined,
        pageSize: 20,
      },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      totalCount: 5,
      bills: expect.arrayContaining([
        expect.objectContaining({ id: approved }),
        expect.objectContaining({ id: before }),
        expect.objectContaining({ id: after }),
      ]),
    },
  });
});

it("schedules a company-scoped duplicate snapshot once a day and exposes it only to accountants", async () => {
  const { BillDuplicateReviewRepository } =
    await import("./duplicate-review/repository");
  const { BillListRepository } = await import("./list/repository");
  const { default: recurring } = await import("./duplicate-review/definition");
  const { permissionsRegistry } =
    await import("next-vibe/core/permissions/registry");
  const first = await insertReceivedBill();
  const second = await insertReceivedBill();
  const foreign = await insertReceivedBill();
  const inactiveCompany = crypto.randomUUID();
  const inactiveBill = await insertReceivedBill();
  const viewerId = crypto.randomUUID();
  const vendor = crypto.randomUUID();
  const reference = "RECURRING / FIXTURE";
  await labelReceivedBill(first, reference, vendor);
  await labelReceivedBill(second, "RECURRING/FIXTURE", vendor, true);
  await labelReceivedBill(foreign, reference, vendor, true);
  await pg.query("UPDATE payment_bills SET company_id = $1 WHERE id = $2", [
    foreignCompanyId,
    foreign,
  ]);
  await pg.query(
    "INSERT INTO companies (id, currency, is_active) VALUES ($1,'EUR',false)",
    [inactiveCompany],
  );
  await pg.query("UPDATE payment_bills SET company_id = $1 WHERE id = $2", [
    inactiveCompany,
    inactiveBill,
  ]);
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1,$2,$3,true)`,
    [companyId, viewerId, CompanyMemberRole.VIEWER],
  );
  expect(
    permissionsRegistry.checkPlatformAccess(
      recurring.POST.allowedRoles,
      Platform.NEXT_API,
    ).allowed,
  ).toBe(false);
  expect(
    permissionsRegistry.checkPlatformAccess(
      recurring.POST.allowedRoles,
      Platform.CRON,
    ).allowed,
  ).toBe(true);

  expect(
    await BillDuplicateReviewRepository.runFromCron(
      Platform.NEXT_API,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });

  const firstRun = new Date("2026-12-04T06:00:00.000Z");
  const [one, two] = await Promise.all([
    BillDuplicateReviewRepository.runDue(logger, defaultLocale, firstRun),
    BillDuplicateReviewRepository.runDue(logger, defaultLocale, firstRun),
  ]);
  expect(
    one.success && two.success ? one.data.reviewed + two.data.reviewed : null,
  ).toBe(2);
  expect(
    await BillDuplicateReviewRepository.runDue(logger, defaultLocale, firstRun),
  ).toEqual({
    success: true,
    data: { reviewed: 0 },
  });
  expect(
    await BillDuplicateReviewRepository.read(inactiveCompany),
  ).toBeUndefined();
  const review = { companyId, duplicateReview: true, page: 1, pageSize: 10 };
  const authorized = await BillListRepository.listBills(userId, review, logger);
  const snapshot = authorized.success
    ? authorized.data.scheduledDuplicateReport
    : undefined;
  expect(snapshot?.reviewedAt).toBe(firstRun.toISOString());
  const expectedPair = snapshot?.pairs.find(
    ({ first: a, second: b }) =>
      (a.id === first && b.id === second) ||
      (a.id === second && b.id === first),
  );
  expect(expectedPair).toMatchObject({
    exact: true,
    evidence: { reference: true },
  });
  expect(
    [expectedPair?.first.source, expectedPair?.second.source].toSorted(),
  ).toEqual(["manual", "supplierEvidence"]);
  expect(
    snapshot?.pairs.some(
      ({ first: a, second: b }) => a.id === foreign || b.id === foreign,
    ),
  ).toBe(false);
  const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
  expect(
    await BillListRepository.listBills(viewerId, review, logger),
  ).toMatchObject(forbidden);
  expect(
    await BillListRepository.listBills(
      userId,
      { ...review, companyId: foreignCompanyId },
      logger,
    ),
  ).toMatchObject(forbidden);

  const secondRun = new Date("2026-12-05T06:00:00.000Z");
  expect(
    await BillDuplicateReviewRepository.runDue(
      logger,
      defaultLocale,
      secondRun,
    ),
  ).toEqual({
    success: true,
    data: { reviewed: 2 },
  });
  const refreshed = await BillDuplicateReviewRepository.read(companyId);
  expect(refreshed?.reviewedAt).toBe(secondRun.toISOString());
  expect(refreshed?.pairs).toEqual(snapshot?.pairs);
  expect(refreshed?.hasMore).toBe(snapshot?.hasMore);
  expect(await getBillPosting(second)).toEqual({
    status: BillStatus.RECEIVED,
    entryCount: 0,
    lineCount: 0,
  });
});

it("attaches a bill to its already booked bank payment instead of posting it twice", async () => {
  const { BillApproveRepository } =
    await import("./[billId]/approve/repository");
  const { BillSettlement } = await import("./[billId]/approve/enum");
  async function bookedBankPayment(
    day: string,
    number: string,
  ): Promise<string> {
    const lineId = crypto.randomUUID();
    const entryId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (id, company_id, entry_number, status, source_type)
        VALUES ($1, $2, $3, $4, 'enums.journalSourceType.BANK')`,
      [entryId, companyId, number, JournalEntryStatus.POSTED],
    );
    await pg.query(
      `INSERT INTO bank_statement_lines (id, company_id, booked_date, amount, currency, counterparty)
        VALUES ($1, $2, $3, '-20.0000', 'EUR', 'ROUTER EVIDENCE INC')`,
      [lineId, companyId, day],
    );
    await pg.query(
      `INSERT INTO bank_statement_line_splits
        (bank_statement_line_id, company_id, target_type, account_id, amount, created_journal_entry_id)
        VALUES ($1, $2, 'account', $3, '-20.0000', $4)`,
      [lineId, companyId, expenseId, entryId],
    );
    return lineId;
  }
  async function receivedBill(): Promise<string> {
    const id = crypto.randomUUID();
    await pg.query(
      `INSERT INTO payment_bills
        (id, company_id, supplier_name, bill_number, bill_date, currency, status, subtotal, tax_amount, total)
        VALUES ($1, $2, 'Router Evidence', $3, '2026-11-20T00:00:00Z', 'EUR', $4, 20, 0, 20)`,
      [id, companyId, `R-${id.slice(0, 6)}`, BillStatus.RECEIVED],
    );
    await pg.query(
      `INSERT INTO payment_bill_lines (bill_id, description, expense_account_id, tax_amount, line_total)
        VALUES ($1, 'Credits', $2, 0, 20)`,
      [id, expenseId],
    );
    return id;
  }

  const first = await bookedBankPayment("2026-11-22", "BNK-1");
  const second = await bookedBankPayment("2026-11-18", "BNK-2");
  const billId = await receivedBill();
  // Both payments are two days away: the approver has to pick one.
  expect(
    await BillApproveRepository.approveBill(userId, { billId }, logger),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(
    await BillApproveRepository.approveBill(
      userId,
      { billId },
      logger,
      defaultLocale,
      {
        existingBankLineId: crypto.randomUUID(),
      },
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });

  const linked = await BillApproveRepository.approveBill(
    userId,
    { billId },
    logger,
    defaultLocale,
    { existingBankLineId: first },
  );
  expect(linked).toMatchObject({
    success: true,
    data: {
      status: BillStatus.PAID,
      journalEntryId: null,
      settlement: BillSettlement.EXISTING_BOOKING,
      existingBooking: {
        bankStatementLineId: first,
        bookedDate: "2026-11-22",
        journalNumbers: ["BNK-1"],
      },
    },
  });
  expect(await getBillPosting(billId)).toEqual({
    status: BillStatus.PAID,
    entryCount: 0,
    lineCount: 0,
  });
  const { rows } = await pg.query<{ metadata: Record<string, unknown> }>(
    "SELECT metadata FROM payment_bills WHERE id = $1",
    [billId],
  );
  expect(rows[0]?.metadata).toMatchObject({
    inputVatDeductible: false,
    reverseCharge: null,
    settledByExistingBooking: { bankStatementLineId: first },
  });

  const { tools } = await import("./[billId]/approve/route");
  const review = {
    user: {
      id: userId,
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
    urlPathParams: { billId },
    data: {
      expectedStatus: BillStatus.PAID,
      useSupplierVat: true,
      vatReviewReason: "Supplier VAT confirmed against the original invoice.",
    },
    locale: defaultLocale,
    logger,
    platform: Platform.CLI,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  } satisfies Parameters<typeof tools.POST>[0];
  // A zero-tax document cannot mask a bank-derived VAT entry.
  expect(await tools.POST(review)).toMatchObject({ success: false });
  await pg.query(
    "UPDATE payment_bills SET subtotal = 16.81, tax_amount = 3.19 WHERE id = $1",
    [billId],
  );
  expect(
    await tools.POST({
      ...review,
      user: { ...review.user, id: crypto.randomUUID() },
    }),
  ).toMatchObject({ success: false });
  expect(await tools.POST(review)).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, usesSupplierVat: true },
  });
  expect(await tools.POST(review)).toMatchObject({ success: true });
  expect(
    await tools.POST({
      ...review,
      data: {
        ...review.data,
        useSupplierVat: false,
        vatReviewReason: "Restore the bank-derived VAT calculation.",
      },
    }),
  ).toMatchObject({
    success: true,
    data: { status: BillStatus.PAID, usesSupplierVat: false },
  });
  const reviewRows = await pg.query<{ metadata: Record<string, unknown> }>(
    "SELECT metadata FROM payment_bills WHERE id = $1",
    [billId],
  );
  expect(reviewRows.rows[0]?.metadata).toMatchObject({
    inputVatDeductible: false,
    reverseCharge: null,
    settledByExistingBooking: {
      bankStatementLineId: first,
      vatReviews: [
        { useSupplierVat: true, reviewedBy: userId },
        { useSupplierVat: false, reviewedBy: userId },
      ],
    },
  });
  expect((await getBillPosting(billId))?.entryCount).toBe(0);

  // The next invoice takes the remaining payment without asking.
  const nextBill = await receivedBill();
  expect(
    await BillApproveRepository.approveBill(
      userId,
      { billId: nextBill },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { existingBooking: { bankStatementLineId: second } },
  });

  // With every payment taken, a third invoice posts to payables as usual.
  const thirdBill = await receivedBill();
  expect(
    await BillApproveRepository.approveBill(
      userId,
      { billId: thirdBill },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      status: BillStatus.APPROVED,
      settlement: BillSettlement.LEDGER,
      existingBooking: null,
    },
  });
  expect((await getBillPosting(thirdBill))?.entryCount).toBe(1);
});
