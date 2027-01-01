import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { moneyUnit } from "next-vibe/dataflow/dashboard/figures";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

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
import { accountingYearClosings } from "../../year-end/db";
import { openingBridgeLine } from "../../year-end/model";
import { buildEquityChangesCsv } from "./model";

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

let EquityChangesRepository: (typeof import("./repository"))["EquityChangesRepository"];
let BalanceSheetRepository: (typeof import("../balance-sheet/repository"))["BalanceSheetRepository"];

beforeAll(async () => {
  ({ EquityChangesRepository } = await import("./repository"));
  ({ BalanceSheetRepository } = await import("../balance-sheet/repository"));
  await pg.exec(`
    CREATE TABLE companies (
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
    CREATE TABLE company_members (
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
    CREATE TABLE account_nodes (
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
    ${CHART_TEST_DDL}
    ${looseTable(accountingPeriods)}
    CREATE TABLE journal_entries (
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
    CREATE TABLE journal_entry_lines (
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
    CREATE TABLE accounting_year_closings (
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
  `);
});

afterAll(async () => {
  await pg.close();
});

interface TestLedgerContext {
  companyId: string;
  period2025Id: string;
  period2026Id: string;
  accounts: Map<string, string>;
}

async function createCompanyWithPeriods(
  name: string,
  currency = "EUR",
): Promise<TestLedgerContext> {
  const companyId = crypto.randomUUID();
  const period2025Id = crypto.randomUUID();
  const period2026Id = crypto.randomUUID();

  await db.insert(companies).values({
    id: companyId,
    name,
    type: CompanyType.B2B,
    country: "SK",
    currency,
    fiscalYearStart: 1,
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
  await db.insert(accountingPeriods).values([
    {
      id: period2025Id,
      companyId,
      name: "FY 2025",
      startDate: new Date("2025-01-01T00:00:00.000Z"),
      endDate: new Date("2025-12-31T00:00:00.000Z"),
      status: PeriodStatus.OPEN,
    },
    {
      id: period2026Id,
      companyId,
      name: "FY 2026",
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      endDate: new Date("2026-12-31T00:00:00.000Z"),
      status: PeriodStatus.OPEN,
    },
  ]);

  return {
    companyId,
    period2025Id,
    period2026Id,
    accounts: new Map<string, string>(),
  };
}

async function addAccounts(
  ctx: TestLedgerContext,
  defs: ReadonlyArray<{
    code: string;
    name: string;
    type: (typeof AccountType)[keyof typeof AccountType];
    subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype];
  }>,
): Promise<void> {
  const inserted = await db
    .insert(accountNodes)
    .values(
      defs.map((def) => ({
        companyId: ctx.companyId,
        code: def.code,
        name: def.name,
        type: def.type,
        subtype: def.subtype,
      })),
    )
    .returning({ id: accountNodes.id, code: accountNodes.code });
  for (const row of inserted) {
    ctx.accounts.set(row.code, row.id);
  }
}

async function postEntry(
  ctx: TestLedgerContext,
  params: {
    id?: string;
    entryNumber: string;
    date: string;
    periodId: string;
    description: string;
    status?: (typeof JournalEntryStatus)[keyof typeof JournalEntryStatus];
    sourceType?: (typeof JournalSourceType)[keyof typeof JournalSourceType];
    sourceId?: string | null;
    reversalOfId?: string | null;
    reversedById?: string | null;
    lines: ReadonlyArray<{
      code: string;
      type: (typeof LineType)[keyof typeof LineType];
      amount: number;
      currency?: string;
      description?: string | null;
    }>;
  },
): Promise<string> {
  const entryId = params.id ?? crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: entryId,
    companyId: ctx.companyId,
    periodId: params.periodId,
    entryNumber: params.entryNumber,
    date: new Date(`${params.date}T00:00:00.000Z`),
    description: params.description,
    status: params.status ?? JournalEntryStatus.POSTED,
    sourceType: params.sourceType ?? JournalSourceType.MANUAL,
    sourceId: params.sourceId ?? null,
    reversalOfId: params.reversalOfId ?? null,
    reversedById: params.reversedById ?? null,
  });
  const lineValues: Array<{
    journalEntryId: string;
    accountId: string;
    type: (typeof LineType)[keyof typeof LineType];
    amount: number;
    currency: string;
    description: string | null;
    sortOrder: number;
  }> = [];
  for (const [sortOrder, line] of params.lines.entries()) {
    const accountId = ctx.accounts.get(line.code);
    expect(accountId).toBeDefined();
    if (!accountId) {
      return entryId;
    }
    lineValues.push({
      journalEntryId: entryId,
      accountId,
      type: line.type,
      amount: line.amount,
      currency: line.currency ?? "EUR",
      description: line.description ?? null,
      sortOrder,
    });
  }
  await db.insert(journalEntryLines).values(lineValues);
  return entryId;
}

