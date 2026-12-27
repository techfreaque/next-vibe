import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { and, eq, inArray, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
  coaTemplateNodes,
  coaTemplates,
  journalEntries,
  journalEntryLines,
} from "../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../enum";
import { validateJournalLines } from "../shared/journal-validation";
import { accountingYearClosings } from "./db";
import { directProfileIds, fiscalYear, isPendingReviewProfile } from "./model";
import { directYearEndProfiles, yearEndProfile } from "./profile";
import { YearEndRepository } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
const logger = createEndpointLogger(false, defaultLocale);
const actor: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000011",
  leadId: "00000000-0000-4000-8000-000000000012",
  isPublic: false,
  roles: [UserRole.ADMIN],
};
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: async (): Promise<JwtPrivatePayloadType> => actor,
  },
}));
const evidence = {
  eligibility: "FY25/ENTITY",
  reconciliation: "FY25/GL",
  fx: "FY25/FX",
  depreciation: "FY25/FA",
  provisions: "FY25/ACC",
  stocktake: "FY25/STOCK",
  tax: "FY25/TAX",
  assessedTax: "0",
  confirm: true,
};

beforeAll(async () => {
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
      type text NOT NULL, owner_user_id uuid NOT NULL, country text, currency text,
      fiscal_year_start integer, is_active boolean NOT NULL DEFAULT true,
      vat_number text, tax_id text, registration_number text,
      address_line1 text, address_line2 text, city text, postal_code text, region text,
      email text, phone text, website text, logo_url text, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE coa_templates (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), country text NOT NULL, name text NOT NULL,
      description text, is_default boolean DEFAULT false, version text DEFAULT '1.0',
      created_at timestamp DEFAULT now()
    );
    CREATE TABLE coa_template_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), template_id uuid NOT NULL,
      code text NOT NULL, name text NOT NULL, type text NOT NULL, subtype text NOT NULL,
      is_postable boolean NOT NULL, name_de text, name_pl text, parent_code text,
      sort_order integer DEFAULT 0, created_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      template_node_id uuid, code text NOT NULL, name text NOT NULL, type text NOT NULL, subtype text NOT NULL,
      is_postable boolean NOT NULL DEFAULT true, is_system boolean NOT NULL DEFAULT false,
      is_active boolean NOT NULL DEFAULT true, parent_id uuid, description text, sort_order integer DEFAULT 0,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now(), UNIQUE (company_id, code)
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      name text NOT NULL, start_date timestamp NOT NULL, end_date timestamp NOT NULL, status text NOT NULL,
      closed_at timestamp, closed_by_user_id uuid, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid NOT NULL, date timestamp NOT NULL, entry_number text NOT NULL,
      description text NOT NULL, status text NOT NULL DEFAULT '${JournalEntryStatus.DRAFT}', source_type text DEFAULT '${JournalSourceType.MANUAL}',
      source_id uuid, reversal_of_id uuid, reversed_by_id uuid,
      posted_at timestamp, posted_by_user_id uuid, memo text, created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid NOT NULL,
      account_id uuid NOT NULL, type text NOT NULL, amount numeric(14,4) NOT NULL,
      currency text NOT NULL, functional_amount numeric(14,4), functional_currency text,
      exchange_rate numeric(16,8), sort_order int NOT NULL DEFAULT 0, description text,
      created_at timestamp DEFAULT now()
    );
  `);
  for (const migrationName of [
    "20261206221106_accounting_period_reopenings",
    "20261207002500_accounting_year_closings",
  ]) {
    const file = new URL(
      `../../../drizzle/${migrationName}.sql`,
      import.meta.url,
    );
    for (const statement of (await Bun.file(file).text()).split(
      "--> statement-breakpoint",
    )) {
      await pg.exec(statement);
    }
  }
});
afterAll(async () => {
  await pg.close();
});

type Type = (typeof AccountType)[keyof typeof AccountType];

/** The accounts each test chart uses, with the codes and types of OUR template. */
const charts = {
  DE: {
    country: "DE",
    currency: "EUR",
    bank: "1200",
    capital: "0800",
    payable: "1600",
    revenue: "4000",
    expense: "7600",
    result: "0868",
    carry: "0860",
  },
  AT: {
    country: "AT",
    currency: "EUR",
    bank: "1210",
    capital: "3000",
    payable: "2100",
    revenue: "4000",
    expense: "7200",
    result: "3700",
    carry: "3700",
  },
  XX: {
    country: "US",
    currency: "USD",
    bank: "1120",
    capital: "3100",
    payable: "2110",
    revenue: "4100",
    expense: "5500",
    result: "3300",
    carry: "3200",
  },
} as const;
type ChartKey = keyof typeof charts;

interface Fixture {
  companyId: string;
  closingId: string;
  openingId: string;
  currency: string;
  codes: Map<string, string>;
}

async function fixture(
  key: ChartKey,
  omit: readonly string[] = [],
): Promise<Fixture> {
  const chart = charts[key];
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId,
    name: `Fixture ${key}`,
    type: CompanyType.B2B,
    country: chart.country,
    currency: chart.currency,
    fiscalYearStart: 1,
    ownerUserId: actor.id,
  });
  await db.insert(companyMembers).values({
    companyId,
    userId: actor.id,
    role: CompanyMemberRole.ACCOUNTANT,
  });
  const dates = fiscalYear(2025, 1);
  const nextDates = fiscalYear(2026, 1);
  const closingId = crypto.randomUUID();
  const openingId = crypto.randomUUID();
  await db.insert(accountingPeriods).values([
    {
      id: closingId,
      companyId,
      name: "FY 2025",
      startDate: dates.from,
      endDate: dates.through,
      status: PeriodStatus.OPEN,
    },
    {
      id: openingId,
      companyId,
      name: "FY 2026",
      startDate: dates.next,
      endDate: nextDates.through,
      status: PeriodStatus.OPEN,
    },
  ]);
  const templateId = crypto.randomUUID();
  await db.insert(coaTemplates).values({
    id: templateId,
    country: key,
    name: `Fixture ${key}`,
  });
  const accounts: Array<{ code: string; type: Type }> = [
    { code: chart.bank, type: AccountType.ASSET },
    { code: chart.capital, type: AccountType.EQUITY },
    { code: chart.payable, type: AccountType.LIABILITY },
    { code: chart.revenue, type: AccountType.REVENUE },
    { code: chart.expense, type: AccountType.EXPENSE },
    { code: chart.result, type: AccountType.EQUITY },
    { code: chart.carry, type: AccountType.EQUITY },
  ];
  const codes = new Map<string, string>();
  for (const { code, type } of accounts) {
    if (codes.has(code) || omit.includes(code)) {
      continue;
    }
    const accountId = crypto.randomUUID();
    const templateNodeId = crypto.randomUUID();
    await db.insert(coaTemplateNodes).values({
      id: templateNodeId,
      templateId,
      code,
      name: code,
      type,
      subtype: AccountSubtype.OTHER,
      isPostable: true,
    });
    await db.insert(accountNodes).values({
      id: accountId,
      companyId,
      templateNodeId,
      code,
      name: code,
      type,
      subtype: AccountSubtype.OTHER,
      isPostable: true,
      isSystem: true,
    });
    codes.set(code, accountId);
  }
  return {
    companyId,
    closingId,
    openingId,
    currency: chart.currency,
    codes,
  };
}

async function post(
  scope: Fixture,
  debitCode: string,
  creditCode: string,
  amount: number,
  date: Date,
): Promise<void> {
  const debit = scope.codes.get(debitCode);
  const credit = scope.codes.get(creditCode);
  if (!debit || !credit) {
    return;
  }
  const id = crypto.randomUUID();
  await db.insert(journalEntries).values({
    id,
    companyId: scope.companyId,
    date,
    periodId: scope.closingId,
    entryNumber: `FIX-${id}`,
    description: "Fixture",
    status: JournalEntryStatus.POSTED,
  });
  await db.insert(journalEntryLines).values(
    [
      { accountId: debit, type: LineType.DEBIT },
      { accountId: credit, type: LineType.CREDIT },
    ].map((line) => ({
      ...line,
      journalEntryId: id,
      amount,
      currency: scope.currency,
      functionalAmount: amount,
      functionalCurrency: scope.currency,
      exchangeRate: 1,
    })),
  );
}

/** Capital 1,000, revenue 1,000, expense 600 (unpaid): result 400. */
async function seedYear(key: ChartKey, scope: Fixture): Promise<void> {
  const chart = charts[key];
  await post(scope, chart.bank, chart.capital, 1000, new Date("2025-01-02"));
  await post(scope, chart.bank, chart.revenue, 1000, new Date("2025-06-30"));
  await post(scope, chart.expense, chart.payable, 600, new Date("2025-11-30"));
}

/** Signed (debit positive) ledger balance per account code up to a day. */
async function ledgerBalances(
  scope: Fixture,
  through: Date,
): Promise<Map<string, number>> {
  const rows = await db
    .select({
      code: accountNodes.code,
      balance: sql<string>`sum(case when ${journalEntryLines.type} = ${LineType.DEBIT}
        then ${journalEntryLines.amount} else -${journalEntryLines.amount} end)::text`,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.companyId, scope.companyId),
        lte(journalEntries.date, through),
      ),
    )
    .groupBy(accountNodes.code);
  return new Map(rows.map(({ code, balance }) => [code, Number(balance)]));
}

const successSchema = <T extends z.ZodType>(
  schema: T,
): z.ZodObject<{ success: z.ZodLiteral<true>; data: T }> =>
  z.object({ success: z.literal(true), data: schema });

test("every direct profile names accounts that exist in our seeded template with the right type", async () => {
  const seeds = await Bun.file(new URL("../seeds.ts", import.meta.url)).text();
  const blocks: Record<string, string> = {
    DE: "const deNodes",
    AT: "const atNodes",
    XX: "const xxNodes",
  };
  for (const profile of directYearEndProfiles) {
    const marker = blocks[profile.templateCountry];
    expect(marker).toBeString();
    if (!marker) {
      continue;
    }
    const start = seeds.indexOf(marker);
    const block = seeds.slice(start, seeds.indexOf("];", start));
    const typeOf = (code: string): string | undefined =>
      new RegExp(
        `code: "${code}",[^}]*?type: AccountType\\.(\\w+),[^}]*?isPostable: true`,
        "su",
      ).exec(block)?.[1];
    expect(typeOf(profile.resultAccount)).toBe("EQUITY");
    expect(typeOf(profile.carryForwardAccount)).toBe("EQUITY");
    for (const code of profile.incomeTaxExpenses) {
      expect(typeOf(code)).toBe("EXPENSE");
    }
    expect(profile.review).toBe("pendingAccountantReview");
    expect(isPendingReviewProfile(profile.id)).toBe(true);
  }
  expect(yearEndProfile("DE", "2025-01-01", "2025-12-31")?.id).toBe(
    directProfileIds.DE,
  );
  expect(yearEndProfile("AT", "2025-01-01", "2025-12-31")?.id).toBe(
    directProfileIds.AT,
  );
  expect(yearEndProfile("FR", "2025-01-01", "2025-12-31")?.id).toBe(
    directProfileIds.XX,
  );
  expect(yearEndProfile("DE", "2027-01-01", "2027-12-31")).toBeUndefined();
  expect(
    isPendingReviewProfile(
      yearEndProfile("SK", "2025-01-01", "2025-12-31")?.id ?? null,
    ),
  ).toBe(false);
});

describe.each(["DE", "AT", "XX"] as const)("%s year-end close", (key) => {
  const chart = charts[key];

  test("previews 400, posts once, carries the balances and moves the result to equity", async () => {
    const [
      { GET: balanceRoute },
      { GET: trialRoute },
      { default: balanceDefinition },
      { default: trialDefinition },
      { NextRequest },
    ] = await Promise.all([
      import("../reports/balance-sheet/route"),
      import("../reports/trial-balance/route"),
      import("../reports/balance-sheet/definition"),
      import("../reports/trial-balance/definition"),
      import("next-vibe/ui/lib/request"),
    ]);
    const scope = await fixture(key);
    const { companyId } = scope;
    await seedYear(key, scope);
    const context = { params: Promise.resolve({ locale: defaultLocale }) };
    const report = (
      path: string,
      params: Record<string, string>,
    ): InstanceType<typeof NextRequest> => {
      const url = new URL(
        `http://localhost/api/${defaultLocale}/chart-of-accounts/${path}`,
      );
      url.search = new URLSearchParams({ companyId, ...params }).toString();
      return new NextRequest(url.toString());
    };
    const balanceResponse = successSchema(balanceDefinition.GET.responseSchema);
    const trialResponse = successSchema(trialDefinition.GET.responseSchema);
    const balanceSheet = async (
      asOfDate: string,
    ): Promise<typeof balanceDefinition.GET.types.ResponseOutput> =>
      balanceResponse.parse(
        await (
          await balanceRoute(
            report("reports/balance-sheet", { asOfDate }),
            context,
          )
        ).json(),
      ).data;
    const trialBalance = async (
      asOfDate: string,
    ): Promise<typeof trialDefinition.GET.types.ResponseOutput> =>
      trialResponse.parse(
        await (
          await trialRoute(
            report("reports/trial-balance", { asOfDate }),
            context,
          )
        ).json(),
      ).data;

    const closingSheet = await balanceSheet("2025-12-31");
    expect(closingSheet).toMatchObject({
      totalAssets: 2000,
      totalLiabilities: 600,
      totalEquity: 1400,
      unclosedEarnings: 400,
      isBalanced: true,
    });

    const request = { companyId, year: 2025 };
    const preview = await YearEndRepository.preview(
      request,
      actor,
      logger,
      defaultLocale,
    );
    expect(preview.success).toBe(true);
    if (!preview.success || !preview.data.previewToken) {
      expect(preview.success && preview.data.blockers).toEqual([]);
      return;
    }
    expect(preview.data.blockers).toEqual([]);
    expect(preview.data.missingAccounts).toEqual([]);
    expect(preview.data.summary).toMatchObject({
      from: "2025-01-01",
      through: "2025-12-31",
      nextFrom: "2026-01-01",
      currency: chart.currency,
      profile: directProfileIds[key],
      difference: "0.0000",
      beforeTax: "400.0000",
      currentTax: "0.0000",
      result: "400.0000",
      retainedProfit: chart.carry,
    });
    expect(isPendingReviewProfile(preview.data.summary.profile)).toBe(true);
    expect(preview.data.plan).toContainEqual({
      stage: "nominal",
      debitCode: chart.revenue,
      creditCode: chart.result,
      amount: "1000.0000",
    });
    expect(preview.data.plan).toContainEqual({
      stage: "nominal",
      debitCode: chart.result,
      creditCode: chart.expense,
      amount: "600.0000",
    });
    // Preview writes nothing.
    expect(
      await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyId)),
    ).toHaveLength(3);

    const intent = {
      ...request,
      ...evidence,
      previewToken: preview.data.previewToken,
    };
    const posted = await YearEndRepository.confirm(
      intent,
      actor,
      logger,
      defaultLocale,
    );
    expect(posted.success).toBe(true);
    if (!posted.success) {
      return;
    }
    expect(posted.data.replayed).toBe(false);
    expect(posted.data.receipt.postings.map(({ stage }) => stage)).toEqual([
      "nominal",
      "balance",
      "opening",
    ]);

    // Every journal is balanced, single-line per account and traceable.
    for (const posting of posted.data.receipt.postings) {
      const [header] = await db
        .select({
          sourceId: journalEntries.sourceId,
          sourceType: journalEntries.sourceType,
          periodId: journalEntries.periodId,
        })
        .from(journalEntries)
        .where(eq(journalEntries.id, posting.entryId));
      expect(header?.sourceId).toBe(posted.data.receipt.id);
      expect(header?.sourceType).toBe(
        posting.stage === "opening"
          ? JournalSourceType.MANUAL
          : JournalSourceType.PERIOD_CLOSE,
      );
      expect(header?.periodId).toBe(
        posting.stage === "opening" ? scope.openingId : scope.closingId,
      );
      const lines = await db
        .select({
          accountId: journalEntryLines.accountId,
          amount: journalEntryLines.amount,
          type: journalEntryLines.type,
          currency: journalEntryLines.currency,
        })
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, posting.entryId));
      expect(validateJournalLines(lines, chart.currency)).toBeNull();
      expect(
        new Set(lines.map(({ accountId, type }) => `${accountId}/${type}`))
          .size,
      ).toBe(lines.length);
    }

    // After the nominal close: income and expense at zero, result 400 credit.
    const nominal = posted.data.receipt.postings.find(
      ({ stage }) => stage === "nominal",
    );
    const nominalLines = await db
      .select({
        accountId: journalEntryLines.accountId,
        amount: journalEntryLines.amount,
        type: journalEntryLines.type,
      })
      .from(journalEntryLines)
      .where(eq(journalEntryLines.journalEntryId, nominal?.entryId ?? ""));
    const resultNet = nominalLines
      .filter(({ accountId }) => accountId === scope.codes.get(chart.result))
      .reduce(
        (sum, { amount, type }) =>
          sum + (type === LineType.CREDIT ? amount : -amount),
        0,
      );
    expect(resultNet).toBe(400);
    const closedYear = await ledgerBalances(scope, new Date("2025-12-31"));
    expect(closedYear.get(chart.revenue)).toBe(0);
    expect(closedYear.get(chart.expense)).toBe(0);
    // The technical balance journal leaves the closed ledger at zero.
    expect([...closedYear.values()].every((value) => value === 0)).toBe(true);

    // Next-year opening: balances carried, retained earnings +400.
    const opened = await ledgerBalances(scope, new Date("2026-01-01"));
    expect(opened.get(chart.bank)).toBe(2000);
    expect(opened.get(chart.payable)).toBe(-600);
    expect(opened.get(chart.capital)).toBe(-1000);
    expect(opened.get(chart.revenue)).toBe(0);
    expect(opened.get(chart.expense)).toBe(0);
    expect(opened.get(chart.carry)).toBe(-400);
    if (chart.result !== chart.carry) {
      expect(opened.get(chart.result)).toBe(0);
    }

    // Reports: the closed year is unchanged, the next year opens from it.
    expect(await balanceSheet("2025-12-31")).toEqual(closingSheet);
    const openingSheet = await balanceSheet("2026-01-01");
    expect(openingSheet).toMatchObject({
      totalAssets: closingSheet.totalAssets,
      totalLiabilities: closingSheet.totalLiabilities,
      totalEquity: closingSheet.totalEquity,
      unclosedEarnings: 0,
      isBalanced: true,
    });
    expect(openingSheet.equity).toContainEqual(
      expect.objectContaining({
        code: chart.carry,
        balance: 400,
      }),
    );
    const openingTrial = await trialBalance("2026-01-01");
    expect(openingTrial).toMatchObject({
      totalDebits: 2000,
      totalCredits: 2000,
      journalFindingCount: 0,
    });
    const trialByCode = new Map(
      openingTrial.accounts.map((row) => [row.code, row]),
    );
    expect(trialByCode.get(chart.bank)).toMatchObject({ debitTotal: 2000 });
    expect(trialByCode.get(chart.payable)).toMatchObject({ creditTotal: 600 });
    expect(trialByCode.get(chart.capital)).toMatchObject({
      creditTotal: 1000,
    });
    expect(trialByCode.get(chart.carry)).toMatchObject({ creditTotal: 400 });
    // The opening TB equals the closing balance sheet.
    expect(
      openingTrial.totalDebits,
    ).toBe(closingSheet.totalAssets);
    expect(openingTrial.totalCredits).toBe(
      closingSheet.totalLiabilities + closingSheet.totalEquity,
    );

    // Periods: the closed year is locked, the next one stays open.
    expect(
      await db
        .select({ id: accountingPeriods.id, status: accountingPeriods.status })
        .from(accountingPeriods)
        .where(
          inArray(accountingPeriods.id, [scope.closingId, scope.openingId]),
        )
        .orderBy(accountingPeriods.startDate),
    ).toEqual([
      { id: scope.closingId, status: PeriodStatus.LOCKED },
      { id: scope.openingId, status: PeriodStatus.OPEN },
    ]);

    // A second post never books again: same intent replays, other evidence fails.
    const countBefore = (
      await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyId))
    ).length;
    const replay = await YearEndRepository.confirm(
      intent,
      actor,
      logger,
      defaultLocale,
    );
    expect(replay.success && replay.data.replayed).toBe(true);
    const changed = await YearEndRepository.confirm(
      { ...intent, tax: "OTHER" },
      actor,
      logger,
      defaultLocale,
    );
    expect(changed.success).toBe(false);
    expect(
      (
        await db
          .select({ id: journalEntries.id })
          .from(journalEntries)
          .where(eq(journalEntries.companyId, companyId))
      ).length,
    ).toBe(countBefore);
    expect(
      await db
        .select({ id: accountingYearClosings.id })
        .from(accountingYearClosings)
        .where(eq(accountingYearClosings.companyId, companyId)),
    ).toHaveLength(1);

    // The close is final: storno and edits of its journals are refused.
    for (const posting of posted.data.receipt.postings) {
      await expect(
        db
          .insert(journalEntries)
          .values({
            companyId,
            periodId: scope.openingId,
            date: new Date("2026-01-02"),
            entryNumber: `REV-${posting.entryId}`,
            description: "Reversal attempt",
            reversalOfId: posting.entryId,
          })
          .execute(),
      ).rejects.toBeDefined();
    }
    expect(await ledgerBalances(scope, new Date("2026-01-01"))).toEqual(
      opened,
    );

    // The next year reads the carried balances once, not twice.
    const next = await YearEndRepository.preview(
      { companyId, year: 2026 },
      actor,
      logger,
      defaultLocale,
    );
    expect(next.success).toBe(true);
    if (next.success) {
      const accounts = new Map(next.data.accounts.map((row) => [row.code, row]));
      expect(accounts.get(chart.bank)?.opening).toBe("2000.0000");
      expect(accounts.get(chart.carry)?.opening).toBe("-400.0000");
      expect(accounts.get(chart.revenue)?.opening ?? "0.0000").toBe(
        "0.0000",
      );
      expect(next.data.blockers).not.toContain("priorNominal");
      expect(next.data.blockers).not.toContain("priorResult");
    }
  });

  test("refuses to post and names the missing template account", async () => {
    const scope = await fixture(key, [chart.result]);
    await seedYear(key, scope);
    const preview = await YearEndRepository.preview(
      { companyId: scope.companyId, year: 2025 },
      actor,
      logger,
      defaultLocale,
    );
    expect(preview.success).toBe(true);
    if (!preview.success) {
      return;
    }
    expect(preview.data.blockers).toContain("mapping");
    expect(preview.data.missingAccounts).toContain(chart.result);
    expect(preview.data.previewToken).toBeNull();
    expect(preview.data.plan).toEqual([]);
    const refused = await YearEndRepository.confirm(
      {
        companyId: scope.companyId,
        year: 2025,
        previewToken: "a".repeat(64),
        ...evidence,
      },
      actor,
      logger,
      defaultLocale,
    );
    expect(refused.success).toBe(false);
    expect(
      await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(eq(journalEntries.companyId, scope.companyId)),
    ).toHaveLength(3);
  });
});

