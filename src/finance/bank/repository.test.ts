import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  JournalEntryStatus,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { BANK_STATEMENT_HEADER } from "./statement/csv";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "./tests/split-ledger-ddl";
import listDefinition, { type BankListRequest } from "./list/definition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountId = crypto.randomUUID();
const secondAccountId = crypto.randomUUID();
const foreignAccountId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, is_active boolean, currency text, name text, country text);
    CREATE TABLE company_members (
      id uuid DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid, code text NOT NULL DEFAULT '1200', name text, subtype text,
      is_active boolean, is_postable boolean
    );
    ${CHART_TEST_DDL}
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid, entry_number text, description text,
      date timestamp, status text, reversal_of_id uuid, reversed_by_id uuid, source_id uuid,
      source_type text NOT NULL DEFAULT 'manual' 
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY, journal_entry_id uuid, account_id uuid,
      currency text, type text, amount numeric(14,4),
      functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), description text
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, user_id uuid, deleted_user_ref text, company_id uuid, provider_invoice_id text,
      invoice_number text, invoice_sequence_number int, amount numeric(10,2),
      currency text, status text, invoice_url text, invoice_pdf text, invoice_date date,
      due_date timestamp, paid_at timestamp, callback_token text, notes text,
      journal_entry_id uuid, metadata jsonb, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now(),
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE contact_partners (id uuid PRIMARY KEY, company_id uuid, name text, notes text, is_vendor boolean);
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid, supplier_name text, supplier_vat_number text,
      bill_number text, bill_date timestamp, due_date timestamp, currency text,
      subtotal numeric(12,4), tax_amount numeric(12,4), total numeric(12,4),
      status text, paid_at timestamp, notes text, journal_entry_id uuid,
      metadata jsonb, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    INSERT INTO users VALUES ('${accountantId}'), ('${viewerId}');
    INSERT INTO companies (id, is_active, currency, name) VALUES ('${companyId}', true, 'EUR', 'Ledger Studio'), ('${otherCompanyId}', true, 'EUR', 'Foreign company');
    INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}', true),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}', true);
    INSERT INTO account_nodes (id, company_id, code, name, subtype, is_active, is_postable) VALUES
      ('${accountId}', '${companyId}', '1200', 'Main bank', '${AccountSubtype.BANK}', true, true),
      ('${secondAccountId}', '${companyId}', '1210', 'Secondary bank', '${AccountSubtype.BANK}', true, true),
      ('${foreignAccountId}', '${otherCompanyId}', '1200', 'Foreign bank', '${AccountSubtype.BANK}', true, true);
  `);
  await applyTestMigrations(pg, "20261125195059_broad_lyja");
  await pg.exec(`
    ALTER TABLE bank_statement_lines
      ADD COLUMN value_date date,
      ADD COLUMN native_amount numeric(14,4),
      ADD COLUMN native_currency text,
      ADD COLUMN fee_amount numeric(14,4),
      ADD COLUMN fee_currency text,
      ADD COLUMN source_format text,
      ADD COLUMN source_feed text,
      ADD COLUMN source_reference text,
      ADD COLUMN stable_fingerprint text,
      ADD COLUMN description text,
      ADD COLUMN counterparty text,
      ADD COLUMN adjustment_journal_entry_id uuid,
      ADD COLUMN adjustment_reversal_entry_id uuid,
      ADD COLUMN supplier_bill_id uuid,
      ADD COLUMN match_kind text;
    CREATE TABLE finance_bank_feed_mappings (
      consent_account_id uuid, actor_id uuid, company_id uuid, account_id uuid
    );
    CREATE TABLE bank_statement_line_splits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      bank_statement_line_id uuid NOT NULL,
      company_id uuid NOT NULL,
      target_type text NOT NULL,
      journal_line_id uuid,
      invoice_id uuid,
      bill_id uuid,
      account_id uuid,
      amount numeric(14,4) NOT NULL,
      description text,
      created_journal_entry_id uuid,
      created_by_user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE bank_account_reconciliation_settings (
      account_id uuid PRIMARY KEY, company_id uuid, booked_currency text,
      foreign_currency text, max_fx_difference numeric(14,4), max_fx_bps int,
      max_date_distance_days int, gain_account_id uuid, loss_account_id uuid,
      fee_account_id uuid, configured_by_user_id uuid, updated_at timestamp
    );
  `);
  await applyTestMigrations(pg, "20261207105600_bank_statements");
  // Bill candidates subtract bank-split allocations and supplier credit notes.
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
});
afterAll(() => pg.close());

function csv(...rows: string[]): string {
  return `${BANK_STATEMENT_HEADER}\n${rows.join("\n")}\n`;
}

it("imports exact rows once per bank account and rolls back conflicting batches", async () => {
  const { BankReconciliationRepository: Bank } = await import("./repository");
  const submit = (text: string, account = accountId, user = accountantId) =>
    Bank.importStatement(
      user,
      { companyId, accountId: account, csv: text },
      logger,
      defaultLocale,
    );
  const one = csv("bank:stable,2026-11-25,+12.3456,EUR");
  expect((await submit(one, foreignAccountId)).success).toBe(false);
  expect((await submit(one, accountId, viewerId)).success).toBe(false);
  const imports = await Promise.all([submit(one), submit(one)]);
  expect(
    imports.filter((result) => result.success && result.data.imported === 1),
  ).toHaveLength(1);
  expect(
    imports.filter((result) => result.success && result.data.skipped === 1),
  ).toHaveLength(1);

  const conflict = csv(
    "bank:fresh,2026-11-26,12.3456,EUR",
    "bank:stable,2026-11-25,12.3457,EUR",
  );
  expect((await submit(conflict)).success).toBe(false);
  expect((await submit(csv("bank:currency,2026-11-25,4,USD"))).success).toBe(
    false,
  );
  expect((await submit(one, secondAccountId)).success).toBe(true);

  const list = await Bank.listOpen(
    viewerId,
    { companyId, accountId, page: 1 },
    logger,
    defaultLocale,
  );
  expect(list).toMatchObject({
    success: true,
    data: {
      selectedCompanyName: "Ledger Studio",
      selectedAccountName: "Main bank",
      lines: [{ transactionId: "bank:stable", amount: "12.3456" }],
      total: 1,
    },
  });
  const { rows } = await pg.query<{
    account_id: string;
    imported_by_user_id: string;
  }>(
    "SELECT account_id, imported_by_user_id FROM bank_statement_lines WHERE transaction_id = 'bank:stable'",
  );
  expect(rows).toHaveLength(2);
  expect(rows.every((row) => row.imported_by_user_id === accountantId)).toBe(
    true,
  );
  await expect(
    pg.query(
      `INSERT INTO bank_statement_lines (company_id, account_id, transaction_id, booked_date, amount, currency)
      VALUES ($1, $2, 'bank:stable', '2026-11-25', 5, 'EUR')`,
      [companyId, accountId],
    ),
  ).rejects.toThrow();
});

async function addJournalLeg(
  name: string,
  type: typeof LineType.DEBIT | typeof LineType.CREDIT,
  scope = companyId,
  ledgerAccount = accountId,
  currency = "EUR",
  status: string = JournalEntryStatus.POSTED,
  amount = "24.1234",
): Promise<string> {
  const entryId = crypto.randomUUID();
  const lineId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, date, description, status)
      VALUES ($1, $2, $3, '2026-11-24', 'Synthetic journal', $4)`,
    [entryId, scope, name, status],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, currency, type, amount)
      VALUES ($1, $2, $3, $4, $5, $6)`,
    [lineId, entryId, ledgerAccount, currency, type, amount],
  );
  return lineId;
}

it("matches only an equal signed bank leg and records confirmation without writing the ledger", async () => {
  const { BankReconciliationRepository: Bank } = await import("./repository");
  const imported = await Bank.importStatement(
    accountantId,
    {
      companyId,
      accountId,
      csv: csv(
        "in:1,2026-11-25,+24.1234,EUR",
        "in:2,2026-11-25,+24.1234,EUR",
        "out:1,2026-11-25,-24.1234,EUR",
      ),
    },
    logger,
    defaultLocale,
  );
  expect(imported.success).toBe(true);
  const { rows } = await pg.query<{ id: string; transaction_id: string }>(
    "SELECT id, transaction_id FROM bank_statement_lines WHERE transaction_id IN ('in:1','in:2','out:1') ORDER BY transaction_id",
  );
  const [first, second, outbound] = rows;
  expect(first?.id).toBeDefined();
  expect(second?.id).toBeDefined();
  expect(outbound?.id).toBeDefined();
  const inboundLeg = await addJournalLeg("JE-inbound", LineType.DEBIT);
  const outboundLeg = await addJournalLeg("JE-outbound", LineType.CREDIT);
  const wrongScope = await addJournalLeg(
    "JE-other-company",
    LineType.DEBIT,
    otherCompanyId,
  );
  const wrongAccount = await addJournalLeg(
    "JE-other-account",
    LineType.DEBIT,
    companyId,
    secondAccountId,
  );
  const wrongCurrency = await addJournalLeg(
    "JE-other-currency",
    LineType.DEBIT,
    companyId,
    accountId,
    "USD",
  );
  const draftLeg = await addJournalLeg(
    "JE-draft",
    LineType.DEBIT,
    companyId,
    accountId,
    "EUR",
    JournalEntryStatus.DRAFT,
  );
  const wrongPrecision = await addJournalLeg(
    "JE-other-amount",
    LineType.DEBIT,
    companyId,
    accountId,
    "EUR",
    JournalEntryStatus.POSTED,
    "24.1235",
  );
  const invalidDebit = await addJournalLeg(
    "JE-negative-posted",
    LineType.DEBIT,
    companyId,
    accountId,
    "EUR",
    JournalEntryStatus.POSTED,
    "-24.1234",
  );
  const before = await pg.query("SELECT * FROM journal_entries ORDER BY id");
  const beforeLines = await pg.query(
    "SELECT * FROM journal_entry_lines ORDER BY id",
  );

  const matches = await Bank.findCandidates(
    viewerId,
    { companyId },
    { lineId: first.id },
    logger,
    defaultLocale,
  );
  expect(matches).toMatchObject({
    success: true,
    data: { matches: [{ id: inboundLeg }], canMatch: false },
  });
  if (matches.success) {
    expect(matches.data.matches).toHaveLength(1);
  }

  const match = (
    lineId: string,
    journalLineId: string,
    confirm = true,
    user = accountantId,
  ) =>
    Bank.match(
      user,
      { companyId, journalLineId, confirm },
      { lineId },
      logger,
      defaultLocale,
    );
  for (const candidate of [
    outboundLeg,
    wrongScope,
    wrongAccount,
    wrongCurrency,
    draftLeg,
    wrongPrecision,
  ]) {
    expect((await match(first.id, candidate)).success).toBe(false);
  }
  expect((await match(first.id, inboundLeg, false)).success).toBe(false);
  expect((await match(first.id, inboundLeg, true, viewerId)).success).toBe(
    false,
  );

  const concurrent = await Promise.all([
    match(first.id, inboundLeg),
    match(second.id, inboundLeg),
  ]);
  expect(concurrent.filter((result) => result.success)).toHaveLength(1);
  const winner = concurrent[0]?.success ? first.id : second.id;
  const original = concurrent[0].success ? concurrent[0] : concurrent[1];
  expect(await match(winner, inboundLeg)).toEqual(original);
  expect((await match(outbound.id, invalidDebit)).success).toBe(false);
  expect((await match(outbound.id, outboundLeg)).success).toBe(true);

  const audit = await pg.query<{
    matched_by_user_id: string;
    matched_at: string;
  }>(
    "SELECT matched_by_user_id, matched_at FROM bank_statement_lines WHERE id IN ($1, $2)",
    [winner, outbound.id],
  );
  expect(audit.rows).toHaveLength(2);
  expect(
    audit.rows.every(
      (row) =>
        row.matched_by_user_id === accountantId && Boolean(row.matched_at),
    ),
  ).toBe(true);
  expect(await pg.query("SELECT * FROM journal_entries ORDER BY id")).toEqual(
    before,
  );
  expect(
    await pg.query("SELECT * FROM journal_entry_lines ORDER BY id"),
  ).toEqual(beforeLines);

  const loser = winner === first.id ? second.id : first.id;
  await expect(
    pg.query(
      "UPDATE bank_statement_lines SET matched_journal_line_id = $1 WHERE id = $2",
      [inboundLeg, loser],
    ),
  ).rejects.toThrow();
});

it("paginates company close evidence with both booking days included", async () => {
  const { BankReconciliationRepository: Bank } = await import("./repository");
  const archivedAccount = crypto.randomUUID();
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, subtype, is_active, is_postable)
    VALUES ($1, $2, '1220', 'Archived bank', $3, false, false)`,
    [archivedAccount, companyId, AccountSubtype.BANK],
  );
  const journalLegId = await addJournalLeg("JE-date-filter", LineType.DEBIT);
  await pg.query(
    `INSERT INTO bank_statement_lines (company_id, account_id, transaction_id, booked_date, amount, currency)
     SELECT $1::uuid, CASE WHEN n % 2 = 0 THEN $2::uuid ELSE $3::uuid END,
       'close-fixture-' || n, '2026-10-15', 1, 'EUR'
     FROM generate_series(1, 26) AS series(n)`,
    [companyId, accountId, secondAccountId],
  );
  await pg.query(
    `INSERT INTO bank_statement_lines
       (company_id, account_id, transaction_id, booked_date, amount, currency, matched_at, matched_journal_line_id)
     VALUES
       ($1, $2, 'close-first-day', '2026-10-01', 1, 'EUR', null, null),
       ($1, $3, 'close-last-day', '2026-10-31', 1, 'EUR', null, null),
       ($1, $4, 'close-archived', '2026-10-31', 1, 'EUR', null, null),
       ($1, $2, 'close-before', '2026-09-30', 1, 'EUR', null, null),
       ($1, $2, 'close-after', '2026-11-01', 1, 'EUR', null, null),
       ($1, $3, 'close-linked-only', '2026-10-01', 1, 'EUR', null, $5),
       ($1, $3, 'close-matched-at-only', '2026-10-31', 1, 'EUR', '2026-11-02', null),
       ($6, $7, 'close-foreign', '2026-10-15', 1, 'EUR', null, null)`,
    [
      companyId,
      accountId,
      secondAccountId,
      archivedAccount,
      journalLegId,
      otherCompanyId,
      foreignAccountId,
    ],
  );

  const request = {
    companyId,
    bookedFrom: "2026-10-01",
    bookedThrough: "2026-10-31",
    status: "open",
    page: 1,
  } satisfies BankListRequest;
  const list = (data: BankListRequest, actor = viewerId) =>
    Bank.listOpen(actor, data, logger, defaultLocale);
  expect(listDefinition.GET.requestSchema.safeParse(request).success).toBe(
    true,
  );
  expect(
    listDefinition.GET.requestSchema.safeParse({
      ...request,
      bookedFrom: "2026-10-32",
    }).success,
  ).toBe(false);

  const closeEvidence = await pg.query<{ id: string; total: number }>(
    `SELECT id, count(*) OVER ()::int AS total
     FROM bank_statement_lines
     WHERE company_id = $1 AND booked_date >= $2::date AND booked_date <= $3::date
       AND matched_journal_line_id IS NULL AND matched_at IS NULL
     ORDER BY booked_date, id
     LIMIT 12`,
    [companyId, request.bookedFrom, request.bookedThrough],
  );
  expect(closeEvidence.rows).toHaveLength(12);
  expect(closeEvidence.rows[0].total).toBe(29);

  const first = await list(request, accountantId);
  const second = await list({ ...request, page: 2 });
  expect(first).toMatchObject({
    success: true,
    data: {
      selectedCompanyId: companyId,
      selectedAccountId: null,
      bookingRange: { from: "2026-10-01", through: "2026-10-31" },
      canManage: false,
      total: closeEvidence.rows[0].total,
      currentPage: 1,
      pageCount: 2,
    },
  });
  expect(second).toMatchObject({
    success: true,
    data: { total: 29, currentPage: 2, pageCount: 2 },
  });
  if (!first.success || !second.success) {
    return;
  }
  expect(first.data.lines).toHaveLength(25);
  expect(second.data.lines).toHaveLength(4);
  expect(first.data.lines.slice(0, 12).map(({ id }) => id)).toEqual(
    closeEvidence.rows.map(({ id }) => id),
  );
  const evidence = [...first.data.lines, ...second.data.lines];
  expect(new Set(evidence.map(({ id }) => id)).size).toBe(29);
  expect(new Set(evidence.map(({ accountName }) => accountName))).toEqual(
    new Set(["Main bank", "Secondary bank", "Archived bank"]),
  );
  expect(evidence.every(({ isMatched }) => isMatched === false)).toBe(true);
  expect(evidence.map(({ transactionId }) => transactionId)).toEqual(
    expect.arrayContaining([
      "close-first-day",
      "close-last-day",
      "close-archived",
    ]),
  );
  expect(await list({ ...request, status: "matched" })).toMatchObject({
    success: true,
    data: {
      total: 2,
      lines: [
        { transactionId: "close-linked-only", isMatched: true },
        { transactionId: "close-matched-at-only", isMatched: true },
      ],
    },
  });
  expect(await list({ ...request, status: "all" })).toMatchObject({
    success: true,
    data: { total: 31 },
  });
  expect(
    await list({ companyId, bookedThrough: "2026-10-01", page: 1 }),
  ).toMatchObject({
    success: true,
    data: {
      total: 2,
      lines: [
        { transactionId: "close-before" },
        { transactionId: "close-first-day" },
      ],
    },
  });
  expect(await list({ ...request, bookedFrom: "2026-10-31" })).toMatchObject({
    success: true,
    data: { total: 2 },
  });
  expect(await list({ ...request, page: 100 })).toMatchObject({
    success: true,
    data: { total: 29, currentPage: 2 },
  });
  expect(await list({ ...request, companyId: otherCompanyId })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(await list({ ...request, accountId: foreignAccountId })).toMatchObject(
    {
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    },
  );
  expect(await list({ ...request, bookedFrom: "2026-11-01" })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await list({ ...request, companyId: undefined })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(await list({ companyId, page: 1 })).toMatchObject({
    success: true,
    data: { selectedAccountId: null, lines: [], total: 0 },
  });

  // Even an inconsistent legacy link must not expose another company's account.
  await pg.query(
    `INSERT INTO bank_statement_lines (company_id, account_id, transaction_id, booked_date, amount, currency)
     VALUES ($1, $2, 'close-invalid-account-link', '2026-10-31', 1, 'EUR')`,
    [companyId, foreignAccountId],
  );
  expect(await list(request)).toMatchObject({
    success: true,
    data: { total: 29 },
  });

  const statementId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO bank_statements (id, company_id, account_id, start_date, end_date, currency, opening_balance, closing_balance, source_format)
     VALUES ($1, $2, $3, '2026-11-29', '2026-11-29', 'EUR', 100, 101, 'mt940')`,
    [statementId, companyId, accountId],
  );
  await pg.query(
    `INSERT INTO bank_statement_lines (company_id, account_id, statement_id, transaction_id, booked_date, amount, currency)
     VALUES ($1, $2, $3, 'newer-verified', '2026-11-29', 1, 'EUR')`,
    [companyId, accountId, statementId],
  );
  // Other transactions still wait, so the newest statement does not hide them.
  expect(await list({ companyId, accountId, page: 1 })).toMatchObject({
    success: true,
    data: { total: 19, statementComparison: undefined },
  });
  expect(
    await list({ companyId, accountId, page: 1, statementId }),
  ).toMatchObject({
    success: true,
    data: {
      total: 1,
      lines: [{ transactionId: "newer-verified" }],
      statementComparison: { id: statementId },
    },
  });
  expect(await list({ ...request, accountId })).toMatchObject({
    success: true,
    data: { total: 14, statementComparison: undefined },
  });
  expect(await list({ ...request, statementId })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});

it("accepts only selected, current suggestions backed by a document reference", async () => {
  const { BankReconciliationRepository: Bank } = await import("./repository");
  const strong = await addJournalLeg(
    "DEMO-REFERENCE-BOOKING",
    LineType.DEBIT,
    companyId,
    secondAccountId,
    "EUR",
    JournalEntryStatus.POSTED,
    "197.9900",
  );
  const weak = await addJournalLeg(
    "DEMO-OTHER-BOOKING",
    LineType.DEBIT,
    companyId,
    secondAccountId,
    "EUR",
    JournalEntryStatus.POSTED,
    "216.9400",
  );
  await pg.query(
    `INSERT INTO bank_statement_lines (company_id, account_id, transaction_id, booked_date, amount, currency, description)
      VALUES ($1, $2, 'selected-strong', '2026-11-25', 197.99, 'EUR', 'DEMO-REFERENCE-BOOKING'),
             ($1, $2, 'selected-weak', '2026-11-25', 216.94, 'EUR', 'Unreferenced bank credit')`,
    [companyId, secondAccountId],
  );
  const list = await Bank.listOpen(
    accountantId,
    { companyId, accountId: secondAccountId, statementId: "all", page: 1 },
    logger,
    defaultLocale,
  );
  expect(list.success).toBe(true);
  if (!list.success) {
    return;
  }
  const exact = list.data.lines.find(
    (line) => line.transactionId === "selected-strong",
  )?.suggestion;
  const review = list.data.lines.find(
    (line) => line.transactionId === "selected-weak",
  )?.suggestion;
  expect(exact).toMatchObject({
    targetId: strong,
    canAccept: true,
    basis: "reference",
  });
  expect(review).toMatchObject({
    targetId: weak,
    canAccept: false,
    basis: "amount_date",
  });
  if (!exact || !review) {
    return;
  }
  const scope = { companyId, accountId: secondAccountId, dryRun: false };
  const skipped = await Bank.autoMatchAccount(
    accountantId,
    { ...scope, selected: [review, { ...exact, targetId: weak }] },
    logger,
    defaultLocale,
  );
  expect(skipped).toMatchObject({ success: true, data: { matchedCount: 0 } });

  const before = await pg.query(
    "SELECT * FROM journal_entry_lines ORDER BY id",
  );
  const applied = await Bank.autoMatchAccount(
    accountantId,
    { ...scope, selected: [exact] },
    logger,
    defaultLocale,
  );
  expect(applied).toMatchObject({
    success: true,
    data: {
      matchedCount: 1,
      items: [{ lineId: exact.lineId, targetId: strong, applied: true }],
    },
  });
  const result = await pg.query(
    "SELECT transaction_id, matched_journal_line_id FROM bank_statement_lines WHERE id IN ($1, $2) ORDER BY transaction_id",
    [exact.lineId, review.lineId],
  );
  expect(result.rows).toEqual([
    { transaction_id: "selected-strong", matched_journal_line_id: strong },
    { transaction_id: "selected-weak", matched_journal_line_id: null },
  ]);
  expect(
    await pg.query("SELECT * FROM journal_entry_lines ORDER BY id"),
  ).toEqual(before);
});