test("equity roll-forward reconciles opening, capital increase, reserve allocation, dividend distribution, net income, reversals, excludes drafts, and ties exactly to Balance Sheet", async () => {
  const ctx = await createCompanyWithPeriods("Equity RollForward Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "221",
      name: "Main Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "411",
      name: "Share Capital",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
    {
      code: "421",
      name: "Legal Reserve Fund",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
    {
      code: "428",
      name: "Retained Earnings",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.RETAINED_EARNINGS,
    },
    {
      code: "602",
      name: "Service Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      code: "518",
      name: "Operating Expenses",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
  ]);

  // 2025 Opening Equity: 10,000 Share Capital + 3,000 Retained Earnings = 13,000
  await postEntry(ctx, {
    entryNumber: "JE-2025-001",
    date: "2025-12-15",
    periodId: ctx.period2025Id,
    description: "Initial capital & opening retained earnings",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 13_000 },
      { code: "411", type: LineType.CREDIT, amount: 10_000 },
      { code: "428", type: LineType.CREDIT, amount: 3000 },
    ],
  });

  // 2026 Capital increase: +5,000.25
  await postEntry(ctx, {
    entryNumber: "JE-2026-001",
    date: "2026-02-01",
    periodId: ctx.period2026Id,
    description: "Shareholder capital increase",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 5000.25 },
      { code: "411", type: LineType.CREDIT, amount: 5000.25 },
    ],
  });

  // 2026 Legal reserve allocation (internal equity-to-equity): DR 428 / CR 421 500.00
  await postEntry(ctx, {
    entryNumber: "JE-2026-002",
    date: "2026-03-15",
    periodId: ctx.period2026Id,
    description: "Statutory legal reserve allocation",
    lines: [
      { code: "428", type: LineType.DEBIT, amount: 500 },
      { code: "421", type: LineType.CREDIT, amount: 500 },
    ],
  });

  // 2026 Dividend distribution: DR 428 / CR 221 1,250.50
  await postEntry(ctx, {
    entryNumber: "JE-2026-003",
    date: "2026-04-10",
    periodId: ctx.period2026Id,
    description: "Approved dividend payout",
    lines: [
      { code: "428", type: LineType.DEBIT, amount: 1250.5 },
      { code: "221", type: LineType.CREDIT, amount: 1250.5 },
    ],
  });

  // 2026 Net profit: Revenue 4,200.75 - Expense 1,100.25 = +3,100.50
  await postEntry(ctx, {
    entryNumber: "JE-2026-004",
    date: "2026-06-01",
    periodId: ctx.period2026Id,
    description: "Consulting revenue",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 4200.75 },
      { code: "602", type: LineType.CREDIT, amount: 4200.75 },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-2026-005",
    date: "2026-07-01",
    periodId: ctx.period2026Id,
    description: "Operating expenses",
    lines: [
      { code: "518", type: LineType.DEBIT, amount: 1100.25 },
      { code: "221", type: LineType.CREDIT, amount: 1100.25 },
    ],
  });

  // Reversed dividend entry pair -> must cancel out to 0
  const origId = crypto.randomUUID();
  const revId = crypto.randomUUID();
  await postEntry(ctx, {
    id: origId,
    entryNumber: "JE-2026-006",
    date: "2026-08-01",
    periodId: ctx.period2026Id,
    description: "Duplicate dividend (reversed)",
    status: JournalEntryStatus.REVERSED,
    reversedById: revId,
    lines: [
      { code: "428", type: LineType.DEBIT, amount: 400 },
      { code: "221", type: LineType.CREDIT, amount: 400 },
    ],
  });
  await postEntry(ctx, {
    id: revId,
    entryNumber: "JE-2026-007",
    date: "2026-08-02",
    periodId: ctx.period2026Id,
    description: "Reversal of duplicate dividend",
    status: JournalEntryStatus.POSTED,
    reversalOfId: origId,
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 400 },
      { code: "428", type: LineType.CREDIT, amount: 400 },
    ],
  });

  // Unposted DRAFT entry -> must be excluded
  await postEntry(ctx, {
    entryNumber: "JE-2026-DRAFT",
    date: "2026-09-01",
    periodId: ctx.period2026Id,
    description: "Unposted draft capital injection",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 77_777 },
      { code: "411", type: LineType.CREDIT, amount: 77_777 },
    ],
  });

  const eqRes = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(eqRes.success).toBe(true);
  if (!eqRes.success) {
    return;
  }

  const bsRes = await BalanceSheetRepository.getBalanceSheet(
    {
      companyId: ctx.companyId,
      asOfDate: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(bsRes.success).toBe(true);
  if (!bsRes.success) {
    return;
  }

  const eq = eqRes.data;
  expect(eq.reportCurrency).toBe("EUR");
  expect(eq.openingEquity).toBe(13_000);
  expect(eq.capitalMovements).toBe(5000.25);
  expect(eq.capitalContributions).toBe(5000.25);
  expect(eq.dividendsDistributions).toBe(-1250.5);
  expect(eq.retainedEarningsMovements).toBe(-1750.5);
  expect(eq.reserveMovements).toBe(500);
  expect(eq.netIncome).toBe(3100.5);
  expect(eq.closingEquity).toBe(19_850.25);
  expect(eq.computedClosingEquity).toBe(19_850.25);
  expect(eq.difference).toBe(0);
  expect(eq.reconciles).toBe(true);

  // Exact tie-out against Balance Sheet totalEquity
  expect(eq.closingEquity).toBe(bsRes.data.totalEquity);
  expect(bsRes.data.isBalanced).toBe(true);

  // Column-by-column verification
  const closingRow = eq.matrix.find((r) => r.rowKey === "closingBalance");
  expect(closingRow).toEqual({
    rowKey: "closingBalance",
    shareCapital: 15_000.25,
    reserves: 500,
    retainedEarnings: 1249.5,
    currentPeriodResult: 3100.5,
    total: 19_850.25,
  });

  const reserveRow = eq.matrix.find(
    (r) => r.rowKey === "priorPeriodAndReserves",
  );
  expect(reserveRow).toEqual({
    rowKey: "priorPeriodAndReserves",
    shareCapital: 0,
    reserves: 500,
    retainedEarnings: -500,
    currentPeriodResult: 0,
    total: 0,
  });

  // CSV export helper
  const csv = buildEquityChangesCsv({
    companyName: eq.reportCompanyName,
    fromDate: "2026-01-01",
    toDate: "2026-12-31",
    currency: eq.reportCurrency,
    headers: {
      company: "Company",
      from: "From",
      to: "To",
      currency: "Currency",
      row: "Movement",
      shareCapital: "Share Capital",
      reserves: "Reserves",
      retainedEarnings: "Retained Earnings",
      currentPeriodResult: "Current Result",
      total: "Total",
    },
    rowLabels: {
      openingBalance: "Opening balance",
      netIncome: "Net income",
      capitalContributions: "Capital contributions",
      dividendsDistributions: "Dividends",
      priorPeriodAndReserves: "Reserves & transfers",
      closingBalance: "Closing balance",
    },
    report: eq,
  });
  expect(csv).not.toBeNull();
  expect(csv?.filename).toBe(
    "equity-changes-equity-rollforward-co-eur-2026-01-01-to-2026-12-31.csv",
  );
  expect(csv?.content).toContain("19850.25");
});

