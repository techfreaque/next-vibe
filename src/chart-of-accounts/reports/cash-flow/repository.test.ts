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
import { buildCashFlowCsv } from "./model";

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

let CashFlowRepository: (typeof import("./repository"))["CashFlowRepository"];

beforeAll(async () => {
  ({ CashFlowRepository } = await import("./repository"));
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
      functionalAmount?: number | null;
      functionalCurrency?: string | null;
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
    functionalAmount: number | null;
    functionalCurrency: string | null;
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
      functionalAmount: line.functionalAmount ?? null,
      functionalCurrency: line.functionalCurrency ?? null,
      description: line.description ?? null,
      sortOrder,
    });
  }
  await db.insert(journalEntryLines).values(lineValues);
  return entryId;
}

test("full indirect cash flow reconciles to the exact cent across operating, depreciation, investing, financing, intra-cash, reversal, and excludes drafts", async () => {
  const ctx = await createCompanyWithPeriods("Indirect Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "1110",
      name: "Petty Cash",
      type: AccountType.ASSET,
      subtype: AccountSubtype.CASH,
    },
    {
      code: "1120",
      name: "Main Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "1130",
      name: "Accounts Receivable",
      type: AccountType.ASSET,
      subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    },
    {
      code: "1140",
      name: "Inventory",
      type: AccountType.ASSET,
      subtype: AccountSubtype.INVENTORY,
    },
    {
      code: "1160",
      name: "VAT Receivable",
      type: AccountType.ASSET,
      subtype: AccountSubtype.VAT_RECEIVABLE,
    },
    {
      code: "1210",
      name: "Equipment",
      type: AccountType.ASSET,
      subtype: AccountSubtype.FIXED_ASSET,
    },
    {
      code: "1290",
      name: "Accumulated Depreciation",
      type: AccountType.ASSET,
      subtype: AccountSubtype.FIXED_ASSET,
    },
    {
      code: "2110",
      name: "Accounts Payable",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
    },
    {
      code: "2210",
      name: "Long-Term Bank Loan",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.LONG_TERM_DEBT,
    },
    {
      code: "3100",
      name: "Share Capital",
      type: AccountType.EQUITY,
      subtype: AccountSubtype.SHARE_CAPITAL,
    },
    {
      code: "4100",
      name: "Sales Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SALES,
    },
    {
      code: "4200",
      name: "Service Revenue",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SERVICE,
    },
    {
      code: "5500",
      name: "Operating Expense",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      code: "5510",
      name: "Depreciation Expense",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  // 1. Opening bank balance before reporting window (2025-12-20)
  await postEntry(ctx, {
    entryNumber: "JE-2025-001",
    date: "2025-12-20",
    periodId: ctx.period2025Id,
    description: "Initial share capital deposit",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 10_000 },
      { code: "3100", type: LineType.CREDIT, amount: 10_000 },
    ],
  });

  // 2. Cash sale
  await postEntry(ctx, {
    entryNumber: "JE-2026-001",
    date: "2026-01-15",
    periodId: ctx.period2026Id,
    description: "Cash sale",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 1200.5 },
      { code: "4100", type: LineType.CREDIT, amount: 1200.5 },
    ],
  });

  // 3. Credit sale (AR) + partial receipt
  await postEntry(ctx, {
    entryNumber: "JE-2026-002",
    date: "2026-02-01",
    periodId: ctx.period2026Id,
    description: "Credit service invoice",
    lines: [
      { code: "1130", type: LineType.DEBIT, amount: 850.25 },
      { code: "4200", type: LineType.CREDIT, amount: 850.25 },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-2026-003",
    date: "2026-02-20",
    periodId: ctx.period2026Id,
    description: "Partial customer receipt",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 500 },
      { code: "1130", type: LineType.CREDIT, amount: 500 },
    ],
  });

  // 4. Supplier bill (AP + input VAT)
  await postEntry(ctx, {
    entryNumber: "JE-2026-004",
    date: "2026-03-05",
    periodId: ctx.period2026Id,
    description: "Supplier expense bill with VAT",
    lines: [
      { code: "5500", type: LineType.DEBIT, amount: 400 },
      { code: "1160", type: LineType.DEBIT, amount: 80 },
      { code: "2110", type: LineType.CREDIT, amount: 480 },
    ],
  });

  // 5. Inventory purchase for cash
  await postEntry(ctx, {
    entryNumber: "JE-2026-005",
    date: "2026-03-10",
    periodId: ctx.period2026Id,
    description: "Inventory stock purchase",
    lines: [
      { code: "1140", type: LineType.DEBIT, amount: 600.75 },
      { code: "1120", type: LineType.CREDIT, amount: 600.75 },
    ],
  });

  // 6. Monthly depreciation (DR Depreciation Expense / CR Accumulated Depreciation)
  await postEntry(ctx, {
    entryNumber: "JE-2026-006",
    date: "2026-03-31",
    periodId: ctx.period2026Id,
    description: "Monthly equipment depreciation",
    lines: [
      { code: "5510", type: LineType.DEBIT, amount: 150 },
      { code: "1290", type: LineType.CREDIT, amount: 150 },
    ],
  });

  // 7. Fixed asset acquisition (Investing)
  await postEntry(ctx, {
    entryNumber: "JE-2026-007",
    date: "2026-04-02",
    periodId: ctx.period2026Id,
    description: "Purchase production equipment",
    lines: [
      { code: "1210", type: LineType.DEBIT, amount: 2500 },
      { code: "1120", type: LineType.CREDIT, amount: 2500 },
    ],
  });

  // 8. Bank loan receipt & partial repayment (Financing)
  await postEntry(ctx, {
    entryNumber: "JE-2026-008",
    date: "2026-05-01",
    periodId: ctx.period2026Id,
    description: "Draw long-term bank loan",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 5000 },
      { code: "2210", type: LineType.CREDIT, amount: 5000 },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-2026-009",
    date: "2026-06-01",
    periodId: ctx.period2026Id,
    description: "Repay loan principal",
    lines: [
      { code: "2210", type: LineType.DEBIT, amount: 1000 },
      { code: "1120", type: LineType.CREDIT, amount: 1000 },
    ],
  });

  // 9. Intra-cash transfer (Bank -> Petty Cash: zero net cash flow effect)
  await postEntry(ctx, {
    entryNumber: "JE-2026-010",
    date: "2026-06-15",
    periodId: ctx.period2026Id,
    description: "Cash withdrawal to petty cash",
    lines: [
      { code: "1110", type: LineType.DEBIT, amount: 300 },
      { code: "1120", type: LineType.CREDIT, amount: 300 },
    ],
  });

  // 10. Posted sale and its full reversal
  const originalId = crypto.randomUUID();
  const reversalId = crypto.randomUUID();
  await postEntry(ctx, {
    id: originalId,
    entryNumber: "JE-2026-011",
    date: "2026-07-01",
    periodId: ctx.period2026Id,
    description: "Duplicate cash sale (reversed)",
    status: JournalEntryStatus.REVERSED,
    reversedById: reversalId,
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 250 },
      { code: "4100", type: LineType.CREDIT, amount: 250 },
    ],
  });
  await postEntry(ctx, {
    id: reversalId,
    entryNumber: "JE-2026-012",
    date: "2026-07-02",
    periodId: ctx.period2026Id,
    description: "Reversal of duplicate cash sale",
    status: JournalEntryStatus.POSTED,
    reversalOfId: originalId,
    lines: [
      { code: "4100", type: LineType.DEBIT, amount: 250 },
      { code: "1120", type: LineType.CREDIT, amount: 250 },
    ],
  });

  // 11. Draft entry that MUST be excluded
  await postEntry(ctx, {
    entryNumber: "JE-2026-DRAFT",
    date: "2026-08-01",
    periodId: ctx.period2026Id,
    description: "Unposted draft sale",
    status: JournalEntryStatus.DRAFT,
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 99_999.99 },
      { code: "4100", type: LineType.CREDIT, amount: 99_999.99 },
    ],
  });

  const result = await CashFlowRepository.getCashFlow(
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

  const cf = result.data;
  expect(cf.reportCurrency).toBe("EUR");
  expect(cf.openingCash).toBe(10_000);
  expect(cf.totalRevenue).toBe(2050.75);
  expect(cf.totalExpenses).toBe(550);
  expect(cf.netIncome).toBe(1500.75);

  // Non-cash adjustment: Accumulated Depreciation added back (+150)
  expect(cf.operatingNonCash).toHaveLength(1);
  expect(cf.operatingNonCash[0]).toMatchObject({
    code: "1290",
    amount: 150,
    openingBalance: 0,
    closingBalance: -150,
  });
  expect(cf.totalNonCashAdjustments).toBe(150);

  // Working capital: AR (-350.25), Inventory (-600.75), VAT Receivable (-80), AP (+480) = -551
  expect(cf.totalWorkingCapitalChanges).toBe(-551);
  expect(cf.operatingCashFlow).toBe(1099.75);

  // Investing: Equipment acquisition (-2500)
  expect(cf.investing).toHaveLength(1);
  expect(cf.investing[0]).toMatchObject({
    code: "1210",
    amount: -2500,
    openingBalance: 0,
    closingBalance: 2500,
  });
  expect(cf.investingCashFlow).toBe(-2500);

  // Financing: Loan draw (+5000) - repayment (-1000) = +4000
  expect(cf.financing).toHaveLength(1);
  expect(cf.financing[0]).toMatchObject({
    code: "2210",
    amount: 4000,
    openingBalance: 0,
    closingBalance: 4000,
  });
  expect(cf.financingCashFlow).toBe(4000);

  expect(cf.unclassified).toEqual([]);
  expect(cf.unclassifiedCashFlow).toBe(0);

  // Cash summary includes both Petty Cash (+300) and Main Bank (+2299.75)
  expect(cf.cashSummary).toHaveLength(2);
  expect(cf.closingCash).toBe(12_599.75);
  expect(cf.netChangeInCash).toBe(2599.75);
  expect(cf.computedClosingCash).toBe(12_599.75);
  expect(cf.difference).toBe(0);
  expect(cf.reconciles).toBe(true);
  expect(
    cf.openingCash +
      cf.operatingCashFlow +
      cf.investingCashFlow +
      cf.financingCashFlow,
  ).toBe(cf.closingCash);

  // Verify CSV export helper works cleanly
  const csv = buildCashFlowCsv({
    companyName: cf.reportCompanyName,
    fromDate: "2026-01-01",
    toDate: "2026-12-31",
    currency: cf.reportCurrency,
    headers: {
      company: "Company",
      from: "From",
      to: "To",
      currency: "Currency",
      section: "Section",
      code: "Code",
      account: "Account",
      openingBalance: "Opening",
      closingBalance: "Closing",
      amount: "Cash effect",
    },
    labels: {
      operating: "Operating",
      netIncome: "Net income",
      operatingNonCash: "Non-cash",
      totalNonCash: "Total non-cash",
      operatingWorkingCapital: "Working capital",
      totalWorkingCapital: "Total working capital",
      operatingTotal: "Operating cash flow",
      investing: "Investing",
      investingTotal: "Investing cash flow",
      financing: "Financing",
      financingTotal: "Financing cash flow",
      unclassified: "Unclassified",
      unclassifiedTotal: "Unclassified cash flow",
      cashSummary: "Cash summary",
      summarySection: "Reconciliation",
      openingCash: "Opening cash",
      netChangeInCash: "Net change in cash",
      computedClosingCash: "Computed closing cash",
      closingCash: "Closing cash",
      difference: "Difference",
    },
    report: cf,
  });
  expect(csv).not.toBeNull();
  expect(csv?.filename).toBe("cash-flow-indirect-co-eur-2026-01-01-to-2026-12-31.csv");
  expect(csv?.content).toContain("12599.75");
  expect(csv?.content).toContain("1099.75");
});

