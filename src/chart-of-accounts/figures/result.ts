/** Income, costs and what is left: booked, planned and expected. */

import "server-only";

import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  type SQL,
  sql,
} from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  moneyFigure,
  moneyUnit,
  monthPoint,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { budgetVarianceFigures } from "@/finance/budgets/variance/figures";
import { BudgetVarianceRepository } from "@/finance/budgets/variance/repository";
import { ledgerForecastFigures } from "@/finance/ledger-trends/forecast/figures";
import { LEDGER_FORECAST_ALIAS } from "@/finance/ledger-trends/forecast/layout";
import { LedgerForecastRepository } from "@/finance/ledger-trends/forecast/repository";
import { scopedTranslation as trendsTranslation } from "@/finance/ledger-trends/i18n";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { scopedTranslation as dimensionsTranslation } from "../dimensions/i18n";
import { dimensionResults } from "../dimensions/report/figures";
import { DimensionReportRepository } from "../dimensions/report/repository";
import { AccountType } from "../enum";
import { scopedTranslation as equityTranslation } from "../reports/equity-changes/i18n";
import { EQUITY_CHANGES_ALIAS } from "../reports/equity-changes/layout";
import { EquityChangesRepository } from "../reports/equity-changes/repository";
import { nextAccountingDay } from "../shared/journal-validation";
import { labelTemplateAccounts } from "../templates/labels";
import { debitMovement, postedLines } from "./ledger";
import {
  amountColumn,
  currencyColumn,
  type FigureReader,
  type Figures,
  type Groups,
  groupsFigure,
  interval,
  isoDay,
  linkDays,
  rangeOr,
  reportDates,
  reportDays,
  type Scope,
  statementDays,
} from "./shared";

const RESULT = ["income", "costs", "profit"] as const;

export const bookedResultReaders: readonly FigureReader[] = [
  { figures: [...RESULT, "resultByMonth"], read: readResult },
  { figures: ["topCosts"], read: readTopCosts },
];

export const resultReaders: readonly FigureReader[] = [
  ...bookedResultReaders,
  {
    figures: [
      "planAndActual",
      "budgetVarianceAccounts",
      "budgetVarianceMonths",
      "budgetVarianceAlerts",
    ],
    read: readPlan,
  },
  {
    figures: [
      "resultForecast",
      "ledgerForecastRevenue",
      "ledgerForecastExpenses",
      "ledgerForecastResult",
      "ledgerForecastMonths",
      "ledgerForecastHistory",
      "ledgerForecastNotes",
    ],
    read: readResultForecast,
  },
  { figures: ["resultByDimension"], read: readDimensions },
  {
    figures: ["equity", "equityIncome", "capitalMovements", "dividends"],
    read: readEquity,
  },
];

function sumOf(
  type: typeof AccountType.REVENUE | typeof AccountType.EXPENSE,
): SQL<number> {
  return sql`coalesce(sum(${debitMovement}) filter (where ${accountNodes.type} = ${type}), 0)`.mapWith(
    Number,
  );
}

async function readResult(scope: Scope): Promise<ResponseType<Figures>> {
  const range = rangeOr(scope, "this-month");
  const { companyId, currency, now, t } = scope;
  const month = sql`to_char(${journalEntries.date}, 'YYYY-MM')`;
  const rows = await db
    .select({
      currency: journalEntryLines.currency,
      month: month.mapWith(String),
      earned: sumOf(AccountType.REVENUE),
      costs: sumOf(AccountType.EXPENSE),
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        postedLines(scope),
        inArray(accountNodes.type, [AccountType.REVENUE, AccountType.EXPENSE]),
        excludePeriodClosing(),
        gte(journalEntries.date, range.from),
        lt(journalEntries.date, range.to),
      ),
    )
    .groupBy(journalEntryLines.currency, month);
  // Income is booked as credit, so its debit movement is negative.
  const months = rows.map((row) => ({
    currency: row.currency,
    month: row.month,
    income: -row.earned,
    costs: row.costs,
    profit: -row.earned - row.costs,
  }));
  const currencies = [...new Set(months.map((row) => row.currency))];
  const total = (
    key: (typeof RESULT)[number],
  ): { currency: string; amount: number }[] =>
    currencies.map((code) => ({
      currency: code,
      amount: months
        .filter((row) => row.currency === code)
        .reduce((sum, row) => sum + row[key], 0),
    }));
  const link: SenseLink = {
    tool: "coa-profit-loss",
    data: { companyId, ...linkDays(reportDays(range, now)) },
  };
  const lines = RESULT.flatMap((key) =>
    currencies.map((code) => {
      const label = t(`get.figures.${key}.label`);
      return {
        key: `${key}-${code}`,
        label: currencies.length > 1 ? `${label} ${code}` : label,
        unit: moneyUnit(code),
        points: months
          .filter((row) => row.currency === code)
          .toSorted((a, b) => (a.month < b.month ? -1 : 1))
          .map((row) => monthPoint(row.month, row[key])),
      };
    }),
  );
  return success({
    income: moneyFigure(total("income"), currency, {
      range,
      link,
      better: "higher",
    }),
    costs: moneyFigure(total("costs"), currency, {
      range,
      link,
      better: "lower",
    }),
    profit: moneyFigure(total("profit"), currency, { range, link }),
    resultByMonth: {
      kind: "series",
      granularity: "month",
      range: interval(range),
      link,
      lines,
    },
  });
}