test("excludes 710/702 closing journals and 701 opening bridges across closed year, new year, and cross-year window", async () => {
  const ctx = await createCompanyWithPeriods("YearEnd Equity SK Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "221",
      name: "Bankové účty",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "411",
      name: "Základné imanie",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
    {
      code: "431",
      name: "Výsledok hospodárenia v schvaľovaní",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.RETAINED_EARNINGS,
    },
    {
      code: "602",
      name: "Tržby z predaja služieb",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      code: "701",
      name: "Začiatočný účet súvahový",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
    {
      code: "702",
      name: "Konečný účet súvahový",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
    {
      code: "710",
      name: "Účet ziskov a strát",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  // FY 2025 ordinary postings
  await postEntry(ctx, {
    entryNumber: "JE-2025-100",
    date: "2025-01-10",
    periodId: ctx.period2025Id,
    description: "Capital contribution",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 10_000 },
      { code: "411", type: LineType.CREDIT, amount: 10_000 },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-2025-200",
    date: "2025-08-15",
    periodId: ctx.period2025Id,
    description: "FY 2025 service revenue",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 2000 },
      { code: "602", type: LineType.CREDIT, amount: 2000 },
    ],
  });

  // Finalize FY 2025 year-end close (710/702 + 701 opening bridge)
  const closingId = crypto.randomUUID();
  const nominalId = await postEntry(ctx, {
    entryNumber: "JE-2025-CLOSE-710",
    date: "2025-12-31",
    periodId: ctx.period2025Id,
    description: "year-end.nominal",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { code: "602", type: LineType.DEBIT, amount: 2000 },
      { code: "710", type: LineType.CREDIT, amount: 2000 },
    ],
  });
  const resultId = await postEntry(ctx, {
    entryNumber: "JE-2025-CLOSE-RES",
    date: "2025-12-31",
    periodId: ctx.period2025Id,
    description: "year-end.result",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { code: "710", type: LineType.DEBIT, amount: 2000 },
      { code: "431", type: LineType.CREDIT, amount: 2000 },
    ],
  });
  const balanceId = await postEntry(ctx, {
    entryNumber: "JE-2025-CLOSE-702",
    date: "2025-12-31",
    periodId: ctx.period2025Id,
    description: "year-end.balance",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { code: "702", type: LineType.DEBIT, amount: 12_000 },
      { code: "221", type: LineType.CREDIT, amount: 12_000 },
      { code: "411", type: LineType.DEBIT, amount: 10_000 },
      { code: "431", type: LineType.DEBIT, amount: 2000 },
      { code: "702", type: LineType.CREDIT, amount: 12_000 },
    ],
  });
  const openingId = await postEntry(ctx, {
    entryNumber: "JE-2026-OPEN-701",
    date: "2026-01-01",
    periodId: ctx.period2026Id,
    description: "year-end.opening",
    sourceType: JournalSourceType.MANUAL,
    sourceId: closingId,
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 12_000 },
      {
        code: "701",
        type: LineType.CREDIT,
        amount: 12_000,
        description: openingBridgeLine,
      },
      {
        code: "701",
        type: LineType.DEBIT,
        amount: 10_000,
        description: openingBridgeLine,
      },
      { code: "411", type: LineType.CREDIT, amount: 10_000 },
      {
        code: "701",
        type: LineType.DEBIT,
        amount: 2000,
        description: openingBridgeLine,
      },
      { code: "431", type: LineType.CREDIT, amount: 2000 },
    ],
  });

  await db.insert(accountingYearClosings).values({
    id: closingId,
    companyId: ctx.companyId,
    yearStart: "2025-01-01",
    yearEnd: "2025-12-31",
    closingPeriodId: ctx.period2025Id,
    openingPeriodId: ctx.period2026Id,
    previewToken: "test-token",
    postedBy: accountantUser.id,
    postedAt: new Date("2026-01-01T00:00:00.000Z"),
    evidence: {
      eligibility: "OK",
      reconciliation: "OK",
      fx: "OK",
      depreciation: "OK",
      provisions: "OK",
      stocktake: "OK",
      tax: "OK",
      assessedTax: "0.0000",
    },
    snapshot: {
      summary: {
        from: "2025-01-01",
        through: "2025-12-31",
        nextFrom: "2026-01-01",
        currency: "EUR",
        profile: "SK",
        debit: "12000.0000",
        credit: "12000.0000",
        difference: "0.0000",
        beforeTax: "2000.0000",
        currentTax: "0.0000",
        result: "2000.0000",
        retainedProfit: "2000.0000",
        retainedLoss: "0.0000",
      },
      accounts: [],
      plan: [],
    },
    postings: [
      { stage: "nominal", entryId: nominalId, entryNumber: "JE-2025-CLOSE-710" },
      { stage: "result", entryId: resultId, entryNumber: "JE-2025-CLOSE-RES" },
      { stage: "balance", entryId: balanceId, entryNumber: "JE-2025-CLOSE-702" },
      { stage: "opening", entryId: openingId, entryNumber: "JE-2026-OPEN-701" },
    ],
  });

  // FY 2026 ordinary posting
  await postEntry(ctx, {
    entryNumber: "JE-2026-300",
    date: "2026-03-15",
    periodId: ctx.period2026Id,
    description: "FY 2026 cash sale",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 500 },
      { code: "602", type: LineType.CREDIT, amount: 500 },
    ],
  });

  // 1. Closed FY 2025
  const fy2025 = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      from: new Date("2025-01-01T00:00:00.000Z"),
      to: new Date("2025-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(fy2025.success).toBe(true);
  if (!fy2025.success) {
    return;
  }
  expect(fy2025.data.openingEquity).toBe(0);
  expect(fy2025.data.capitalContributions).toBe(10_000);
  expect(fy2025.data.netIncome).toBe(2000);
  expect(fy2025.data.closingEquity).toBe(12_000);
  expect(fy2025.data.reconciles).toBe(true);
  expect(fy2025.data.accounts.some((a) => ["701", "702", "710"].includes(a.code))).toBe(false);

  // 2. Post-close FY 2026 (no double-counting of 10,000 capital or 2,000 result)
  const fy2026 = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(fy2026.success).toBe(true);
  if (!fy2026.success) {
    return;
  }
  expect(fy2026.data.openingEquity).toBe(12_000);
  expect(fy2026.data.capitalMovements).toBe(0);
  expect(fy2026.data.netIncome).toBe(500);
  expect(fy2026.data.closingEquity).toBe(12_500);
  expect(fy2026.data.reconciles).toBe(true);
  expect(fy2026.data.difference).toBe(0);

  // 3. Cross-year window spanning year-end close
  const crossYear = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      from: new Date("2025-06-01T00:00:00.000Z"),
      to: new Date("2026-06-30T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(crossYear.success).toBe(true);
  if (!crossYear.success) {
    return;
  }
  expect(crossYear.data.openingEquity).toBe(10_000);
  expect(crossYear.data.netIncome).toBe(2500);
  expect(crossYear.data.closingEquity).toBe(12_500);
  expect(crossYear.data.reconciles).toBe(true);
  expect(crossYear.data.difference).toBe(0);
});

