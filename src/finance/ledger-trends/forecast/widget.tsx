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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ForecastMethod } from "../enum";
import type definition from "./definition";

function percent(value: number | null): string {
  return value === null ? "-" : `${value.toFixed(1)} %`;
}

export function LedgerForecastWidget({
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

  const thinHistory =
    data &&
    (data.revenueMethod === ForecastMethod.AVERAGE ||
      data.expensesMethod === ForecastMethod.AVERAGE);

  return (
    <AdminReport
      title={t("forecast.title")}
      description={t("forecast.description")}
      runFor={companyId}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <NumberFieldWidget
            fieldName="historyMonths"
            field={c.historyMonths}
          />
          <NumberFieldWidget
            fieldName="horizonMonths"
            field={c.horizonMonths}
          />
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
          field={{ text: "forecast.submit" }}
        />
      }
    >
      {data ? (
        <>
          <ResultBanner variant="info" title={t("forecast.draftNote")} />
          {thinHistory ? (
            <ResultBanner
              variant="warning"
              title={t("forecast.insufficientHistory", {
                count: data.bookedHistoryMonths,
              })}
            />
          ) : null}
          {data.contractedFloorMonths > 0 ? (
            <ResultBanner
              variant="info"
              title={t("forecast.contractedNote", {
                count: data.contractedFloorMonths,
              })}
            />
          ) : null}
          {data.contractedIncluded ? null : (
            <ResultBanner variant="info" title={t("forecast.dimensionNote")} />
          )}
          <DetailGrid columns={3}>
            <DetailField
              label={t("fields.reportCompanyName")}
              value={`${data.reportCompanyName} (${data.historyFrom} / ${data.historyTo})`}
            />
            <DetailField
              label={t("fields.revenueMethod")}
              value={t(data.revenueMethod)}
            />
            <DetailField
              label={t("fields.expensesMethod")}
              value={t(data.expensesMethod)}
            />
            <DetailField
              label={t("fields.totalRevenue")}
              value={money(data.totalRevenue)}
            />
            <DetailField
              label={t("fields.totalExpenses")}
              value={money(data.totalExpenses)}
            />
            <DetailField
              label={t("fields.totalResult")}
              value={money(data.totalResult)}
            />
            <DetailField
              label={t("fields.historyAverageRevenue")}
              value={money(data.historyAverageRevenue)}
            />
            <DetailField
              label={t("fields.historyAverageExpenses")}
              value={money(data.historyAverageExpenses)}
            />
            <DetailField
              label={t("fields.backtest")}
              value={`${percent(data.revenueBacktestErrorPercent)} / ${percent(data.expensesBacktestErrorPercent)}`}
            />
          </DetailGrid>
          <RecordTable
            label={t("forecast.monthsTitle")}
            compact={
              <DetailGrid columns={1}>
                {data.forecastMonths.map((row) => (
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
              { id: "revenueRange", label: t("fields.range") },
              {
                id: "contracted",
                label: t("fields.contractedRevenue"),
                numeric: true,
              },
              { id: "expenses", label: t("fields.expenses"), numeric: true },
              { id: "expensesRange", label: t("fields.range") },
              { id: "result", label: t("fields.result"), numeric: true },
            ]}
            rows={data.forecastMonths.map((row) => ({
              id: row.month,
              cells: {
                month: row.month,
                revenue: money(row.revenue),
                revenueRange: `${money(row.revenueLow)} - ${money(row.revenueHigh)}`,
                contracted: money(row.contractedRevenue),
                expenses: money(row.expenses),
                expensesRange: `${money(row.expensesLow)} - ${money(row.expensesHigh)}`,
                result: money(row.result),
              },
            }))}
          />
        </>
      ) : null}
    </AdminReport>
  );
}
