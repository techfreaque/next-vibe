import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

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
import { buildFinancialAnalysisCsv, computeFinancialAnalysis } from "./model";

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

let FinancialAnalysisRepository: (typeof import("./repository"))["FinancialAnalysisRepository"];

beforeAll(async () => {
  ({ FinancialAnalysisRepository } = await import("./repository"));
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
    CREATE TABLE accounting_periods (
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
  for (const def of defs) {
    const id = crypto.randomUUID();
    await db.insert(accountNodes).values({
      id,
      companyId: ctx.companyId,
      code: def.code,
      name: def.name,
      type: def.type,
      subtype: def.subtype,
    });
    ctx.accounts.set(def.code, id);
  }
}

async function postJournal(
  ctx: TestLedgerContext,
  params: {
    entryNumber: string;
    date: string;
    periodId: string;
    description: string;
    status?: (typeof JournalEntryStatus)[keyof typeof JournalEntryStatus];
    sourceType?: (typeof JournalSourceType)[keyof typeof JournalSourceType];
    sourceId?: string;
    lines: ReadonlyArray<{
      code: string;
      type: (typeof LineType)[keyof typeof LineType];
      amount: number;
      currency?: string;
      functionalAmount?: number;
      functionalCurrency?: string;
      description?: string;
    }>;
  },
): Promise<string> {
  const entryId = crypto.randomUUID();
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
  });

  await db.insert(journalEntryLines).values(
    params.lines.map((line, index) => {
      const accountId = ctx.accounts.get(line.code);
      if (!accountId) {
        return {
          journalEntryId: entryId,
          accountId: crypto.randomUUID(),
          type: line.type,
          amount: line.amount,
          currency: line.currency ?? "EUR",
          sortOrder: index,
        };
      }
      return {
        journalEntryId: entryId,
        accountId,
        type: line.type,
        amount: line.amount,
        currency: line.currency ?? "EUR",
        functionalAmount: line.functionalAmount ?? null,
        functionalCurrency: line.functionalCurrency ?? null,
        description: line.description ?? params.description,
        sortOrder: index,
      };
    }),
  );

  return entryId;
}

const STANDARD_ACCOUNTS = [
  {
    code: "1010",
    name: "Main Bank",
    type: AccountType.ASSET,
    subtype: AccountSubtype.BANK,
  },
  {
    code: "1100",
    name: "Accounts Receivable",
    type: AccountType.ASSET,
    subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
  },
  {
    code: "1200",
    name: "Inventory",
    type: AccountType.ASSET,
    subtype: AccountSubtype.INVENTORY,
  },
  {
    code: "1300",
    name: "Prepaid Expenses",
    type: AccountType.ASSET,
    subtype: AccountSubtype.PREPAID,
  },
  {
    code: "1500",
    name: "Production Equipment",
    type: AccountType.ASSET,
    subtype: AccountSubtype.FIXED_ASSET,
  },
  {
    code: "1590",
    name: "Accumulated Depreciation",
    type: AccountType.ASSET,
    subtype: AccountSubtype.FIXED_ASSET,
  },
  {
    code: "2010",
    name: "Accounts Payable",
    type: AccountType.LIABILITY,
    subtype: AccountSubtype.ACCOUNTS_PAYABLE,
  },
  {
    code: "2020",
    name: "Accrued Liabilities",
    type: AccountType.LIABILITY,
    subtype: AccountSubtype.ACCRUED_LIABILITY,
  },
  {
    code: "2100",
    name: "Short-Term Credit Line",
    type: AccountType.LIABILITY,
    subtype: AccountSubtype.SHORT_TERM_DEBT,
  },
  {
    code: "2500",
    name: "Long-Term Bank Loan",
    type: AccountType.LIABILITY,
    subtype: AccountSubtype.LONG_TERM_DEBT,
  },
  {
    code: "3000",
    name: "Share Capital",
    type: AccountType.EQUITY,
    subtype: AccountSubtype.SHARE_CAPITAL,
  },
  {
    code: "3100",
    name: "Retained Earnings",
    type: AccountType.EQUITY,
    subtype: AccountSubtype.RETAINED_EARNINGS,
  },
  {
    code: "4000",
    name: "Product Sales Revenue",
    type: AccountType.REVENUE,
    subtype: AccountSubtype.REVENUE_SALES,
  },
  {
    code: "5000",
    name: "Cost of Goods Sold",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.COGS,
  },
  {
    code: "5100",
    name: "Payroll Expense",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.PAYROLL,
  },
  {
    code: "5200",
    name: "Rent Expense",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.RENT,
  },
  {
    code: "551",
    name: "Depreciation Expense",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.OTHER,
  },
  {
    code: "562",
    name: "Interest Expense",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.FINANCIAL_EXPENSE,
  },
  {
    code: "591",
    name: "Income Tax Expense",
    type: AccountType.EXPENSE,
    subtype: AccountSubtype.TAX_EXPENSE,
  },
] as const;