/** What the money was spent on: each kind of cost, the largest first. */
async function readTopCosts(scope: Scope): Promise<ResponseType<Figures>> {
  const range = rangeOr(scope, "this-month");
  const { companyId, now, locale, t } = scope;
  const spent = sumOf(AccountType.EXPENSE);
  const [rows, [company]] = await Promise.all([
    db
      .select({
        id: accountNodes.id,
        code: accountNodes.code,
        name: accountNodes.name,
        currency: journalEntryLines.currency,
        spent,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(
        and(
          postedLines(scope),
          eq(accountNodes.type, AccountType.EXPENSE),
          excludePeriodClosing(),
          gte(journalEntries.date, range.from),
          lt(journalEntries.date, range.to),
        ),
      )
      .groupBy(accountNodes.id, journalEntryLines.currency)
      .having(gt(spent, 0))
      .orderBy(desc(spent)),
    db
      .select({ country: companies.country, name: companies.name })
      .from(companies)
      .where(eq(companies.id, companyId)),
  ]);
  const { from, to } = linkDays(reportDays(range, now));
  return success({
    topCosts: groupsFigure(
      t("get.figures.topCosts.name"),
      [amountColumn("costs", t("get.figures.costs.label")), currencyColumn],
      labelTemplateAccounts(company, rows, locale).map((row) => ({
        key: `${row.id}-${row.currency}`,
        cells: { name: row.name, costs: row.spent, currency: row.currency },
        link: {
          tool: "coa-ledger",
          urlPathParams: { accountId: row.id },
          data: {
            dateFrom: from,
            dateTo: to,
            costEvidence: {
              companyId,
              companyName: company?.name ?? "",
              accountCode: row.code,
              accountName: row.name,
              currency: row.currency,
              amount: row.spent,
            },
          },
        },
      })),
      {
        tool: "coa-profit-loss",
        data: { companyId, ...linkDays(reportDays(range, now)) },
      },
      range,
    ),
  });
}

/** The active budget covers its full fiscal year unless a particular budget and period are selected. */
async function readPlan({
  companyId,
  budgetVarianceId,
  asked,
  user,
  logger,
  locale,
}: Scope): Promise<ResponseType<Figures>> {
  const report = await BudgetVarianceRepository.getVariance(
    { companyId, budgetId: budgetVarianceId },
    user.id,
    logger,
    locale,
    budgetVarianceId ? asked : undefined,
  );
  return report.success
    ? success(budgetVarianceFigures(report.data, locale))
    : report;
}

/** Months still to come, from the course of the booked ones. */
async function readResultForecast({
  companyId,
  now,
  asked,
  ledgerForecast,
  user,
  logger,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  const asOf = asked ? reportDays(asked, now).to : now;
  const request = {
    companyId,
    ...(ledgerForecast?.historyMonths
      ? { historyMonths: ledgerForecast.historyMonths }
      : {}),
    ...(ledgerForecast?.horizonMonths
      ? { horizonMonths: ledgerForecast.horizonMonths }
      : {}),
    ...(ledgerForecast?.currency ? { currency: ledgerForecast.currency } : {}),
    ...(ledgerForecast?.dimensionId
      ? { dimensionId: ledgerForecast.dimensionId }
      : {}),
  };
  const report = await LedgerForecastRepository.calculate(
    request,
    user.id,
    logger,
    locale,
    asOf,
  );
  if (!report.success) {
    return report;
  }
  const { bookedHistoryMonths, forecastMonths, reportCurrency } = report.data;
  // Without a booked month the report expects zeros, which say nothing.
  const months = bookedHistoryMonths > 0 ? forecastMonths : [];
  const line = {
    income: "revenue",
    costs: "expenses",
    profit: "result",
  } as const;
  return success({
    ...ledgerForecastFigures(report.data, locale),
    resultForecast: {
      kind: "series",
      granularity: "month",
      link: {
        tool: LEDGER_FORECAST_ALIAS,
        label: trendsTranslation.scopedT(locale).t("forecast.title"),
        data: request,
      },
      lines: RESULT.map((key) => ({
        key,
        label: t(`get.figures.${key}.label`),
        unit: moneyUnit(reportCurrency),
        points: months.map((row) => monthPoint(row.month, row[line[key]])),
      })),
    },
  });
}

async function readDimensions(scope: Scope): Promise<ResponseType<Figures>> {
  const {
    companyId,
    now,
    user,
    logger,
    locale,
    t,
    dimensions: filters,
  } = scope;
  const range = rangeOr(scope, "this-year");
  const days = filters?.exactRange
    ? { from: range.from, to: new Date(range.to.getTime() - 1) }
    : reportDates(range, now);
  const report = await DimensionReportRepository.getReport(
    {
      companyId,
      ...days,
      currency: filters?.currency,
      dimensionType: filters?.type,
    },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  if (filters?.detail) {
    const from = new Date(report.data.fromResponse);
    const to = new Date(report.data.toResponse);
    return success({
      resultByDimension: dimensionResults(
        report.data,
        locale,
        scope.recordsPage ?? 1,
        { from, to: nextAccountingDay(to) },
        {
          from: isoDay(from),
          to: isoDay(to),
        },
      ),
    });
  }
  const { dimensions, unallocated, reportCurrency } = report.data;
  const row = (
    key: string,
    name: string,
    income: number,
    costs: number,
    profit: number,
  ): Groups["rows"][number] => ({
    key,
    cells: { name, income, costs, profit, currency: reportCurrency },
  });
  return success({
    resultByDimension: groupsFigure(
      t("get.figures.resultByDimension.name"),
      [
        ...RESULT.map((key) =>
          amountColumn(key, t(`get.figures.${key}.label`)),
        ),
        currencyColumn,
      ],
      dimensions.length === 0
        ? []
        : [
            ...dimensions.map((item) =>
              row(
                item.dimensionId,
                item.name,
                item.revenue,
                item.expenses,
                item.netResult,
              ),
            ),
            row(
              "unallocated",
              t("get.figures.cashFlow.other"),
              unallocated.revenue,
              unallocated.expenses,
              unallocated.netResult,
            ),
          ],
      {
        tool: "coa-dimensions-report",
        label: dimensionsTranslation.scopedT(locale).t("report.title"),
        data: { companyId, ...linkDays(days) },
      },
      range,
    ),
  });
}

async function readEquity(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, user, logger, locale, statement } = scope;
  const range = rangeOr(scope, "this-year");
  const days = statementDays(scope, range);
  const report = await EquityChangesRepository.getEquityChanges(
    { companyId, ...days, currency: statement?.currency },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const {
    closingEquity,
    openingEquity,
    netIncome,
    capitalMovements,
    dividendsDistributions,
    reportCurrency,
  } = report.data;
  const { t } = equityTranslation.scopedT(locale);
  const link = {
    tool: EQUITY_CHANGES_ALIAS,
    label: t("title"),
    data: {
      companyId,
      ...linkDays(days),
      ...(statement?.currency ? { currency: statement.currency } : {}),
    },
  };
  const movement = (amount: number): Figures["equityIncome"] =>
    moneyFigure([{ currency: reportCurrency, amount }], reportCurrency, {
      range,
      link,
    });
  return success({
    equity: {
      ...moneyFigure(
        [{ currency: reportCurrency, amount: closingEquity }],
        reportCurrency,
        {
          range,
          better: "higher",
          note: `${t("response.openingEquity")}: ${formatMoney(openingEquity, reportCurrency, locale)}`,
          link,
        },
      ),
      // A first year starts from nothing: no change to compare.
      baseline:
        openingEquity === 0 ? null : { value: openingEquity, state: "ready" },
    },
    equityIncome: movement(netIncome),
    capitalMovements: movement(capitalMovements),
    dividends: movement(dividendsDistributions),
  });
}
