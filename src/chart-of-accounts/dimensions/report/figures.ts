import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  context,
  moneyUnit,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { accountingRecordsPage } from "../../figures/records-page";
import { scopedTranslation } from "../i18n";
import type { DimensionReportResponse } from "./definition";

type Groups = Extract<SenseResult, { kind: "groups" }>;
type Detail = NonNullable<Groups["rows"][number]["detail"]>;

function numbers(
  income: number,
  costs: number,
  profit: number,
): Record<string, number> {
  return { income, costs, profit };
}

function share(value: number | null): number | null {
  return value === null ? null : value / 100;
}

export function dimensionResults(
  data: DimensionReportResponse,
  locale: CountryLanguage,
  page: number,
  range: { from: Date; to: Date },
  days: { from: string; to: string },
): Groups {
  const { t } = scopedTranslation.scopedT(locale);
  const unit = moneyUnit(data.reportCurrency);
  const money = (id: string, label: string): ReturnType<typeof numberColumn> =>
    numberColumn(id, label, unit);
  const detail = (
    label: string,
    accounts: DimensionReportResponse["unallocated"]["accounts"],
  ): Detail | undefined =>
    accounts.length
      ? {
          label,
          columns: [
            textColumn("account", t("fields.accountId")),
            textColumn("code", t("widget.colCode")),
            money("amount", t("fields.amount")),
          ],
          rows: accounts.map((account) => ({
            key: account.accountId,
            cells: {
              account: account.name,
              code: account.code,
              amount: account.amount,
            },
            link: {
              tool: "coa-ledger",
              urlPathParams: { accountId: account.accountId },
              data: { dateFrom: days.from, dateTo: days.to },
            },
          })),
        }
      : undefined;

  const total = data.dimensions.length + 1;
  const { start, end, currentPage } = accountingRecordsPage(total, page);
  const rows: Groups["rows"] = data.dimensions
    .slice(start, end)
    .map((dimension) => ({
      key: dimension.dimensionId,
      cells: {
        name: dimension.name,
        code: dimension.code,
        type: t(`dimensionType.${dimension.dimensionType}`),
        ...numbers(dimension.revenue, dimension.expenses, dimension.netResult),
        share: share(dimension.shareOfExpensesPercent),
      },
      detail: detail(dimension.name, dimension.accounts),
    }));
  if (end === total) {
    const { unallocated } = data;
    const name = t("widget.unallocatedBucket");
    rows.push({
      key: "unallocated",
      cells: {
        name,
        code: null,
        type: null,
        ...numbers(
          unallocated.revenue,
          unallocated.expenses,
          unallocated.netResult,
        ),
        share: share(unallocated.shareOfExpensesPercent),
      },
      detail: detail(name, unallocated.accounts),
    });
  }

  return {
    kind: "groups",
    columns: [
      textColumn("name", t("widget.colName")),
      textColumn("code", t("widget.colCode")),
      textColumn("type", t("widget.colType")),
      money("income", t("widget.colRevenue")),
      money("costs", t("widget.colExpenses")),
      money("profit", t("widget.colNetResult")),
      numberColumn("share", t("widget.colShare"), { kind: "ratio" }),
    ],
    rows,
    footer: {
      name: t("widget.companyTotal"),
      ...numbers(data.totalRevenue, data.totalExpenses, data.netProfit),
      share: 1,
    },
    filteredTotal: total,
    nextCursor: end < total ? String(currentPage + 1) : null,
    ...context({ range, note: t("widget.drillHint") }),
  };
}