test("computes exact arithmetic for all ratios, DuPont identity, vertical common-size 100%, and draft risk scores with YoY deltas", async () => {
  const ctx = await createCompanyWithPeriods("Exact Ratios Corp");
  await addAccounts(ctx, STANDARD_ACCOUNTS);

  // --- FY 2025 (prior period: 365 days) ---
  await postJournal(ctx, {
    entryNumber: "JE-25-01",
    date: "2025-01-05",
    periodId: ctx.period2025Id,
    description: "Initial equity & financing",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 75_000 },
      { code: "3000", type: LineType.CREDIT, amount: 50_000 },
      { code: "2500", type: LineType.CREDIT, amount: 20_000 },
      { code: "2100", type: LineType.CREDIT, amount: 5000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-02",
    date: "2025-01-15",
    periodId: ctx.period2025Id,
    description: "Equipment purchase",
    lines: [
      { code: "1500", type: LineType.DEBIT, amount: 40_000 },
      { code: "1010", type: LineType.CREDIT, amount: 40_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-03",
    date: "2025-02-01",
    periodId: ctx.period2025Id,
    description: "Inventory purchase and partial AP settlement",
    lines: [
      { code: "1200", type: LineType.DEBIT, amount: 40_000 },
      { code: "2010", type: LineType.CREDIT, amount: 40_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-04",
    date: "2025-03-01",
    periodId: ctx.period2025Id,
    description: "Pay supplier AP",
    lines: [
      { code: "2010", type: LineType.DEBIT, amount: 30_000 },
      { code: "1010", type: LineType.CREDIT, amount: 30_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-05",
    date: "2025-04-01",
    periodId: ctx.period2025Id,
    description: "Prepaid insurance",
    lines: [
      { code: "1300", type: LineType.DEBIT, amount: 3000 },
      { code: "1010", type: LineType.CREDIT, amount: 3000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-06",
    date: "2025-06-01",
    periodId: ctx.period2025Id,
    description: "Sales on credit",
    lines: [
      { code: "1100", type: LineType.DEBIT, amount: 100_000 },
      { code: "4000", type: LineType.CREDIT, amount: 100_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-07",
    date: "2025-07-01",
    periodId: ctx.period2025Id,
    description: "Customer collection",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 80_000 },
      { code: "1100", type: LineType.CREDIT, amount: 80_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-25-08",
    date: "2025-08-01",
    periodId: ctx.period2025Id,
    description: "COGS, payroll, rent accrual, depreciation, interest, tax",
    lines: [
      { code: "5000", type: LineType.DEBIT, amount: 30_000 },
      { code: "1200", type: LineType.CREDIT, amount: 30_000 },
      { code: "5100", type: LineType.DEBIT, amount: 25_000 },
      { code: "1010", type: LineType.CREDIT, amount: 25_000 },
      { code: "5200", type: LineType.DEBIT, amount: 5000 },
      { code: "2020", type: LineType.CREDIT, amount: 5000 },
      { code: "551", type: LineType.DEBIT, amount: 4000 },
      { code: "1590", type: LineType.CREDIT, amount: 4000 },
      { code: "562", type: LineType.DEBIT, amount: 2000 },
      { code: "1010", type: LineType.CREDIT, amount: 2000 },
      { code: "591", type: LineType.DEBIT, amount: 4000 },
      { code: "1010", type: LineType.CREDIT, amount: 4000 },
    ],
  });

  // --- FY 2026 (current period: 365 days) ---
  // Stronger revenue (150,000), higher COGS (45,000), payroll (30,000), rent (6,000),
  // depreciation (5,000), interest (3,000), tax (7,000) => EBIT=64,000, EBITDA=69,000, PBT=61,000, NetProfit=54,000
  await postJournal(ctx, {
    entryNumber: "JE-26-01",
    date: "2026-03-01",
    periodId: ctx.period2026Id,
    description: "2026 inventory purchase",
    lines: [
      { code: "1200", type: LineType.DEBIT, amount: 50_000 },
      { code: "2010", type: LineType.CREDIT, amount: 50_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-26-02",
    date: "2026-04-01",
    periodId: ctx.period2026Id,
    description: "2026 supplier payment",
    lines: [
      { code: "2010", type: LineType.DEBIT, amount: 45_000 },
      { code: "1010", type: LineType.CREDIT, amount: 45_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-26-03",
    date: "2026-06-01",
    periodId: ctx.period2026Id,
    description: "2026 credit sales",
    lines: [
      { code: "1100", type: LineType.DEBIT, amount: 150_000 },
      { code: "4000", type: LineType.CREDIT, amount: 150_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-26-04",
    date: "2026-07-15",
    periodId: ctx.period2026Id,
    description: "2026 customer collections",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 140_000 },
      { code: "1100", type: LineType.CREDIT, amount: 140_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-26-05",
    date: "2026-10-01",
    periodId: ctx.period2026Id,
    description: "2026 COGS and operating/financing/tax expenses",
    lines: [
      { code: "5000", type: LineType.DEBIT, amount: 45_000 },
      { code: "1200", type: LineType.CREDIT, amount: 45_000 },
      { code: "5100", type: LineType.DEBIT, amount: 30_000 },
      { code: "1010", type: LineType.CREDIT, amount: 30_000 },
      { code: "5200", type: LineType.DEBIT, amount: 6000 },
      { code: "2020", type: LineType.CREDIT, amount: 6000 },
      { code: "551", type: LineType.DEBIT, amount: 5000 },
      { code: "1590", type: LineType.CREDIT, amount: 5000 },
      { code: "562", type: LineType.DEBIT, amount: 3000 },
      { code: "1010", type: LineType.CREDIT, amount: 3000 },
      { code: "591", type: LineType.DEBIT, amount: 7000 },
      { code: "1010", type: LineType.CREDIT, amount: 7000 },
    ],
  });

  // Draft entry MUST be excluded from all metrics!
  await postJournal(ctx, {
    entryNumber: "JE-26-DRAFT",
    date: "2026-11-01",
    periodId: ctx.period2026Id,
    description: "Unposted draft noise",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 999_999 },
      { code: "4000", type: LineType.CREDIT, amount: 999_999 },
    ],
  });

  // Call for 2026 without explicit compareFrom/compareTo -> defaults to 2025-01-01..2025-12-31
  const result = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    viewerUser,
    defaultLocale,
  );

  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }

  const d = result.data;
  expect(d.reportCurrency).toBe("EUR");
  expect(d.periodDays).toBe(365);
  expect(d.comparePeriodDays).toBe(365);
  expect(d.compareFromResponse.toISOString().slice(0, 10)).toBe("2025-01-01");
  expect(d.compareToResponse.toISOString().slice(0, 10)).toBe("2025-12-31");

  // --- Verify Prior (2025) Base Totals & Exact Ratios ---
  expect(d.baseTotals.prior.revenue).toBe(100_000);
  expect(d.baseTotals.prior.cogs).toBe(30_000);
  expect(d.baseTotals.prior.grossProfit).toBe(70_000);
  expect(d.baseTotals.prior.operatingExpenses).toBe(34_000);
  expect(d.baseTotals.prior.depreciationAmortization).toBe(4000);
  expect(d.baseTotals.prior.ebit).toBe(36_000);
  expect(d.baseTotals.prior.ebitda).toBe(40_000);
  expect(d.baseTotals.prior.interestExpense).toBe(2000);
  expect(d.baseTotals.prior.pbt).toBe(34_000);
  expect(d.baseTotals.prior.taxExpense).toBe(4000);
  expect(d.baseTotals.prior.netProfit).toBe(30_000);
  expect(d.baseTotals.prior.cash).toBe(51_000);
  expect(d.baseTotals.prior.accountsReceivable).toBe(20_000);
  expect(d.baseTotals.prior.inventory).toBe(10_000);
  expect(d.baseTotals.prior.prepaid).toBe(3000);
  expect(d.baseTotals.prior.currentAssets).toBe(84_000);
  expect(d.baseTotals.prior.nonCurrentAssets).toBe(36_000);
  expect(d.baseTotals.prior.totalAssets).toBe(120_000);
  expect(d.baseTotals.prior.shortTermLiabilities).toBe(20_000);
  expect(d.baseTotals.prior.totalLiabilities).toBe(40_000);
  expect(d.baseTotals.prior.totalEquity).toBe(80_000);

  expect(d.liquidity.cashRatio.prior).toBeCloseTo(2.55, 10);
  expect(d.liquidity.quickRatio.prior).toBeCloseTo(3.7, 10);
  expect(d.liquidity.currentRatio.prior).toBeCloseTo(4.2, 10);
  expect(d.liquidity.netWorkingCapital.prior).toBe(64_000);
  expect(d.liquidity.operatingWorkingCapital.prior).toBe(18_000);

  expect(d.profitability.grossMargin.prior).toBeCloseTo(0.7, 10);
  expect(d.profitability.operatingMargin.prior).toBeCloseTo(0.36, 10);
  expect(d.profitability.ebit.prior).toBe(36_000);
  expect(d.profitability.ebitda.prior).toBe(40_000);
  expect(d.profitability.ebitdaMargin.prior).toBeCloseTo(0.4, 10);
  expect(d.profitability.netMargin.prior).toBeCloseTo(0.3, 10);
  expect(d.profitability.roa.prior).toBeCloseTo(0.3, 10);
  expect(d.profitability.roe.prior).toBeCloseTo(0.375, 10);
  expect(d.profitability.roce.prior).toBeCloseTo(0.36, 10);

  expect(d.debt.debtRatio.prior).toBeCloseTo(40_000 / 120_000, 10);
  expect(d.debt.equityRatio.prior).toBeCloseTo(80_000 / 120_000, 10);
  expect(d.debt.debtToEquity.prior).toBeCloseTo(0.5, 10);
  expect(d.debt.netDebt.prior).toBe(-26_000);
  expect(d.debt.debtToEbitda.prior).toBeCloseTo(0.625, 10);
  expect(d.debt.interestCoverage.prior).toBeCloseTo(18, 10);

  expect(d.efficiency.assetTurnover.prior).toBeCloseTo(100_000 / 120_000, 10);
  expect(d.efficiency.inventoryTurnover.prior).toBeCloseTo(3, 10);
  expect(d.efficiency.receivablesTurnover.prior).toBeCloseTo(5, 10);
  expect(d.efficiency.payablesTurnover.prior).toBeCloseTo(6.4, 10);
  expect(d.efficiency.dso.prior).toBeCloseTo(73, 10);
  expect(d.efficiency.dio.prior).toBeCloseTo((10_000 / 30_000) * 365, 10);
  expect(d.efficiency.dpo.prior).toBeCloseTo((10_000 / 64_000) * 365, 10);
  expect(d.efficiency.cashConversionCycle.prior).toBeCloseTo(
    73 + (10_000 / 30_000) * 365 - (10_000 / 64_000) * 365,
    10,
  );

  // --- Verify Current (2026) Base Totals & Exact Ratios ---
  // Bank = 51,000 - 45,000 + 140,000 - 30,000 - 3,000 - 7,000 = 106,000
  // AR = 20,000 + 150,000 - 140,000 = 30,000
  // Inventory = 10,000 + 50,000 - 45,000 = 15,000
  // Prepaid = 3,000
  // CurrentAssets = 154,000; NonCurrentAssets = 36,000 - 5,000 = 31,000; TotalAssets = 185,000
  // AP = 10,000 + 50,000 - 45,000 = 15,000; Accrued = 5,000 + 6,000 = 11,000; STDebt = 5,000
  // ShortTermLiab = 31,000; LTDebt = 20,000; TotalLiab = 51,000
  // TotalEquity = 50,000 + 30,000 (2025) + 54,000 (2026) = 134,000 (Assets 185,000 === 51,000 + 134,000)
  expect(d.baseTotals.current.revenue).toBe(150_000);
  expect(d.baseTotals.current.ebit).toBe(64_000);
  expect(d.baseTotals.current.ebitda).toBe(69_000);
  expect(d.baseTotals.current.netProfit).toBe(54_000);
  expect(d.baseTotals.current.totalAssets).toBe(185_000);
  expect(d.baseTotals.current.totalLiabilities).toBe(51_000);
  expect(d.baseTotals.current.totalEquity).toBe(134_000);
  expect(d.liquidity.quickRatioAlert).toBe(false);

  expect(d.liquidity.cashRatio.current).toBeCloseTo(106_000 / 31_000, 10);
  expect(d.liquidity.quickRatio.current).toBeCloseTo(139_000 / 31_000, 10);
  expect(d.liquidity.currentRatio.current).toBeCloseTo(154_000 / 31_000, 10);
  expect(d.liquidity.netWorkingCapital.current).toBe(123_000);
  expect(d.liquidity.netWorkingCapital.delta).toBe(123_000 - 64_000);
  expect(d.liquidity.operatingWorkingCapital.current).toBe(
    30_000 + 15_000 + 3000 - 15_000 - 11_000,
  );

  expect(d.profitability.grossMargin.current).toBeCloseTo(105_000 / 150_000, 10);
  expect(d.profitability.operatingMargin.current).toBeCloseTo(64_000 / 150_000, 10);
  expect(d.profitability.ebitdaMargin.current).toBeCloseTo(69_000 / 150_000, 10);
  expect(d.profitability.netMargin.current).toBeCloseTo(54_000 / 150_000, 10);
  expect(d.profitability.roa.current).toBeCloseTo(64_000 / 185_000, 10);
  expect(d.profitability.roe.current).toBeCloseTo(54_000 / 134_000, 10);
  expect(d.profitability.roce.current).toBeCloseTo(
    64_000 / (185_000 - 31_000),
    10,
  );
  expect(d.profitability.roe.delta).toBeCloseTo(
    54_000 / 134_000 - 30_000 / 80_000,
    10,
  );

  expect(d.debt.debtRatio.current).toBeCloseTo(51_000 / 185_000, 10);
  expect(d.debt.equityRatio.current).toBeCloseTo(134_000 / 185_000, 10);
  expect(d.debt.debtToEquity.current).toBeCloseTo(51_000 / 134_000, 10);
  expect(d.debt.netDebt.current).toBe(25_000 - 106_000);
  expect(d.debt.debtToEbitda.current).toBeCloseTo(25_000 / 69_000, 10);
  expect(d.debt.interestCoverage.current).toBeCloseTo(64_000 / 3000, 10);

  expect(d.efficiency.assetTurnover.current).toBeCloseTo(150_000 / 185_000, 10);
  expect(d.efficiency.inventoryTurnover.current).toBeCloseTo(45_000 / 15_000, 10);
  expect(d.efficiency.receivablesTurnover.current).toBeCloseTo(
    150_000 / 30_000,
    10,
  );
  expect(d.efficiency.payablesTurnover.current).toBeCloseTo(
    (45_000 + 41_000) / 15_000,
    10,
  );
  expect(d.efficiency.dso.current).toBeCloseTo((30_000 / 150_000) * 365, 10);
  expect(d.efficiency.dio.current).toBeCloseTo((15_000 / 45_000) * 365, 10);
  expect(d.efficiency.dpo.current).toBeCloseTo((15_000 / 86_000) * 365, 10);
  expect(d.efficiency.cashConversionCycle.current).toBeCloseTo(
    (30_000 / 150_000) * 365 +
      (15_000 / 45_000) * 365 -
      (15_000 / 86_000) * 365,
    10,
  );

  // --- DuPont 3-Factor Identity & Shapley Sum ---
  expect(d.dupont.netProfitMargin.current).not.toBeNull();
  expect(d.dupont.assetTurnover.current).not.toBeNull();
  expect(d.dupont.equityMultiplier.current).not.toBeNull();
  if (
    d.dupont.netProfitMargin.current !== null &&
    d.dupont.assetTurnover.current !== null &&
    d.dupont.equityMultiplier.current !== null &&
    d.profitability.roe.current !== null &&
    d.dupont.reconstructedRoe.current !== null &&
    d.dupont.reconstructedRoe.delta !== null &&
    d.dupont.marginImpact !== null &&
    d.dupont.efficiencyImpact !== null &&
    d.dupont.leverageImpact !== null
  ) {
    expect(
      d.dupont.netProfitMargin.current *
        d.dupont.assetTurnover.current *
        d.dupont.equityMultiplier.current,
    ).toBeCloseTo(d.profitability.roe.current, 10);
    expect(d.dupont.reconstructedRoe.current).toBeCloseTo(
      d.profitability.roe.current,
      10,
    );
    expect(
      d.dupont.marginImpact +
        d.dupont.efficiencyImpact +
        d.dupont.leverageImpact,
    ).toBeCloseTo(d.dupont.reconstructedRoe.delta, 10);
    // Margin jumped from 30% to 36%, while asset turnover & leverage slightly decreased -> margin is primary driver
    expect(d.dupont.primaryDriver).toBe("margin");
  }

  // --- Vertical Common-Size Analysis sums to 100% ---
  const revPercentSum = d.vertical.incomeStatement.lines
    .filter((l) => l.group === "revenue")
    .reduce((sum, l) => sum + (l.percentOfBase ?? 0), 0);
  expect(revPercentSum).toBeCloseTo(100, 10);

  const assetPercentSum = d.vertical.balanceSheet.assetLines.reduce(
    (sum, l) => sum + (l.percentOfBase ?? 0),
    0,
  );
  expect(assetPercentSum).toBeCloseTo(100, 10);

  const liabEqPercentSum =
    d.vertical.balanceSheet.liabilityAndEquityLines.reduce(
      (sum, l) => sum + (l.percentOfBase ?? 0),
      0,
    ) + (d.vertical.balanceSheet.unclosedEarnings.percentOfBase ?? 0);
  expect(liabEqPercentSum).toBeCloseTo(100, 10);

  // Every vertical line carries its accountId for ledger drill-down
  for (const line of [
    ...d.vertical.incomeStatement.lines,
    ...d.vertical.balanceSheet.assetLines,
    ...d.vertical.balanceSheet.liabilityAndEquityLines,
  ]) {
    expect(line.accountId.length).toBeGreaterThan(0);
  }

  // --- Draft Risk Scores exact arithmetic & zones ---
  expect(d.riskScores.isDraftModel).toBe(true);
  expect(d.riskScores.disclaimer).toContain("Draft model score");

  const expectedAltmanPrior =
    0.717 * (64_000 / 120_000) +
    0.847 * (30_000 / 120_000) +
    3.107 * (36_000 / 120_000) +
    0.42 * (80_000 / 40_000) +
    0.998 * (100_000 / 120_000);
  expect(d.riskScores.altmanZPrime.priorScore).toBeCloseTo(
    expectedAltmanPrior,
    10,
  );
  expect(d.riskScores.altmanZPrime.priorZone).toBe("safe");

  const expectedAltmanCurr =
    0.717 * (123_000 / 185_000) +
    0.847 * (84_000 / 185_000) +
    3.107 * (64_000 / 185_000) +
    0.42 * (134_000 / 51_000) +
    0.998 * (150_000 / 185_000);
  expect(d.riskScores.altmanZPrime.score).toBeCloseTo(expectedAltmanCurr, 10);
  expect(d.riskScores.altmanZPrime.zone).toBe("safe");
  expect(d.riskScores.altmanZPrime.delta).toBeCloseTo(
    expectedAltmanCurr - expectedAltmanPrior,
    10,
  );

  const expectedIn05Prior =
    0.13 * (120_000 / 40_000) +
    0.04 * (36_000 / 2000) +
    3.97 * (36_000 / 120_000) +
    0.21 * (100_000 / 120_000) +
    0.09 * (84_000 / 20_000);
  expect(d.riskScores.in05.priorScore).toBeCloseTo(expectedIn05Prior, 10);
  expect(d.riskScores.in05.priorZone).toBe("safe");

  const expectedIn05Curr =
    0.13 * (185_000 / 51_000) +
    0.04 * (64_000 / 3000) +
    3.97 * (64_000 / 185_000) +
    0.21 * (150_000 / 185_000) +
    0.09 * (154_000 / 31_000);
  expect(d.riskScores.in05.score).toBeCloseTo(expectedIn05Curr, 10);
  expect(d.riskScores.in05.zone).toBe("safe");

  const expectedTafflerPrior =
    0.53 * (34_000 / 20_000) +
    0.13 * (84_000 / 40_000) +
    0.18 * (20_000 / 120_000) +
    0.16 * (100_000 / 120_000);
  expect(d.riskScores.taffler.priorScore).toBeCloseTo(expectedTafflerPrior, 10);
  expect(d.riskScores.taffler.priorZone).toBe("safe");

  const expectedTafflerCurr =
    0.53 * (61_000 / 31_000) +
    0.13 * (154_000 / 51_000) +
    0.18 * (31_000 / 185_000) +
    0.16 * (150_000 / 185_000);
  expect(d.riskScores.taffler.score).toBeCloseTo(expectedTafflerCurr, 10);
  expect(d.riskScores.taffler.zone).toBe("safe");

  // --- CSV export ---
  const csv = buildFinancialAnalysisCsv({
    companyName: d.reportCompanyName,
    fromDate: "2026-01-01",
    toDate: "2026-12-31",
    compareFromDate: "2025-01-01",
    compareToDate: "2025-12-31",
    currency: d.reportCurrency,
    headers: {
      company: "Company",
      from: "From",
      to: "To",
      compareFrom: "Compare From",
      compareTo: "Compare To",
      currency: "Currency",
      section: "Section",
      metric: "Metric",
      unit: "Unit",
      current: "Current",
      prior: "Prior",
      delta: "Delta",
    },
    units: {
      ratio: "Ratio",
      percent: "%",
      currency: "Currency",
      days: "Days",
      score: "Score",
    },
    sections: {
      liquidity: "Liquidity",
      profitability: "Profitability",
      debt: "Debt",
      efficiency: "Efficiency",
      dupont: "DuPont",
      verticalPnl: "Vertical P&L",
      verticalBs: "Vertical BS",
      riskScores: "Risk Scores",
    },
    metrics: {
      cashRatio: "Cash ratio",
      quickRatio: "Quick ratio",
      currentRatio: "Current ratio",
      netWorkingCapital: "NWC",
      operatingWorkingCapital: "OWC",
      grossMargin: "Gross margin",
      operatingMargin: "Operating margin",
      ebit: "EBIT",
      ebitda: "EBITDA",
      ebitdaMargin: "EBITDA margin",
      netMargin: "Net margin",
      roa: "ROA",
      roe: "ROE",
      roce: "ROCE",
      debtRatio: "Debt ratio",
      equityRatio: "Equity ratio",
      debtToEquity: "Debt/Equity",
      netDebt: "Net debt",
      debtToEbitda: "Debt/EBITDA",
      interestCoverage: "Interest coverage",
      assetTurnover: "Asset turnover",
      inventoryTurnover: "Inventory turnover",
      receivablesTurnover: "Receivables turnover",
      payablesTurnover: "Payables turnover",
      dso: "DSO",
      dio: "DIO",
      dpo: "DPO",
      cashConversionCycle: "CCC",
      netProfitMargin: "Net profit margin",
      equityMultiplier: "Equity multiplier",
      reconstructedRoe: "Reconstructed ROE",
      altmanZPrime: "Altman Z'",
      in05: "IN05",
      taffler: "Taffler",
    },
    report: d,
  });
  expect(csv).not.toBeNull();
  expect(csv?.filename).toContain("financial-analysis-exact-ratios-corp-eur");
  expect(csv?.content).toContain("Altman Z'");
  expect(csv?.content).toContain("Reconstructed ROE");
});

test("triggers quickRatioAlert when quickRatio < 1 and classifies grey & distress risk score zones", () => {
  const toUnits = (major: number): bigint => BigInt(Math.round(major * 10_000));

  // Distress company: heavy short-term liabilities, low cash, negative EBIT/PBT, negative retained earnings
  const distress = computeFinancialAnalysis({
    current: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(5000),
        },
        {
          accountId: "a2",
          code: "1200",
          name: "Inventory",
          type: AccountType.ASSET,
          subtype: AccountSubtype.INVENTORY,
          debitUnits: toUnits(25_000),
        },
        {
          accountId: "a3",
          code: "1500",
          name: "Fixed Asset",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
          debitUnits: toUnits(70_000),
        },
        {
          accountId: "l1",
          code: "2010",
          name: "AP",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          debitUnits: toUnits(-60_000),
        },
        {
          accountId: "l2",
          code: "2500",
          name: "LT Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-35_000),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Share Capital",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-45_000),
        },
        {
          accountId: "e2",
          code: "3100",
          name: "Retained Earnings",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.RETAINED_EARNINGS,
          debitUnits: toUnits(25_000), // accumulated deficit -25,000
        },
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-20_000),
        },
        {
          accountId: "x1",
          code: "5100",
          name: "Payroll",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.PAYROLL,
          debitUnits: toUnits(30_000),
        },
        {
          accountId: "x2",
          code: "562",
          name: "Interest",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
          debitUnits: toUnits(5000),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-20_000),
        },
        {
          accountId: "x1",
          code: "5100",
          name: "Payroll",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.PAYROLL,
          debitUnits: toUnits(30_000),
        },
        {
          accountId: "x2",
          code: "562",
          name: "Interest",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
          debitUnits: toUnits(5000),
        },
      ],
    },
    prior: {
      periodDays: 365,
      balanceSheetRows: [],
      pnlRows: [],
    },
    disclaimer: "Draft model score",
  });

  // Quick ratio = (30,000 - 25,000) / 60,000 = 5,000 / 60,000 = 0.0833 < 1.0
  expect(distress.liquidity.quickRatio.current).toBeCloseTo(5000 / 60_000, 10);
  expect(distress.liquidity.quickRatioAlert).toBe(true);
  expect(distress.riskScores.altmanZPrime.zone).toBe("distress");
  expect(distress.riskScores.in05.zone).toBe("distress");
  expect(distress.riskScores.taffler.zone).toBe("distress");

  // Grey-zone company verification
  // Assets=100k (CA=45k, Fixed=55k), STLiab=30k, LTLiab=30k (Liab=60k), Equity=40k (RE=10k)
  // Rev=80k, OPEX=71k => EBIT=9k, Int=8k => PBT=1k, Net=1k
  // Altman Z': 0.717*(15/100) + 0.847*(10/100) + 3.107*(9/100) + 0.420*(40/60) + 0.998*(80/100) = 1.55028 (grey: 1.23..2.9)
  // IN05: 0.13*(100/60) + 0.04*(9/8) + 3.97*(9/100) + 0.21*(80/100) + 0.09*(45/30) = 0.92197 (grey: 0.9..1.6)
  // Taffler: 0.53*(1/30) + 0.13*(45/60) + 0.18*(30/100) + 0.16*(80/100) = 0.29717 (grey: 0.2..0.3)
  const grey = computeFinancialAnalysis({
    current: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(45_000),
        },
        {
          accountId: "a2",
          code: "1500",
          name: "Fixed Asset",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
          debitUnits: toUnits(55_000),
        },
        {
          accountId: "l1",
          code: "2010",
          name: "AP",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          debitUnits: toUnits(-30_000),
        },
        {
          accountId: "l2",
          code: "2500",
          name: "LT Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-30_000),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Capital",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-30_000),
        },
        {
          accountId: "e2",
          code: "3100",
          name: "Retained Earnings",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.RETAINED_EARNINGS,
          debitUnits: toUnits(-9000),
        },
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-80_000),
        },
        {
          accountId: "x1",
          code: "5100",
          name: "OPEX",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
          debitUnits: toUnits(71_000),
        },
        {
          accountId: "x2",
          code: "562",
          name: "Interest",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
          debitUnits: toUnits(8000),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-80_000),
        },
        {
          accountId: "x1",
          code: "5100",
          name: "OPEX",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
          debitUnits: toUnits(71_000),
        },
        {
          accountId: "x2",
          code: "562",
          name: "Interest",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
          debitUnits: toUnits(8000),
        },
      ],
    },
    prior: { periodDays: 365, balanceSheetRows: [], pnlRows: [] },
    disclaimer: "Draft model score",
  });

  expect(grey.riskScores.altmanZPrime.zone).toBe("grey");
  expect(grey.riskScores.in05.zone).toBe("grey");
  expect(grey.riskScores.taffler.zone).toBe("grey");
});

