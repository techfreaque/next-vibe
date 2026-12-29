"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatDocMonth,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

import { ratingVariant } from "../widget-parts";
import definition from "./definition";

const rateLabels = {
  onTimeRate: "fields.onTimeRate",
  fillRate: "fields.fillRate",
  billAccuracyRate: "fields.billAccuracyRate",
  responseRate: "fields.responseRate",
} as const;

function usePerformanceFormats(): {
  percent: (value: number | null) => string;
  number: (value: number | null) => string;
} {
  const locale = useWidgetLocale();
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return {
    percent: (value) => (value === null ? "-" : percent.format(value)),
    number: (value) => (value === null ? "-" : number.format(value)),
  };
}

function PerformancePeriod(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return null;
  }
  return (
    <DetailGrid columns={3}>
      <DetailField
        label={t("fields.period")}
        value={`${formatDocDate(data.fromOut, locale)} – ${formatDocDate(data.toOut, locale)}`}
      />
      <DetailField
        label={t("fields.rules")}
        value={t("performance.rulesSummary", {
          onTime: data.rules.onTimeWeight,
          fill: data.rules.fillRateWeight,
          bill: data.rules.billAccuracyWeight,
          response: data.rules.responseWeight,
        })}
      />
      <DetailField
        label={t("fields.thresholds")}
        value={t("performance.thresholds", {
          atRisk: data.rules.atRiskBelow,
          watch: data.rules.watchBelow,
        })}
      />
    </DetailGrid>
  );
}

function PerformanceTrend(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { number, percent } = usePerformanceFormats();
  if (!data?.series.length) {
    return null;
  }
  const metrics = [
    { id: "deliveries", label: t("fields.deliveries"), format: number },
    { id: "onTimeRate", label: t("fields.onTimeRate"), format: percent },
    { id: "fillRate", label: t("fields.fillRate"), format: percent },
    { id: "score", label: t("fields.score"), format: number },
  ] as const;
  return (
    <SectionGroup title={t("fields.series")}>
      <RecordTable
        label={t("fields.series")}
        compact={
          <DetailGrid columns={2}>
            {data.series.map((point) => (
              <DetailField
                key={point.month}
                label={formatDocMonth(point.month, locale)}
                value={metrics
                  .map(
                    ({ id, label, format }) => `${label} ${format(point[id])}`,
                  )
                  .join(" · ")}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "month", label: t("fields.month") },
          ...metrics.map(({ id, label }) => ({ id, label, numeric: true })),
        ]}
        rows={data.series.map((point) => ({
          id: point.month,
          cells: {
            month: formatDocMonth(point.month, locale),
            ...Object.fromEntries(
              metrics.map(({ id, format }) => [id, format(point[id])]),
            ),
          },
        }))}
      />
    </SectionGroup>
  );
}

function useRulesAction(): { label: string; onClick: () => void } {
  const data = useWidgetValue<typeof definition.GET>();
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return {
    label: t("performance.editRules"),
    onClick: () => {
      if (data?.canEditRules && companyId) {
        void import("./rules/definition").then(({ default: endpoint }) =>
          push(endpoint.POST, { data: { companyId, ...data.rules } }),
        );
      }
    },
  };
}

function VendorFilter(): JSX.Element {
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  return (
    <EntityPickerFieldWidget
      fieldName="vendorId"
      field={definition.GET.fields.children.vendorId}
      listData={{ companyId }}
    />
  );
}

export function VendorPerformanceControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const action = useRulesAction();
  const { number, percent } = usePerformanceFormats();
  const vendorFilter = <VendorFilter />;
  return (
    <CollectionButtons
      allowed={data?.canEditRules}
      main={action}
      filterFields={{ vendorId: vendorFilter }}
      header={<PerformancePeriod />}
      footer={<PerformanceTrend />}
      renderCell={(id, value, row) => {
        if (Object.hasOwn(rateLabels, id) && typeof value === "number") {
          return percent(value);
        }
        if (
          id === "orders" &&
          typeof value === "number" &&
          typeof row.deliveries === "number"
        ) {
          return `${number(value)} / ${number(row.deliveries)}`;
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function VendorPerformanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const action = useRulesAction();
  const { number, percent } = usePerformanceFormats();
  const fields = definition.GET.fields.children;
  const ratingBadge = (
    rating: NonNullable<typeof data>["vendors"][number]["rating"],
  ): JSX.Element => (
    <StatusPill
      label={t(rating)}
      status={rating}
      variant={ratingVariant(rating)}
    />
  );
  return (
    <>
      {interactive && (
        <>
          <FormAlertWidget field={{}} />
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={fields.companyId}
          />
          <VendorFilter />
          <Div className="grid gap-3 @sm:grid-cols-2">
            <TextFieldWidget fieldName="from" field={fields.from} />
            <TextFieldWidget fieldName="to" field={fields.to} />
          </Div>
          {data?.canEditRules && (
            <Button type="button" variant="outline" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </>
      )}
      <PerformancePeriod />
      <CollectionResult
        title={t("performance.title")}
        description={t("performance.description")}
        empty={t("performance.empty")}
        emptyHint={t("performance.emptyMessage")}
        rows={(data?.vendors ?? []).map((row) => ({
          id: row.vendorId,
          title: row.vendorName,
          facts: [
            ...(
              [
                "onTimeRate",
                "fillRate",
                "billAccuracyRate",
                "responseRate",
              ] as const
            ).map((id) => `${t(rateLabels[id])} ${percent(row[id])}`),
            `${t("fields.avgLeadTimeDays")} ${number(row.avgLeadTimeDays)}`,
            `${t("fields.orders")} ${number(row.orders)} / ${number(row.deliveries)}`,
          ],
          badges: ratingBadge(row.rating),
          meta: `${t("fields.score")} ${number(row.score)}`,
          onClick: interactive
            ? () => {
                void import("@/purchasing/vendor/[vendorId]/get/definition").then(
                  ({ default: endpoint }) =>
                    push(endpoint.GET, {
                      urlPathParams: { vendorId: row.vendorId },
                    }),
                );
              }
            : undefined,
        }))}
      />
      <PerformanceTrend />
    </>
  );
}
