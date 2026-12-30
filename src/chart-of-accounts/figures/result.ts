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

import { companies } from "@/companies/db";
import { scopedTranslation as budgetTranslation } from "@/finance/budgets/i18n";
import { BudgetVarianceRepository } from "@/finance/budgets/variance/repository";
import { ledgerForecastFigures } from "@/finance/ledger-trends/forecast/figures";
import { LEDGER_FORECAST_ALIAS } from "@/finance/ledger-trends/forecast/layout";
import { LedgerForecastRepository } from "@/finance/ledger-trends/forecast/repository";
import { scopedTranslation as trendsTranslation } from "@/finance/ledger-trends/i18n";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import { scopedTranslation as breakEvenTranslation } from "../cost-behavior/i18n";
import { BreakEvenReportRepository } from "../cost-behavior/report/repository";
import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { scopedTranslation as dimensionsTranslation } from "../dimensions/i18n";
import { DimensionReportRepository } from "../dimensions/report/repository";
import { AccountType } from "../enum";
import { scopedTranslation as equityTranslation } from "../reports/equity-changes/i18n";
import { EquityChangesRepository } from "../reports/equity-changes/repository";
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
  linkDays,
  rangeOr,
  reportDates,
  reportDays,
  type Scope,
} from "./shared";

const RESULT = ["income", "costs", "profit"] as const;

export const bookedResultReaders: readonly FigureReader[] = [
  { figures: [...RESULT, "resultByMonth"], read: readResult },
  { figures: ["topCosts"], read: readTopCosts },
];

export const resultReaders: readonly FigureReader[] = [
  ...bookedResultReaders,
  { figures: ["planAndActual"], read: readPlan },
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
  { figures: ["breakEven", "safetyMargin"], read: readBreakEven },
  { figures: ["resultByDimension"], read: readDimensions },
  { figures: ["equity"], read: readEquity },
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

/** The whole year of the budget, because a plan is made for a year. */
async function readPlan({
  companyId,
  user,
  logger,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  const report = await BudgetVarianceRepository.getVariance(
    { companyId },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { data } = report;
  const currency = data.reportCurrency;
  const row = (
    key: "income" | "costs" | "profit",
    plan: number,
    actual: number,
    difference: number,
  ): Groups["rows"][number] => ({
    key,
    cells: {
      name: t(`get.figures.${key}.label`),
      plan,
      actual,
      difference,
      currency,
    },
  });
  const rows = data.budgetIdOut
    ? [
        row(
          "income",
          data.totalBudgetRevenue,
          data.totalActualRevenue,
          data.revenueVariance,
        ),
        row(
          "costs",
          data.totalBudgetExpenses,
          data.totalActualExpenses,
          data.expenseVariance,
        ),
        row(
          "profit",
          data.budgetNetProfit,
          data.actualNetProfit,
          data.netProfitVariance,
        ),
      ]
    : [];
  return success({
    planAndActual: groupsFigure(
      [data.budgetName, data.fiscalYear].filter(Boolean).join(" · "),
      [
        ...(["plan", "actual", "difference"] as const).map((id) =>
          amountColumn(id, t(`get.figures.planAndActual.${id}`)),
        ),
        currencyColumn,
      ],
      rows,
      {
        tool: "finance-budget-variance",
        label: budgetTranslation.scopedT(locale).t("variance.title"),
        data: { companyId },
      },
    ),
  });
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

async function readBreakEven(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, currency, now, user, logger, locale } = scope;
  const range = rangeOr(scope, "this-year");
  const days = reportDates(range, now);
  const report = await BreakEvenReportRepository.calculate(
    { companyId, ...days },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { breakEvenRevenue, marginOfSafetyPercent, reportCurrency } =
    report.data;
  const link = {
    tool: "coa-break-even",
    label: breakEvenTranslation.scopedT(locale).t("report.title"),
    data: { companyId, ...linkDays(days) },
  };
  return success({
    // Costs that are never covered have no such point: nothing, not zero.
    breakEven:
      breakEvenRevenue === null
        ? undefined
        : moneyFigure(
            [{ currency: reportCurrency, amount: breakEvenRevenue }],
            reportCurrency ?? currency,
            { range, link, better: "lower" },
          ),
    safetyMargin:
      marginOfSafetyPercent === null
        ? undefined
        : {
            kind: "scalar",
            unit: { kind: "ratio" },
            current: { value: marginOfSafetyPercent / 100, state: "ready" },
            baseline: null,
            better: "higher",
            range: interval(range),
            link,
          },
  });
}

async function readDimensions(scope: Scope): Promise<ResponseType<Figures>> {
  const { companyId, now, user, logger, locale, t } = scope;
  const range = rangeOr(scope, "this-year");
  const days = reportDates(range, now);
  const report = await DimensionReportRepository.getReport(
    { companyId, ...days },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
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
  const { companyId, now, user, logger, locale } = scope;
  const range = rangeOr(scope, "this-year");
  const days = reportDays(range, now);
  const report = await EquityChangesRepository.getEquityChanges(
    { companyId, ...days },
    logger,
    user,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { closingEquity, openingEquity, reportCurrency } = report.data;
  return success({
    equity: {
      ...moneyFigure(
        [{ currency: reportCurrency, amount: closingEquity }],
        reportCurrency,
        {
          range,
          better: "higher",
          link: {
            tool: "coa-equity-changes",
            label: equityTranslation.scopedT(locale).t("title"),
            data: { companyId, ...linkDays(days) },
          },
        },
      ),
      // A first year starts from nothing: no change to compare.
      baseline:
        openingEquity === 0 ? null : { value: openingEquity, state: "ready" },
    },
  });
}
