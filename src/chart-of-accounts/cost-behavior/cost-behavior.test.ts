import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Cost behaviour and break-even on a database: suggestions from the account
 * subtype, stored choices winning over them, contribution margin, break-even
 * revenue, margin of safety, per-unit figures, the dimension filter weighted
 * by allocation share, zero/negative contribution as a status, and role and
 * company isolation of the classification.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import { CompanyMemberRole } from "@/companies/enum";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "../enum";
import {
  BreakEvenRole,
  BreakEvenStatus,
  CostBehavior,
  CostBehaviorChoice,
  CostClass,
  CostClassChoice,
} from "./enum";
import { computeBreakEven } from "./model";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const accountantId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const dimensionId = crypto.randomUUID();
const ids = {
  sales: crypto.randomUUID(),
  interest: crypto.randomUUID(),
  goods: crypto.randomUUID(),
  fees: crypto.randomUUID(),
  rent: crypto.randomUUID(),
  incomeTax: crypto.randomUUID(),
  bank: crypto.randomUUID(),
  otherRent: crypto.randomUUID(),
};

let entrySeq = 0;
/** One posted entry: the P&L leg against the bank account. */
function entry(
  accountId: string,
  side: "debit" | "credit",
  amount: number,
  date = "2026-03-15",
  dimensionShare?: number,
): string {
  entrySeq += 1;
  const entryId = crypto.randomUUID();
  const lineId = crypto.randomUUID();
  const pl = side === "debit" ? LineType.DEBIT : LineType.CREDIT;
  const bank = side === "debit" ? LineType.CREDIT : LineType.DEBIT;
  return `
    INSERT INTO journal_entries (id, company_id, entry_number, date, status, source_type)
      VALUES ('${entryId}', '${companyId}', 'JE-${entrySeq}', '${date}', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}');
    INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, type, amount, currency) VALUES
      ('${lineId}', '${entryId}', '${accountId}', '${pl}', ${amount}, 'EUR'),
      (gen_random_uuid(), '${entryId}', '${ids.bank}', '${bank}', ${amount}, 'EUR');
    ${
      dimensionShare
        ? `INSERT INTO journal_line_dimensions (company_id, journal_entry_line_id, dimension_id, amount, percentage)
             VALUES ('${companyId}', '${lineId}', '${dimensionId}', ${(amount * dimensionShare) / 100}, ${dimensionShare});`
        : ""
    }`;
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, currency text, country text, is_active boolean DEFAULT true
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
    ${CHART_TEST_DDL}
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
    INSERT INTO companies (id, name, currency) VALUES
      ('${companyId}', 'Shop s.r.o.', 'EUR'), ('${otherCompanyId}', 'Other GmbH', 'EUR');
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${companyId}', '${accountantId}', '${CompanyMemberRole.ACCOUNTANT}'),
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}'),
      ('${otherCompanyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}');
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ('${ids.sales}', '${companyId}', '604', 'Sales of goods', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}'),
      ('${ids.interest}', '${companyId}', '662', 'Interest income', '${AccountType.REVENUE}', '${AccountSubtype.FINANCIAL_INCOME}'),
      ('${ids.goods}', '${companyId}', '504', 'Goods sold', '${AccountType.EXPENSE}', '${AccountSubtype.COGS}'),
      ('${ids.fees}', '${companyId}', '568', 'Payment fees', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}'),
      ('${ids.rent}', '${companyId}', '518', 'Rent', '${AccountType.EXPENSE}', '${AccountSubtype.RENT}'),
      ('${ids.incomeTax}', '${companyId}', '591', 'Income tax', '${AccountType.EXPENSE}', '${AccountSubtype.TAX_EXPENSE}'),
      ('${ids.bank}', '${companyId}', '221', 'Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}'),
      ('${ids.otherRent}', '${otherCompanyId}', '518', 'Rent', '${AccountType.EXPENSE}', '${AccountSubtype.RENT}');
    INSERT INTO accounting_dimensions (id, company_id, dimension_type, code, name)
      VALUES ('${dimensionId}', '${companyId}', 'PROJECT', 'WEB', 'Web shop');
    ${entry(ids.sales, "credit", 40_000, "2026-03-15", 50)}
    ${entry(ids.interest, "credit", 100)}
    ${entry(ids.goods, "debit", 14_000, "2026-03-15", 50)}
    ${entry(ids.fees, "debit", 2000)}
    ${entry(ids.rent, "debit", 18_000)}
    ${entry(ids.incomeTax, "debit", 1500)}
    ${entry(ids.rent, "debit", 999, "2025-12-31")}
  `);
  await applyTestMigrations(pg, "20261211154455_account_cost_profiles");
});

afterAll(async () => {
  await pg.close();
});

describe("break-even model", () => {
  it("reports no contribution and no revenue as a status, never a division", () => {
    const loss = computeBreakEven(
      [
        {
          accountId: ids.sales,
          code: "604",
          name: "Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
          costBehavior: null,
          costClass: null,
          debitUnits: BigInt(-1000 * 10_000),
        },
        {
          accountId: ids.goods,
          code: "504",
          name: "Goods",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
          costBehavior: null,
          costClass: null,
          debitUnits: BigInt(1200 * 10_000),
        },
      ],
      10,
    );
    expect(loss).toMatchObject({
      status: BreakEvenStatus.NO_CONTRIBUTION,
      breakEvenRevenue: null,
      marginOfSafety: null,
      contributionMarginPercent: -20,
      perUnit: { contributionPerUnit: -20, breakEvenUnits: null },
    });
    expect(computeBreakEven([], null)).toMatchObject({
      status: BreakEvenStatus.NO_REVENUE,
      contributionMarginPercent: null,
      breakEvenRevenue: null,
    });
  });
});

describe("break-even report and classification", () => {
  it("uses the subtype suggestions until an account is classified", async () => {
    const { BreakEvenReportRepository } = await import("./report/repository");
    const report = await BreakEvenReportRepository.calculate(
      { companyId, from: new Date("2026-01-01"), to: new Date("2026-12-31") },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    // Revenue 40,000; variable = goods 14,000; fixed = fees 2,000 + rent
    // 18,000; interest income and income tax left out; 2025 rent outside.
    expect(report.data).toMatchObject({
      reportCurrency: "EUR",
      fromResponse: "2026-01-01",
      toResponse: "2026-12-31",
      revenue: 40_000,
      variableCosts: 14_000,
      contributionMargin: 26_000,
      contributionMarginPercent: 65,
      fixedCosts: 20_000,
      operatingResult: 6000,
      breakEvenRevenue: 30_769.23,
      marginOfSafety: 9230.77,
      marginOfSafetyPercent: 23.08,
      status: BreakEvenStatus.REACHED,
      directCosts: 14_000,
      indirectCosts: 20_000,
      excludedNet: -1400,
      unclassifiedAccounts: 6,
    });
    const roles = Object.fromEntries(
      report.data.accounts.map((a) => [a.code, [a.role, a.roleSuggested]]),
    );
    expect(roles).toEqual({
      "504": [BreakEvenRole.VARIABLE, true],
      "518": [BreakEvenRole.FIXED, true],
      "568": [BreakEvenRole.FIXED, true],
      "591": [BreakEvenRole.EXCLUDED, true],
      "604": [BreakEvenRole.REVENUE, true],
      "662": [BreakEvenRole.EXCLUDED, true],
    });
  });

  it("stores a classification for accountants only, inside the company", async () => {
    const { CostClassifyRepository } = await import("./classify/repository");
    const asViewer = await CostClassifyRepository.classify(
      {
        companyId,
        accountId: ids.fees,
        costBehavior: CostBehaviorChoice.VARIABLE,
        costClass: CostClassChoice.DIRECT,
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(asViewer).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const foreign = await CostClassifyRepository.classify(
      {
        companyId,
        accountId: ids.otherRent,
        costBehavior: CostBehaviorChoice.VARIABLE,
        costClass: CostClassChoice.AUTOMATIC,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(foreign).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const revenueAsCost = await CostClassifyRepository.classify(
      {
        companyId,
        accountId: ids.sales,
        costBehavior: CostBehaviorChoice.FIXED,
        costClass: CostClassChoice.AUTOMATIC,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(revenueAsCost).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });

    const fees = await CostClassifyRepository.classify(
      {
        companyId,
        accountId: ids.fees,
        costBehavior: CostBehaviorChoice.VARIABLE,
        costClass: CostClassChoice.DIRECT,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(fees).toMatchObject({
      success: true,
      data: {
        role: BreakEvenRole.VARIABLE,
        roleSuggested: false,
        effectiveCostClass: CostClass.DIRECT,
        costClassSuggested: false,
      },
    });
    const stored = await pg.query<{
      cost_behavior: string;
      cost_class: string;
      updated_by_user_id: string;
    }>(
      "SELECT cost_behavior, cost_class, updated_by_user_id FROM account_cost_profiles WHERE account_id = $1",
      [ids.fees],
    );
    expect(stored.rows).toEqual([
      {
        cost_behavior: CostBehavior.VARIABLE,
        cost_class: CostClass.DIRECT,
        updated_by_user_id: accountantId,
      },
    ]);
  });

  it("recomputes with the stored choice and per-unit figures", async () => {
    const { BreakEvenReportRepository } = await import("./report/repository");
    const report = await BreakEvenReportRepository.calculate(
      {
        companyId,
        from: new Date("2026-01-01"),
        to: new Date("2026-12-31"),
        unitsSold: 400,
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    // Fees are now variable and direct: variable 16,000, fixed 18,000.
    expect(report.data).toMatchObject({
      variableCosts: 16_000,
      contributionMargin: 24_000,
      contributionMarginPercent: 60,
      fixedCosts: 18_000,
      breakEvenRevenue: 30_000,
      marginOfSafety: 10_000,
      marginOfSafetyPercent: 25,
      directCosts: 16_000,
      indirectCosts: 18_000,
      unclassifiedAccounts: 5,
      perUnit: {
        unitsSold: 400,
        revenuePerUnit: 100,
        variableCostPerUnit: 40,
        contributionPerUnit: 60,
        breakEvenUnits: 300,
      },
    });
  });

  it("narrows to one dimension weighted by its share", async () => {
    const { BreakEvenReportRepository } = await import("./report/repository");
    const report = await BreakEvenReportRepository.calculate(
      {
        companyId,
        from: new Date("2026-01-01"),
        to: new Date("2026-12-31"),
        dimensionId,
      },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(report).toMatchObject({
      success: true,
      data: {
        revenue: 20_000,
        variableCosts: 7000,
        fixedCosts: 0,
        breakEvenRevenue: 0,
        status: BreakEvenStatus.REACHED,
      },
    });
    const unknown = await BreakEvenReportRepository.calculate(
      { companyId, dimensionId: crypto.randomUUID() },
      viewerId,
      logger,
      defaultLocale,
    );
    expect(unknown).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  });

  it("clears a classification back to automatic", async () => {
    const { CostClassifyRepository } = await import("./classify/repository");
    const cleared = await CostClassifyRepository.classify(
      {
        companyId,
        accountId: ids.fees,
        costBehavior: CostBehaviorChoice.AUTOMATIC,
        costClass: CostClassChoice.AUTOMATIC,
      },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(cleared).toMatchObject({
      success: true,
      data: {
        role: BreakEvenRole.FIXED,
        roleSuggested: true,
        effectiveCostClass: CostClass.INDIRECT,
        costClassSuggested: true,
      },
    });
    const rows = await pg.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM account_cost_profiles",
    );
    expect(rows.rows[0]?.count).toBe(0);
  });

  it("refuses a company the user is not a member of", async () => {
    const { BreakEvenReportRepository } = await import("./report/repository");
    const report = await BreakEvenReportRepository.calculate(
      { companyId: otherCompanyId },
      accountantId,
      logger,
      defaultLocale,
    );
    expect(report).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });
});
