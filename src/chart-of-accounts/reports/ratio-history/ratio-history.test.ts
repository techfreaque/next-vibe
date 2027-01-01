import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Historical ratio comparison (r511): the pure period and trend helpers, and
 * the report + snapshot on isolated PGlite with the real migration SQL for
 * financial_ratio_snapshots, so later bookings into a saved year show as a
 * difference to what was saved.
 */

import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { LEDGER_TEST_TABLES_SQL } from "@/inventory/stock/ledger-test-schema";

import { RatioDirection, RatioPeriodKind } from "./enum";
import { compareSeries, periodSpans } from "./model";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;
const company = crypto.randomUUID();
const accountant = crypto.randomUUID();
const viewer = crypto.randomUUID();
const bank = crypto.randomUUID();
const equity = crypto.randomUUID();
const revenue = crypto.randomUUID();
const opex = crypto.randomUUID();
const payable = crypto.randomUUID();

// The bookings of this year are of January 15 and 20 and have to lie in the past.
setSystemTime(new Date("2026-06-15T12:00:00Z"));
const thisYear = new Date().getUTCFullYear();

describe("periods and trends, pure", () => {
  it("lists periods oldest first, the current one partial", () => {
    expect(periodSpans("year", 3, "2026-12-11")).toEqual([
      { label: "2024", start: "2024-01-01", end: "2024-12-31", partial: false },
      { label: "2025", start: "2025-01-01", end: "2025-12-31", partial: false },
      { label: "2026", start: "2026-01-01", end: "2026-12-11", partial: true },
    ]);
    const quarters = periodSpans("quarter", 2, "2026-02-10");
    expect(quarters.map((q) => [q.label, q.start, q.end])).toEqual([
      ["2025-Q4", "2025-10-01", "2025-12-31"],
      ["2026-Q1", "2026-01-01", "2026-02-10"],
    ]);
    const months = periodSpans("month", 2, "2026-03-31");
    expect(months[0]).toEqual({
      label: "2026-02",
      start: "2026-02-01",
      end: "2026-02-28",
      partial: false,
    });
  });

  it("reads the direction through the ratio's polarity", () => {
    const rising = compareSeries([1, 1.5, 2], 1);
    expect(rising.direction).toBe(RatioDirection.IMPROVING);
    expect(rising.changePercent).toBe(33.33);
    expect(rising.average).toBe(1.5);
    expect(rising.vsAverage).toBe(0.5);
    expect(compareSeries([1, 1.5, 2], -1).direction).toBe(
      RatioDirection.WORSENING,
    );
    expect(compareSeries([1, 1.001, 1], 1).direction).toBe(
      RatioDirection.STABLE,
    );
    expect(compareSeries([null, 2, 3], 1).direction).toBe(
      RatioDirection.UNKNOWN,
    );
    expect(compareSeries([null, null], 1).latest).toBeNull();
  });
});

async function runSnapshotMigration(): Promise<void> {
  await applyTestMigrationStatements(
    pg,
    "20261211173519_landed_costs_direct_debit_cash_reserve_ratios",
    (statement) => statement.includes("financial_ratio_snapshots"),
  );
}