test("returns graceful null ratios and missing-input lists on zero denominators without NaN or Infinity", async () => {
  const ctx = await createCompanyWithPeriods("Empty Ledger Co");
  await addAccounts(ctx, STANDARD_ACCOUNTS);

  const result = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );

  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }

  const d = result.data;
  expect(d.liquidity.cashRatio.current).toBeNull();
  expect(d.liquidity.quickRatio.current).toBeNull();
  expect(d.liquidity.currentRatio.current).toBeNull();
  expect(d.liquidity.quickRatioAlert).toBe(false);
  expect(d.profitability.grossMargin.current).toBeNull();
  expect(d.profitability.operatingMargin.current).toBeNull();
  expect(d.profitability.ebitdaMargin.current).toBeNull();
  expect(d.profitability.netMargin.current).toBeNull();
  expect(d.profitability.roa.current).toBeNull();
  expect(d.profitability.roe.current).toBeNull();
  expect(d.profitability.roce.current).toBeNull();
  expect(d.debt.debtRatio.current).toBeNull();
  expect(d.debt.equityRatio.current).toBeNull();
  expect(d.debt.debtToEquity.current).toBeNull();
  expect(d.debt.debtToEbitda.current).toBeNull();
  expect(d.debt.interestCoverage.current).toBeNull();
  expect(d.efficiency.assetTurnover.current).toBeNull();
  expect(d.efficiency.inventoryTurnover.current).toBeNull();
  expect(d.efficiency.receivablesTurnover.current).toBeNull();
  expect(d.efficiency.payablesTurnover.current).toBeNull();
  expect(d.efficiency.dso.current).toBeNull();
  expect(d.efficiency.dio.current).toBeNull();
  expect(d.efficiency.dpo.current).toBeNull();
  expect(d.efficiency.cashConversionCycle.current).toBeNull();
  expect(d.dupont.reconstructedRoe.current).toBeNull();
  expect(d.dupont.primaryDriver).toBe("none");

  expect(d.riskScores.altmanZPrime.score).toBeNull();
  expect(d.riskScores.altmanZPrime.zone).toBe("unavailable");
  expect(d.riskScores.altmanZPrime.missingInputs).toEqual([
    "totalAssets",
    "totalLiabilities",
  ]);
  expect(d.riskScores.in05.score).toBeNull();
  expect(d.riskScores.in05.zone).toBe("unavailable");
  expect(d.riskScores.in05.missingInputs).toEqual([
    "totalLiabilities",
    "interestExpense",
    "totalAssets",
    "shortTermLiabilities",
  ]);
  expect(d.riskScores.taffler.score).toBeNull();
  expect(d.riskScores.taffler.zone).toBe("unavailable");
  expect(d.riskScores.taffler.missingInputs).toEqual([
    "shortTermLiabilities",
    "totalLiabilities",
    "totalAssets",
  ]);
});

