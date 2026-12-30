import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  coveredDays,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation } from "../i18n";
import type { BudgetVarianceResponse } from "./definition";
import { BUDGET_VARIANCE_ALIAS } from "./layout";

type Records = Extract<SenseResult, { kind: "records" }>;
type Groups = Extract<SenseResult, { kind: "groups" }>;
type Status = Extract<SenseResult, { kind: "status" }>;

interface BudgetFigures {
  planAndActual: Groups;
  budgetVarianceAccounts: Records;
  budgetVarianceMonths: Records;
  budgetVarianceAlerts: Status;
}

function ratio(value: number | null): number | null {
  return value === null ? null : value / 100;
}

export function budgetVarianceFigures(
  data: BudgetVarianceResponse,
  locale: CountryLanguage,
): BudgetFigures {
  const { t } = scopedTranslation.scopedT(locale);
  const currency = data.reportCurrency;
  const from = data.fromDate;
  const to = data.toDate;
  const range =
    from && to
      ? coveredDays({
          from: new Date(from),
          to: new Date(Date.parse(to) + 86_400_000),
        })
      : undefined;
  const amount = (id: string, label: string): SenseColumn =>
    numberColumn(id, label, moneyUnit(currency));
  const varianceColumns = [
    amount("plan", t("widget.colBudget")),
    amount("actual", t("widget.colActual")),
    amount("difference", t("widget.colVariance")),
    numberColumn("percent", t("widget.colVariancePct"), { kind: "ratio" }),
  ];
  const summary: Groups["rows"] = data.budgetIdOut
    ? [
        {
          key: "income",
          cells: {
            name: t("widget.totalRevenueRow"),
            plan: data.totalBudgetRevenue,
            actual: data.totalActualRevenue,
            difference: data.revenueVariance,
            percent: ratio(data.revenueVariancePercent),
          },
        },
        {
          key: "costs",
          cells: {
            name: t("widget.totalExpensesRow"),
            plan: data.totalBudgetExpenses,
            actual: data.totalActualExpenses,
            difference: data.expenseVariance,
            percent: ratio(data.expenseVariancePercent),
          },
        },
        {
          key: "profit",
          cells: {
            name: t("widget.netProfitRow"),
            plan: data.budgetNetProfit,
            actual: data.actualNetProfit,
            difference: data.netProfitVariance,
            percent: ratio(data.netProfitVariancePercent),
          },
        },
      ]
    : [];
  const records = (
    columns: Records["columns"],
    rows: Records["rows"],
    note?: string,
  ): Records => ({
    kind: "records",
    columns,
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    range,
    note,
  });
  const alerts: Status["items"] = [];
  if (data.overBudgetCount > 0 || data.underTargetCount > 0) {
    alerts.push({
      key: "variance",
      label: t("widget.alertsBannerTitle", {
        over: data.overBudgetCount,
        under: data.underTargetCount,
      }),
      state: "critical",
    });
  }
  if (data.excludedOtherCurrencyLinesCount > 0) {
    alerts.push({
      key: "currency",
      label: t("widget.excludedOtherCurrencies", {
        count: data.excludedOtherCurrencyLinesCount,
        currency,
      }),
      state: "warning",
    });
  }
  const accountRows: Records["rows"] = data.lines.map((line) => {
    const rating = line.overBudgetAlert
      ? ({ tone: "critical", label: t("widget.overBudgetBadge") } as const)
      : line.underTargetAlert
        ? ({ tone: "warning", label: t("widget.underTargetBadge") } as const)
        : Math.abs(line.variance) < 0.005
          ? ({ tone: "quiet", label: t("widget.onTrackBadge") } as const)
          : ({ tone: "good", label: t("widget.favorableBadge") } as const);
    return {
      key: line.accountId,
      tone: rating.tone,
      cells: {
        account: `${line.code} ${line.name}`,
        kind: t(`accountType.${line.accountType}`),
        plan: line.budgetAmount,
        actual: line.actualAmount,
        difference: line.variance,
        percent: ratio(line.variancePercent),
        alert: rating.label,
      },
      link: {
        tool: "coa-ledger",
        urlPathParams: { accountId: line.accountId },
        ...(from && to ? { data: { dateFrom: from, dateTo: to } } : {}),
      },
    };
  });

  return {
    planAndActual: {
      ...records(
        [textColumn("name", t("widget.colName")), ...varianceColumns],
        summary,
        [data.budgetName, data.fiscalYear].filter(Boolean).join(" · ") ||
          t("widget.noVarianceData"),
      ),
      kind: "groups",
      link: {
        tool: BUDGET_VARIANCE_ALIAS,
        label: t("variance.title"),
        data: {
          companyId: data.reportCompanyId,
          ...(data.budgetIdOut ? { budgetId: data.budgetIdOut } : {}),
          fromMonth: data.fromMonthOut,
          toMonth: data.toMonthOut,
        },
      },
    },
    budgetVarianceAccounts: records(
      [
        textColumn("account", t("widget.colAccount")),
        textColumn("kind", t("fields.status")),
        ...varianceColumns,
        statusColumn("alert", t("widget.colAlert")),
      ],
      accountRows,
      t("widget.drillHint"),
    ),
    budgetVarianceMonths: records(
      [
        textColumn("month", t("widget.colMonth")),
        amount("plan", t("widget.colNetBudget")),
        amount("actual", t("widget.colNetActual")),
        amount("difference", t("widget.colVariance")),
      ],
      data.monthlyTotals.map((row) => ({
        key: String(row.month),
        cells: {
          month: `${data.fiscalYear}-${String(row.month).padStart(2, "0")}`,
          plan: row.budgetNetProfit,
          actual: row.actualNetProfit,
          difference: row.netProfitVariance,
        },
      })),
    ),
    budgetVarianceAlerts: { kind: "status", items: alerts, range },
  };
}
