import "server-only";

import { success } from "next-vibe/core/route/response.schema";
import {
  coveredDays,
  moneyFigure,
  moneyUnit,
  numberColumn,
  type Scalar,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation } from "@/finance/ledger-trends/i18n";
import { monthStart } from "@/finance/ledger-trends/model";
import { LedgerTrendRepository } from "@/finance/ledger-trends/trend/repository";

import type { FigureReader } from "./shared";

type Records = Extract<SenseResult, { kind: "records" }>;

function ratioColumn(id: string, label: string): SenseColumn {
  return numberColumn(id, label, { kind: "ratio" });
}

function toRatio(value: number | null): number | null {
  return value === null ? null : value / 100;
}

export const ledgerTrendReader: FigureReader = {
  figures: [
    "ledgerTrendRevenue",
    "ledgerTrendExpenses",
    "ledgerTrendResult",
    "ledgerTrendSummary",
    "ledgerTrendMonthly",
    "ledgerTrendMovers",
  ],
  async read({ asked, companyId, ledgerTrend, locale, logger, now, user }) {
    const endMonth = asked ? new Date(asked.to.getTime() - 1) : undefined;
    let months: number | undefined;
    if (asked && endMonth) {
      const first = asked.from;
      const span =
        (endMonth.getUTCFullYear() - first.getUTCFullYear()) * 12 +
        endMonth.getUTCMonth() -
        first.getUTCMonth() +
        1;
      months = Math.max(1, Math.min(36, span));
    }

    const response = await LedgerTrendRepository.calculate(
      {
        companyId,
        months,
        endMonth,
        currency: ledgerTrend?.currency,
        dimensionId: ledgerTrend?.dimensionId,
      },
      user.id,
      logger,
      locale,
      now,
    );
    if (!response.success) {
      return response;
    }

    const data = response.data;
    const { t } = scopedTranslation.scopedT(locale);
    const currency = data.reportCurrency;
    const range = {
      from: monthStart(data.fromMonth),
      to: monthStart(data.toMonth, 1),
    };
    const total = (amount: number): Scalar =>
      moneyFigure([{ currency, amount }], currency, { range });
    const amount = (id: string, label: string): SenseColumn =>
      numberColumn(id, label, moneyUnit(currency));
    const table = (
      columns: Records["columns"],
      rows: Records["rows"],
      note?: string,
    ): Records => ({
      kind: "records",
      range: coveredDays(range),
      columns,
      rows,
      filteredTotal: rows.length,
      nextCursor: null,
      note,
    });

    return success({
      ledgerTrendRevenue: total(data.revenue.total),
      ledgerTrendExpenses: total(data.expenses.total),
      ledgerTrendResult: total(data.result.total),
      ledgerTrendSummary: table(
        [
          textColumn("metric", t("fields.metric")),
          textColumn("direction", t("fields.direction")),
          amount("slope", t("fields.slopePerMonth")),
          ratioColumn("slopePercent", `${t("fields.slopePerMonth")} (%)`),
          amount("average", t("fields.average")),
          amount("last", t("fields.lastMonth")),
          ratioColumn("mom", t("fields.monthOverMonth")),
          ratioColumn("yoy", t("fields.yearOverYear")),
        ],
        (["revenue", "expenses", "result"] as const).map((metric) => {
          const summary = data[metric];
          return {
            key: metric,
            cells: {
              metric: t(`fields.${metric}`),
              direction: t(summary.direction),
              slope: summary.slopePerMonth,
              slopePercent: toRatio(summary.slopePercentOfAverage),
              average: summary.average,
              last: summary.lastMonth,
              mom: toRatio(summary.monthOverMonthPercent),
              yoy: toRatio(summary.yearOverYearPercent),
            },
          };
        }),
        [
          data.reportCompanyName,
          data.partialLastMonth ? t("trend.partialMonth") : null,
        ]
          .filter(Boolean)
          .join(" · "),
      ),
      ledgerTrendMonthly: table(
        [
          textColumn("month", t("fields.month")),
          amount("revenue", t("fields.revenue")),
          ratioColumn(
            "revenueYoy",
            `${t("fields.revenue")} ${t("fields.yearOverYear")}`,
          ),
          amount(
            "revenueMa",
            `${t("fields.revenue")} · ${t("fields.movingAverage")}`,
          ),
          amount("expenses", t("fields.expenses")),
          ratioColumn(
            "expensesYoy",
            `${t("fields.expenses")} ${t("fields.yearOverYear")}`,
          ),
          amount("result", t("fields.result")),
          ratioColumn("margin", t("fields.margin")),
        ],
        data.monthRows.map((row) => ({
          key: row.month,
          cells: {
            month: row.month,
            revenue: row.revenue,
            revenueYoy: toRatio(row.revenueYoyPercent),
            revenueMa: row.revenueMovingAverage,
            expenses: row.expenses,
            expensesYoy: toRatio(row.expensesYoyPercent),
            result: row.result,
            margin: toRatio(row.marginPercent),
          },
        })),
        data.monthRows.every(
          ({ revenue, expenses }) => revenue === 0 && expenses === 0,
        )
          ? t("trend.noData")
          : undefined,
      ),
      ledgerTrendMovers: table(
        [
          textColumn("code", t("fields.code")),
          textColumn("name", t("fields.name")),
          textColumn("kind", t("fields.kind")),
          amount("prior", t("fields.prior")),
          amount("recent", t("fields.recent")),
          amount("change", t("fields.change")),
          ratioColumn("changePercent", `${t("fields.change")} (%)`),
        ],
        data.movers.map((mover) => ({
          key: mover.accountId,
          cells: {
            code: mover.code,
            name: mover.name,
            kind: mover.isRevenue ? t("fields.revenue") : t("fields.expenses"),
            prior: mover.prior,
            recent: mover.recent,
            change: mover.change,
            changePercent: toRatio(mover.changePercent),
          },
        })),
        data.movers.length === 0 ? t("trend.noMovers") : undefined,
      ),
    });
  },
};