test("a loss lands on the debit side of the carry-forward account", async () => {
  const chart = charts.XX;
  const scope = await fixture("XX");
  await post(scope, chart.bank, chart.capital, 1000, new Date("2025-01-02"));
  await post(scope, chart.bank, chart.revenue, 600, new Date("2025-06-30"));
  await post(scope, chart.expense, chart.payable, 1000, new Date("2025-11-30"));
  const preview = await YearEndRepository.preview(
    { companyId: scope.companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(preview.success && preview.data.summary.result).toBe("-400.0000");
  if (!preview.success || !preview.data.previewToken) {
    return;
  }
  const posted = await YearEndRepository.confirm(
    {
      companyId: scope.companyId,
      year: 2025,
      previewToken: preview.data.previewToken,
      ...evidence,
    },
    actor,
    logger,
    defaultLocale,
  );
  expect(posted.success).toBe(true);
  const opened = await ledgerBalances(scope, new Date("2026-01-01"));
  expect(opened.get(chart.carry)).toBe(400);
  expect(opened.get(chart.bank)).toBe(1600);
  expect(opened.get(chart.payable)).toBe(-1000);
});

test("a chart built from another template gets no direct procedure", async () => {
  // A German company whose chart came from the generic template.
  const scope = await fixture("XX");
  await db
    .update(companies)
    .set({ country: "DE", currency: "EUR" })
    .where(eq(companies.id, scope.companyId));
  scope.currency = "EUR";
  await seedYear("XX", scope);
  const preview = await YearEndRepository.preview(
    { companyId: scope.companyId, year: 2025 },
    actor,
    logger,
    defaultLocale,
  );
  expect(preview.success && preview.data.blockers).toEqual(["profile"]);
  expect(preview.success && preview.data.summary.profile).toBeNull();
  expect(preview.success && preview.data.previewToken).toBeNull();
});
