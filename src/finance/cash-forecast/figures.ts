import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  coveredDays,
  dateColumn,
  moneyFigure,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";

import type { CashForecastResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

interface ForecastFigures {
  forecastStartingCash: Extract<SenseResult, { kind: "scalar" }>;
  forecastHorizons: Extract<SenseResult, { kind: "records" }>;
  forecastBuckets: Extract<SenseResult, { kind: "records" }>;
  forecastWarnings: Extract<SenseResult, { kind: "status" }>;
}

export function cashForecastFigures(
  forecast: CashForecastResponseOutput,
  locale: CountryLanguage,
): ForecastFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const currency = forecast.reportCurrency;
  const unit = moneyUnit(currency);
  const asOf = new Date(forecast.asOfDateResponse);
  const valuationDay = { from: asOf, to: nextAccountingDay(asOf) };
  const range = coveredDays(valuationDay);
  const horizons = [forecast.horizon30, forecast.horizon60, forecast.horizon90];
  const format = (value: number): string =>
    formatMoney(value, currency, locale);
  const low = horizons.some(({ lowCashWarning }) => lowCashWarning);
  const excluded = forecast.excludedOtherCurrencies;
  const warnings: ForecastFigures["forecastWarnings"]["items"] = [];
  if (low) {
    warnings.push({
      key: "low-cash",
      label: t("widget.lowCashAlertTitle"),
      state: "critical",
      detail: t("widget.lowCashAlertBody", {
        amount: format(
          Math.min(
            ...horizons.map(({ minimumProjectedCash }) => minimumProjectedCash),
          ),
        ),
      }),
    });
  }
  if (excluded.length > 0) {
    warnings.push({
      key: "excluded-currencies",
      label: t("widget.excludedCurrencyTitle"),
      state: "warning",
      detail: t("widget.excludedCurrencyBody", {
        currency,
        details: excluded
          .map((entry) =>
            t("widget.excludedCurrencyItem", {
              currency: entry.currency,
              invoices: entry.openInvoicesCount,
              bills: entry.openBillsCount,
              schedules: entry.recurringSchedulesCount,
              glLines: entry.glLinesCount,
            }),
          )
          .join("; "),
      }),
    });
  }
  return {
    forecastStartingCash: moneyFigure(
      [{ currency, amount: forecast.startingCash }],
      currency,
      {
        range: valuationDay,
        note:
          forecast.estimatedNetVatPayable > 0
            ? `${t("response.estimatedNetVatPayable")}: ${format(forecast.estimatedNetVatPayable)}`
            : undefined,
      },
    ),
    forecastHorizons: {
      kind: "records",
      range,
      note: t("widget.closingIncludesOverdue"),
      columns: [
        textColumn("horizon", t("response.horizonDays")),
        dateColumn("date", t("response.endDate")),
        numberColumn("closing", t("response.projectedClosingCash"), unit),
        numberColumn("net", t("response.netFlow"), unit),
        numberColumn("minimum", t("response.minimumProjectedCash"), unit),
        statusColumn("warning", t("response.lowCashWarning")),
      ],
      rows: horizons.map((horizon) => ({
        key: String(horizon.horizonDays),
        cells: {
          horizon: t("widget.horizonCardTitle", { days: horizon.horizonDays }),
          date: horizon.endDate,
          closing: horizon.projectedClosingCash,
          net: horizon.netFlow,
          minimum: horizon.minimumProjectedCash,
          warning: horizon.lowCashWarning ? t("response.lowCashWarning") : null,
        },
        tone: horizon.lowCashWarning ? "critical" : undefined,
      })),
      filteredTotal: horizons.length,
      nextCursor: null,
    },
    forecastBuckets: {
      kind: "records",
      range,
      columns: [
        textColumn("bucket", t("widget.colBucket")),
        numberColumn("inflows", t("widget.colInflows"), unit),
        numberColumn("outflows", t("widget.colOutflows"), unit),
        numberColumn("netFlow", t("widget.colNetFlow"), unit),
        numberColumn("itemCount", t("widget.colCount")),
      ],
      rows: forecast.buckets.map(({ bucket, ...values }) => ({
        key: bucket,
        cells: { bucket: t(`buckets.${bucket}`), ...values },
      })),
      filteredTotal: forecast.buckets.length,
      nextCursor: null,
    },
    forecastWarnings: {
      kind: "status",
      range,
      items: warnings,
    },
  };
}