test("rejects unvalued mixed currencies with 409 CONFLICT and enforces VIEWER/outsider RBAC", async () => {
  const ctx = await createCompanyWithPeriods("Mixed Equity Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "221",
      name: "Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "411",
      name: "Share Capital",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
  ]);

  await postEntry(ctx, {
    entryNumber: "JE-EUR-1",
    date: "2026-02-01",
    periodId: ctx.period2026Id,
    description: "EUR capital",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 1000, currency: "EUR" },
      { code: "411", type: LineType.CREDIT, amount: 1000, currency: "EUR" },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-USD-1",
    date: "2026-02-02",
    periodId: ctx.period2026Id,
    description: "Unvalued USD capital",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 500, currency: "USD" },
      { code: "411", type: LineType.CREDIT, amount: 500, currency: "USD" },
    ],
  });

  // Mixed currencies without filter -> 409 CONFLICT
  const mixed = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(mixed.success).toBe(false);
  if (!mixed.success) {
    expect(mixed.errorType.errorCode).toBe(
      ErrorResponseTypes.CONFLICT.errorCode,
    );
  }

  // Explicit USD filter succeeds for VIEWER
  const usdViewer = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      currency: "USD",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    viewerUser,
    defaultLocale,
  );
  expect(usdViewer.success).toBe(true);
  if (usdViewer.success) {
    expect(usdViewer.data.reportCurrency).toBe("USD");
    expect(usdViewer.data.closingEquity).toBe(500);
    expect(usdViewer.data.reconciles).toBe(true);
  }

  const { AccountingFiguresRepository } = await import(
    "../../figures/repository"
  );
  const figures = await AccountingFiguresRepository.read(
    viewerUser,
    {
      companyId: ctx.companyId,
      figures: ["equity", "equityIncome", "capitalMovements", "dividends"],
      statementCurrency: "USD",
      statementExactRange: true,
      range: { from: new Date("2026-01-01"), to: new Date("2027-01-01") },
    },
    logger,
    defaultLocale,
  );
  expect(
    figures.success && [
      figures.data.equity?.current.value,
      figures.data.equity?.unit,
      figures.data.equityIncome?.current.value,
      figures.data.capitalMovements?.current.value,
      figures.data.dividends?.current.value,
    ],
  ).toEqual([500, moneyUnit("USD"), 0, 500, 0]);

  // Non-member receives 403 FORBIDDEN
  const forbidden = await EquityChangesRepository.getEquityChanges(
    {
      companyId: ctx.companyId,
      currency: "EUR",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    outsiderUser,
    defaultLocale,
  );
  expect(forbidden.success).toBe(false);
  if (!forbidden.success) {
    expect(forbidden.errorType.errorCode).toBe(
      ErrorResponseTypes.FORBIDDEN.errorCode,
    );
  }
});