test("excludes annual closing (710/702) and opening bridge (701) postings cleanly across year-end", async () => {
  const ctx = await createCompanyWithPeriods("Year-End Bridge Co");
  await addAccounts(ctx, [
    ...STANDARD_ACCOUNTS,
    {
      code: "701",
      name: "Opening Balance Sheet Account",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
    {
      code: "702",
      name: "Closing Balance Sheet Account",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
    {
      code: "710",
      name: "Profit and Loss Closing Account",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  // 2025 ordinary postings: 20,000 capital + 10,000 cash revenue => Bank 30,000, Equity 30,000
  await postJournal(ctx, {
    entryNumber: "YE-25-01",
    date: "2025-01-10",
    periodId: ctx.period2025Id,
    description: "Capital",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 20_000 },
      { code: "3000", type: LineType.CREDIT, amount: 20_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "YE-25-02",
    date: "2025-06-10",
    periodId: ctx.period2025Id,
    description: "2025 sales",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 10_000 },
      { code: "4000", type: LineType.CREDIT, amount: 10_000 },
    ],
  });

  // Finalized year-end close (710 / 702) and 2026 opening journal (701 bridge)
  const closingId = crypto.randomUUID();
  const closePnlEntryId = await postJournal(ctx, {
    entryNumber: "YE-CLOSE-710",
    date: "2025-12-31",
    periodId: ctx.period2025Id,
    description: "Close P&L to 710",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { code: "4000", type: LineType.DEBIT, amount: 10_000 },
      { code: "710", type: LineType.CREDIT, amount: 10_000 },
    ],
  });
  const closeBsEntryId = await postJournal(ctx, {
    entryNumber: "YE-CLOSE-702",
    date: "2025-12-31",
    periodId: ctx.period2025Id,
    description: "Close BS to 702",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { code: "702", type: LineType.DEBIT, amount: 30_000 },
      { code: "1010", type: LineType.CREDIT, amount: 30_000 },
      { code: "3000", type: LineType.DEBIT, amount: 20_000 },
      { code: "710", type: LineType.DEBIT, amount: 10_000 },
      { code: "702", type: LineType.CREDIT, amount: 30_000 },
    ],
  });
  const open2026EntryId = await postJournal(ctx, {
    entryNumber: "YE-OPEN-701",
    date: "2026-01-01",
    periodId: ctx.period2026Id,
    description: "Opening 2026 via 701",
    sourceType: JournalSourceType.MANUAL,
    sourceId: closingId,
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 30_000 },
      {
        code: "701",
        type: LineType.CREDIT,
        amount: 30_000,
        description: openingBridgeLine,
      },
      {
        code: "701",
        type: LineType.DEBIT,
        amount: 30_000,
        description: openingBridgeLine,
      },
      { code: "3000", type: LineType.CREDIT, amount: 20_000 },
      { code: "3100", type: LineType.CREDIT, amount: 10_000 },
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
        debit: "30000.0000",
        credit: "30000.0000",
        difference: "0.0000",
        beforeTax: "10000.0000",
        currentTax: "0.0000",
        result: "10000.0000",
        retainedProfit: "10000.0000",
        retainedLoss: "0.0000",
      },
      accounts: [],
      plan: [],
    },
    postings: [
      { stage: "nominal", entryId: closePnlEntryId, entryNumber: "JE-2025-CLOSE-PNL" },
      { stage: "balance", entryId: closeBsEntryId, entryNumber: "JE-2025-CLOSE-BS" },
      { stage: "opening", entryId: open2026EntryId, entryNumber: "JE-2026-OPEN-BS" },
    ],
  });

  // 2026 ordinary sale: 15,000 cash
  await postJournal(ctx, {
    entryNumber: "YE-26-01",
    date: "2026-05-01",
    periodId: ctx.period2026Id,
    description: "2026 sales",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 15_000 },
      { code: "4000", type: LineType.CREDIT, amount: 15_000 },
    ],
  });

  const result = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );

  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }

  // 2025 prior: revenue 10k, assets 30k, equity 30k (710/702 excluded)
  expect(result.data.baseTotals.prior.revenue).toBe(10_000);
  expect(result.data.baseTotals.prior.totalAssets).toBe(30_000);
  expect(result.data.baseTotals.prior.totalEquity).toBe(30_000);

  // 2026 current: revenue 15k, assets 45k, equity 45k (20k capital + 10k retained + 15k unclosed; 701 excluded)
  expect(result.data.baseTotals.current.revenue).toBe(15_000);
  expect(result.data.baseTotals.current.totalAssets).toBe(45_000);
  expect(result.data.baseTotals.current.totalEquity).toBe(45_000);
  expect(result.data.baseTotals.current.retainedEarnings).toBe(25_000);
  const allCodes = [
    ...result.data.vertical.balanceSheet.assetLines,
    ...result.data.vertical.balanceSheet.liabilityAndEquityLines,
  ].map((l) => l.code);
  expect(allCodes).not.toContain("701");
  expect(allCodes).not.toContain("702");
  expect(allCodes).not.toContain("710");
});

