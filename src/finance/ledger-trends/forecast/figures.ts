import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  coveredDays,
  moneyFigure,
  moneyUnit,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { ForecastMethod } from "../enum";
import { scopedTranslation } from "../i18n";
import { monthStart } from "../model";
import type { LedgerForecastResponse } from "./definition";

interface ForecastFigures {
  ledgerForecastRevenue: Extract<SenseResult, { kind: "scalar" }>;
  ledgerForecastExpenses: Extract<SenseResult, { kind: "scalar" }>;
  ledgerForecastResult: Extract<SenseResult, { kind: "scalar" }>;
  ledgerForecastHistory: Extract<SenseResult, { kind: "records" }>;
  ledgerForecastMonths: Extract<SenseResult, { kind: "records" }>;
  ledgerForecastNotes: Extract<SenseResult, { kind: "records" }>;
}

export function ledgerForecastFigures(
  report: LedgerForecastResponse,
  locale: CountryLanguage,
): ForecastFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const currency = report.reportCurrency;
  const unit = moneyUnit(currency);
  const history = {
    from: monthStart(report.historyFrom),
    to: monthStart(report.historyTo, 1),
  };
  const projection = {
    from: history.to,
    to: monthStart(report.forecastMonths.at(-1)?.month ?? report.historyTo, 1),
  };
  const range = coveredDays(projection);
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);
  const total = (amount: number): ForecastFigures["ledgerForecastRevenue"] =>
    moneyFigure([{ currency, amount }], currency, { range: projection });

  const notes: ForecastFigures["ledgerForecastNotes"]["rows"] = [
    { key: "draft", cells: { note: t("forecast.draftNote") } },
  ];
  if (
    report.revenueMethod === ForecastMethod.AVERAGE ||
    report.expensesMethod === ForecastMethod.AVERAGE
  ) {
    notes.push({
      key: "history",
      cells: {
        note: t("forecast.insufficientHistory", {
          count: report.bookedHistoryMonths,
        }),
      },
      tone: "warning",
    });
  }
  if (report.contractedFloorMonths > 0) {
    notes.push({
      key: "contracted",
      cells: {
        note: t("forecast.contractedNote", {
          count: report.contractedFloorMonths,
        }),
      },
    });
  }
  if (!report.contractedIncluded) {
    notes.push({
      key: "dimension",
      cells: { note: t("forecast.dimensionNote") },
    });
  }
  const metrics = [
    {
      key: "revenue",
      label: t("fields.revenue"),
      method: report.revenueMethod,
      average: report.historyAverageRevenue,
      error: report.revenueBacktestErrorPercent,
    },
    {
      key: "expenses",
      label: t("fields.expenses"),
      method: report.expensesMethod,
      average: report.historyAverageExpenses,
      error: report.expensesBacktestErrorPercent,
    },
  ];

  return {
    ledgerForecastRevenue: total(report.totalRevenue),
    ledgerForecastExpenses: total(report.totalExpenses),
    ledgerForecastResult: total(report.totalResult),
    ledgerForecastNotes: {
      kind: "records",
      range,
      columns: [textColumn("note", t("forecast.title"))],
      rows: notes,
      filteredTotal: notes.length,
      nextCursor: null,
    },
    ledgerForecastHistory: {
      kind: "records",
      range: coveredDays(history),
      note: `${report.reportCompanyName} (${report.historyFrom} / ${report.historyTo})`,
      columns: [
        textColumn("metric", t("fields.metric")),
        textColumn("method", t("fields.method")),
        numberColumn("average", t("fields.average"), unit),
        numberColumn("error", t("fields.backtest"), { kind: "ratio" }),
      ],
      rows: metrics.map(({ key, label, method, average, error }) => ({
        key,
        cells: {
          metric: label,
          method: t(method),
          average,
          error: error === null ? null : error / 100,
        },
      })),
      filteredTotal: metrics.length,
      nextCursor: null,
    },
    ledgerForecastMonths: {
      kind: "records",
      range,
      columns: [
        textColumn("month", t("fields.month")),
        numberColumn("revenue", t("fields.revenue"), unit),
        textColumn("revenueRange", t("fields.range")),
        numberColumn("contracted", t("fields.contractedRevenue"), unit),
        numberColumn("expenses", t("fields.expenses"), unit),
        textColumn("expensesRange", t("fields.range")),
        numberColumn("result", t("fields.result"), unit),
      ],
      rows: report.forecastMonths.map((row) => ({
        key: row.month,
        cells: {
          month: row.month,
          revenue: row.revenue,
          revenueRange: `${money(row.revenueLow)} – ${money(row.revenueHigh)}`,
          contracted: row.contractedRevenue,
          expenses: row.expenses,
          expensesRange: `${money(row.expensesLow)} – ${money(row.expensesHigh)}`,
          result: row.result,
        },
      })),
      filteredTotal: report.forecastMonths.length,
      nextCursor: null,
    },
  };
}
