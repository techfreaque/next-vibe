"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

function percent(value: number | null): string {
  if (value === null) {
    return "-";
  }
  return `${value > 0 ? "+" : ""}${value.toFixed(1)} %`;
}

export function LedgerTrendWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  const companyId = useWidgetForm<typeof definition.POST>().watch("companyId");

  const money = (value: number | null): string =>
    value === null ? "-" : formatMoney(value, data?.reportCurrency, intlLocale);

  const metrics = data
    ? ([
        ["revenue", "fields.revenue", data.revenue],
        ["expenses", "fields.expenses", data.expenses],
        ["result", "fields.result", data.result],
      ] as const)
    : [];

  return (
    <AdminReport
      title={t("trend.title")}
      description={t("trend.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <DateFieldWidget fieldName="endMonth" field={c.endMonth} />
          <NumberFieldWidget fieldName="months" field={c.months} />
        </>
      }
      more={{
        title: t("fields.moreOptions"),
        content: (
          <>
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={c.currency}
            />
            {companyId && (
              <EntityPickerFieldWidget
                fieldName="dimensionId"
                field={c.dimensionId}
                listData={{ companyId }}
              />
            )}
          </>
        ),
      }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "trend.submit" }}
        />
      }
    >
      {data ? (
        <>
          {data.partialLastMonth ? (
            <ResultBanner variant="info" title={t("trend.partialMonth")} />
          ) : null}
          <RecordTable
            label={t("trend.summaryTitle")}
            columns={[
              { id: "metric", label: t("fields.metric") },
              { id: "direction", label: t("fields.direction") },
              {
                id: "slope",
                label: t("fields.slopePerMonth"),
                numeric: true,
              },
              { id: "average", label: t("fields.average"), numeric: true },
              { id: "last", label: t("fields.lastMonth"), numeric: true },
              { id: "mom", label: t("fields.monthOverMonth"), numeric: true },
              { id: "yoy", label: t("fields.yearOverYear"), numeric: true },
            ]}
            compact={
              <DetailGrid columns={1}>
                {metrics.map(([key, label, summary]) => (
                  <DetailField
                    key={key}
                    label={`${t(label)} · ${t(summary.direction)}`}
                    value={`${money(summary.slopePerMonth)} / ${t("trend.perMonth")}`}
                  />
                ))}
              </DetailGrid>
            }
            rows={metrics.map(([key, label, summary]) => ({
              id: key,
              cells: {
                metric: t(label),
                direction: t(summary.direction),
                slope: `${money(summary.slopePerMonth)} (${percent(summary.slopePercentOfAverage)})`,
                average: money(summary.average),
                last: money(summary.lastMonth),
                mom: percent(summary.monthOverMonthPercent),
                yoy: percent(summary.yearOverYearPercent),
              },
            }))}
          />
          <DetailGrid columns={3}>
            <DetailField
              label={t("fields.reportCompanyName")}
              value={`${data.reportCompanyName} (${data.fromMonth} / ${data.toMonth})`}
            />
            <DetailField
              label={t("fields.revenue")}
              value={money(data.revenue.total)}
            />
            <DetailField
              label={t("fields.expenses")}
              value={money(data.expenses.total)}
            />
          </DetailGrid>
          <RecordTable
            label={t("trend.monthsTitle")}
            empty={
              data.monthRows.every((m) => m.revenue === 0 && m.expenses === 0)
                ? {
                    title: t("trend.monthsTitle"),
                    message: t("trend.noData"),
                  }
                : undefined
            }
            compact={
              <DetailGrid columns={1}>
                {data.monthRows.map((row) => (
                  <DetailField
                    key={row.month}
                    label={row.month}
                    value={`${money(row.revenue)} / ${money(row.expenses)} = ${money(row.result)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "month", label: t("fields.month") },
              { id: "revenue", label: t("fields.revenue"), numeric: true },
              {
                id: "revenueYoy",
                label: t("fields.yearOverYear"),
                numeric: true,
              },
              {
                id: "revenueMa",
                label: t("fields.movingAverage"),
                numeric: true,
              },
              { id: "expenses", label: t("fields.expenses"), numeric: true },
              {
                id: "expensesYoy",
                label: t("fields.yearOverYear"),
                numeric: true,
              },
              { id: "result", label: t("fields.result"), numeric: true },
              { id: "margin", label: t("fields.margin"), numeric: true },
            ]}
            rows={data.monthRows.map((row) => ({
              id: row.month,
              cells: {
                month: row.month,
                revenue: money(row.revenue),
                revenueYoy: percent(row.revenueYoyPercent),
                revenueMa: money(row.revenueMovingAverage),
                expenses: money(row.expenses),
                expensesYoy: percent(row.expensesYoyPercent),
                result: money(row.result),
                margin: percent(row.marginPercent),
              },
            }))}
          />
          <RecordTable
            label={t("trend.moversTitle")}
            empty={
              data.movers.length === 0
                ? {
                    title: t("trend.moversTitle"),
                    message: t("trend.noMovers"),
                  }
                : undefined
            }
            compact={
              <DetailGrid columns={1}>
                {data.movers.map((mover) => (
                  <DetailField
                    key={mover.accountId}
                    label={`${mover.code} ${mover.name}`}
                    value={`${money(mover.change)} (${percent(mover.changePercent)})`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "code", label: t("fields.code") },
              { id: "name", label: t("fields.name") },
              { id: "kind", label: t("fields.kind") },
              { id: "prior", label: t("fields.prior"), numeric: true },
              { id: "recent", label: t("fields.recent"), numeric: true },
              { id: "change", label: t("fields.change"), numeric: true },
            ]}
            rows={data.movers.map((mover) => ({
              id: mover.accountId,
              cells: {
                code: mover.code,
                name: mover.name,
                kind: mover.isRevenue
                  ? t("fields.revenue")
                  : t("fields.expenses"),
                prior: money(mover.prior),
                recent: money(mover.recent),
                change: `${money(mover.change)} (${percent(mover.changePercent)})`,
              },
            }))}
          />
        </>
      ) : null}
    </AdminReport>
  );
}
