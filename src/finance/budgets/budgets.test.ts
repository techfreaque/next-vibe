import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  accountingPeriods,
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
import { accountingYearClosings } from "@/chart-of-accounts/year-end/db";
import { openingBridgeLine } from "@/chart-of-accounts/year-end/model";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import { buildBudgetVarianceCsv } from "./model";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const logger = createEndpointLogger(false, defaultLocale);
const accountantUserId = crypto.randomUUID();
const viewerUserId = crypto.randomUUID();
const outsiderUserId = crypto.randomUUID();

let DimensionsManageRepository: (typeof import("@/chart-of-accounts/dimensions/manage/repository"))["DimensionsManageRepository"];
let DimensionsAllocateRepository: (typeof import("@/chart-of-accounts/dimensions/allocate/repository"))["DimensionsAllocateRepository"];
let BudgetsManageRepository: (typeof import("./manage/repository"))["BudgetsManageRepository"];
let BudgetVarianceRepository: (typeof import("./variance/repository"))["BudgetVarianceRepository"];

beforeAll(async () => {
  ({ DimensionsManageRepository } = await import(
    "@/chart-of-accounts/dimensions/manage/repository"
  ));
  ({ DimensionsAllocateRepository } = await import(
    "@/chart-of-accounts/dimensions/allocate/repository"
  ));
  ({ BudgetsManageRepository } = await import("./manage/repository"));
  ({ BudgetVarianceRepository } = await import("./variance/repository"));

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
    CREATE TABLE IF NOT EXISTS accounting_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      dimension_type text NOT NULL,
      code text NOT NULL,
      name text NOT NULL,
      description text,
      is_active boolean NOT NULL DEFAULT true,
      created_by_user_id uuid NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (company_id, dimension_type, code)
    );
    CREATE TABLE IF NOT EXISTS accounting_dimension_rules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      dimension_id uuid NOT NULL REFERENCES accounting_dimensions(id) ON DELETE CASCADE,
      account_id uuid REFERENCES account_nodes(id) ON DELETE CASCADE,
      keyword_pattern text,
      priority integer NOT NULL DEFAULT 100,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS journal_line_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      journal_entry_line_id uuid NOT NULL REFERENCES journal_entry_lines(id) ON DELETE CASCADE,
      dimension_id uuid NOT NULL REFERENCES accounting_dimensions(id) ON DELETE RESTRICT,
      amount numeric(14, 4) NOT NULL,
      percentage numeric(7, 4) NOT NULL,
      assigned_by text NOT NULL DEFAULT 'MANUAL',
      assigned_by_user_id uuid,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (journal_entry_line_id, dimension_id)
    );
    CREATE TABLE IF NOT EXISTS finance_budgets (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      name text NOT NULL,
      fiscal_year integer NOT NULL,
      currency text NOT NULL,
      status text NOT NULL DEFAULT 'DRAFT',
      dimension_id uuid REFERENCES accounting_dimensions(id) ON DELETE SET NULL,
      created_by_user_id uuid NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS finance_budget_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      budget_id uuid NOT NULL REFERENCES finance_budgets(id) ON DELETE CASCADE,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
      account_id uuid NOT NULL REFERENCES account_nodes(id) ON DELETE RESTRICT,
      month integer NOT NULL,
      budget_amount numeric(14, 2) NOT NULL,
      note text,
      UNIQUE (budget_id, account_id, month)
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

interface BudgetTestCompany {
  companyId: string;
  periodId: string;
  bankId: string;
  salesRevId: string;
  serviceRevId: string;
  cloudExpId: string;
  rentExpId: string;
  closing710Id: string;
}

async function seedCompany(
  name: string,
  ownerId = accountantUserId,
  includeViewer = true,
): Promise<BudgetTestCompany> {
  const companyId = crypto.randomUUID();
  const periodId = crypto.randomUUID();
  const bankId = crypto.randomUUID();
  const salesRevId = crypto.randomUUID();
  const serviceRevId = crypto.randomUUID();
  const cloudExpId = crypto.randomUUID();
  const rentExpId = crypto.randomUUID();
  const closing710Id = crypto.randomUUID();

  await db.insert(companies).values({
    id: companyId,
    name,
    type: CompanyType.B2B,
    country: "SK",
    currency: "EUR",
    fiscalYearStart: 1,
    isActive: true,
    ownerUserId: ownerId,
  });

  const members: Array<{
    companyId: string;
    userId: string;
    role: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];
  }> = [{ companyId, userId: ownerId, role: CompanyMemberRole.ACCOUNTANT }];
  if (includeViewer) {
    members.push({
      companyId,
      userId: viewerUserId,
      role: CompanyMemberRole.VIEWER,
    });
  }
  await db.insert(companyMembers).values(members);

  await db.insert(accountingPeriods).values({
    id: periodId,
    companyId,
    name: "FY 2026",
    startDate: new Date("2026-01-01T00:00:00.000Z"),
    endDate: new Date("2026-12-31T00:00:00.000Z"),
    status: PeriodStatus.OPEN,
  });

  await db.insert(accountNodes).values([
    {
      id: bankId,
      companyId,
      code: "221",
      name: "Bank EUR",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      id: salesRevId,
      companyId,
      code: "601",
      name: "Product Sales",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SALES,
    },
    {
      id: serviceRevId,
      companyId,
      code: "602",
      name: "Advisory Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      id: cloudExpId,
      companyId,
      code: "518",
      name: "Cloud Hosting",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: rentExpId,
      companyId,
      code: "519",
      name: "Office Rent",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.RENT,
    },
    {
      id: closing710Id,
      companyId,
      code: "710",
      name: "Year-end P&L Close",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  return {
    companyId,
    periodId,
    bankId,
    salesRevId,
    serviceRevId,
    cloudExpId,
    rentExpId,
    closing710Id,
  };
}

async function postJournal(
  ctx: BudgetTestCompany,
  params: {
    entryNumber: string;
    date: string;
    description: string;
    status?: (typeof JournalEntryStatus)[keyof typeof JournalEntryStatus];
    sourceType?: (typeof JournalSourceType)[keyof typeof JournalSourceType];
    sourceId?: string | null;
    lines: ReadonlyArray<{
      accountId: string;
      type: (typeof LineType)[keyof typeof LineType];
      amount: number;
      currency?: string;
      description?: string;
    }>;
  },
): Promise<{ entryId: string; lineIds: string[] }> {
  const entryId = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id: entryId,
    companyId: ctx.companyId,
    periodId: ctx.periodId,
    entryNumber: params.entryNumber,
    date: new Date(`${params.date}T00:00:00.000Z`),
    description: params.description,
    status: params.status ?? JournalEntryStatus.POSTED,
    sourceType: params.sourceType ?? JournalSourceType.MANUAL,
    sourceId: params.sourceId ?? null,
  });

  const lineIds: string[] = [];
  await db.insert(journalEntryLines).values(
    params.lines.map((line, sortOrder) => {
      const id = crypto.randomUUID();
      lineIds.push(id);
      return {
        id,
        journalEntryId: entryId,
        accountId: line.accountId,
        type: line.type,
        amount: line.amount,
        currency: line.currency ?? "EUR",
        description: line.description ?? params.description,
        sortOrder,
      };
    }),
  );

  return { entryId, lineIds };
}

test("budget CRUD, monthly/YTD variance math, favorability, over-budget/under-target flags, draft & 710 exclusion, and CSV export", async () => {
  const ctx = await seedCompany("Budget Variance Co");

  // Create budget with Q1 monthly lines
  const created = await BudgetsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_BUDGET",
      name: "FY 2026 Master Budget",
      fiscalYear: 2026,
      currency: "EUR",
      status: "DRAFT",
      lines: [
        // Revenue targets: Sales = 10,000/mo (Q1 = 30,000), Advisory = 5,000 in Jan+Feb (10,000)
        { accountId: ctx.salesRevId, month: 1, budgetAmount: 10_000 },
        { accountId: ctx.salesRevId, month: 2, budgetAmount: 10_000 },
        { accountId: ctx.salesRevId, month: 3, budgetAmount: 10_000 },
        { accountId: ctx.serviceRevId, month: 1, budgetAmount: 5000 },
        { accountId: ctx.serviceRevId, month: 2, budgetAmount: 5000 },
        // Expense caps: Cloud = 2,000/mo (Q1 = 6,000), Rent = 3,000/mo (Q1 = 9,000)
        { accountId: ctx.cloudExpId, month: 1, budgetAmount: 2000 },
        { accountId: ctx.cloudExpId, month: 2, budgetAmount: 2000 },
        { accountId: ctx.cloudExpId, month: 3, budgetAmount: 2000 },
        { accountId: ctx.rentExpId, month: 1, budgetAmount: 3000 },
        { accountId: ctx.rentExpId, month: 2, budgetAmount: 3000 },
        { accountId: ctx.rentExpId, month: 3, budgetAmount: 3000 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const budgetId = created.data.budget.id;
  expect(created.data.budget.totalRevenueBudget).toBe(40_000);
  expect(created.data.budget.totalExpenseBudget).toBe(15_000);

  // Activate budget
  const activated = await BudgetsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "SET_STATUS",
      budgetId,
      status: "ACTIVE",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(activated.success).toBe(true);
  if (activated.success) {
    expect(activated.data.budget.status).toBe("ACTIVE");
  }

  // Upsert update on month 1 Cloud budget (2000 -> 2500 => Q1 Cloud budget = 6,500)
  const upserted = await BudgetsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "UPSERT_LINES",
      budgetId,
      lines: [
        {
          accountId: ctx.cloudExpId,
          month: 1,
          budgetAmount: 2500,
          note: "Scale-up allowance",
        },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(upserted.success).toBe(true);
  if (upserted.success) {
    expect(upserted.data.budget.totalExpenseBudget).toBe(15_500);
  }

  // Posted Q1 actuals:
  // - Product Sales: 33,000 (+3,000 favorable, +10%)
  // - Advisory Revenue: 8,000 (-2,000 unfavorable, underTargetAlert = true, -20%)
  // - Cloud Hosting: 7,800 (+1,300 unfavorable, overBudgetAlert = true, +20%)
  // - Office Rent: 8,500 (-500 favorable, overBudgetAlert = false, -5.56%)
  await postJournal(ctx, {
    entryNumber: "JE-BV-001",
    date: "2026-01-20",
    description: "Jan sales",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 11_000 },
      { accountId: ctx.salesRevId, type: LineType.CREDIT, amount: 11_000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-BV-002",
    date: "2026-02-20",
    description: "Feb sales & advisory",
    lines: [
      { accountId: ctx.bankId, type: LineType.DEBIT, amount: 30_000 },
      { accountId: ctx.salesRevId, type: LineType.CREDIT, amount: 22_000 },
      { accountId: ctx.serviceRevId, type: LineType.CREDIT, amount: 8000 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-BV-003",
    date: "2026-02-28",
    description: "Cloud hosting overage",
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 7800 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 7800 },
    ],
  });
  await postJournal(ctx, {
    entryNumber: "JE-BV-004",
    date: "2026-03-10",
    description: "Q1 office rent",
    lines: [
      { accountId: ctx.rentExpId, type: LineType.DEBIT, amount: 8500 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 8500 },
    ],
  });

  // Draft entry MUST be excluded
  await postJournal(ctx, {
    entryNumber: "JE-BV-DRAFT",
    date: "2026-03-15",
    description: "Unposted draft expense",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 50_000 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 50_000 },
    ],
  });

  // Unconverted USD line MUST be excluded from EUR budget and counted
  await postJournal(ctx, {
    entryNumber: "JE-BV-USD",
    date: "2026-03-18",
    description: "USD cloud bill",
    lines: [
      {
        accountId: ctx.cloudExpId,
        type: LineType.DEBIT,
        amount: 500,
        currency: "USD",
      },
      {
        accountId: ctx.bankId,
        type: LineType.CREDIT,
        amount: 500,
        currency: "USD",
      },
    ],
  });

  // Year-end 710 closing entry in March (simulated) MUST be excluded
  const closingId = crypto.randomUUID();
  const closingJe = await postJournal(ctx, {
    entryNumber: "JE-BV-CLOSE-710",
    date: "2026-03-31",
    description: "year-end.nominal",
    sourceType: JournalSourceType.PERIOD_CLOSE,
    sourceId: closingId,
    lines: [
      { accountId: ctx.salesRevId, type: LineType.DEBIT, amount: 33_000 },
      {
        accountId: ctx.closing710Id,
        type: LineType.CREDIT,
        amount: 33_000,
        description: openingBridgeLine,
      },
    ],
  });
  await db.insert(accountingYearClosings).values({
    id: closingId,
    companyId: ctx.companyId,
    yearStart: "2026-01-01",
    yearEnd: "2026-03-31",
    closingPeriodId: ctx.periodId,
    openingPeriodId: ctx.periodId,
    previewToken: "bv-token",
    postedBy: accountantUserId,
    postedAt: new Date("2026-03-31T00:00:00.000Z"),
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
        from: "2026-01-01",
        through: "2026-03-31",
        nextFrom: "2026-04-01",
        currency: "EUR",
        profile: null,
        debit: null,
        credit: null,
        difference: null,
        beforeTax: null,
        currentTax: null,
        result: null,
        retainedProfit: null,
        retainedLoss: null,
      },
      accounts: [],
      plan: [],
    },
    postings: [
      {
        entryId: closingJe.entryId,
        entryNumber: "JE-BV-CLOSE-710",
        stage: "nominal",
      },
    ],
  });

  // Fetch Q1 (months 1..3) variance report as VIEWER
  const varianceRes = await BudgetVarianceRepository.getVariance(
    {
      companyId: ctx.companyId,
      budgetId,
      fromMonth: 1,
      toMonth: 3,
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(varianceRes.success).toBe(true);
  if (!varianceRes.success) {
    return;
  }

  const v = varianceRes.data;
  expect(v.reportCurrency).toBe("EUR");
  expect(v.fromDate).toBe("2026-01-01");
  expect(v.toDate).toBe("2026-03-31");
  expect(v.excludedOtherCurrencyLinesCount).toBe(1);

  expect(v.totalBudgetRevenue).toBe(40_000);
  expect(v.totalActualRevenue).toBe(41_000);
  expect(v.revenueVariance).toBe(1000);
  expect(v.revenueVariancePercent).toBe(2.5);

  expect(v.totalBudgetExpenses).toBe(15_500);
  expect(v.totalActualExpenses).toBe(16_300);
  expect(v.expenseVariance).toBe(800);

  // Budget net profit: 40,000 - 15,500 = 24,500; Actual net profit: 41,000 - 16,300 = 24,700 -> +200
  expect(v.budgetNetProfit).toBe(24_500);
  expect(v.actualNetProfit).toBe(24_700);
  expect(v.netProfitVariance).toBe(200);

  expect(v.overBudgetCount).toBe(1);
  expect(v.underTargetCount).toBe(1);

  const salesLine = v.lines.find((l) => l.code === "601");
  const serviceLine = v.lines.find((l) => l.code === "602");
  const cloudLine = v.lines.find((l) => l.code === "518");
  const rentLine = v.lines.find((l) => l.code === "519");

  expect(salesLine).toMatchObject({
    budgetAmount: 30_000,
    actualAmount: 33_000,
    variance: 3000,
    variancePercent: 10,
    isFavorable: true,
    overBudgetAlert: false,
    underTargetAlert: false,
  });
  expect(serviceLine).toMatchObject({
    budgetAmount: 10_000,
    actualAmount: 8000,
    variance: -2000,
    variancePercent: -20,
    isFavorable: false,
    overBudgetAlert: false,
    underTargetAlert: true,
  });
  expect(cloudLine).toMatchObject({
    budgetAmount: 6500,
    actualAmount: 7800,
    variance: 1300,
    variancePercent: 20,
    isFavorable: false,
    overBudgetAlert: true,
    underTargetAlert: false,
  });
  expect(rentLine).toMatchObject({
    budgetAmount: 9000,
    actualAmount: 8500,
    variance: -500,
    isFavorable: true,
    overBudgetAlert: false,
    underTargetAlert: false,
  });

  // Monthly breakdown sums match Q1 totals
  expect(v.monthlyTotals).toHaveLength(3);
  const sumMonthlyActualRev = v.monthlyTotals.reduce(
    (s, m) => s + m.actualRevenue,
    0,
  );
  const sumMonthlyActualExp = v.monthlyTotals.reduce(
    (s, m) => s + m.actualExpenses,
    0,
  );
  expect(sumMonthlyActualRev).toBe(41_000);
  expect(sumMonthlyActualExp).toBe(16_300);

  // CSV export check
  const csv = buildBudgetVarianceCsv({
    companyName: "+BudgetCo",
    budgetName: v.budgetName ?? "Budget",
    fiscalYear: 2026,
    fromMonth: 1,
    toMonth: 3,
    currency: "EUR",
    headers: {
      company: "Company",
      budget: "Budget",
      fiscalYear: "Year",
      months: "Months",
      currency: "Currency",
      dimension: "Dimension",
      type: "Type",
      code: "Code",
      account: "Account",
      budgetAmount: "Budget",
      actualAmount: "Actual",
      variance: "Variance",
      variancePercent: "Variance %",
      status: "Status",
    },
    labels: {
      revenue: "Revenue",
      expense: "Expense",
      overBudget: "Over Budget",
      underTarget: "Under Target",
      favorable: "Favorable",
      unfavorable: "Unfavorable",
      totalRevenue: "Total Revenue",
      totalExpenses: "Total Expenses",
      netProfit: "Net Profit",
    },
    report: v,
  });
  expect(csv).not.toBeNull();
  expect(csv?.filename).toBe("budget-variance-budgetco-2026-m01-m03-eur.csv");
  expect(csv?.content).toContain("'+BudgetCo");
  expect(csv?.content).toContain("Over Budget");
  expect(csv?.content).toContain("Under Target");
});

test("cost-centre-scoped budget variance filters posted GL actuals through journal_line_dimensions", async () => {
  const ctx = await seedCompany("Dimension Budget Co");

  const dEng = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-ENG",
      name: "Engineering",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  const dOps = await DimensionsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_DIMENSION",
      dimensionType: "COST_CENTRE",
      code: "CC-OPS",
      name: "Operations",
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  if (
    !dEng.success ||
    !dEng.data.dimension ||
    !dOps.success ||
    !dOps.data.dimension
  ) {
    expect(false).toBe(true);
    return;
  }
  const engId = dEng.data.dimension.id;
  const opsId = dOps.data.dimension.id;

  // Budget scoped to CC-ENG: Cloud cap 500 in April
  const budgetRes = await BudgetsManageRepository.save(
    {
      companyId: ctx.companyId,
      action: "CREATE_BUDGET",
      name: "Engineering Cloud Budget 2026",
      fiscalYear: 2026,
      currency: "EUR",
      status: "ACTIVE",
      dimensionId: engId,
      lines: [{ accountId: ctx.cloudExpId, month: 4, budgetAmount: 500 }],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(budgetRes.success).toBe(true);
  if (!budgetRes.success) {
    return;
  }

  // Shared cloud expense 1,000 in April -> split 60% CC-ENG (600) / 40% CC-OPS (400)
  const jeShared = await postJournal(ctx, {
    entryNumber: "JE-DIM-B1",
    date: "2026-04-12",
    description: "Shared cluster hosting",
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 1000 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 1000 },
    ],
  });
  const sharedLineId = jeShared.lineIds[0];
  if (!sharedLineId) {
    return;
  }
  await DimensionsAllocateRepository.allocate(
    {
      companyId: ctx.companyId,
      mode: "ALLOCATE",
      journalEntryLineId: sharedLineId,
      allocations: [
        { dimensionId: engId, amount: 600, percentage: 60 },
        { dimensionId: opsId, amount: 400, percentage: 40 },
      ],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );

  // Unallocated cloud expense 2,000 in April MUST NOT pollute CC-ENG budget!
  await postJournal(ctx, {
    entryNumber: "JE-DIM-B2",
    date: "2026-04-20",
    description: "Unallocated general cloud",
    lines: [
      { accountId: ctx.cloudExpId, type: LineType.DEBIT, amount: 2000 },
      { accountId: ctx.bankId, type: LineType.CREDIT, amount: 2000 },
    ],
  });

  const varianceRes = await BudgetVarianceRepository.getVariance(
    {
      companyId: ctx.companyId,
      budgetId: budgetRes.data.budget.id,
      fromMonth: 4,
      toMonth: 4,
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(varianceRes.success).toBe(true);
  if (!varianceRes.success) {
    return;
  }

  // CC-ENG sees ONLY its 600 allocated share vs 500 budget -> +100 (+20%, overBudgetAlert: true)
  expect(varianceRes.data.dimensionCode).toBe("CC-ENG");
  expect(varianceRes.data.totalBudgetExpenses).toBe(500);
  expect(varianceRes.data.totalActualExpenses).toBe(600);
  expect(varianceRes.data.expenseVariance).toBe(100);
  expect(varianceRes.data.expenseVariancePercent).toBe(20);
  expect(varianceRes.data.overBudgetCount).toBe(1);
});

test("tenant isolation & RBAC: VIEWER write 403, outsider 403, foreign budgetId 403, foreign accountId 400", async () => {
  const coA = await seedCompany("Budget Tenant A", accountantUserId, true);
  const coB = await seedCompany("Budget Tenant B", outsiderUserId, false);

  // Viewer cannot create budget -> 403
  const viewerCreate = await BudgetsManageRepository.save(
    {
      companyId: coA.companyId,
      action: "CREATE_BUDGET",
      name: "Unauthorized Budget",
      fiscalYear: 2026,
      currency: "EUR",
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(viewerCreate.success).toBe(false);
  if (!viewerCreate.success) {
    expect(viewerCreate.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Outsider cannot read CoA budgets or variance -> 403
  const outsiderList = await BudgetsManageRepository.list(
    { companyId: coA.companyId },
    outsiderUserId,
    logger,
    defaultLocale,
  );
  expect(outsiderList.success).toBe(false);
  if (!outsiderList.success) {
    expect(outsiderList.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  const outsiderVar = await BudgetVarianceRepository.getVariance(
    { companyId: coA.companyId },
    outsiderUserId,
    logger,
    defaultLocale,
  );
  expect(outsiderVar.success).toBe(false);
  if (!outsiderVar.success) {
    expect(outsiderVar.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Creating a CoA budget with a CoB account -> 400 VALIDATION_ERROR
  const foreignAccount = await BudgetsManageRepository.save(
    {
      companyId: coA.companyId,
      action: "CREATE_BUDGET",
      name: "Bad Account Budget",
      fiscalYear: 2026,
      currency: "EUR",
      lines: [{ accountId: coB.cloudExpId, month: 1, budgetAmount: 100 }],
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(foreignAccount.success).toBe(false);
  if (!foreignAccount.success) {
    expect(foreignAccount.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  }

  // CoB budget queried under CoA companyId -> 403 FORBIDDEN
  const coBBudget = await BudgetsManageRepository.save(
    {
      companyId: coB.companyId,
      action: "CREATE_BUDGET",
      name: "CoB Private Budget",
      fiscalYear: 2026,
      currency: "EUR",
    },
    outsiderUserId,
    logger,
    defaultLocale,
  );
  expect(coBBudget.success).toBe(true);
  if (!coBBudget.success) {
    return;
  }

  const crossVariance = await BudgetVarianceRepository.getVariance(
    {
      companyId: coA.companyId,
      budgetId: coBBudget.data.budget.id,
    },
    accountantUserId,
    logger,
    defaultLocale,
  );
  expect(crossVariance.success).toBe(false);
  if (!crossVariance.success) {
    expect(crossVariance.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
  }

  // Invalid month range (fromMonth > toMonth) -> 400 VALIDATION_ERROR
  const badRange = await BudgetVarianceRepository.getVariance(
    {
      companyId: coA.companyId,
      fromMonth: 6,
      toMonth: 3,
    },
    viewerUserId,
    logger,
    defaultLocale,
  );
  expect(badRange.success).toBe(false);
  if (!badRange.success) {
    expect(badRange.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
  }
});
