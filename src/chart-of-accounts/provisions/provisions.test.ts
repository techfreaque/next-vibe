/**
 * Unit + Isolated PGlite DB Integration Tests for Provisions & Impairment Allowances
 *
 * Covers:
 * - Pure integer-cent math & status derivation
 * - AR aging bad-debt allowance suggestions (default + custom tiers)
 * - Draft creation with sequential PRV-YYYY-NNNN numbering
 * - POST -> balanced GL entry (Dr expense / Cr provision)
 * - Idempotency on (companyId, idempotencyKey) replay without double-posting
 * - INCREASE, partial UTILIZE, and remaining RELEASE with balanced GL legs & GL reconciliation
 * - Over-release / over-utilize rejection with zero DB mutation
 * - Closed-period rejection with zero DB mutation
 * - Cross-company & RBAC isolation
 * - Suggestion from unpaid invoices using document-balance open amounts
 */

import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { InvoiceStatus } from "@/payment/enum";

import { journalEntries, journalEntryLines } from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../enum";
import { accountingProvisionEvents, accountingProvisions } from "./db";
import {
  buildBadDebtAgingTiers,
  computeBadDebtAgingSuggestion,
  computeRemainingProvisionCents,
  deriveProvisionStatus,
  formatCents,
  parseAmountToCents,
} from "./model";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

let ProvisionsCreateRepository: (typeof import("./create/repository"))["ProvisionsCreateRepository"];
let ProvisionsListRepository: (typeof import("./list/repository"))["ProvisionsListRepository"];
let ProvisionRepository: (typeof import("./[provisionId]/repository"))["ProvisionRepository"];
let BadDebtRepository: (typeof import("./bad-debt/repository"))["BadDebtRepository"];
let ProvisionActionRepository: (typeof import("./[provisionId]/action/repository"))["ProvisionActionRepository"];

const logger = createEndpointLogger(false, defaultLocale);

const companyA = crypto.randomUUID();
const companyB = crypto.randomUUID();

const accountantA = crypto.randomUUID();
const viewerA = crypto.randomUUID();
const accountantB = crypto.randomUUID();

const expenseAccA = crypto.randomUUID();
const provisionAccA = crypto.randomUUID();
const arAccA = crypto.randomUUID();
const settlementAccA = crypto.randomUUID();
const inactiveAccA = crypto.randomUUID();
const expenseAccB = crypto.randomUUID();
const provisionAccB = crypto.randomUUID();

