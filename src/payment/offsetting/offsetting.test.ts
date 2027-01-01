/**
 * Unit & Isolated PGlite DB Integration Tests for Mutual AR/AP Offsetting
 *
 * Covers:
 * - Pure validation invariants (unbalanced, mixed currency, zero/negative,
 *   over-allocation, duplicate docs, counterparty matching, draft notice)
 * - Full isolated PGlite DB lifecycle:
 *   1. Eligible bilateral counterparty discovery (`list`)
 *   2. Draft creation (`OFF-YYYY-NNNN`) + atomic GL posting (`POST`)
 *   3. Exact Trial Balance neutrality (Assets -total, Liabilities -total,
 *      Debits === Credits, zero clearing residue) + reduced AR/AP open balances
 *      verified via canonical `getInvoiceOpenBalanceParts` and `loadLiveBills`
 *   4. Idempotent `POST` replay (no double GL posting)
 *   5. Rejection of over-allocation, mixed currency, and closed periods
 *   6. Atomic `REVERSE` restoring GL and AR/AP open balances & statuses
 *   7. N:1 multi-document offsetting
 *   8. Cross-company tenant isolation & RBAC enforcement
 */

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { OFFSET_CLEARING_ACCOUNT } from "@/chart-of-accounts/account/technical-accounts";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { mutualOffsetAllocations, mutualOffsets } from "./db";
import {
  buildDraftNettingNotice,
  formatCentsDecimal,
  matchEligibleCounterparties,
  validateOffsetAllocations,
} from "./shared/model";
import { scopedTranslation } from "./i18n";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import {
  insertPayingRun,
  setRunStatus,
} from "@/payment/bill/payment-batch/tests/paying-run";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let MutualOffsetListRepository: (typeof import("./list/repository"))["MutualOffsetListRepository"];
let MutualOffsetRecordRepository: (typeof import("./[offsetId]/repository"))["MutualOffsetRecordRepository"];
let MutualOffsetCreateRepository: (typeof import("./create/repository"))["MutualOffsetCreateRepository"];
let MutualOffsetPostRepository: (typeof import("./[offsetId]/post/repository"))["MutualOffsetPostRepository"];
let loadLiveBills: (typeof import("./shared/ledger"))["loadLiveBills"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();
const outsiderId = crypto.randomUUID();

const arAccountA = crypto.randomUUID();
const apAccountA = crypto.randomUUID();
const revenueAccountA = crypto.randomUUID();
const expenseAccountA = crypto.randomUUID();
const arAccountB = crypto.randomUUID();
const apAccountB = crypto.randomUUID();

const openPeriodA = crypto.randomUUID();
const closedPeriodA = crypto.randomUUID();
const openPeriodB = crypto.randomUUID();

const invoiceA1 = crypto.randomUUID();
const billA1 = crypto.randomUUID();
const usdBillA = crypto.randomUUID();
const invoiceA2 = crypto.randomUUID();
const invoiceA3 = crypto.randomUUID();
const billA2 = crypto.randomUUID();
const invoiceB1 = crypto.randomUUID();
const billB1 = crypto.randomUUID();

async function queryTrialBalanceByAccount(companyId: string): Promise<{
  totalDebitsCents: number;
  totalCreditsCents: number;
  byAccountId: Map<
    string,
    { code: string; type: string; debitsCents: number; creditsCents: number }
  >;
}> {
  const rows = await testDb
    .select({
      accountId: accountNodes.id,
      code: accountNodes.code,
      type: accountNodes.type,
      lineType: journalEntryLines.type,
      amount: journalEntryLines.amount,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        inArray(journalEntries.status, [
          JournalEntryStatus.POSTED,
          JournalEntryStatus.REVERSED,
        ]),
      ),
    );

  let totalDebitsCents = 0;
  let totalCreditsCents = 0;
  const byAccountId = new Map<
    string,
    { code: string; type: string; debitsCents: number; creditsCents: number }
  >();

  for (const row of rows) {
    const cents = Math.round(Number(row.amount) * 100);
    const current = byAccountId.get(row.accountId) ?? {
      code: row.code,
      type: row.type,
      debitsCents: 0,
      creditsCents: 0,
    };
    if (row.lineType === LineType.DEBIT) {
      current.debitsCents += cents;
      totalDebitsCents += cents;
    } else {
      current.creditsCents += cents;
      totalCreditsCents += cents;
    }
    byAccountId.set(row.accountId, current);
  }

  return { totalDebitsCents, totalCreditsCents, byAccountId };
}

async function queryInvoiceOpenCents(
  companyId: string,
  invoiceId: string,
  currency: string,
): Promise<number> {
  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(testDb, companyId, currency);
  const [row] = await testDb
    .select({ openAmount })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(eq(paymentInvoices.id, invoiceId));
  return Math.round(Number(row?.openAmount ?? 0) * 100);
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY,
      email text NOT NULL DEFAULT 'test@example.com',
      private_name text,
      public_name text
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      currency text DEFAULT 'EUR',
      country text DEFAULT 'SK',
      is_active boolean NOT NULL DEFAULT true,
      owner_user_id uuid NOT NULL
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      template_node_id uuid,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL,
      subtype text NOT NULL,
      parent_id uuid,
      is_postable boolean NOT NULL DEFAULT true,
      is_active boolean NOT NULL DEFAULT true,
      is_system boolean NOT NULL DEFAULT false,
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (company_id, code)
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE IF NOT EXISTS exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      base_currency text NOT NULL,
      quote_currency text NOT NULL,
      rate numeric(16, 8) NOT NULL,
      rate_date date NOT NULL,
      source text NOT NULL DEFAULT 'ECB',
      created_by_user_id uuid,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id) ON DELETE RESTRICT,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT 'DRAFT',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT 'MANUAL',
      source_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
      account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE RESTRICT,
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS bank_statement_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      matched_journal_line_id uuid
    );
    CREATE TABLE IF NOT EXISTS bank_statement_line_splits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      journal_line_id uuid
    );
    CREATE TABLE IF NOT EXISTS payment_invoices (
      id uuid PRIMARY KEY,
      user_id uuid,
      company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
      provider_invoice_id text NOT NULL,
      invoice_number text,
      invoice_sequence_number integer,
      amount numeric(10, 2) NOT NULL,
      currency text NOT NULL,
      status text NOT NULL DEFAULT 'DRAFT',
      invoice_url text,
      invoice_pdf text,
      due_date timestamp,
      paid_at timestamp,
      callback_token text,
      notes text,
      journal_entry_id uuid,
      metadata jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE IF NOT EXISTS payment_bills (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      supplier_name text NOT NULL,
      supplier_vat_number text,
      bill_number text,
      bill_date timestamp NOT NULL DEFAULT now(),
      due_date timestamp,
      currency text NOT NULL DEFAULT 'EUR',
      status text NOT NULL DEFAULT 'DRAFT',
      subtotal numeric(12, 4) NOT NULL DEFAULT 0,
      tax_amount numeric(12, 4) NOT NULL DEFAULT 0,
      total numeric(12, 4) NOT NULL DEFAULT 0,
      notes text,
      journal_entry_id uuid,
      paid_at timestamp,
      metadata jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE IF NOT EXISTS mutual_offsets (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      offset_number text NOT NULL,
      counterparty_name text NOT NULL,
      counterparty_tax_id text,
      currency text NOT NULL,
      offset_date date NOT NULL,
      total_offset_cents integer NOT NULL CHECK (total_offset_cents > 0),
      status text NOT NULL DEFAULT 'DRAFT',
      ar_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE RESTRICT,
      ap_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE RESTRICT,
      written_notice_reference text,
      notes text,
      journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE RESTRICT,
      reversal_journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE RESTRICT,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      posted_by_user_id uuid REFERENCES users(id) ON DELETE RESTRICT,
      posted_at timestamp,
      reversed_at timestamp,
      idempotency_key text,
      post_idempotency_key text,
      reversal_idempotency_key text,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      CHECK (currency ~ '^[A-Z]{3}$')
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_mutual_offsets_company_number
      ON mutual_offsets (company_id, offset_number);
    CREATE UNIQUE INDEX IF NOT EXISTS uq_mutual_offsets_company_idempotency
      ON mutual_offsets (company_id, idempotency_key)
      WHERE idempotency_key IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS uq_mutual_offsets_company_post_idempotency
      ON mutual_offsets (company_id, post_idempotency_key)
      WHERE post_idempotency_key IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS uq_mutual_offsets_company_reversal_idempotency
      ON mutual_offsets (company_id, reversal_idempotency_key)
      WHERE reversal_idempotency_key IS NOT NULL;

    CREATE TABLE IF NOT EXISTS mutual_offset_allocations (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      offset_id uuid NOT NULL REFERENCES mutual_offsets(id) ON DELETE CASCADE,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      side text NOT NULL,
      invoice_id uuid REFERENCES payment_invoices(id) ON DELETE RESTRICT,
      bill_id uuid REFERENCES payment_bills(id) ON DELETE RESTRICT,
      document_number text NOT NULL,
      allocated_cents integer NOT NULL CHECK (allocated_cents > 0),
      open_before_cents integer NOT NULL CHECK (open_before_cents >= 0),
      settlement_journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE RESTRICT,
      created_at timestamp NOT NULL DEFAULT now(),
      CHECK (
        (side = 'RECEIVABLE' AND invoice_id IS NOT NULL AND bill_id IS NULL) OR
        (side = 'PAYABLE' AND bill_id IS NOT NULL AND invoice_id IS NULL)
      )
    );
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);

  // Seed users, companies, memberships
  await pg.query(
    `INSERT INTO users (id, email, public_name) VALUES
      ($1, 'acct-a@example.com', 'Accountant A'),
      ($2, 'viewer-a@example.com', 'Viewer A'),
      ($3, 'acct-b@example.com', 'Accountant B'),
      ($4, 'outsider@example.com', 'Outsider')`,
    [accountantA, viewerA, accountantB, outsiderId],
  );

  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active, owner_user_id) VALUES
      ($1, 'Danube Trading s.r.o.', 'EUR', 'SK', true, $3),
      ($2, 'Foreign Corp GmbH', 'EUR', 'DE', true, $4)`,
    [companyA, companyB, accountantA, accountantB],
  );

  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $5, true),
      ($1, $3, $6, true),
      ($4, $7, $5, true)`,
    [
      companyA,
      accountantA,
      viewerA,
      companyB,
      CompanyMemberRole.ACCOUNTANT,
      CompanyMemberRole.VIEWER,
      accountantB,
    ],
  );

  // Seed chart of accounts
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable) VALUES
      ($1, $5, '311', 'Accounts Receivable', $7, $9, true, true),
      ($2, $5, '321', 'Accounts Payable', $8, $10, true, true),
      ($3, $5, '602', 'Service Revenue', $11, $13, true, true),
      ($4, $5, '518', 'Operating Expense', $12, $14, true, true),
      ($15, $6, '1200', 'Foreign AR', $7, $9, true, true),
      ($16, $6, '1600', 'Foreign AP', $8, $10, true, true)`,
    [
      arAccountA,
      apAccountA,
      revenueAccountA,
      expenseAccountA,
      companyA,
      companyB,
      AccountType.ASSET,
      AccountType.LIABILITY,
      AccountSubtype.ACCOUNTS_RECEIVABLE,
      AccountSubtype.ACCOUNTS_PAYABLE,
      AccountType.REVENUE,
      AccountType.EXPENSE,
      AccountSubtype.REVENUE_SERVICE,
      AccountSubtype.OPEX,
      arAccountB,
      apAccountB,
    ],
  );

  // Seed accounting periods: Jan 2026 OPEN, Dec 2025 CLOSED
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $4, 'January 2026', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $6),
      ($2, $4, 'December 2025', '2025-12-01T00:00:00.000Z', '2025-12-31T23:59:59.000Z', $7),
      ($3, $5, 'January 2026 B', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $6)`,
    [
      openPeriodA,
      closedPeriodA,
      openPeriodB,
      companyA,
      companyB,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  // Seed initial AR invoice issuance GL (Dr AR 1,000 / Cr Revenue 1,000) & AP bill approval GL (Dr Expense 600 / Cr AP 600)
  const invJeId = crypto.randomUUID();
  const billJeId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, period_id, entry_number, date, description, status, source_type, source_id, posted_at, posted_by_user_id) VALUES
      ($1, $3, $4, 'JE-2026-0001', '2026-01-05T00:00:00.000Z', 'AR invoice INV-2026-001', $8, $9, $5, now(), $7),
      ($2, $3, $4, 'JE-2026-0002', '2026-01-06T00:00:00.000Z', 'AP bill BILL-2026-001', $8, $10, $6, now(), $7)`,
    [
      invJeId,
      billJeId,
      companyA,
      openPeriodA,
      invoiceA1,
      billA1,
      accountantA,
      JournalEntryStatus.POSTED,
      JournalSourceType.AR_INVOICE,
      JournalSourceType.AP_BILL,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency, functional_amount, functional_currency, exchange_rate, sort_order) VALUES
      ($1, $3, $7, 1000, 'EUR', 1000, 'EUR', 1, 0),
      ($1, $5, $8, 1000, 'EUR', 1000, 'EUR', 1, 1),
      ($2, $6, $7, 600, 'EUR', 600, 'EUR', 1, 0),
      ($2, $4, $8, 600, 'EUR', 600, 'EUR', 1, 1)`,
    [
      invJeId,
      billJeId,
      arAccountA,
      apAccountA,
      revenueAccountA,
      expenseAccountA,
      LineType.DEBIT,
      LineType.CREDIT,
    ],
  );

  // Seed open AR invoice (1,000.00 EUR) & open approved AP bill (600.00 EUR) for "Vltava Partner s.r.o." (SK2020111222)
  await pg.query(
    `INSERT INTO payment_invoices (id, user_id, company_id, provider_invoice_id, invoice_number, invoice_sequence_number, amount, currency, status, due_date, journal_entry_id, metadata) VALUES
      ($1, $4, $5, 'AR-A-001', 'INV-2026-001', 1, '1000.00', 'EUR', $6, '2026-01-31T00:00:00.000Z', $7, $8::jsonb),
      ($2, $4, $5, 'AR-A-002', 'INV-2026-002', 2, '300.00', 'EUR', $6, '2026-01-31T00:00:00.000Z', null, $9::jsonb),
      ($3, $4, $5, 'AR-A-003', 'INV-2026-003', 3, '200.00', 'EUR', $6, '2026-01-31T00:00:00.000Z', null, $9::jsonb),
      ($10, $11, $12, 'AR-B-001', 'INV-B-001', 1, '500.00', 'EUR', $6, '2026-01-31T00:00:00.000Z', null, $8::jsonb)`,
    [
      invoiceA1,
      invoiceA2,
      invoiceA3,
      accountantA,
      companyA,
      InvoiceStatus.OPEN,
      invJeId,
      JSON.stringify({
        customerName: "Vltava Partner s.r.o.",
        customerVatNumber: "SK2020111222",
      }),
      JSON.stringify({
        customerName: "MultiDoc Partner a.s.",
        customerVatNumber: "SK2020999888",
      }),
      invoiceB1,
      accountantB,
      companyB,
    ],
  );

  await pg.query(
    `INSERT INTO payment_bills (id, company_id, supplier_name, supplier_vat_number, bill_number, bill_date, due_date, currency, status, subtotal, tax_amount, total, journal_entry_id) VALUES
      ($1, $5, 'Vltava Partner s.r.o.', 'SK2020111222', 'BILL-2026-001', '2026-01-06T00:00:00.000Z', '2026-01-31T00:00:00.000Z', 'EUR', $7, 600, 0, 600, $8),
      ($2, $5, 'Vltava Partner s.r.o.', 'SK2020111222', 'BILL-2026-USD', '2026-01-06T00:00:00.000Z', '2026-01-31T00:00:00.000Z', 'USD', $7, 600, 0, 600, null),
      ($3, $5, 'MultiDoc Partner a.s.', 'SK2020999888', 'BILL-2026-002', '2026-01-07T00:00:00.000Z', '2026-01-31T00:00:00.000Z', 'EUR', $7, 450, 0, 450, null),
      ($4, $6, 'Vltava Partner s.r.o.', 'SK2020111222', 'BILL-B-001', '2026-01-06T00:00:00.000Z', '2026-01-31T00:00:00.000Z', 'EUR', $7, 500, 0, 500, null)`,
    [
      billA1,
      usdBillA,
      billA2,
      billB1,
      companyA,
      companyB,
      BillStatus.APPROVED,
      billJeId,
    ],
  );

  ({ MutualOffsetListRepository } = await import("./list/repository"));
  ({ MutualOffsetRecordRepository } = await import("./[offsetId]/repository"));
  ({ MutualOffsetCreateRepository } = await import("./create/repository"));
  ({ MutualOffsetPostRepository } = await import("./[offsetId]/post/repository"));
  ({ loadLiveBills } = await import("./shared/ledger"));
});