test("returns 409 CONFLICT on mixed currencies without explicit currency filter, and succeeds when explicit currency supplied", async () => {
  const ctx = await createCompanyWithPeriods("Mixed FX Co", "EUR");
  await addAccounts(ctx, STANDARD_ACCOUNTS);

  await postJournal(ctx, {
    entryNumber: "FX-1",
    date: "2026-02-01",
    periodId: ctx.period2026Id,
    description: "EUR sale",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 1000, currency: "EUR" },
      { code: "4000", type: LineType.CREDIT, amount: 1000, currency: "EUR" },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "FX-2",
    date: "2026-03-01",
    periodId: ctx.period2026Id,
    description: "USD sale without functional amount",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 500, currency: "USD" },
      { code: "4000", type: LineType.CREDIT, amount: 500, currency: "USD" },
    ],
  });

  const conflict = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(conflict.success).toBe(false);
  if (!conflict.success) {
    expect(conflict.errorType).toBe(ErrorResponseTypes.CONFLICT);
  }

  const usdOnly = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      currency: "USD",
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(usdOnly.success).toBe(true);
  if (usdOnly.success) {
    expect(usdOnly.data.reportCurrency).toBe("USD");
    expect(usdOnly.data.baseTotals.current.revenue).toBe(500);
  }
});