test("year-end close (710/702) and opening bridge (701) do not double-count cash or operating flows", async () => {
  const ctx = await createCompanyWithPeriods("YearEnd SK Co", "EUR");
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
    description: "FY 2025 cash service revenue",
    lines: [
      { code: "221", type: LineType.DEBIT, amount: 2000 },
      { code: "602", type: LineType.CREDIT, amount: 2000 },
    ],
  });

  // Finalize FY 2025 year-end close (710/702 closing + 701 opening bridge on 2026-01-01)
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

  // A. Closed FY 2025
  const fy2025 = await CashFlowRepository.getCashFlow(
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
  expect(fy2025.data.openingCash).toBe(0);
  expect(fy2025.data.operatingCashFlow).toBe(2000);
  expect(fy2025.data.financingCashFlow).toBe(10_000);
  expect(fy2025.data.closingCash).toBe(12_000);
  expect(fy2025.data.reconciles).toBe(true);
  expect(fy2025.data.difference).toBe(0);

  // B. New FY 2026 immediately following close (must NOT double-count 12,000 cash or 2,000 result)
  const fy2026 = await CashFlowRepository.getCashFlow(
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
  expect(fy2026.data.openingCash).toBe(12_000);
  expect(fy2026.data.netIncome).toBe(500);
  expect(fy2026.data.operatingCashFlow).toBe(500);
  expect(fy2026.data.investingCashFlow).toBe(0);
  expect(fy2026.data.financingCashFlow).toBe(0);
  expect(fy2026.data.unclassifiedCashFlow).toBe(0);
  expect(fy2026.data.closingCash).toBe(12_500);
  expect(fy2026.data.reconciles).toBe(true);
  expect(fy2026.data.difference).toBe(0);

  // C. Cross-year window spanning the year-end close (2025-06-01 to 2026-06-30)
  const crossYear = await CashFlowRepository.getCashFlow(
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
  expect(crossYear.data.openingCash).toBe(10_000);
  expect(crossYear.data.operatingCashFlow).toBe(2500);
  expect(crossYear.data.closingCash).toBe(12_500);
  expect(crossYear.data.reconciles).toBe(true);
  expect(crossYear.data.difference).toBe(0);
});

test("refuses mixed unvalued currencies with 409 CONFLICT unless explicit currency filter is passed", async () => {
  const ctx = await createCompanyWithPeriods("Mixed Currency Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "1120",
      name: "Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "4100",
      name: "Sales",
      type: AccountType.REVENUE,
      subtype: AccountSubtype.REVENUE_SALES,
    },
  ]);

  await postEntry(ctx, {
    entryNumber: "JE-EUR-1",
    date: "2026-02-01",
    periodId: ctx.period2026Id,
    description: "EUR sale",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 100, currency: "EUR" },
      { code: "4100", type: LineType.CREDIT, amount: 100, currency: "EUR" },
    ],
  });
  await postEntry(ctx, {
    entryNumber: "JE-USD-1",
    date: "2026-02-02",
    periodId: ctx.period2026Id,
    description: "USD sale without functional translation",
    lines: [
      { code: "1120", type: LineType.DEBIT, amount: 250, currency: "USD" },
      { code: "4100", type: LineType.CREDIT, amount: 250, currency: "USD" },
    ],
  });

  const mixed = await CashFlowRepository.getCashFlow(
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

  const usdOnly = await CashFlowRepository.getCashFlow(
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
    expect(usdOnly.data.operatingCashFlow).toBe(250);
    expect(usdOnly.data.closingCash).toBe(250);
    expect(usdOnly.data.reconciles).toBe(true);
  }

  const { AccountingFiguresRepository } = await import(
    "../../figures/repository"
  );
  const figures = await AccountingFiguresRepository.read(
    accountantUser,
    {
      companyId: ctx.companyId,
      figures: ["openingCash", "closingCash", "cashFlow"],
      statementCurrency: "USD",
      statementExactRange: true,
      range: { from: new Date("2026-01-01"), to: new Date("2027-01-01") },
    },
    logger,
    defaultLocale,
  );
  expect(
    figures.success && [
      figures.data.openingCash?.current.value,
      figures.data.closingCash?.current.value,
      figures.data.closingCash?.unit,
      figures.data.cashFlow?.rows.map(({ cells }) => cells["amount"]),
    ],
  ).toEqual([0, 250, moneyUnit("USD"), [250, 0, 0, 250]]);
});