async function book(
  date: string,
  debit: string,
  credit: string,
  amount: number,
): Promise<void> {
  const entry = crypto.randomUUID();
  await pg.query(
    `INSERT INTO journal_entries (id, company_id, entry_number, date, description, status)
     VALUES ($1, $2, $3, $4::timestamp, 'Fixture', $5)`,
    [
      entry,
      company,
      `JE-${entry.slice(0, 6)}`,
      date,
      JournalEntryStatus.POSTED,
    ],
  );
  await pg.query(
    `INSERT INTO journal_entry_lines (journal_entry_id, account_id, type, amount, currency)
     VALUES ($1, $2, $4, $5, 'EUR'), ($1, $3, $6, $5, 'EUR')`,
    [entry, debit, credit, LineType.DEBIT, amount, LineType.CREDIT],
  );
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Co', currency text, country text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true, owner_user_id uuid);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE accounting_year_closings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      year_end date NOT NULL, postings jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await runSnapshotMigration();
  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2)`, [
    accountant,
    viewer,
  ]);
  await pg.query(
    `INSERT INTO companies (id, currency, country, owner_user_id) VALUES ($1, 'EUR', 'DE', $2)`,
    [company, accountant],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, true), ($1, $4, $5, true)`,
    [
      company,
      accountant,
      CompanyMemberRole.ACCOUNTANT,
      viewer,
      CompanyMemberRole.VIEWER,
    ],
  );
  const accounts: Array<[string, string, string, string]> = [
    [bank, "1200", AccountType.ASSET, AccountSubtype.BANK],
    [equity, "2000", AccountType.EQUITY, AccountSubtype.SHARE_CAPITAL],
    [revenue, "4000", AccountType.REVENUE, AccountSubtype.REVENUE_SALES],
    [opex, "6000", AccountType.EXPENSE, AccountSubtype.OPEX],
    [payable, "3300", AccountType.LIABILITY, AccountSubtype.ACCOUNTS_PAYABLE],
  ];
  for (const [id, code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, type, subtype) VALUES ($1, $2, $3, $4, $5)`,
      [id, company, code, type, subtype],
    );
  }
  // Two years back: capital 10,000; revenue 10,000 / costs 9,000 (10 % margin).
  // Last year: revenue 10,000 / costs 8,000 (20 %). This year: 10,000 / 7,000 (30 %).
  await book(`${thisYear - 2}-01-05`, bank, equity, 10_000);
  for (const [year, cost] of [
    [thisYear - 2, 9000],
    [thisYear - 1, 8000],
    [thisYear, 7000],
  ] as const) {
    await book(`${year}-01-15`, bank, revenue, 10_000);
    await book(`${year}-01-20`, opex, bank, cost);
  }
});

afterAll(() => {
  setSystemTime();
  return pg.close();
});

describe("ratio history report", () => {
  it("compares years from the ledger with an improving margin", async () => {
    const { RatioHistoryRepository } = await import("./repository");
    const result = await RatioHistoryRepository.history(
      { companyId: company, periodKind: RatioPeriodKind.YEAR, periods: 3 },
      viewer,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.canManage).toBe(false);
    expect(result.data.columns.map((c) => c.label)).toEqual([
      String(thisYear - 2),
      String(thisYear - 1),
      String(thisYear),
    ]);
    expect(result.data.columns[2]?.partial).toBe(true);
    const netMargin = result.data.ratios.find((r) => r.key === "netMargin");
    expect(netMargin?.values).toEqual([0.1, 0.2, 0.3]);
    expect(netMargin?.direction).toBe(RatioDirection.IMPROVING);
    expect(netMargin?.changePercent).toBe(50);
    const revenueRow = result.data.amounts.find((r) => r.key === "revenue");
    expect(revenueRow?.values).toEqual([10_000, 10_000, 10_000]);
    const equityRatio = result.data.ratios.find((r) => r.key === "equityRatio");
    // No liabilities: all assets are equity.
    expect(equityRatio?.values).toEqual([1, 1, 1]);
  });

  it("clips a selected period and leaves earlier comparison columns out", async () => {
    const { RatioHistoryRepository } = await import("./repository");
    const from = `${thisYear - 1}-01-12`;
    const to = `${thisYear - 1}-01-17`;
    const result = await RatioHistoryRepository.history(
      { companyId: company, periodKind: RatioPeriodKind.YEAR, periods: 3 },
      viewer,
      logger,
      locale,
      { from, to },
    );
    expect(result.success && result.data.columns).toMatchObject([
      { label: String(thisYear - 1), start: from, end: to, partial: true },
    ]);
    expect(
      result.success &&
        result.data.amounts.find(({ key }) => key === "netProfit")?.values,
    ).toEqual([10_000]);
  });

  it("saves complete years only, for accountants, once", async () => {
    const { RatioSnapshotRepository } = await import("./snapshot/repository");
    const input = {
      companyId: company,
      periodKind: RatioPeriodKind.YEAR,
      periods: 3,
      overwrite: false,
    };
    const denied = await RatioSnapshotRepository.save(
      input,
      viewer,
      logger,
      locale,
    );
    expect(denied.success).toBe(false);
    if (!denied.success) {
      expect(denied.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const saved = await RatioSnapshotRepository.save(
      input,
      accountant,
      logger,
      locale,
    );
    expect(saved.success).toBe(true);
    if (saved.success) {
      expect(saved.data.saved).toEqual([
        String(thisYear - 2),
        String(thisYear - 1),
      ]);
      expect(saved.data.kept).toEqual([]);
    }
    const again = await RatioSnapshotRepository.save(
      input,
      accountant,
      logger,
      locale,
    );
    expect(again.success).toBe(true);
    if (again.success) {
      expect(again.data.saved).toEqual([]);
      expect(again.data.kept).toHaveLength(2);
    }
  });

  it("shows the saved value next to a later correction", async () => {
    // A late cost booking into last year lowers its margin to 10 %.
    await book(`${thisYear - 1}-12-30`, opex, payable, 1000);
    const { RatioHistoryRepository } = await import("./repository");
    const result = await RatioHistoryRepository.history(
      { companyId: company, periodKind: RatioPeriodKind.YEAR, periods: 3 },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.canManage).toBe(true);
    expect(result.data.columns[1]?.savedAt).not.toBeNull();
    const netMargin = result.data.ratios.find((r) => r.key === "netMargin");
    expect(netMargin?.values[1]).toBe(0.1);
    expect(netMargin?.saved[1]).toBe(0.2);
    expect(netMargin?.saved[2]).toBeNull();
  });
});