const periodJanOpenA = crypto.randomUUID();
const periodFebClosedA = crypto.randomUUID();
const periodJanOpenB = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY,
      name text NOT NULL DEFAULT 'Fixture Co',
      currency text,
      country text,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      user_id uuid NOT NULL,
      role text NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid,
      joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS exchange_rates (
      company_id uuid,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      base_currency text NOT NULL,
      quote_currency text NOT NULL,
      rate numeric(16,8) NOT NULL,
      rate_date date NOT NULL,
      source text NOT NULL DEFAULT 'ECB',
      created_by_user_id uuid,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS account_nodes (
      id uuid PRIMARY KEY,
      company_id uuid NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      type text NOT NULL DEFAULT 'EXPENSE',
      subtype text NOT NULL DEFAULT 'OPEX',
      sort_order integer NOT NULL DEFAULT 0,
      is_active boolean NOT NULL DEFAULT true,
      is_postable boolean NOT NULL DEFAULT true
    );
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL REFERENCES accounting_periods(id) ON DELETE restrict,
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
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE cascade,
      account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      type text NOT NULL,
      amount numeric(14,4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14,4),
      functional_currency text,
      exchange_rate numeric(16,8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS payment_invoices (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid,
      company_id uuid REFERENCES companies(id) ON DELETE set null,
      provider_invoice_id text NOT NULL,
      invoice_number text,
      invoice_sequence_number integer,
      amount numeric(10,2) NOT NULL,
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
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      partner_id uuid,
      payment_terms_id uuid
    );
    CREATE TABLE IF NOT EXISTS accounting_provisions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE cascade,
      provision_number text NOT NULL,
      kind text NOT NULL,
      status text NOT NULL DEFAULT 'DRAFT',
      title text NOT NULL,
      description text,
      basis_summary text NOT NULL,
      counterparty_name text,
      source_document_ref text,
      currency text NOT NULL,
      original_amount_cents bigint NOT NULL,
      released_amount_cents bigint NOT NULL DEFAULT 0,
      utilized_amount_cents bigint NOT NULL DEFAULT 0,
      expense_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      provision_account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE restrict,
      effective_date date NOT NULL,
      review_date date,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      CONSTRAINT ck_accounting_provisions_original_positive CHECK (original_amount_cents > 0),
      CONSTRAINT ck_accounting_provisions_released_nonneg CHECK (released_amount_cents >= 0),
      CONSTRAINT ck_accounting_provisions_utilized_nonneg CHECK (utilized_amount_cents >= 0),
      CONSTRAINT ck_accounting_provisions_balance_bounds CHECK (released_amount_cents + utilized_amount_cents <= original_amount_cents),
      CONSTRAINT ck_accounting_provisions_distinct_accounts CHECK (expense_account_id <> provision_account_id),
      CONSTRAINT ck_accounting_provisions_currency CHECK (currency ~ '^[A-Z]{3}$')
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_accounting_provisions_company_number
      ON accounting_provisions (company_id, provision_number);
    CREATE TABLE IF NOT EXISTS accounting_provision_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      provision_id uuid NOT NULL REFERENCES accounting_provisions(id) ON DELETE cascade,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE cascade,
      event_type text NOT NULL,
      event_date date NOT NULL,
      amount_cents bigint NOT NULL,
      counter_account_id uuid REFERENCES account_nodes(id) ON DELETE restrict,
      journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE restrict,
      notes text,
      idempotency_key text NOT NULL,
      created_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE restrict,
      created_at timestamp DEFAULT now() NOT NULL,
      CONSTRAINT ck_accounting_provision_events_amount_positive CHECK (amount_cents > 0)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS uq_accounting_provision_events_company_idempotency
      ON accounting_provision_events (company_id, idempotency_key);
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);

  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    accountantA,
    viewerA,
    accountantB,
  ]);
  await pg.query(
    `INSERT INTO companies (id, name, currency, country, is_active) VALUES
      ($1, 'Alpha Provisions Co', 'EUR', 'AT', true),
      ($2, 'Beta Foreign Co', 'EUR', 'DE', true)`,
    [companyA, companyB],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $2, $3, true),
      ($1, $4, $5, true),
      ($6, $7, $3, true)`,
    [
      companyA,
      accountantA,
      CompanyMemberRole.ACCOUNTANT,
      viewerA,
      CompanyMemberRole.VIEWER,
      companyB,
      accountantB,
    ],
  );
  await pg.query(
    `INSERT INTO account_nodes (id, company_id, code, name, type, subtype, is_active, is_postable) VALUES
      ($1, $8, '547', 'Bad debt & provision expense', $10, $11, true, true),
      ($2, $8, '391', 'Provisions & impairment allowances', $12, $13, true, true),
      ($3, $8, '311', 'Accounts receivable', $14, $15, true, true),
      ($4, $8, '321', 'Trade payables / settlements', $12, $16, true, true),
      ($5, $8, '599', 'Inactive expense account', $10, $11, false, true),
      ($6, $9, '6900', 'Provision expense B', $10, $11, true, true),
      ($7, $9, '3070', 'Provision liability B', $12, $13, true, true)`,
    [
      expenseAccA,
      provisionAccA,
      arAccA,
      settlementAccA,
      inactiveAccA,
      expenseAccB,
      provisionAccB,
      companyA,
      companyB,
      AccountType.EXPENSE,
      AccountSubtype.OPEX,
      AccountType.LIABILITY,
      AccountSubtype.ACCRUED_LIABILITY,
      AccountType.ASSET,
      AccountSubtype.ACCOUNTS_RECEIVABLE,
      AccountSubtype.ACCOUNTS_PAYABLE,
    ],
  );
  await pg.query(
    `INSERT INTO accounting_periods (id, company_id, name, start_date, end_date, status) VALUES
      ($1, $4, 'Jan 2026 Open', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $6),
      ($2, $4, 'Feb 2026 Closed', '2026-02-01T00:00:00.000Z', '2026-02-28T23:59:59.000Z', $7),
      ($3, $5, 'Jan 2026 Open B', '2026-01-01T00:00:00.000Z', '2026-01-31T23:59:59.000Z', $6)`,
    [
      periodJanOpenA,
      periodFebClosedA,
      periodJanOpenB,
      companyA,
      companyB,
      PeriodStatus.OPEN,
      PeriodStatus.CLOSED,
    ],
  );

  ({ ProvisionsCreateRepository } = await import("./create/repository"));
  ({ ProvisionsListRepository } = await import("./list/repository"));
  ({ ProvisionRepository } = await import("./[provisionId]/repository"));
  ({ BadDebtRepository } = await import("./bad-debt/repository"));
  ({ ProvisionActionRepository } = await import(
    "./[provisionId]/action/repository"
  ));
});

afterAll(async () => {
  await pg.close();
});

describe("Pure provision math & AR bad-debt aging suggestions", () => {
  it("computes remaining balances, formatting, and lifecycle statuses deterministically", () => {
    expect(computeRemainingProvisionCents(100_000, 0, 0)).toBe(100_000);
    expect(computeRemainingProvisionCents(100_000, 30_000, 45_000)).toBe(
      25_000,
    );
    expect(computeRemainingProvisionCents(100_000, 60_000, 50_000)).toBe(0);

    expect(formatCents(123456)).toBe("1234.56");
    expect(formatCents(-50)).toBe("-0.50");
    expect(parseAmountToCents(199.99)).toBe(19_999);
    expect(parseAmountToCents(0)).toBeNull();
    expect(parseAmountToCents(1.234)).toBeNull();

    expect(deriveProvisionStatus(100_000, 0, 0, false)).toBe("DRAFT");
    expect(deriveProvisionStatus(100_000, 0, 0, true)).toBe("POSTED");
    expect(deriveProvisionStatus(100_000, 0, 40_000, true, "UTILIZE")).toBe(
      "PARTIALLY_RELEASED",
    );
    expect(deriveProvisionStatus(100_000, 0, 100_000, true, "UTILIZE")).toBe(
      "UTILIZED",
    );
    expect(deriveProvisionStatus(100_000, 100_000, 0, true, "RELEASE")).toBe(
      "RELEASED",
    );
    expect(deriveProvisionStatus(100_000, 60_000, 40_000, true, "RELEASE")).toBe(
      "RELEASED",
    );
  });

  it("computes AR aging bad-debt allowance tiers with custom rate overrides", () => {
    const invoices = [
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-CURRENT",
        counterpartyName: "On-Time Co",
        dueDate: "2026-12-20",
        currency: "EUR",
        openAmountCents: 100_000,
      },
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-120D",
        counterpartyName: "Slow Payer GmbH",
        dueDate: "2026-09-02", // 120 days overdue as of 2026-12-31
        currency: "EUR",
        openAmountCents: 100_000, // 20% -> 20_000
      },
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-200D",
        counterpartyName: "Distressed AG",
        dueDate: "2026-06-14", // 200 days overdue
        currency: "EUR",
        openAmountCents: 200_000, // 50% -> 100_000
      },
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-400D",
        counterpartyName: "Insolvent Ltd",
        dueDate: "2025-11-26", // 400 days overdue
        currency: "EUR",
        openAmountCents: 50_000, // 100% -> 50_000
      },
    ];

    const suggestion = computeBadDebtAgingSuggestion(invoices, "2026-12-31");
    expect(suggestion.asOfDate).toBe("2026-12-31");
    expect(suggestion.totalOverdueInvoiceCount).toBe(3);
    expect(suggestion.totalOverdueAmountCents).toBe(350_000);
    expect(suggestion.totalSuggestedAllowanceCents).toBe(170_000);
    expect(suggestion.tiers.map((tier) => tier.suggestedAllowanceCents)).toEqual(
      [20_000, 100_000, 50_000],
    );
    expect(suggestion.byCurrency).toEqual([
      {
        currency: "EUR",
        overdueInvoiceCount: 3,
        totalOverdueAmountCents: 350_000,
        suggestedAllowanceCents: 170_000,
      },
    ]);

    const customTiers = buildBadDebtAgingTiers({
      tier91To180RatePercent: 25,
      tier181To365RatePercent: 60,
      tierOver365RatePercent: 100,
    });
    const customSuggestion = computeBadDebtAgingSuggestion(
      invoices,
      "2026-12-31",
      customTiers,
      "EUR",
    );
    expect(customSuggestion.currency).toBe("EUR");
    expect(customSuggestion.excludedOtherCurrencyCount).toBe(0);
    expect(customSuggestion.totalSuggestedAllowanceCents).toBe(
      25_000 + 120_000 + 50_000,
    );
  });

  it("never sums multi-currency overdue invoices together in aging tiers or totals", () => {
    const mixedCurrencyInvoices = [
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-EUR-200D",
        counterpartyName: "Euro Client GmbH",
        dueDate: "2026-06-14", // 200 days overdue -> 50%
        currency: "EUR",
        openAmountCents: 200_000, // 2,000.00 EUR -> 1,000.00 EUR suggested
      },
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-USD-200D",
        counterpartyName: "Dollar Client Inc",
        dueDate: "2026-06-14", // 200 days overdue -> 50%
        currency: "USD",
        openAmountCents: 500_000, // 5,000.00 USD -> MUST NOT be added to EUR!
      },
      {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: "INV-GBP-400D",
        counterpartyName: "Pound Client Ltd",
        dueDate: "2025-11-26", // 400 days overdue -> 100%
        currency: "GBP",
        openAmountCents: 300_000, // 3,000.00 GBP -> MUST NOT be added to EUR!
      },
    ];

    const eurOnly = computeBadDebtAgingSuggestion(
      mixedCurrencyInvoices,
      "2026-12-31",
      undefined,
      "EUR",
    );
    expect(eurOnly.currency).toBe("EUR");
    expect(eurOnly.excludedOtherCurrencyCount).toBe(2);
    expect(eurOnly.totalOverdueInvoiceCount).toBe(1);
    expect(eurOnly.totalOverdueAmountCents).toBe(200_000);
    expect(eurOnly.totalSuggestedAllowanceCents).toBe(100_000);
    expect(eurOnly.tiers.map((tier) => tier.overdueAmountCents)).toEqual([
      0, 200_000, 0,
    ]);
    expect(eurOnly.tiers.map((tier) => tier.suggestedAllowanceCents)).toEqual([
      0, 100_000, 0,
    ]);
    expect(eurOnly.invoices.every((inv) => inv.currency === "EUR")).toBe(true);

    const usdOnly = computeBadDebtAgingSuggestion(
      mixedCurrencyInvoices,
      "2026-12-31",
      undefined,
      "USD",
    );
    expect(usdOnly.currency).toBe("USD");
    expect(usdOnly.excludedOtherCurrencyCount).toBe(2);
    expect(usdOnly.totalOverdueInvoiceCount).toBe(1);
    expect(usdOnly.totalOverdueAmountCents).toBe(500_000);
    expect(usdOnly.totalSuggestedAllowanceCents).toBe(250_000);
    expect(usdOnly.invoices.every((inv) => inv.currency === "USD")).toBe(true);
  });
});

describe("Provisions & Impairment Allowances DB lifecycle on isolated PGlite", () => {
  let provisionId = "";
  let postJournalEntryId = "";

  it("1. creates draft provision PRV-2026-0001 and rejects invalid accounts", async () => {
    const invalidSame = await ProvisionsCreateRepository.create(
      {
        companyId: companyA,
        kind: "LEGAL_PROVISION",
        title: "Same account invalid",
        basisSummary: "Test",
        originalAmountCents: 10_000,
        expenseAccountId: expenseAccA,
        provisionAccountId: expenseAccA,
        effectiveDate: "2026-01-15",
        reviewDate: null,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(invalidSame.success).toBe(false);
    if (!invalidSame.success) {
      expect(invalidSame.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    const inactiveAcc = await ProvisionsCreateRepository.create(
      {
        companyId: companyA,
        kind: "LEGAL_PROVISION",
        title: "Inactive account invalid",
        basisSummary: "Test",
        originalAmountCents: 10_000,
        expenseAccountId: inactiveAccA,
        provisionAccountId: provisionAccA,
        effectiveDate: "2026-01-15",
        reviewDate: null,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(inactiveAcc.success).toBe(false);

    const created = await ProvisionsCreateRepository.create(
      {
        companyId: companyA,
        kind: "LEGAL_PROVISION",
        title: "Supplier dispute legal reserve",
        description: "Outside counsel estimated settlement range",
        basisSummary: "Counsel opinion #2026-01",
        counterpartyName: "Vendor Alpha GmbH",
        sourceDocumentRef: "CASE-2026-11",
        currency: "EUR",
        originalAmountCents: 100_000,
        expenseAccountId: expenseAccA,
        provisionAccountId: provisionAccA,
        effectiveDate: "2026-01-15",
        reviewDate: "2026-06-30",
      },
      accountantA,
      logger,
      defaultLocale,
    );

    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    provisionId = created.data.id;
    expect(created.data.provisionNumber).toBe("PRV-2026-0001");
    expect(created.data.status).toBe("DRAFT");
    expect(created.data.originalAmountCentsOut).toBe(100_000);
    expect(created.data.remainingAmountCents).toBe(100_000);
  });

  it("2. POSTs draft provision with balanced Dr expense / Cr provision GL entry", async () => {
    const posted = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "POST",
        eventDate: "2026-01-20",
        amountCents: 100_000,
        notes: "Initial booking of legal reserve",
        idempotencyKey: "prv1-post-key",
      },
      accountantA,
      logger,
      defaultLocale,
    );

    expect(posted.success).toBe(true);
    if (!posted.success) {
      return;
    }
    postJournalEntryId = posted.data.journalEntryId;
    expect(posted.data.status).toBe("POSTED");
    expect(posted.data.idempotentReplay).toBe(false);
    expect(posted.data.remainingAmountCents).toBe(100_000);

    const [je] = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, postJournalEntryId));
    expect(je?.status).toBe(JournalEntryStatus.POSTED);

    const lines = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, postJournalEntryId))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(lines).toHaveLength(2);
    expect(lines[0]?.accountId).toBe(expenseAccA);
    expect(lines[0]?.type).toBe(LineType.DEBIT);
    expect(Number(lines[0]?.amount)).toBe(1000);
    expect(lines[1]?.accountId).toBe(provisionAccA);
    expect(lines[1]?.type).toBe(LineType.CREDIT);
    expect(Number(lines[1]?.amount)).toBe(1000);
  });

  it("3. repeats POST with same idempotencyKey without double-posting", async () => {
    const replay = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "POST",
        eventDate: "2026-01-20",
        amountCents: 100_000,
        idempotencyKey: "prv1-post-key",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(replay.success).toBe(true);
    if (!replay.success) {
      return;
    }
    expect(replay.data.idempotentReplay).toBe(true);
    expect(replay.data.journalEntryId).toBe(postJournalEntryId);

    const events = await testDb
      .select()
      .from(accountingProvisionEvents)
      .where(eq(accountingProvisionEvents.provisionId, provisionId));
    expect(events).toHaveLength(1);

    // Reusing the same idempotencyKey for a different eventType is rejected with CONFLICT
    const conflict = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "RELEASE",
        eventDate: "2026-01-21",
        amountCents: 10_000,
        idempotencyKey: "prv1-post-key",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(conflict.success).toBe(false);
    if (!conflict.success) {
      expect(conflict.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }
  });

  it("4. rejects over-release and closed-period posting with zero DB mutation", async () => {
    const entriesBefore = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyA));

    // Over-release (150_000 > remaining 100_000)
    const overRelease = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "RELEASE",
        eventDate: "2026-01-22",
        amountCents: 150_000,
        idempotencyKey: "prv1-over-release",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(overRelease.success).toBe(false);
    if (!overRelease.success) {
      expect(overRelease.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }

    // Closed period (Feb 2026 is CLOSED)
    const closedPeriod = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "RELEASE",
        eventDate: "2026-02-10",
        amountCents: 20_000,
        idempotencyKey: "prv1-closed-period",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(closedPeriod.success).toBe(false);
    if (!closedPeriod.success) {
      expect(closedPeriod.errorType).toBe(ErrorResponseTypes.CONFLICT);
    }

    // Verify ZERO DB mutation occurred
    const entriesAfter = await testDb
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.companyId, companyA));
    expect(entriesAfter).toHaveLength(entriesBefore.length);

    const [prov] = await testDb
      .select()
      .from(accountingProvisions)
      .where(eq(accountingProvisions.id, provisionId));
    expect(prov?.status).toBe("POSTED");
    expect(prov?.releasedAmountCents).toBe(0);
    expect(prov?.utilizedAmountCents).toBe(0);
  });

  it("5. applies INCREASE, partial UTILIZE, and remaining RELEASE with balanced GL lines and 0 reconciliation variance", async () => {
    // Increase by 20_000 -> original 120_000, remaining 120_000
    const inc = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "INCREASE",
        eventDate: "2026-01-22",
        amountCents: 20_000,
        notes: "Revised counsel estimate",
        idempotencyKey: "prv1-increase-200",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(inc.success).toBe(true);
    if (!inc.success) {
      return;
    }
    expect(inc.data.originalAmountCents).toBe(120_000);
    expect(inc.data.remainingAmountCents).toBe(120_000);
    expect(inc.data.status).toBe("POSTED");

    // Partial UTILIZE without counterAccountId must fail
    const missingCounter = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "UTILIZE",
        eventDate: "2026-01-25",
        amountCents: 70_000,
        idempotencyKey: "prv1-utilize-missing-acc",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(missingCounter.success).toBe(false);

    // Partial UTILIZE 70_000 against settlementAccA -> remaining 50_000, PARTIALLY_RELEASED
    const utilize = await ProvisionActionRepository.execute(
      provisionId,
      {
        companyId: companyA,
        eventType: "UTILIZE",
        eventDate: "2026-01-25",
        amountCents: 70_000,
        counterAccountId: settlementAccA,
        notes: "Final settlement invoice",
        idempotencyKey: "prv1-utilize-700",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(utilize.success).toBe(true);
    if (!utilize.success) {
      return;
    }
    expect(utilize.data.status).toBe("PARTIALLY_RELEASED");
    expect(utilize.data.utilizedAmountCents).toBe(70_000);
    expect(utilize.data.remainingAmountCents).toBe(50_000);

    const utilizeLines = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, utilize.data.journalEntryId))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(utilizeLines).toHaveLength(2);
    expect(utilizeLines[0]?.accountId).toBe(provisionAccA);
    expect(utilizeLines[0]?.type).toBe(LineType.DEBIT);
    expect(Number(utilizeLines[0]?.amount)).toBe(700);
    expect(utilizeLines[1]?.accountId).toBe(settlementAccA);
    expect(utilizeLines[1]?.type).toBe(LineType.CREDIT);
    expect(Number(utilizeLines[1]?.amount)).toBe(700);

    // Check mid-lifecycle GL reconciliation (register remaining 50_000 === GL net credit 50_000)
    const midList = await ProvisionsListRepository.list(
      { companyId: companyA },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(midList.success).toBe(true);
    if (midList.success) {
      expect(midList.data.reconciliationByCurrency).toEqual([
        {
          currency: "EUR",
          activeCount: 1,
          draftCount: 0,
          totalOriginalCents: 120_000,
          totalReleasedCents: 0,
          totalUtilizedCents: 70_000,
          totalRemainingCents: 50_000,
          glPostedNetCreditCents: 50_000,
          varianceCents: 0,
        },
      ]);
    }

    // Remaining RELEASE 50_000 (defaults counterAccountId to expenseAccA) -> RELEASED, remaining 0
    const release = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        companyId: companyA,
        eventType: "RELEASE",
        eventDate: "2026-01-28",
        amountCents: 50_000,
        notes: "Release unused legal reserve balance",
        idempotencyKey: "prv1-release-500",
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(release.success).toBe(true);
    if (!release.success) {
      return;
    }
    expect(release.data.status).toBe("RELEASED");
    expect(release.data.releasedAmountCents).toBe(50_000);
    expect(release.data.utilizedAmountCents).toBe(70_000);
    expect(release.data.remainingAmountCents).toBe(0);

    const releaseLines = await testDb
      .select()
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, release.data.journalEntryId))
      .orderBy(asc(journalEntryLines.sortOrder));
    expect(releaseLines).toHaveLength(2);
    expect(releaseLines[0]?.accountId).toBe(provisionAccA);
    expect(releaseLines[0]?.type).toBe(LineType.DEBIT);
    expect(Number(releaseLines[0]?.amount)).toBe(500);
    expect(releaseLines[1]?.accountId).toBe(expenseAccA);
    expect(releaseLines[1]?.type).toBe(LineType.CREDIT);
    expect(Number(releaseLines[1]?.amount)).toBe(500);

    // Verify final GL reconciliation shows 0 active remaining and 0 GL net credit (variance 0)
    const finalList = await ProvisionsListRepository.list(
      { companyId: companyA },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(finalList.success).toBe(true);
    if (finalList.success) {
      expect(finalList.data.reconciliationByCurrency[0]?.totalRemainingCents).toBe(
        0,
      );
      expect(
        finalList.data.reconciliationByCurrency[0]?.glPostedNetCreditCents,
      ).toBe(0);
      expect(finalList.data.reconciliationByCurrency[0]?.varianceCents).toBe(0);
      expect(finalList.data.provisions[0]?.remainingAmount).toBe("0.00");
    }

    const record = await ProvisionRepository.get(
      provisionId,
      accountantA,
      logger,
      defaultLocale,
    );
    expect(record).toMatchObject({
      success: true,
      data: {
        status: "RELEASED",
        originalAmount: "1200.00",
        utilizedAmount: "700.00",
        releasedAmount: "500.00",
        remainingAmount: "0.00",
      },
    });
    if (record.success) {
      expect(record.data.events.map(({ eventType }) => eventType)).toEqual([
        "POST",
        "INCREASE",
        "UTILIZE",
        "RELEASE",
      ]);
      expect(record.data.events[2]?.counterAccount).toBeTruthy();
    }
  });

  it("6. suggests a bad-debt provision from open overdue payment_invoices net of AR payments", async () => {
    const overdueInvId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO payment_invoices (
        id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata
      ) VALUES (
        $1, $2, 'prov-inv-1', 'INV-2025-900', '1000.00', 'EUR', $3, '2025-06-01T00:00:00.000Z',
        '{"customerName":"Overdue Buyer AG"}'::jsonb
      )`,
      [overdueInvId, companyA, InvoiceStatus.OPEN],
    );

    // Record a 200.00 partial AR payment in GL so document-balance openAmount is 800.00
    const paymentJeId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO journal_entries (
        id, company_id, period_id, entry_number, date, description, status, source_type, source_id
      ) VALUES (
        $1, $2, $3, 'JE-2026-9901', '2026-01-10T00:00:00.000Z', 'Partial AR payment', $4, $5, $6
      )`,
      [
        paymentJeId,
        companyA,
        periodJanOpenA,
        JournalEntryStatus.POSTED,
        JournalSourceType.AR_PAYMENT,
        overdueInvId,
      ],
    );
    await pg.query(
      `INSERT INTO journal_entry_lines (
        journal_entry_id, account_id, type, amount, currency, sort_order
      ) VALUES
        ($1, $2, $3, 200, 'EUR', 0),
        ($1, $4, $5, 200, 'EUR', 1)`,
      [
        paymentJeId,
        settlementAccA,
        LineType.DEBIT,
        arAccA,
        LineType.CREDIT,
      ],
    );

    // Seed an additional overdue USD invoice to prove single-currency isolation in the suggestion
    const overdueUsdInvId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO payment_invoices (
        id, company_id, provider_invoice_id, invoice_number, amount, currency, status, due_date, metadata
      ) VALUES (
        $1, $2, 'prov-inv-usd-1', 'INV-2025-USD-901', '5000.00', 'USD', $3, '2025-06-01T00:00:00.000Z',
        '{"customerName":"US Overdue Buyer Inc"}'::jsonb
      )`,
      [overdueUsdInvId, companyA, InvoiceStatus.OPEN],
    );

    const euros = await BadDebtRepository.suggest(
      // 244 days overdue: half of the open 800.00 EUR
      { currency: undefined, companyId: companyA, asOfDate: "2026-01-31" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(euros).toMatchObject({
      success: true,
      data: {
        canWrite: true,
        scopeCurrency: "EUR",
        otherCurrencyCount: 1,
        total: 1,
        suggestedAllowanceCents: 40_000,
        invoices: [
          {
            invoiceNumber: "INV-2025-900",
            customer: "Overdue Buyer AG",
            openAmount: "800.00",
            suggestedAmount: "400.00",
          },
        ],
      },
    });

    // Another currency is its own suggestion, never added to the first.
    const dollars = await BadDebtRepository.suggest(
      { companyId: companyA, currency: "USD", asOfDate: "2026-01-31" },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(dollars).toMatchObject({
      success: true,
      data: {
        scopeCurrency: "USD",
        otherCurrencyCount: 1,
        suggestedAllowanceCents: 250_000,
        invoices: [{ invoiceNumber: "INV-2025-USD-901" }],
      },
    });
  });

  it("6b. shows both screens as blocks: currencies apart, differences in red", async () => {
    const actor = (id: string): Parameters<typeof BadDebtRepository.open>[1] => ({
      id,
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    });
    const suggestion = (
      id: string,
      currency?: string,
    ): ReturnType<typeof BadDebtRepository.open> =>
      BadDebtRepository.open(
        {
          companyId: companyA,
          currency,
          asOfDate: "2026-01-31",
          figures: ["collectionSummary"],
        },
        actor(id),
        logger,
        defaultLocale,
      );
    for (const [currency, overdue, suggested] of [
      ["EUR", "800.00", "400.00"],
      ["USD", "5000.00", "2500.00"],
    ] as const) {
      const result = await suggestion(viewerA, currency);
      const rows = result.success
        ? (result.data.collectionSummary?.rows ?? [])
        : [];
      expect(rows.every(({ cells }) => cells.currency === currency)).toBe(true);
      expect(
        rows.filter(({ cells }) => Number(cells.overdue) !== 0),
      ).toMatchObject([{ cells: { rate: 0.5, overdue, suggested } }]);
    }
    expect((await suggestion(accountantB)).success).toBe(false);

    const register = (
      id: string,
      companyId: string,
    ): ReturnType<typeof ProvisionsListRepository.open> =>
      ProvisionsListRepository.open(
        { companyId, figures: ["collectionSummary"] },
        actor(id),
        logger,
        defaultLocale,
      );
    const difference = async (): Promise<
      { difference?: string | number | boolean | null; tone?: string }[]
    > => {
      const result = await register(viewerA, companyA);
      return result.success
        ? (result.data.collectionSummary?.rows ?? []).map(({ cells, tone }) => ({
            difference: cells.difference,
            tone,
          }))
        : [];
    };
    expect(await difference()).toEqual([{ difference: "€0.00", tone: "good" }]);
    await testDb
      .update(accountingProvisions)
      .set({ originalAmountCents: 130_000 })
      .where(eq(accountingProvisions.id, provisionId));
    expect(await difference()).toMatchObject([{ tone: "critical" }]);
    await testDb
      .update(accountingProvisions)
      .set({ originalAmountCents: 120_000 })
      .where(eq(accountingProvisions.id, provisionId));

    const empty = await register(accountantB, companyB);
    expect(empty.success && empty.data.collectionSummary?.rows).toEqual([]);
    expect((await register(accountantB, companyA)).success).toBe(false);
  });

  it("7. enforces cross-company isolation and VIEWER vs ACCOUNTANT RBAC", async () => {
    // Foreign user cannot list companyA
    const foreignList = await ProvisionsListRepository.list(
      { companyId: companyA },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignList.success).toBe(false);
    if (!foreignList.success) {
      expect(foreignList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    const foreignRecord = await ProvisionRepository.get(
      provisionId,
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignRecord.success).toBe(false);
    if (!foreignRecord.success) {
      expect(foreignRecord.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }

    // Foreign user cannot run action on companyA provision (even without passing companyId)
    const foreignAction = await ProvisionActionRepository.execute(
      provisionId,
      {
        counterAccountId: undefined,
        eventType: "INCREASE",
        eventDate: "2026-01-29",
        amountCents: 1000,
        idempotencyKey: "foreign-attempt",
      },
      accountantB,
      logger,
      defaultLocale,
    );
    expect(foreignAction.success).toBe(false);
    if (!foreignAction.success) {
      expect(foreignAction.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }

    // Foreign accounts belonging to companyB rejected when creating in companyA
    const foreignAccounts = await ProvisionsCreateRepository.create(
      {
        companyId: companyA,
        kind: "WARRANTY_PROVISION",
        title: "Cross-company account attempt",
        basisSummary: "Should reject",
        originalAmountCents: 50_000,
        expenseAccountId: expenseAccB,
        provisionAccountId: provisionAccB,
        effectiveDate: "2026-01-20",
        reviewDate: null,
      },
      accountantA,
      logger,
      defaultLocale,
    );
    expect(foreignAccounts.success).toBe(false);
    if (!foreignAccounts.success) {
      expect(foreignAccounts.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }

    // VIEWER can read list (canWrite: false) but is denied create & action
    const viewerList = await ProvisionsListRepository.list(
      { companyId: companyA },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerList.success).toBe(true);
    if (viewerList.success) {
      expect(viewerList.data.canWrite).toBe(false);
      expect(viewerList.data.provisions.length).toBeGreaterThanOrEqual(1);
    }

    const viewerCreate = await ProvisionsCreateRepository.create(
      {
        companyId: companyA,
        kind: "TAX_PROVISION",
        title: "Viewer forbidden",
        basisSummary: "Should fail",
        originalAmountCents: 10_000,
        expenseAccountId: expenseAccA,
        provisionAccountId: provisionAccA,
        effectiveDate: "2026-01-20",
        reviewDate: null,
      },
      viewerA,
      logger,
      defaultLocale,
    );
    expect(viewerCreate.success).toBe(false);
    if (!viewerCreate.success) {
      expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
  });
});