test("enforces multi-company isolation (VIEWER allowed, non-member gets 403 FORBIDDEN) and surfaces unclassified accounts", async () => {
  const ctx = await createCompanyWithPeriods("Isolated Co", "EUR");
  await addAccounts(ctx, [
    {
      code: "1120",
      name: "Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      code: "1999",
      name: "Suspense Clearing Account",
      type: AccountType.ASSET,
      subtype: AccountSubtype.OTHER,
    },
  ]);

  await postEntry(ctx, {
    entryNumber: "JE-UNCL-1",
    date: "2026-04-10",
    periodId: ctx.period2026Id,
    description: "Unclassified balance sheet deposit",
    lines: [
      { code: "1999", type: LineType.DEBIT, amount: 75.5 },
      { code: "1120", type: LineType.CREDIT, amount: 75.5 },
    ],
  });

  // VIEWER is allowed and sees unclassified transparency + exact tie-out
  const viewerResult = await CashFlowRepository.getCashFlow(
    {
      companyId: ctx.companyId,
      from: new Date("2026-01-01T00:00:00.000Z"),
      to: new Date("2026-12-31T00:00:00.000Z"),
    },
    logger,
    viewerUser,
    defaultLocale,
  );
  expect(viewerResult.success).toBe(true);
  if (viewerResult.success) {
    expect(viewerResult.data.unclassified).toHaveLength(1);
    expect(viewerResult.data.unclassified[0]).toMatchObject({
      code: "1999",
      amount: -75.5,
      openingBalance: 0,
      closingBalance: 75.5,
    });
    expect(viewerResult.data.unclassifiedCashFlow).toBe(-75.5);
    expect(viewerResult.data.closingCash).toBe(-75.5);
    expect(viewerResult.data.reconciles).toBe(true);
    expect(viewerResult.data.difference).toBe(0);
  }

  // Non-member receives 403 FORBIDDEN
  const forbidden = await CashFlowRepository.getCashFlow(
    {
      companyId: ctx.companyId,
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