afterAll(async () => {
  await pg.close();
});

const { t } = scopedTranslation.scopedT(defaultLocale);

describe("Mutual AR/AP Offsetting — Pure Domain Validation & Netting Notice", () => {
  it("validates balanced single-currency allocations and rejects unbalanced, mixed currency, zero/negative, duplicate, and over-allocated inputs", () => {
    const valid = validateOffsetAllocations({
      currency: "EUR",
      receivables: [
        {
          documentId: "inv-1",
          documentNumber: "INV-1",
          currency: "EUR",
          allocatedCents: 60_000,
          liveOpenCents: 100_000,
        },
      ],
      payables: [
        {
          documentId: "bill-1",
          documentNumber: "BILL-1",
          currency: "EUR",
          allocatedCents: 60_000,
          liveOpenCents: 60_000,
        },
      ],
    });
    expect(valid).toEqual({
      ok: true,
      currency: "EUR",
      totalOffsetCents: 60_000,
      receivableTotalCents: 60_000,
      payableTotalCents: 60_000,
    });

    // Unbalanced
    expect(
      validateOffsetAllocations({
        currency: "EUR",
        receivables: [
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 50_000,
            liveOpenCents: 100_000,
          },
        ],
        payables: [
          {
            documentId: "bill-1",
            documentNumber: "BILL-1",
            currency: "EUR",
            allocatedCents: 60_000,
            liveOpenCents: 60_000,
          },
        ],
      }),
    ).toEqual({ ok: false, code: "UNBALANCED" });

    // Mixed currency
    expect(
      validateOffsetAllocations({
        currency: "EUR",
        receivables: [
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 60_000,
            liveOpenCents: 100_000,
          },
        ],
        payables: [
          {
            documentId: "bill-usd",
            documentNumber: "BILL-USD",
            currency: "USD",
            allocatedCents: 60_000,
            liveOpenCents: 60_000,
          },
        ],
      }),
    ).toEqual({
      ok: false,
      code: "MIXED_CURRENCY",
      documentNumber: "BILL-USD",
    });

    // Zero / negative amount
    expect(
      validateOffsetAllocations({
        currency: "EUR",
        receivables: [
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 0,
            liveOpenCents: 100_000,
          },
        ],
        payables: [
          {
            documentId: "bill-1",
            documentNumber: "BILL-1",
            currency: "EUR",
            allocatedCents: 0,
            liveOpenCents: 60_000,
          },
        ],
      }),
    ).toEqual({ ok: false, code: "INVALID_AMOUNT", documentNumber: "INV-1" });

    // Over-allocation
    expect(
      validateOffsetAllocations({
        currency: "EUR",
        receivables: [
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 70_000,
            liveOpenCents: 100_000,
          },
        ],
        payables: [
          {
            documentId: "bill-1",
            documentNumber: "BILL-1",
            currency: "EUR",
            allocatedCents: 70_000,
            liveOpenCents: 60_000,
          },
        ],
      }),
    ).toEqual({
      ok: false,
      code: "OVER_ALLOCATION",
      documentNumber: "BILL-1",
    });

    // Duplicate document
    expect(
      validateOffsetAllocations({
        currency: "EUR",
        receivables: [
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 30_000,
            liveOpenCents: 100_000,
          },
          {
            documentId: "inv-1",
            documentNumber: "INV-1",
            currency: "EUR",
            allocatedCents: 30_000,
            liveOpenCents: 100_000,
          },
        ],
        payables: [
          {
            documentId: "bill-1",
            documentNumber: "BILL-1",
            currency: "EUR",
            allocatedCents: 60_000,
            liveOpenCents: 60_000,
          },
        ],
      }),
    ).toEqual({
      ok: false,
      code: "DUPLICATE_DOCUMENT",
      documentNumber: "INV-1",
    });
  });

  it("matches eligible bilateral counterparties strictly within the same currency and formats deterministic draft netting notices", () => {
    const eligible = matchEligibleCounterparties(
      [
        {
          id: "inv-eur",
          documentNumber: "INV-100",
          counterpartyName: "Danube Partner s.r.o.",
          counterpartyTaxId: null,
          currency: "EUR",
          totalCents: 100_000,
          openCents: 100_000,
          dueDate: "2026-01-31",
        },
        {
          id: "inv-usd",
          documentNumber: "INV-USD",
          counterpartyName: "Only USD Customer",
          counterpartyTaxId: "US999",
          currency: "USD",
          totalCents: 50_000,
          openCents: 50_000,
          dueDate: "2026-01-31",
        },
      ],
      [
        {
          id: "bill-eur",
          documentNumber: "BILL-200",
          counterpartyName: "Danube Partner s.r.o.",
          counterpartyTaxId: "SK2020123456",
          currency: "EUR",
          totalCents: 60_000,
          openCents: 60_000,
          dueDate: "2026-01-31",
        },
        {
          id: "bill-eur-other",
          documentNumber: "BILL-300",
          counterpartyName: "Only USD Customer",
          counterpartyTaxId: "US999",
          currency: "EUR",
          totalCents: 40_000,
          openCents: 40_000,
          dueDate: "2026-01-31",
        },
      ],
    );

    expect(eligible).toHaveLength(1);
    expect(eligible[0]?.counterpartyName).toBe("Danube Partner s.r.o.");
    expect(eligible[0]?.counterpartyTaxId).toBe("SK2020123456");
    expect(eligible[0]?.maxOffsettableCents).toBe(60_000);

    const notice = buildDraftNettingNotice(
      {
      offsetNumber: "OFF-2026-0001",
      offsetDate: "2026-01-15",
      companyName: "Danube Trading s.r.o.",
      counterpartyName: "Danube Partner s.r.o.",
      counterpartyTaxId: "SK2020123456",
      currency: "EUR",
      totalOffsetCents: 60_000,
      writtenNoticeReference: "NET-2026-01",
      allocations: [
        {
          side: "RECEIVABLE",
          documentNumber: "INV-100",
          openBeforeCents: 100_000,
          allocatedCents: 60_000,
        },
        {
          side: "PAYABLE",
          documentNumber: "BILL-200",
          openBeforeCents: 60_000,
          allocatedCents: 60_000,
        },
      ],
    },
      t,
      defaultLocale,
    );

    expect(formatCentsDecimal(60_000)).toBe("600.00");
    expect(notice.disclaimer).toBe(t("disclaimer"));
    expect(notice.markdownText).toContain("OFF-2026-0001");
    expect(notice.markdownText).toContain("INV-100");
    expect(notice.markdownText).toContain("BILL-200");
    expect(notice.markdownText).toContain(
      formatMoney("600.00", "EUR", defaultLocale),
    );
    expect(notice.markdownText).toContain(t("disclaimer"));
  });
});

