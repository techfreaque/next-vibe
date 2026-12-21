/**
 * Non-profit statements on a database: SK country profile, untagged
 * bookings in the main activity, a business-sphere dimension (also on a
 * partly tagged line), assets and liabilities with own funds including the
 * open result, the checks, and settings limited to accountants and to the
 * spheres of the company's country. The DE threshold and the generic
 * fallback are covered on the model. A separate company covers quiet periods
 * in a historical currency, original currency filters and access isolation.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { readFileSync } from "node:fs";

import { CompanyMemberRole } from "@/companies/enum";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../enum";
import { NonprofitControl, NonprofitSphere } from "./enum";
import { buildNonprofitStatements } from "./model";
import { getNonprofitProfile } from "./profile";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const shopId = crypto.randomUUID();
const historicalCompanyId = crypto.randomUUID();
const historicalBankId = crypto.randomUUID();
const historicalRevenueId = crypto.randomUUID();
const ids = {
  donations: crypto.randomUUID(),
  shopSales: crypto.randomUUID(),
  goods: crypto.randomUUID(),
  program: crypto.randomUUID(),
  rent: crypto.randomUUID(),
  bank: crypto.randomUUID(),
  loan: crypto.randomUUID(),
  funds: crypto.randomUUID(),
};
const migration = readFileSync(
  new URL(
    "../../../drizzle/20261211163741_commission_plans_nonprofit_settings.sql",
    import.meta.url,
  ),
  "utf8",
);
const today = new Date("2026-12-11T10:00:00Z");

let entrySeq = 0;
/** Debit one account, credit another; optional share of the first line tagged SHOP. */
function entry(
  debit: string,
  credit: string,
  amount: number,
  date: string,
  tag?: { line: "debit" | "credit"; share: number },
): string {
  entrySeq += 1;
  const entryId = crypto.randomUUID();
  const debitLine = crypto.randomUUID();
  const creditLine = crypto.randomUUID();
  const tagged = tag?.line === "debit" ? debitLine : creditLine;
  return `
    INSERT INTO journal_entries (id, company_id, entry_number, date, status, source_type)
      VALUES ('${entryId}', '${companyId}', 'JE-${entrySeq}', '${date}', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}');
    INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, type, amount, currency) VALUES
      ('${debitLine}', '${entryId}', '${debit}', '${LineType.DEBIT}', ${amount}, 'EUR'),
      ('${creditLine}', '${entryId}', '${credit}', '${LineType.CREDIT}', ${amount}, 'EUR');
    ${
      tag
        ? `INSERT INTO journal_line_dimensions (company_id, journal_entry_line_id, dimension_id, amount, percentage)
             VALUES ('${companyId}', '${tagged}', '${shopId}', ${(amount * tag.share) / 100}, ${tag.share});`
        : ""
    }`;
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, country text, currency text, is_active boolean DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, user_id uuid NOT NULL,
      role text NOT NULL, is_active boolean DEFAULT true, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE account_nodes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, code text NOT NULL, name text NOT NULL,
      type text NOT NULL, subtype text NOT NULL
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, entry_number text, date timestamp NOT NULL,
      status text NOT NULL, source_type text NOT NULL, source_id uuid, reversal_of_id uuid,
      period_id uuid
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY, journal_entry_id uuid NOT NULL, account_id uuid NOT NULL,
      type text NOT NULL, amount numeric(14,4) NOT NULL, currency text NOT NULL,
      functional_amount numeric(14,4), functional_currency text, description text
    );
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      year_end date NOT NULL, postings jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    CREATE TABLE accounting_dimensions (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, dimension_type text NOT NULL,
      code text NOT NULL, name text NOT NULL
    );
    CREATE TABLE journal_line_dimensions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      journal_entry_line_id uuid NOT NULL, dimension_id uuid NOT NULL,
      amount numeric(14,4) NOT NULL, percentage numeric(7,4) NOT NULL
    );
    INSERT INTO users VALUES ('${accountantId}'), ('${viewerId}');
    INSERT INTO companies (id, name, country, currency) VALUES ('${companyId}', 'Klub o.z.', 'SK', 'EUR');
    INSERT INTO companies (id, name, country, currency) VALUES
      ('${historicalCompanyId}', 'Synthetic Historical Foundation', 'SK', 'EUR');
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}'),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}'),
      ('${historicalCompanyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}');
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ('${ids.donations}', '${companyId}', '662', 'Donations', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SERVICE}'),
      ('${ids.shopSales}', '${companyId}', '604', 'Shop sales', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}'),
      ('${ids.goods}', '${companyId}', '504', 'Goods sold', '${AccountType.EXPENSE}', '${AccountSubtype.COGS}'),
      ('${ids.program}', '${companyId}', '518', 'Programme costs', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}'),
      ('${ids.rent}', '${companyId}', '518.1', 'Rent', '${AccountType.EXPENSE}', '${AccountSubtype.RENT}'),
      ('${ids.bank}', '${companyId}', '221', 'Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}'),
      ('${ids.loan}', '${companyId}', '231', 'Loan', '${AccountType.LIABILITY}', '${AccountSubtype.LONG_TERM_DEBT}'),
      ('${ids.funds}', '${companyId}', '901', 'Own funds', '${AccountType.EQUITY}', '${AccountSubtype.SHARE_CAPITAL}'),
      ('${historicalBankId}', '${historicalCompanyId}', '221', 'Historical bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}'),
      ('${historicalRevenueId}', '${historicalCompanyId}', '662', 'Historical donations', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SERVICE}');
    INSERT INTO accounting_dimensions (id, company_id, dimension_type, code, name)
      VALUES ('${shopId}', '${companyId}', 'PROJECT', 'SHOP', 'Club shop');
    ${entry(ids.bank, ids.funds, 5000, "2025-12-31")}
    ${entry(ids.bank, ids.donations, 10_000, "2026-02-01")}
    ${entry(ids.bank, ids.shopSales, 4000, "2026-03-01", { line: "credit", share: 100 })}
    ${entry(ids.goods, ids.bank, 2500, "2026-03-02", { line: "debit", share: 100 })}
    ${entry(ids.program, ids.bank, 6000, "2026-04-01")}
    ${entry(ids.rent, ids.bank, 2000, "2026-05-01", { line: "debit", share: 25 })}
    ${entry(ids.bank, ids.loan, 1000, "2026-06-01")}
    WITH entries AS (
      INSERT INTO journal_entries (id, company_id, entry_number, date, status, source_type) VALUES
        (gen_random_uuid(), '${historicalCompanyId}', 'HIST-1', '2025-12-31 23:59:59', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}'),
        (gen_random_uuid(), '${historicalCompanyId}', 'HIST-2', '2026-01-31 12:00:00', '${JournalEntryStatus.DRAFT}', '${JournalSourceType.MANUAL}'),
        (gen_random_uuid(), '${historicalCompanyId}', 'HIST-3', '2026-02-01 00:00:00', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}')
      RETURNING id, entry_number
    )
    INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, type, amount, currency)
      SELECT gen_random_uuid(), entries.id, lines.account_id, lines.type, amounts.amount, amounts.currency
      FROM entries
      JOIN (VALUES ('HIST-1', 125.25, 'USD'), ('HIST-2', 75, 'EUR'), ('HIST-3', 40, 'EUR'))
        AS amounts(entry_number, amount, currency) USING (entry_number)
      CROSS JOIN (VALUES
        ('${historicalBankId}'::uuid, '${LineType.DEBIT}'),
        ('${historicalRevenueId}'::uuid, '${LineType.CREDIT}')
      ) AS lines(account_id, type);
  `);
  await pg.exec(migration.replaceAll("--> statement-breakpoint", ""));
});

afterAll(async () => {
  await pg.close();
});

describe("non-profit model", () => {
  it("flags the DE commercial threshold and falls back to a generic profile", () => {
    const de = buildNonprofitStatements({
      profile: getNonprofitProfile("DE"),
      isNonprofit: true,
      configuredSpheres: new Set([
        NonprofitSphere.ASSET_MANAGEMENT,
        NonprofitSphere.PURPOSE_OPERATION,
        NonprofitSphere.COMMERCIAL,
      ]),
      movements: [
        {
          accountId: ids.shopSales,
          code: "8400",
          name: "Festival",
          type: AccountType.REVENUE,
          sphere: NonprofitSphere.COMMERCIAL,
          debitUnits: BigInt(-50_000 * 10_000),
        },
      ],
      balances: [],
    });
    expect(de.controls.map((c) => c.control)).toEqual([
      NonprofitControl.TAXABLE_PROFIT,
      NonprofitControl.THRESHOLD_EXCEEDED,
    ]);
    expect(de.spheres.map((s) => s.sphere)).toEqual([
      NonprofitSphere.IDEAL,
      NonprofitSphere.ASSET_MANAGEMENT,
      NonprofitSphere.PURPOSE_OPERATION,
      NonprofitSphere.COMMERCIAL,
    ]);
    const generic = getNonprofitProfile("US");
    expect(generic.generic).toBe(true);
    expect(generic.spheres).toEqual([
      NonprofitSphere.MISSION,
      NonprofitSphere.TRADING,
    ]);
  });
});

describe("non-profit statements and settings", () => {
  it("puts everything in the main activity until the company is set up", async () => {
    const { NonprofitStatementsRepository } = await import(
      "./statements/repository"
    );
    const report = await NonprofitStatementsRepository.calculate(
      { companyId },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    expect(report.data).toMatchObject({
      country: "SK",
      draft: true,
      isNonprofit: false,
      fromResponse: "2026-01-01",
      toResponse: "2026-12-11",
      totalRevenue: 14_000,
      totalExpenses: 10_500,
      totalResult: 3500,
    });
    expect(report.data.spheres[1]).toMatchObject({
      sphere: NonprofitSphere.BUSINESS,
      revenue: 0,
    });
    expect(report.data.controls.map((c) => c.control)).toEqual([
      NonprofitControl.NOT_MARKED,
      NonprofitControl.SPHERE_WITHOUT_DIMENSION,
    ]);
  });

  it("saves settings for accountants and only for the country's spheres", async () => {
    const { NonprofitSettingsRepository } = await import(
      "./settings/repository"
    );
    const asViewer = await NonprofitSettingsRepository.save(
      { companyId, isNonprofit: true },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(asViewer.success).toBe(false);
    if (!asViewer.success) {
      expect(asViewer.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const wrongSphere = await NonprofitSettingsRepository.save(
      {
        companyId,
        isNonprofit: true,
        sphere: NonprofitSphere.COMMERCIAL,
        dimensionId: shopId,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(wrongSphere.success).toBe(false);
    if (!wrongSphere.success) {
      expect(wrongSphere.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    }
    const saved = await NonprofitSettingsRepository.save(
      {
        companyId,
        isNonprofit: true,
        sphere: NonprofitSphere.BUSINESS,
        dimensionId: shopId,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(saved.success).toBe(true);
    if (saved.success) {
      expect(saved.data.sphereDimensions).toEqual([
        {
          sphere: NonprofitSphere.MAIN,
          dimensionId: null,
          dimensionName: null,
          isDefault: true,
          taxable: false,
        },
        {
          sphere: NonprofitSphere.BUSINESS,
          dimensionId: shopId,
          dimensionName: "Club shop",
          isDefault: false,
          taxable: true,
        },
      ]);
    }
  });

  it("splits income and expenses by sphere and balances the books", async () => {
    const { NonprofitStatementsRepository } = await import(
      "./statements/repository"
    );
    const report = await NonprofitStatementsRepository.calculate(
      { companyId, from: new Date("2026-01-01"), to: new Date("2026-12-31") },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    const { data } = report;
    expect(data.isNonprofit).toBe(true);
    expect(data.spheres).toEqual([
      {
        sphere: NonprofitSphere.MAIN,
        revenue: 10_000,
        expenses: 7500,
        result: 2500,
        taxable: false,
      },
      {
        sphere: NonprofitSphere.BUSINESS,
        revenue: 4000,
        expenses: 3000,
        result: 1000,
        taxable: true,
      },
    ]);
    expect(data.incomeAccounts.find((a) => a.code === "518.1")).toMatchObject({
      amounts: [1500, 500],
      total: 2000,
    });
    expect(data).toMatchObject({
      totalAssets: 9500,
      totalLiabilities: 1000,
      netAssets: 8500,
      isBalanced: true,
    });
    expect(data.controls).toEqual([
      {
        control: NonprofitControl.TAXABLE_PROFIT,
        sphere: NonprofitSphere.BUSINESS,
        amount: 1000,
      },
    ]);
    expect(data.legalBasis[0]).toContain("431/2002");
  });

  it("uses the historical ledger currency when the activity period has no posted lines", async () => {
    const { NonprofitStatementsRepository } = await import(
      "./statements/repository"
    );
    const report = await NonprofitStatementsRepository.calculate(
      {
        companyId: historicalCompanyId,
        from: new Date("2026-01-01"),
        to: new Date("2026-01-31"),
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(report).toMatchObject({
      success: true,
      data: {
        reportCurrency: "USD",
        draft: true,
        incomeAccounts: [],
        totalRevenue: 0,
        totalExpenses: 0,
        totalResult: 0,
        assets: [{ code: "221", amount: 125.25 }],
        totalAssets: 125.25,
        totalLiabilities: 0,
        netAssets: 125.25,
        isBalanced: true,
      },
    });
  });

  it("requires a currency choice for mixed unvalued bookings and respects an explicit choice", async () => {
    const { NonprofitStatementsRepository } = await import(
      "./statements/repository"
    );
    const range = {
      companyId: historicalCompanyId,
      from: new Date("2026-01-01"),
      to: new Date("2026-02-01"),
    };
    const mixed = await NonprofitStatementsRepository.calculate(
      range,
      viewerId,
      logger,
      defaultLocale,
    );
    expect(mixed).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    const filtered = await NonprofitStatementsRepository.calculate(
      { ...range, currency: "EUR" },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(filtered).toMatchObject({
      success: true,
      data: {
        reportCurrency: "EUR",
        totalRevenue: 40,
        totalAssets: 40,
        netAssets: 40,
        isBalanced: true,
      },
    });
    const outsider = await NonprofitStatementsRepository.calculate(
      { ...range, currency: "USD" },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(outsider).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });
});
