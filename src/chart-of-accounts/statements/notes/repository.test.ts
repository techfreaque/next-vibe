import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { fixedAssets } from "@/assets/db";
import { AssetStatus, BOOK_POLICY } from "@/assets/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { companyTaxRegimes } from "@/tax/regime/db";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../../enum";
import { StatementNoteStatus } from "./enum";
import { STATUTORY_DRAFT_DISCLAIMER } from "./model";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);
const accountantUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};
const viewerUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};
const outsiderUser: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.CUSTOMER],
  isPublic: false,
};

let StatementNotesRepository: (typeof import("./repository"))["StatementNotesRepository"];

beforeAll(async () => {
  ({ StatementNotesRepository } = await import("./repository"));
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL
    );
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      type text NOT NULL,
      owner_user_id uuid NOT NULL,
      country text,
      currency text,
      fiscal_year_start integer,
      is_active boolean NOT NULL DEFAULT true,
      vat_number text,
      tax_id text,
      registration_number text,
      address_line1 text,
      address_line2 text,
      city text,
      postal_code text,
      region text,
      email text,
      phone text,
      website text,
      logo_url text,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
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
    CREATE TABLE IF NOT EXISTS company_tax_regimes (
      company_id uuid NOT NULL,
      effective_from date NOT NULL,
      regime text NOT NULL,
      recorded_by uuid,
      recorded_at timestamp DEFAULT now() NOT NULL,
      PRIMARY KEY (company_id, effective_from)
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
      sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now(),
      UNIQUE (company_id, code)
    );
    CREATE TABLE IF NOT EXISTS accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      name text NOT NULL,
      start_date timestamp NOT NULL,
      end_date timestamp NOT NULL,
      status text NOT NULL DEFAULT '${PeriodStatus.OPEN}',
      closed_at timestamp,
      closed_by_user_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      period_id uuid NOT NULL,
      entry_number text NOT NULL,
      date timestamp NOT NULL,
      description text NOT NULL,
      memo text,
      status text NOT NULL DEFAULT '${JournalEntryStatus.POSTED}',
      reversal_of_id uuid,
      reversed_by_id uuid,
      posted_at timestamp,
      posted_by_user_id uuid,
      source_type text NOT NULL DEFAULT '${JournalSourceType.MANUAL}',
      source_id uuid,
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL,
      type text NOT NULL,
      amount numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      functional_amount numeric(14, 4),
      functional_currency text,
      exchange_rate numeric(16, 8),
      description text,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL,
      year_start date NOT NULL,
      year_end date NOT NULL,
      closing_period_id uuid NOT NULL,
      opening_period_id uuid NOT NULL,
      preview_token text NOT NULL,
      posted_by uuid NOT NULL,
      posted_at timestamp NOT NULL DEFAULT now(),
      evidence jsonb NOT NULL,
      snapshot jsonb NOT NULL,
      postings jsonb NOT NULL
    );
    CREATE TABLE IF NOT EXISTS fixed_assets (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      inventory_number text NOT NULL,
      name text NOT NULL,
      acquisition_cost numeric(14, 4) NOT NULL,
      currency text NOT NULL,
      acquired_on date NOT NULL,
      location text NOT NULL,
      responsible_person text NOT NULL,
      status text NOT NULL DEFAULT '${AssetStatus.ACQUIRED}',
      commissioned_on date,
      depreciation_start_on date,
      useful_life_months integer,
      residual_value numeric(14, 4),
      fiscal_start_month integer,
      book_policy text,
      retired_on date,
      retirement_reason text,
      revision integer NOT NULL DEFAULT 1,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS financial_statement_notes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      fiscal_year integer NOT NULL,
      status text NOT NULL DEFAULT '${StatementNoteStatus.DRAFT}',
      accounting_policies_summary text NOT NULL DEFAULT '',
      going_concern_note text NOT NULL DEFAULT '',
      subsequent_events_note text,
      contingent_liabilities_note text,
      profit_disposition_resolution jsonb,
      revision integer NOT NULL DEFAULT 1,
      updated_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      created_at timestamp DEFAULT now() NOT NULL,
      updated_at timestamp DEFAULT now() NOT NULL,
      UNIQUE (company_id, fiscal_year)
    );
  `);

  await pg.query(
    "INSERT INTO users (id, email) VALUES ($1, $2), ($3, $4), ($5, $6) ON CONFLICT DO NOTHING",
    [
      accountantUser.id,
      "accountant@example.test",
      viewerUser.id,
      "viewer@example.test",
      outsiderUser.id,
      "outsider@example.test",
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

async function seedCompanyFixture(): Promise<{
  companyId: string;
  periodId: string;
}> {
  const companyId = crypto.randomUUID();
  const periodId = crypto.randomUUID();

  await db.insert(companies).values({
    id: companyId,
    name: "Danube Industrial s.r.o.",
    type: CompanyType.B2B,
    country: "SK",
    currency: "EUR",
    fiscalYearStart: 1,
    taxId: "2020123456",
    registrationNumber: "35123456",
    vatNumber: "SK2020123456",
    addressLine1: "Mlynské nivy 12",
    postalCode: "82109",
    city: "Bratislava",
    isActive: true,
    ownerUserId: accountantUser.id,
  });

  await db.insert(companyMembers).values([
    {
      companyId,
      userId: accountantUser.id,
      role: CompanyMemberRole.ACCOUNTANT,
    },
    {
      companyId,
      userId: viewerUser.id,
      role: CompanyMemberRole.VIEWER,
    },
  ]);

  await db.insert(companyTaxRegimes).values({
    companyId,
    effectiveFrom: "2025-01-01",
    regime: CompanyTaxRegime.STANDARD,
    recordedBy: accountantUser.id,
  });

  await db.insert(accountingPeriods).values({
    id: periodId,
    companyId,
    name: "FY 2026",
    startDate: new Date("2026-01-01T00:00:00.000Z"),
    endDate: new Date("2026-12-31T00:00:00.000Z"),
    status: PeriodStatus.OPEN,
  });

  const bankId = crypto.randomUUID();
  const arId = crypto.randomUUID();
  const equipId = crypto.randomUUID();
  const accumDeprId = crypto.randomUUID();
  const apId = crypto.randomUUID();
  const capId = crypto.randomUUID();
  const revId = crypto.randomUUID();
  const deprExpId = crypto.randomUUID();

  await db.insert(accountNodes).values([
    {
      id: bankId,
      companyId,
      code: "221",
      name: "Bank Account",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      id: arId,
      companyId,
      code: "311",
      name: "Trade Receivables",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      id: equipId,
      companyId,
      code: "022",
      name: "Machinery & Equipment",
      type: AccountType.ASSET,
      subtype: AccountSubtype.FIXED_ASSET,
    },
    {
      id: accumDeprId,
      companyId,
      code: "082",
      name: "Accumulated Depreciation",
      type: AccountType.ASSET,
      subtype: AccountSubtype.FIXED_ASSET,
    },
    {
      id: apId,
      companyId,
      code: "321",
      name: "Trade Payables",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
    {
      id: capId,
      companyId,
      code: "411",
      name: "Share Capital",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
    {
      id: revId,
      companyId,
      code: "602",
      name: "Service Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      id: deprExpId,
      companyId,
      code: "551",
      name: "Depreciation Expense",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  // 1. Capital deposit 10,000
  const e1 = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: e1,
    companyId,
    periodId,
    entryNumber: "JE-2026-001",
    date: new Date("2026-01-01T00:00:00.000Z"),
    description: "Share capital",
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.MANUAL,
  });
  await db.insert(journalEntryLines).values([
    {
      journalEntryId: e1,
      accountId: bankId,
      type: LineType.DEBIT,
      amount: 10_000,
      currency: "EUR",
      sortOrder: 0,
    },
    {
      journalEntryId: e1,
      accountId: capId,
      type: LineType.CREDIT,
      amount: 10_000,
      currency: "EUR",
      sortOrder: 1,
    },
  ]);

  // 2. Fixed asset purchase 4,800 (on credit AP 4,800) + annual depreciation 1,200
  const e2 = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: e2,
    companyId,
    periodId,
    entryNumber: "JE-2026-002",
    date: new Date("2026-01-01T00:00:00.000Z"),
    description: "CNC asset purchase",
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.MANUAL,
  });
  await db.insert(journalEntryLines).values([
    {
      journalEntryId: e2,
      accountId: equipId,
      type: LineType.DEBIT,
      amount: 4800,
      currency: "EUR",
      sortOrder: 0,
    },
    {
      journalEntryId: e2,
      accountId: apId,
      type: LineType.CREDIT,
      amount: 4800,
      currency: "EUR",
      sortOrder: 1,
    },
  ]);

  const e3 = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: e3,
    companyId,
    periodId,
    entryNumber: "JE-2026-003",
    date: new Date("2026-12-31T00:00:00.000Z"),
    description: "Annual depreciation",
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.MANUAL,
  });
  await db.insert(journalEntryLines).values([
    {
      journalEntryId: e3,
      accountId: deprExpId,
      type: LineType.DEBIT,
      amount: 1200,
      currency: "EUR",
      sortOrder: 0,
    },
    {
      journalEntryId: e3,
      accountId: accumDeprId,
      type: LineType.CREDIT,
      amount: 1200,
      currency: "EUR",
      sortOrder: 1,
    },
  ]);

  // 3. Service revenue 3,200 (AR 3,200) -> Net Income = 3,200 - 1,200 = 2,000
  const e4 = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: e4,
    companyId,
    periodId,
    entryNumber: "JE-2026-004",
    date: new Date("2026-06-15T00:00:00.000Z"),
    description: "Customer consulting invoice",
    status: JournalEntryStatus.POSTED,
    sourceType: JournalSourceType.MANUAL,
  });
  await db.insert(journalEntryLines).values([
    {
      journalEntryId: e4,
      accountId: arId,
      type: LineType.DEBIT,
      amount: 3200,
      currency: "EUR",
      sortOrder: 0,
    },
    {
      journalEntryId: e4,
      accountId: revId,
      type: LineType.CREDIT,
      amount: 3200,
      currency: "EUR",
      sortOrder: 1,
    },
  ]);

  // 4. Open draft entry (must NOT affect balances, MUST increment draftEntryCount = 1)
  const eDraft = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: eDraft,
    companyId,
    periodId,
    entryNumber: "JE-2026-DRAFT",
    date: new Date("2026-11-15T00:00:00.000Z"),
    description: "Unposted draft accrual",
    status: JournalEntryStatus.DRAFT,
    sourceType: JournalSourceType.MANUAL,
  });

  // 5. Fixed Asset register entry: 4,800 EUR over 48 months starting 2026-01-01
  await db.insert(fixedAssets).values({
    companyId,
    inventoryNumber: "FA-001",
    name: "CNC Milling Unit",
    acquisitionCost: "4800.0000",
    currency: "EUR",
    acquiredOn: "2026-01-01",
    location: "Plant Hall A",
    responsiblePerson: "Operations Lead",
    status: AssetStatus.COMMISSIONED,
    commissionedOn: "2026-01-01",
    depreciationStartOn: "2026-01-01",
    usefulLifeMonths: 48,
    residualValue: "0.0000",
    fiscalStartMonth: 1,
    bookPolicy: BOOK_POLICY,
  });

  return { companyId, periodId };
}

test("assembles live GL, fixed assets, equity roll-forward, tax regime, saves balanced profit disposition, enforces optimistic revision lock & RBAC, and exports Markdown with disclaimer", async () => {
  const { companyId } = await seedCompanyFixture();

  // 1. Initial GET (VIEWER allowed) auto-assembles live data
  const initialGet = await StatementNotesRepository.getNotes(
    { companyId, fiscalYear: 2026 },
    logger,
    viewerUser,
    defaultLocale,
  );
  expect(initialGet.success).toBe(true);
  if (!initialGet.success) {
    return;
  }

  const assembled = initialGet.data;
  expect(assembled.disclaimer).toBe(STATUTORY_DRAFT_DISCLAIMER);
  expect(assembled.entity.companyName).toBe("Danube Industrial s.r.o.");
  expect(assembled.entity.countryProfile).toBe("SK");
  expect(assembled.entity.statementFramework).toBe("SK_MUJ");
  expect(assembled.entity.taxRegime).toBe(CompanyTaxRegime.STANDARD);
  expect(assembled.entity.periodFrom).toBe("2026-01-01");
  expect(assembled.entity.periodThrough).toBe("2026-12-31");
  expect(assembled.governance.draftEntryCount).toBe(1);
  expect(assembled.governance.hasOpenDrafts).toBe(true);
  expect(assembled.governance.openPeriods).toBe(1);

  expect(assembled.keyBalances.cashAndBank).toBe(10_000);
  expect(assembled.keyBalances.accountsReceivable).toBe(3200);
  expect(assembled.keyBalances.accountsPayable).toBe(4800);
  expect(assembled.keyBalances.fixedAssetsNet).toBe(3600);
  expect(assembled.keyBalances.totalAssets).toBe(16_800);
  expect(assembled.keyBalances.totalLiabilities).toBe(4800);
  expect(assembled.keyBalances.totalEquity).toBe(12_000);
  expect(assembled.keyBalances.netIncome).toBe(2000);
  expect(assembled.keyBalances.isBalanced).toBe(true);

  expect(assembled.fixedAssets.assetCount).toBe(1);
  expect(assembled.fixedAssets.activeCount).toBe(1);
  expect(assembled.fixedAssets.registerGrossCost).toBe(4800);
  expect(assembled.fixedAssets.registerAccumulatedDepreciation).toBeGreaterThan(
    1190,
  );
  expect(assembled.fixedAssets.registerAccumulatedDepreciation).toBeLessThan(
    1210,
  );
  expect(assembled.fixedAssets.glFixedAssetsGross).toBe(4800);
  expect(assembled.fixedAssets.glAccumulatedDepreciation).toBe(1200);
  expect(assembled.fixedAssets.glFixedAssetsNet).toBe(3600);

  expect(assembled.equitySummary.closingEquity).toBe(12_000);
  expect(assembled.equitySummary.reconciles).toBe(true);
  expect(assembled.persistedNote).toBeNull();
  expect(assembled.markdownExport).toContain(STATUTORY_DRAFT_DISCLAIMER);

  // 2. RBAC: VIEWER receives 403 FORBIDDEN on POST
  const viewerWrite = await StatementNotesRepository.saveNotes(
    {
      companyId,
      fiscalYear: 2026,
      status: StatementNoteStatus.DRAFT,
      accountingPoliciesSummary: "Unauthorized edit",
      goingConcernNote: "Going concern",
    },
    logger,
    viewerUser,
    defaultLocale,
  );
  expect(viewerWrite.success).toBe(false);
  if (!viewerWrite.success) {
    expect(viewerWrite.errorType.errorCode).toBe(
      ErrorResponseTypes.FORBIDDEN.errorCode,
    );
  }

  // 3. Unbalanced profit disposition -> 400 VALIDATION_ERROR
  const unbalanced = await StatementNotesRepository.saveNotes(
    {
      companyId,
      fiscalYear: 2026,
      status: StatementNoteStatus.DRAFT,
      accountingPoliciesSummary: "Historical cost",
      goingConcernNote: "Going concern confirmed",
      profitDispositionResolution: {
        competentBody: "General Assembly",
        resolutionDate: "2027-03-31",
        netResult: 2000,
        toLegalReserve: 200,
        toRetainedEarnings: 1000,
        toDividends: 500,
        toLossCoverage: 0,
      },
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(unbalanced.success).toBe(false);
  if (!unbalanced.success) {
    expect(unbalanced.errorType.errorCode).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    );
  }

  // 4. Valid balanced profit disposition save by ACCOUNTANT (never posts GL!)
  const entriesBefore = await db
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(eq(journalEntries.companyId, companyId));

  const savedFirst = await StatementNotesRepository.saveNotes(
    {
      companyId,
      fiscalYear: 2026,
      expectedRevision: 0,
      status: StatementNoteStatus.DRAFT,
      accountingPoliciesSummary:
        "Prepared under Act 431/2002 using historical cost and straight-line depreciation.",
      goingConcernNote:
        "Management confirms the entity continues as a going concern for at least 12 months.",
      subsequentEventsNote: "No material adjusting events occurred after year-end.",
      contingentLiabilitiesNote: "No off-balance-sheet guarantees.",
      profitDispositionResolution: {
        competentBody: "Annual General Meeting",
        resolutionDate: "2027-03-31",
        netResult: 2000,
        toLegalReserve: 200,
        toRetainedEarnings: 1000,
        toDividends: 800,
        toLossCoverage: 0,
        notes: "10% statutory legal reserve allocation proposed.",
      },
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(savedFirst.success).toBe(true);
  if (!savedFirst.success) {
    return;
  }
  expect(savedFirst.data.revision).toBe(1);
  expect(savedFirst.data.disclaimer).toBe(STATUTORY_DRAFT_DISCLAIMER);

  // Verify NO journal entries were created by saving notes
  const entriesAfter = await db
    .select({ id: journalEntries.id })
    .from(journalEntries)
    .where(eq(journalEntries.companyId, companyId));
  expect(entriesAfter).toHaveLength(entriesBefore.length);

  // 5. Stale expectedRevision -> 409 CONFLICT
  const staleSave = await StatementNotesRepository.saveNotes(
    {
      companyId,
      fiscalYear: 2026,
      expectedRevision: 0,
      status: StatementNoteStatus.REVIEWED,
      accountingPoliciesSummary: "Stale overwrite attempt",
      goingConcernNote: "Stale",
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(staleSave.success).toBe(false);
  if (!staleSave.success) {
    expect(staleSave.errorType.errorCode).toBe(
      ErrorResponseTypes.CONFLICT.errorCode,
    );
  }

  // 6. Correct expectedRevision = 1 increments to revision 2 & marks REVIEWED
  const savedSecond = await StatementNotesRepository.saveNotes(
    {
      companyId,
      fiscalYear: 2026,
      expectedRevision: 1,
      status: StatementNoteStatus.REVIEWED,
      accountingPoliciesSummary:
        "Prepared under Act 431/2002 using historical cost and straight-line depreciation.",
      goingConcernNote:
        "Management confirms the entity continues as a going concern for at least 12 months.",
      subsequentEventsNote: "No material adjusting events occurred after year-end.",
      contingentLiabilitiesNote: "No off-balance-sheet guarantees.",
      profitDispositionResolution: {
        competentBody: "Annual General Meeting",
        resolutionDate: "2027-03-31",
        netResult: 2000,
        toLegalReserve: 200,
        toRetainedEarnings: 1000,
        toDividends: 800,
        toLossCoverage: 0,
        notes: "Reviewed by chief accountant; pending AGM approval.",
      },
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(savedSecond.success).toBe(true);
  if (!savedSecond.success) {
    return;
  }
  expect(savedSecond.data.revision).toBe(2);
  expect(savedSecond.data.savedStatus).toBe(StatementNoteStatus.REVIEWED);

  // 7. Reload via GET and verify Markdown + JSON exports include persisted narratives & disposition
  const reloaded = await StatementNotesRepository.getNotes(
    { companyId, fiscalYear: 2026 },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(reloaded.success).toBe(true);
  if (!reloaded.success) {
    return;
  }
  expect(reloaded.data.persistedNote?.revision).toBe(2);
  expect(reloaded.data.persistedNote?.status).toBe(StatementNoteStatus.REVIEWED);
  expect(reloaded.data.markdownExport).toContain("Act 431/2002");
  expect(reloaded.data.markdownExport).toContain("Annual General Meeting");
  expect(reloaded.data.markdownExport).toContain("800.00 EUR");
  expect(reloaded.data.markdownExport).toContain(STATUTORY_DRAFT_DISCLAIMER);
  expect(reloaded.data.jsonExport).toContain("Danube Industrial s.r.o.");

  // 8. Non-member gets 403 FORBIDDEN on both GET and POST
  const outsiderGet = await StatementNotesRepository.getNotes(
    { companyId, fiscalYear: 2026 },
    logger,
    outsiderUser,
    defaultLocale,
  );
  expect(outsiderGet.success).toBe(false);
  if (!outsiderGet.success) {
    expect(outsiderGet.errorType.errorCode).toBe(
      ErrorResponseTypes.FORBIDDEN.errorCode,
    );
  }
});
