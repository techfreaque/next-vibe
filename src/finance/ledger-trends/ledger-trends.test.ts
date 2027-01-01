/**
 * Ledger trends and forecast: the pure model (slope, direction, seasonal
 * index, backtest, recurring runs) and both reports on a PGlite ledger with
 * monthly bookings, a dimension, a closing-year exclusion and recurring
 * invoices as a revenue floor.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CHART_TEST_DDL } from "@/chart-of-accounts/tests/chart-ddl";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";

import { ForecastMethod, TrendDirection } from "./enum";
import {
  backtestError,
  computeForecast,
  linearFit,
  monthRange,
  projectSeries,
  scheduleRunsByMonth,
  trendDirection,
} from "./model";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const viewerId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const dimensionId = crypto.randomUUID();
const ids = {
  sales: crypto.randomUUID(),
  rent: crypto.randomUUID(),
  ads: crypto.randomUUID(),
  bank: crypto.randomUUID(),
};
/** Reports run as of 2026-12-11. */
const today = new Date("2026-12-11T10:00:00Z");

let entrySeq = 0;
function entry(
  accountId: string,
  side: "debit" | "credit",
  amount: number,
  date: string,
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
  // 24 months (2024-12 .. 2026-11) plus the running month 2026-12.
  // Sales grow by 100 per month from 1,000; rent is flat 500; ads appear
  // only in the last three complete months (300 each).
  const months = monthRange("2026-12", 25);
  const bookings = months
    .map((month, i) => {
      const day = `${month}-15`;
      return [
        entry(ids.sales, "credit", 1000 + i * 100, day, 50),
        entry(ids.rent, "debit", 500, day),
        i >= 21 && i <= 23 ? entry(ids.ads, "debit", 300, day) : "",
      ].join("\n");
    })
    .join("\n");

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
    CREATE TABLE recurring_invoice_schedules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      frequency text NOT NULL, next_run_date date NOT NULL, end_date date,
      currency text NOT NULL DEFAULT 'EUR', line_templates jsonb NOT NULL,
      is_enabled boolean NOT NULL DEFAULT false
    );
    INSERT INTO users VALUES ('${viewerId}'), ('${outsiderId}');
    INSERT INTO companies (id, name, currency) VALUES ('${companyId}', 'Trend s.r.o.', 'EUR');
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${companyId}', '${viewerId}', '${CompanyMemberRole.VIEWER}');
    INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES
      ('${ids.sales}', '${companyId}', '602', 'Services', '${AccountType.REVENUE}', '${AccountSubtype.REVENUE_SALES}'),
      ('${ids.rent}', '${companyId}', '518', 'Rent', '${AccountType.EXPENSE}', '${AccountSubtype.RENT}'),
      ('${ids.ads}', '${companyId}', '518.1', 'Advertising', '${AccountType.EXPENSE}', '${AccountSubtype.OPEX}'),
      ('${ids.bank}', '${companyId}', '221', 'Bank', '${AccountType.ASSET}', '${AccountSubtype.BANK}');
    INSERT INTO accounting_dimensions (id, company_id, dimension_type, code, name)
      VALUES ('${dimensionId}', '${companyId}', 'PROJECT', 'WEB', 'Web shop');
    ${bookings}
    -- A large enabled monthly schedule (floor) and a disabled one (ignored).
    INSERT INTO recurring_invoice_schedules (company_id, frequency, next_run_date, currency, line_templates, is_enabled) VALUES
      ('${companyId}', 'MONTHLY', '2027-02-01', 'EUR', '[{"description":"Retainer","quantity":2,"unitPrice":2000,"taxRate":20}]', true),
      ('${companyId}', 'MONTHLY', '2026-12-20', 'EUR', '[{"description":"Old","quantity":1,"unitPrice":99999,"taxRate":20}]', false);
  `);
});

afterAll(async () => {
  await pg.close();
});

describe("ledger trend model", () => {
  it("fits a straight line and calls a small slope stable", () => {
    expect(linearFit([10, 20, 30, 40])).toEqual({ intercept: 10, slope: 10 });
    expect(trendDirection(0.5, 100)).toBe(TrendDirection.FLAT);
    expect(trendDirection(-5, 100)).toBe(TrendDirection.DOWN);
    expect(trendDirection(3, 0)).toBe(TrendDirection.UP);
  });

  it("uses a seasonal index from 24 months and the average below 6", () => {
    const months = monthRange("2026-11", 24);
    // December doubles every year on a flat base.
    const history = months.map((m) => (m.endsWith("-12") ? 2000 : 1000));
    const projection = projectSeries(history, months, 2);
    expect(projection.method).toBe(ForecastMethod.SEASONAL);
    // 2026-12 is a December: well above the January that follows.
    expect(projection.values[0]).toBeGreaterThan(projection.values[1] * 1.6);

    const thin = projectSeries([0, 0, 0, 0, 900, 1100], monthRange("2026-11", 6), 1);
    expect(thin.method).toBe(ForecastMethod.AVERAGE);
    expect(thin.values[0]).toBeCloseTo(666.67, 2);
  });

  it("backtests a perfect line with zero error and counts recurring runs", () => {
    const months = monthRange("2026-11", 12);
    const line = months.map((_, i) => 100 + i * 10);
    expect(backtestError(line, months)).toBe(0);
    expect(backtestError(line.slice(0, 8), months.slice(0, 8))).toBeNull();

    const runs = new Map<string, number>();
    scheduleRunsByMonth(
      {
        frequency: "QUARTERLY",
        nextRunDate: "2026-12-05",
        endDate: "2027-04-30",
        amount: 300,
      },
      monthRange("2027-06", 7),
      runs,
    );
    expect([...runs.entries()]).toEqual([
      ["2026-12", 300],
      ["2027-03", 300],
    ]);

    const floored = computeForecast(
      months.map((month) => ({ month, revenue: 100, expenses: 50 })),
      1,
      new Map([["2026-12", 500]]),
    );
    expect(floored.months[0]).toMatchObject({
      month: "2026-12",
      revenue: 500,
      contractedRevenue: 500,
      result: 450,
    });
    expect(floored.contractedFloorMonths).toBe(1);
  });
});

describe("ledger trend and forecast reports", () => {
  it("reports monthly series, year-over-year change and the biggest movers", async () => {
    const { LedgerTrendRepository } = await import("./trend/repository");
    const report = await LedgerTrendRepository.calculate(
      { companyId, endMonth: new Date("2026-11-30"), months: 12 },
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
    expect(data).toMatchObject({
      reportCurrency: "EUR",
      fromMonth: "2025-12",
      toMonth: "2026-11",
      partialLastMonth: false,
    });
    expect(data.monthRows).toHaveLength(12);
    // 2026-11 is month index 23: sales 3,300; a year before 2,100.
    expect(data.monthRows[11]).toMatchObject({
      month: "2026-11",
      revenue: 3300,
      expenses: 800,
      result: 2500,
      revenueYoyPercent: 57.14,
      expensesYoyPercent: 60,
    });
    // 2025-12 (2,200) against the first booked month 2024-12 (1,000).
    expect(data.monthRows[0].revenueYoyPercent).toBe(120);
    expect(data.revenue).toMatchObject({
      slopePerMonth: 100,
      direction: TrendDirection.UP,
      lastMonth: 3300,
      monthOverMonthPercent: 3.13,
      yearOverYearPercent: 57.14,
    });
    expect(data.movers[0]).toMatchObject({
      code: "518.1",
      recent: 900,
      prior: 0,
      change: 900,
      changePercent: null,
    });
    expect(data.movers.find((m) => m.code === "602")).toMatchObject({
      recent: 9600,
      prior: 8700,
      change: 900,
    });
  });

  it("leaves months before the books started out of the slope", async () => {
    const { LedgerTrendRepository } = await import("./trend/repository");
    const report = await LedgerTrendRepository.calculate(
      { companyId, endMonth: new Date("2026-11-30"), months: 36 },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success && report.data.monthRows).toHaveLength(36);
    expect(report.success && report.data.revenue.slopePerMonth).toBe(100);
  });

  it("narrows to a dimension by its share and flags the running month", async () => {
    const { LedgerTrendRepository } = await import("./trend/repository");
    const report = await LedgerTrendRepository.calculate(
      { companyId, dimensionId, months: 3 },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    expect(report.data.toMonth).toBe("2026-12");
    expect(report.data.fromMonth).toBe("2026-10");
    expect(report.data.partialLastMonth).toBe(true);
    // Half of 3,400 sales in 2026-12; rent and ads carry no dimension.
    expect(report.data.monthRows[2]).toMatchObject({
      revenue: 1700,
      expenses: 0,
    });
  });

  it("forecasts the trend, with recurring invoices as the floor", async () => {
    const { LedgerForecastRepository } = await import("./forecast/repository");
    const report = await LedgerForecastRepository.calculate(
      { companyId, historyMonths: 24, horizonMonths: 3 },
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
    expect(data).toMatchObject({
      historyFrom: "2024-12",
      historyTo: "2026-11",
      bookedHistoryMonths: 24,
      revenueMethod: ForecastMethod.SEASONAL,
      contractedIncluded: true,
    });
    // A clean +100/month line continues: 3,400 then 3,500, then the 4,000
    // retainer from February 2027 lifts the third month.
    expect(data.forecastMonths.map((m) => m.month)).toEqual([
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
    expect(data.forecastMonths[0].revenue).toBeCloseTo(3400, 0);
    expect(data.forecastMonths[1].revenue).toBeCloseTo(3500, 0);
    expect(data.forecastMonths[2]).toMatchObject({
      revenue: 4000,
      contractedRevenue: 4000,
    });
    expect(data.contractedFloorMonths).toBe(1);
    expect(data.revenueBacktestErrorPercent).toBe(0);
  });

  it("refuses outsiders and a foreign dimension", async () => {
    const { LedgerTrendRepository } = await import("./trend/repository");
    const outsider = await LedgerTrendRepository.calculate(
      { companyId },
      outsiderId,
      logger,
      defaultLocale,
      today,
    );
    expect(outsider.success).toBe(false);
    if (!outsider.success) {
      expect(outsider.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const foreign = await LedgerTrendRepository.calculate(
      { companyId, dimensionId: crypto.randomUUID() },
      viewerId,
      logger,
      defaultLocale,
      today,
    );
    expect(foreign.success).toBe(false);
    if (!foreign.success) {
      expect(foreign.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
    }
  });
});
