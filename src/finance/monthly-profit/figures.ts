import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import {
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";

import { scopedTranslation as chartTranslation } from "@/chart-of-accounts/i18n";

import { FINANCE_CONFIG } from "../config";
import { costProviderLabel } from "../cost-providers";
import { scopedTranslation } from "../i18n";
import type { MonthlyProfitResponse } from "./definition";

type Records = Extract<SenseResult, { kind: "records" }>;

function moneyColumn(id: string, label: string): SenseColumn {
  return {
    ...numberColumn(id, label, {
      kind: "money",
      currency: "EUR",
      precision: 4,
      scale: "decimal",
    }),
    currencyColumn: "currency",
  };
}

export function monthlyProfitFigures(
  report: MonthlyProfitResponse["report"],
  start: Date,
  end: Date,
  locale: CountryLanguage,
): Pick<
  MonthlyProfitResponse,
  | "resultByCurrency"
  | "revenueAccounts"
  | "expenseAccounts"
  | "expenseSources"
  | "modelEstimates"
> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: chartT } = chartTranslation.scopedT(locale);
  const range = { from: start.toISOString(), to: end.toISOString() };
  const dateFrom = range.from;
  const dateTo = new Date(end.getTime() - 86_400_000).toISOString();
  const currencyColumn = textColumn("currency", t("suppliers.currency"));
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
  const accounts = (
    key: "revenueAccounts" | "expenseAccounts",
    label: string,
  ): Records =>
    records(
      [
        textColumn("account", label),
        textColumn("subtype", ""),
        moneyColumn("amount", label),
        currencyColumn,
      ],
      report.currencies.flatMap(({ currency, [key]: rows }) =>
        rows.map(({ id, code, name, subtype, amount }) => {
          const subtypeLabel = chartT(subtype);
          return {
            key: `${id}:${currency}`,
            cells: {
              account: `${code} ${name}`,
              subtype:
                subtypeLabel.trim().toLowerCase() === name.trim().toLowerCase()
                  ? null
                  : subtypeLabel,
              amount,
              currency,
            },
            actions: [
              {
                tool: "coa-ledger",
                label: t("profit.openLedger"),
                urlPathParams: { accountId: id },
                data: { dateFrom, dateTo },
              },
            ],
          };
        }),
      ),
      report.currencies.some((row) => row[key].length > 0)
        ? undefined
        : t("profit.noAccounts"),
    );
  const areas = report.currencies.flatMap(({ currency, expenseAreas }) =>
    expenseAreas.map(({ area, expense }) => ({
      key: `${area}:${currency}`,
      cells: { area: t(`suppliers.area.${area}`), expense, currency },
    })),
  );
  const usd = (amount: number): string => formatMoney(amount, "USD", locale);
  return {
    resultByCurrency: records(
      [
        textColumn("code", t("suppliers.currency")),
        currencyColumn,
        moneyColumn("revenue", t("profit.revenue")),
        moneyColumn("expenses", t("profit.expenses")),
        moneyColumn("net", t("profit.net")),
      ],
      report.currencies.map(({ currency, revenue, expenses, net }) => ({
        key: currency,
        cells: { code: currency, currency, revenue, expenses, net },
      })),
      report.currencies.length
        ? t("profit.unallocatedRevenue", {
            amount: report.currencies
              .map(({ revenue, currency }) =>
                formatMoney(revenue, currency, locale),
              )
              .join(" · "),
          })
        : t("profit.empty"),
    ),
    revenueAccounts: accounts("revenueAccounts", t("profit.revenue")),
    expenseAccounts: accounts("expenseAccounts", t("profit.expenses")),
    expenseSources: records(
      [
        textColumn("area", t("profit.areas")),
        moneyColumn("expense", t("profit.expenses")),
        currencyColumn,
      ],
      areas,
      areas.some(({ cells }) => Number(cells.expense) < 0)
        ? t("profit.signedExpenseAreas")
        : undefined,
    ),
    modelEstimates: records(
      [
        textColumn("model", t("alertMail.model")),
        textColumn("provider", t("alertMail.provider")),
        textColumn("cost", t("suppliers.estimates")),
        textColumn("funding", t("profit.expenses")),
      ],
      report.estimates.map((row) => ({
        key: JSON.stringify([row.provider, row.modelId]),
        cells: {
          model: row.modelId ?? t("profit.unknownModel"),
          provider: costProviderLabel(row.provider),
          cost: [
            t("profit.estimatedCosts", { amount: usd(row.estimatedUsd) }),
            t("profit.usageValue", { amount: usd(row.paidUsageValueUsd) }),
            row.marginUsd === null
              ? t("profit.marginUnknown")
              : t("profit.estimatedMargin", { amount: usd(row.marginUsd) }),
          ].join(" · "),
          funding: [
            t("profit.paid", { amount: usd(row.paidUsd) }),
            t("profit.free", { amount: usd(row.freeUsd) }),
            t("profit.gifted", { amount: usd(row.giftedUsd) }),
            ...(row.unknownUsd > 0
              ? [t("profit.unknownFunding", { amount: usd(row.unknownUsd) })]
              : []),
            ...(row.missingPaidPriceCredits > 0
              ? [
                  t("profit.missingPrice", {
                    credits: formatQuantity(
                      row.missingPaidPriceCredits,
                      locale,
                    ),
                  }),
                ]
              : []),
            ...(row.missingExactCredits > 0
              ? [
                  t("profit.missing", {
                    credits: formatQuantity(row.missingExactCredits, locale),
                  }),
                ]
              : []),
          ].join(" · "),
        },
      })),
      report.estimates.length
        ? t("profit.estimatesHint", {
            limit: FINANCE_CONFIG.supplierModelCostLimit,
          })
        : t("profit.estimatesEmpty"),
    ),
  };
}