test("returns 403 FORBIDDEN for non-member accessing foreign company", async () => {
  const ctx = await createCompanyWithPeriods("Private Ledger Co");
  await addAccounts(ctx, STANDARD_ACCOUNTS);

  const denied = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    outsiderUser,
    defaultLocale,
  );

  expect(denied.success).toBe(false);
  if (!denied.success) {
    expect(denied.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }
});

test("identifies DuPont primaryDriver deterministically for efficiency, leverage, and none, and honors explicit compareFrom/compareTo", async () => {
  const toUnits = (major: number): bigint => BigInt(Math.round(major * 10_000));

  // Efficiency-driven change: margin stays 20%, equity multiplier stays 2x, asset turnover doubles (1x -> 2x)
  const effDriven = computeFinancialAnalysis({
    prior: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(100),
        },
        {
          accountId: "l1",
          code: "2500",
          name: "Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-50),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Equity",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-50),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-100),
        },
        {
          accountId: "x1",
          code: "5000",
          name: "COGS",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
          debitUnits: toUnits(80),
        },
      ],
    },
    current: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(100),
        },
        {
          accountId: "l1",
          code: "2500",
          name: "Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-50),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Equity",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-50),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-200),
        },
        {
          accountId: "x1",
          code: "5000",
          name: "COGS",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
          debitUnits: toUnits(160),
        },
      ],
    },
    disclaimer: "Draft",
  });
  expect(effDriven.dupont.primaryDriver).toBe("efficiency");
  expect(effDriven.dupont.marginImpact).toBeCloseTo(0, 10);
  expect(effDriven.dupont.leverageImpact).toBeCloseTo(0, 10);
  expect(effDriven.dupont.efficiencyImpact).toBeCloseTo(0.4, 10);

  // Leverage-driven change: margin stays 20%, asset turnover stays 1x, equity multiplier doubles (2x -> 4x)
  const levDriven = computeFinancialAnalysis({
    prior: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(100),
        },
        {
          accountId: "l1",
          code: "2500",
          name: "Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-50),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Equity",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-50),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-100),
        },
        {
          accountId: "x1",
          code: "5000",
          name: "COGS",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
          debitUnits: toUnits(80),
        },
      ],
    },
    current: {
      periodDays: 365,
      balanceSheetRows: [
        {
          accountId: "a1",
          code: "1010",
          name: "Cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          debitUnits: toUnits(100),
        },
        {
          accountId: "l1",
          code: "2500",
          name: "Debt",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
          debitUnits: toUnits(-75),
        },
        {
          accountId: "e1",
          code: "3000",
          name: "Equity",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
          debitUnits: toUnits(-25),
        },
      ],
      pnlRows: [
        {
          accountId: "r1",
          code: "4000",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          debitUnits: toUnits(-100),
        },
        {
          accountId: "x1",
          code: "5000",
          name: "COGS",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
          debitUnits: toUnits(80),
        },
      ],
    },
    disclaimer: "Draft",
  });
  expect(levDriven.dupont.primaryDriver).toBe("leverage");
  expect(levDriven.dupont.marginImpact).toBeCloseTo(0, 10);
  expect(levDriven.dupont.efficiencyImpact).toBeCloseTo(0, 10);
  expect(levDriven.dupont.leverageImpact).toBeCloseTo(0.4, 10);

  // Explicit compareFrom / compareTo override
  const ctx = await createCompanyWithPeriods("Custom Compare Co");
  await addAccounts(ctx, STANDARD_ACCOUNTS);
  await postJournal(ctx, {
    entryNumber: "CC-Q1",
    date: "2026-02-15",
    periodId: ctx.period2026Id,
    description: "Q1 revenue",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 10_000 },
      { code: "4000", type: LineType.CREDIT, amount: 10_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "CC-Q2",
    date: "2026-05-15",
    periodId: ctx.period2026Id,
    description: "Q2 revenue",
    lines: [
      { code: "1010", type: LineType.DEBIT, amount: 20_000 },
      { code: "4000", type: LineType.CREDIT, amount: 20_000 },
    ],
  });

  const q2VsQ1 = await FinancialAnalysisRepository.getFinancialAnalysis(
    {
      companyId: ctx.companyId,
      from: new Date("2026-04-01T00:00:00.000Z"),
      to: new Date("2026-06-30T00:00:00.000Z"),
      compareFrom: new Date("2026-01-01T00:00:00.000Z"),
      compareTo: new Date("2026-03-31T00:00:00.000Z"),
    },
    logger,
    accountantUser,
    defaultLocale,
  );
  expect(q2VsQ1.success).toBe(true);
  if (q2VsQ1.success) {
    expect(q2VsQ1.data.periodDays).toBe(91);
    expect(q2VsQ1.data.comparePeriodDays).toBe(90);
    expect(q2VsQ1.data.baseTotals.current.revenue).toBe(20_000);
    expect(q2VsQ1.data.baseTotals.prior.revenue).toBe(10_000);
  }
});
