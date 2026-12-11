"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import {
  AMOUNT_LABELS,
  RATIO_LABELS,
  type RatioRowOut,
} from "./definition-shared";
import { RatioDirection, type RatioDirectionValue } from "./enum";

function directionVariant(
  direction: RatioDirectionValue,
): "success" | "danger" | "muted" | "info" {
  switch (direction) {
    case RatioDirection.IMPROVING:
      return "success";
    case RatioDirection.WORSENING:
      return "danger";
    case RatioDirection.STABLE:
      return "info";
    default:
      return "muted";
  }
}

export function RatioHistoryWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const columns = data?.columns ?? [];

  const formatRatio = (
    unit: RatioRowOut["unit"],
    value: number | null,
  ): string => {
    if (value === null) {
      return "-";
    }
    if (unit === "percent") {
      return `${(value * 100).toLocaleString(intlLocale, { maximumFractionDigits: 1 })} %`;
    }
    if (unit === "days") {
      return value.toLocaleString(intlLocale, { maximumFractionDigits: 0 });
    }
    return value.toLocaleString(intlLocale, { maximumFractionDigits: 2 });
  };

  const openSnapshot = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./snapshot/definition");
      push(def.default.POST, {
        data: {
          companyId,
          periodKind: form?.watch("periodKind"),
          periods: form?.watch("periods"),
        },
      });
    })();
  };

  const trendPill = (direction: RatioDirectionValue): JSX.Element => (
    <StatusPill
      status={direction}
      label={t(direction)}
      variant={directionVariant(direction)}
    />
  );

  const periodCells = (
    values: readonly (number | null)[],
    format: (value: number | null) => string,
    saved?: readonly (number | null)[],
  ): Record<string, string> =>
    Object.fromEntries(
      [...columns.keys()].map((index) => {
        const value = values[index] ?? null;
        const before = saved?.[index] ?? null;
        const changed =
          before !== null &&
          value !== null &&
          Math.abs(before - value) > 0.00005;
        return [
          `p${index}`,
          changed
            ? `${format(value)} (${t("history.savedValue", { value: format(before) })})`
            : format(value),
        ];
      }),
    );

  return (
    <AdminForm
      width="wide"
      title={t("history.title")}
      description={t("history.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "history.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openSnapshot}>
            {t("history.saveSnapshot")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            {columns.every((column) => column.empty) ? (
              <ResultBanner
                variant="info"
                title={t("history.empty")}
                message={t("history.emptyMessage")}
              />
            ) : null}
            <RecordTable
              label={t("fields.ratios")}
              compact={
                <DetailGrid columns={1}>
                  {data.ratios.map((row) => (
                    <DetailField
                      key={row.key}
                      label={t(RATIO_LABELS[row.key])}
                      value={`${columns
                        .map(
                          (column, index) =>
                            `${column.label}: ${formatRatio(row.unit, row.values[index] ?? null)}`,
                        )
                        .join(" · ")} · ${t(row.direction)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "ratio", label: t("fields.ratio") },
                ...columns.map((column, index) => ({
                  id: `p${index}`,
                  label: column.partial
                    ? `${column.label} ${t("history.toDate")}`
                    : column.savedAt
                      ? `${column.label} ✓`
                      : column.label,
                  numeric: true,
                })),
                { id: "change", label: t("fields.change"), numeric: true },
                { id: "average", label: t("fields.average"), numeric: true },
                { id: "trend", label: t("fields.trend") },
              ]}
              rows={data.ratios.map((row) => ({
                id: row.key,
                cells: {
                  ratio: t(RATIO_LABELS[row.key]),
                  ...periodCells(
                    row.values,
                    (value) => formatRatio(row.unit, value),
                    row.saved,
                  ),
                  change:
                    row.changePercent === null
                      ? "-"
                      : `${row.changePercent > 0 ? "+" : ""}${row.changePercent.toLocaleString(intlLocale, { maximumFractionDigits: 1 })} %`,
                  average: formatRatio(row.unit, row.average),
                  trend: trendPill(row.direction),
                },
              }))}
            />
            <RecordTable
              label={t("fields.amounts")}
              compact={
                <DetailGrid columns={1}>
                  {data.amounts.map((row) => (
                    <DetailField
                      key={row.key}
                      label={t(AMOUNT_LABELS[row.key])}
                      value={columns
                        .map(
                          (column, index) =>
                            `${column.label}: ${formatMoney((row.values[index] ?? 0).toFixed(2), data.currency, intlLocale)}`,
                        )
                        .join(" · ")}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "amount", label: t("fields.amount") },
                ...columns.map((column, index) => ({
                  id: `p${index}`,
                  label: column.label,
                  numeric: true,
                })),
              ]}
              rows={data.amounts.map((row) => ({
                id: row.key,
                cells: {
                  amount: t(AMOUNT_LABELS[row.key]),
                  ...periodCells(row.values, (value) =>
                    value === null
                      ? "-"
                      : formatMoney(
                          value.toFixed(2),
                          data.currency,
                          intlLocale,
                        ),
                  ),
                },
              }))}
            />
            <ResultBanner
              variant="info"
              title={t("history.formulaTitle", {
                version: data.formulaVersion,
              })}
              message={t("history.disclaimer")}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("history.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="periodKind" field={c.periodKind} />
        <IntFieldWidget fieldName="periods" field={c.periods} />
      </AdminFormSection>
    </AdminForm>
  );
}