describe("Mutual AR/AP Offsetting — Isolated PGlite DB Integration", () => {
  let postedOffsetId = "";

  it("1. surfaces eligible bilateral counterparty (1,000 EUR AR vs 600 EUR AP) via list", async () => {
    const res = await MutualOffsetListRepository.listOffsets(
      accountantA,
      { companyId: companyA, page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }

    const vltava = res.data.eligibleCounterparties.find(
      (c) => c.counterpartyName === "Vltava Partner s.r.o.",
    );
    expect(vltava).toBeDefined();
    expect(vltava?.currency).toBe("EUR");
    expect(vltava?.totalReceivableOpenCents).toBe(100_000);
    expect(vltava?.totalPayableOpenCents).toBe(60_000);
    expect(vltava?.maxOffsettableCents).toBe(60_000);
    // USD bill must NOT mix into the EUR candidate
    expect(vltava?.payables.map((p) => p.billId)).toEqual([billA1]);
  });

  it("2. creates a 600.00 EUR draft, posts atomically to GL, verifies Trial Balance neutrality & zero clearing residue, and updates AR (400.00) & AP (0.00) open balances", async () => {
    const tbBefore = await queryTrialBalanceByAccount(companyA);
    expect(tbBefore.totalDebitsCents).toBe(tbBefore.totalCreditsCents);

    const createRes = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "Vltava Partner s.r.o.",
        counterpartyTaxId: "SK2020111222",
        currency: "EUR",
        offsetDate: "2026-01-15",
        writtenNoticeReference: "ZAPOCET-2026-01",
        notes: "Bilateral netting test",
        idempotencyKey: "create-vltava-001",
        receivableAllocations: [
          { invoiceId: invoiceA1, allocatedCents: 60_000 },
        ],
        payableAllocations: [{ billId: billA1, allocatedCents: 60_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(createRes.success).toBe(true);
    if (!createRes.success) {
      return;
    }

    expect(createRes.data.offsetNumber).toBe("OFF-2026-0001");
    expect(createRes.data.status).toBe("DRAFT");
    expect(createRes.data.totalOffsetCents).toBe(60_000);
    expect(createRes.data.noticeDisclaimer).toBe(t("disclaimer"));
    expect(createRes.data.noticeMarkdown).toContain("INV-2026-001");
    expect(createRes.data.noticeMarkdown).toContain("BILL-2026-001");
    postedOffsetId = createRes.data.id;

    // What the bank is already told to pay is not netted as well.
    const runId = await insertPayingRun(
      pg,
      { companyId: companyA, billId: billA1, amount: 600 },
      "EXPORTED",
      "PAY-OFFSET",
    );
    expect(
      await MutualOffsetPostRepository.postOrReverseOffset(
        accountantA,
        { offsetId: postedOffsetId },
        { action: "POST", idempotencyKey: "post-vltava-in-run" },
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      message: expect.stringContaining("PAY-OFFSET"),
    });
    await setRunStatus(pg, runId, "CANCELLED");

    // Post the draft atomically
    const postRes = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: postedOffsetId },
      { action: "POST", idempotencyKey: "post-vltava-001" },
      logger,
      defaultLocale,
    );
    expect(postRes.success).toBe(true);
    if (!postRes.success) {
      return;
    }

    expect(postRes.data.status).toBe("POSTED");
    expect(postRes.data.idempotentReplay).toBe(false);
    expect(postRes.data.journalEntryId).toBeTruthy();
    expect(postRes.data.settlementJournalEntryIds).toHaveLength(2);

    // Verify Trial Balance neutrality & exact GL deltas:
    // AR Control: Cr +600.00 (net Asset drops from 1000.00 -> 400.00)
    // AP Control: Dr +600.00 (net Liability drops from 600.00 -> 0.00)
    // OFFSET-CLR: Dr 600.00 / Cr 600.00 -> exact 0.00 balance!
    const tbAfter = await queryTrialBalanceByAccount(companyA);
    expect(tbAfter.totalDebitsCents).toBe(tbAfter.totalCreditsCents);

    const arAfter = tbAfter.byAccountId.get(arAccountA);
    const apAfter = tbAfter.byAccountId.get(apAccountA);
    expect(arAfter).toBeDefined();
    expect(apAfter).toBeDefined();
    expect((arAfter?.debitsCents ?? 0) - (arAfter?.creditsCents ?? 0)).toBe(
      40_000,
    );
    expect((apAfter?.creditsCents ?? 0) - (apAfter?.debitsCents ?? 0)).toBe(0);

    const clearingAccount = [...tbAfter.byAccountId.values()].find(
      (acc) => acc.code === OFFSET_CLEARING_ACCOUNT.code,
    );
    expect(clearingAccount).toBeDefined();
    expect(clearingAccount?.debitsCents).toBe(60_000);
    expect(clearingAccount?.creditsCents).toBe(60_000);
    expect(
      (clearingAccount?.debitsCents ?? 0) -
        (clearingAccount?.creditsCents ?? 0),
    ).toBe(0);

    // Verify canonical AR open balance dropped from 1,000.00 -> 400.00 EUR
    const invoiceOpen = await queryInvoiceOpenCents(companyA, invoiceA1, "EUR");
    expect(invoiceOpen).toBe(40_000);
    const [invRow] = await testDb
      .select({
        status: paymentInvoices.status,
        paidAt: paymentInvoices.paidAt,
      })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceA1));
    expect(invRow?.status).toBe(InvoiceStatus.OPEN);
    expect(invRow?.paidAt).toBeNull();

    // Verify AP bill open balance dropped from 600.00 -> 0.00 EUR and status = PAID
    const billsAfter = await loadLiveBills(testDb, companyA, {
      billIds: [billA1],
    });
    expect(billsAfter[0]?.openCents).toBe(0);
    const [billRow] = await testDb
      .select({ status: paymentBills.status, paidAt: paymentBills.paidAt })
      .from(paymentBills)
      .where(eq(paymentBills.id, billA1));
    expect(billRow?.status).toBe(BillStatus.PAID);
    expect(billRow?.paidAt).not.toBeNull();
  });

  it("3. replays POST idempotently with same idempotencyKey without double GL posting", async () => {
    const entriesBefore = await testDb
      .select({ id: journalEntries.id })
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyA));

    const replayRes = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: postedOffsetId },
      { action: "POST", idempotencyKey: "post-vltava-001" },
      logger,
      defaultLocale,
    );
    expect(replayRes.success).toBe(true);
    if (!replayRes.success) {
      return;
    }
    expect(replayRes.data.idempotentReplay).toBe(true);
    expect(replayRes.data.status).toBe("POSTED");

    const entriesAfter = await testDb
      .select({ id: journalEntries.id })
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyA));
    expect(entriesAfter.length).toBe(entriesBefore.length);

    // Different idempotencyKey on already-posted offset must fail with CONFLICT
    const conflictRes = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: postedOffsetId },
      { action: "POST", idempotencyKey: "post-vltava-different" },
      logger,
      defaultLocale,
    );
    expect(conflictRes.success).toBe(false);
    if (!conflictRes.success) {
      expect(conflictRes.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("4. rejects over-allocation (> remaining 400.00 open balance), mixed currency, and closed accounting period", async () => {
    // Over-allocation on invoiceA1 (only 400.00 remains open!)
    const overRes = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "MultiDoc Partner a.s.",
        currency: "EUR",
        offsetDate: "2026-01-16",
        receivableAllocations: [
          { invoiceId: invoiceA1, allocatedCents: 45_000 },
        ],
        payableAllocations: [{ billId: billA2, allocatedCents: 45_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(overRes.success).toBe(false);
    if (!overRes.success) {
      expect(overRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Mixed currency (EUR invoice + USD bill)
    const mixedRes = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "Vltava Partner s.r.o.",
        currency: "EUR",
        offsetDate: "2026-01-16",
        receivableAllocations: [
          { invoiceId: invoiceA1, allocatedCents: 10_000 },
        ],
        payableAllocations: [{ billId: usdBillA, allocatedCents: 10_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(mixedRes.success).toBe(false);
    if (!mixedRes.success) {
      expect(mixedRes.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Closed accounting period (December 2025)
    const closedDraft = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "MultiDoc Partner a.s.",
        currency: "EUR",
        offsetDate: "2025-12-15",
        receivableAllocations: [
          { invoiceId: invoiceA2, allocatedCents: 10_000 },
        ],
        payableAllocations: [{ billId: billA2, allocatedCents: 10_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(closedDraft.success).toBe(true);
    if (!closedDraft.success) {
      return;
    }

    const closedPost = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: closedDraft.data.id },
      { action: "POST" },
      logger,
      defaultLocale,
    );
    expect(closedPost.success).toBe(false);
    if (!closedPost.success) {
      expect(closedPost.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("5. atomically reverses the posted offset, posts balanced reversing GL entries, and restores AR (1,000.00) & AP (600.00) open balances", async () => {
    const revRes = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: postedOffsetId },
      {
        action: "REVERSE",
        idempotencyKey: "rev-vltava-001",
        reversalDate: "2026-01-20",
        reversalReason: "Counterparty disputed partial allocation",
      },
      logger,
      defaultLocale,
    );
    expect(revRes.success).toBe(true);
    if (!revRes.success) {
      return;
    }

    expect(revRes.data.status).toBe("REVERSED");
    expect(revRes.data.reversalJournalEntryId).toBeTruthy();
    expect(revRes.data.reversalJournalEntryIds).toHaveLength(2);
    expect(revRes.data.reversedAt).not.toBeNull();

    // Trial Balance returns to exact initial balances (AR 1,000 / AP 600 / CLR 0)
    const tbRestored = await queryTrialBalanceByAccount(companyA);
    expect(tbRestored.totalDebitsCents).toBe(tbRestored.totalCreditsCents);

    const arRestored = tbRestored.byAccountId.get(arAccountA);
    const apRestored = tbRestored.byAccountId.get(apAccountA);
    expect(
      (arRestored?.debitsCents ?? 0) - (arRestored?.creditsCents ?? 0),
    ).toBe(100_000);
    expect(
      (apRestored?.creditsCents ?? 0) - (apRestored?.debitsCents ?? 0),
    ).toBe(60_000);

    const clearingRestored = [...tbRestored.byAccountId.values()].find(
      (acc) => acc.code === OFFSET_CLEARING_ACCOUNT.code,
    );
    expect(
      (clearingRestored?.debitsCents ?? 0) -
        (clearingRestored?.creditsCents ?? 0),
    ).toBe(0);

    // Open balances restored to 1,000.00 EUR AR and 600.00 EUR AP
    expect(await queryInvoiceOpenCents(companyA, invoiceA1, "EUR")).toBe(
      100_000,
    );
    const billsRestored = await loadLiveBills(testDb, companyA, {
      billIds: [billA1],
    });
    expect(billsRestored[0]?.openCents).toBe(60_000);
    expect(billsRestored[0]?.status).toBe(BillStatus.APPROVED);
    expect(billsRestored[0]?.paidAt).toBeNull();

    // Idempotent replay of REVERSE returns success without creating more reversals
    const revReplay = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: postedOffsetId },
      { action: "REVERSE", idempotencyKey: "rev-vltava-001" },
      logger,
      defaultLocale,
    );
    expect(revReplay.success).toBe(true);
    if (revReplay.success) {
      expect(revReplay.data.idempotentReplay).toBe(true);
    }
  });

  it("6. supports N:1 multi-document offset (2 AR invoices vs 1 AP bill) with zero clearing residue", async () => {
    const multiCreate = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "MultiDoc Partner a.s.",
        counterpartyTaxId: "SK2020999888",
        currency: "EUR",
        offsetDate: "2026-01-22",
        receivableAllocations: [
          { invoiceId: invoiceA2, allocatedCents: 30_000 },
          { invoiceId: invoiceA3, allocatedCents: 15_000 },
        ],
        payableAllocations: [{ billId: billA2, allocatedCents: 45_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(multiCreate.success).toBe(true);
    if (!multiCreate.success) {
      return;
    }

    const multiPost = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantA,
      { offsetId: multiCreate.data.id },
      { action: "POST", idempotencyKey: "post-multidoc-001" },
      logger,
      defaultLocale,
    );
    expect(multiPost.success).toBe(true);
    if (!multiPost.success) {
      return;
    }
    expect(multiPost.data.settlementJournalEntryIds).toHaveLength(3);

    // Invoice A2 (300) fully settled -> 0; Invoice A3 (200) partially settled -> 50; Bill A2 (450) fully settled -> 0
    expect(await queryInvoiceOpenCents(companyA, invoiceA2, "EUR")).toBe(0);
    expect(await queryInvoiceOpenCents(companyA, invoiceA3, "EUR")).toBe(5_000);
    const billA2Live = await loadLiveBills(testDb, companyA, {
      billIds: [billA2],
    });
    expect(billA2Live[0]?.openCents).toBe(0);

    // Clearing account stays strictly 0.00!
    const tb = await queryTrialBalanceByAccount(companyA);
    expect(tb.totalDebitsCents).toBe(tb.totalCreditsCents);
    const clearing = [...tb.byAccountId.values()].find(
      (acc) => acc.code === OFFSET_CLEARING_ACCOUNT.code,
    );
    expect((clearing?.debitsCents ?? 0) - (clearing?.creditsCents ?? 0)).toBe(
      0,
    );

    const allocs = await testDb
      .select()
      .from(mutualOffsetAllocations)
      .where(eq(mutualOffsetAllocations.offsetId, multiCreate.data.id));
    expect(allocs).toHaveLength(3);
    expect(allocs.every((a) => a.settlementJournalEntryId !== null)).toBe(true);
  });

  it("7. enforces cross-company tenant isolation and VIEWER read-only RBAC", async () => {
    // VIEWER can list companyA
    const viewerList = await MutualOffsetListRepository.listOffsets(
      viewerA,
      { companyId: companyA, page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(viewerList.success).toBe(true);
    if (viewerList.success) {
      expect(viewerList.data.canManage).toBe(false);
    }

    // VIEWER cannot create or post
    const viewerCreate = await MutualOffsetCreateRepository.createOffset(
      viewerA,
      {
        companyId: companyA,
        counterpartyName: "Vltava Partner s.r.o.",
        currency: "EUR",
        offsetDate: "2026-01-25",
        receivableAllocations: [
          { invoiceId: invoiceA1, allocatedCents: 10_000 },
        ],
        payableAllocations: [{ billId: billA1, allocatedCents: 10_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign company accountant cannot list companyA or post companyA's offset
    const foreignList = await MutualOffsetListRepository.listOffsets(
      accountantB,
      { companyId: companyA, page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignPost = await MutualOffsetPostRepository.postOrReverseOffset(
      accountantB,
      { offsetId: postedOffsetId },
      { action: "POST" },
      logger,
      defaultLocale,
    );
    expect(foreignPost.success).toBe(false);
    if (!foreignPost.success) {
      expect(foreignPost.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // The record: members read it, a stranger does not learn that it exists
    const viewerRecord = await MutualOffsetRecordRepository.get(
      postedOffsetId,
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerRecord.success).toBe(true);
    if (viewerRecord.success) {
      expect(viewerRecord.data.canManage).toBe(false);
      expect(viewerRecord.data.total).toBe("600.00");
      expect(viewerRecord.data.allocations.map(({ side }) => side).toSorted()).toEqual(
        ["PAYABLE", "RECEIVABLE"],
      );
      expect(viewerRecord.data.noticeMarkdown).toContain("INV-2026-001");
    }
    const foreignRecord = await MutualOffsetRecordRepository.get(
      postedOffsetId,
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignRecord.success).toBe(false);
    if (!foreignRecord.success) {
      expect(foreignRecord.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // Outsider cannot access companyA
    const outsiderList = await MutualOffsetListRepository.listOffsets(
      outsiderId,
      { companyId: companyA, page: 1, pageSize: 20 },
      logger,
      defaultLocale,
    );
    expect(outsiderList.success).toBe(false);
    if (!outsiderList.success) {
      expect(outsiderList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Company A accountant cannot reference Company B's invoice or bill
    const crossDocCreate = await MutualOffsetCreateRepository.createOffset(
      accountantA,
      {
        companyId: companyA,
        counterpartyName: "Vltava Partner s.r.o.",
        currency: "EUR",
        offsetDate: "2026-01-25",
        receivableAllocations: [
          { invoiceId: invoiceB1, allocatedCents: 10_000 },
        ],
        payableAllocations: [{ billId: billB1, allocatedCents: 10_000 }],
      },
      logger,
      defaultLocale,
    );
    expect(crossDocCreate.success).toBe(false);
    if (!crossDocCreate.success) {
      expect(crossDocCreate.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // Sanity check: companyB has zero offsets
    const companyBOffsets = await testDb
      .select()
      .from(mutualOffsets)
      .where(eq(mutualOffsets.companyId, companyB));
    expect(companyBOffsets).toHaveLength(0);
  });
});
