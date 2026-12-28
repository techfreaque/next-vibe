"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatDocMonth,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { cellPill, percent, ratingVariant } from "../widget-parts";
import type definition from "./definition";

function dash(value: number | null): string {
  return value === null ? "-" : String(value);
}

export function VendorPerformanceWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const vendors = data?.vendors ?? [];

  const openRules = (): void => {
    if (!data || !companyId) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("./rules/definition");
      push(def.default.POST, { data: { companyId, ...data.rules } });
    })();
  };
  const openVendor = (vendorId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/purchasing/vendor/[vendorId]/get/definition");
      push(def.default.GET, { urlPathParams: { vendorId } });
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("performance.title")}
        subtitle={t("performance.description")}
        actions={
          data?.canEditRules ? (
            <Button type="button" variant="outline" onClick={openRules}>
              {t("performance.editRules")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <Div className="grid gap-3 @lg:grid-cols-3">
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={c.vendorId}
          listData={{ companyId }}
        />
        <TextFieldWidget fieldName="from" field={c.from} />
        <TextFieldWidget fieldName="to" field={c.to} />
      </Div>
      {data ? (
        <>
          <DetailGrid columns={3}>
            <DetailField
              label={t("fields.period")}
              value={`${formatDocDate(data.fromOut, locale)} - ${formatDocDate(data.toOut, locale)}`}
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
          <RecordTable
            label={t("fields.vendors")}
            empty={{
              title: t("performance.empty"),
              message: t("performance.emptyMessage"),
            }}
            compact={
              <DetailGrid columns={1}>
                {vendors.map((row) => (
                  <DetailField
                    key={row.vendorId}
                    label={row.vendorName}
                    value={`${t(row.rating)} · ${row.score ?? "-"}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "vendor", label: t("fields.vendor") },
              { id: "rating", label: t("fields.rating") },
              { id: "score", label: t("fields.score"), numeric: true },
              { id: "onTime", label: t("fields.onTimeRate"), numeric: true },
              { id: "fill", label: t("fields.fillRate"), numeric: true },
              {
                id: "bill",
                label: t("fields.billAccuracyRate"),
                numeric: true,
              },
              {
                id: "response",
                label: t("fields.responseRate"),
                numeric: true,
              },
              {
                id: "lead",
                label: t("fields.avgLeadTimeDays"),
                numeric: true,
              },
              { id: "orders", label: t("fields.orders"), numeric: true },
            ]}
            rows={vendors.map((row) => ({
              id: row.vendorId,
              onOpen: (): void => openVendor(row.vendorId),
              cells: {
                vendor: row.vendorName,
                rating: cellPill(
                  row.rating,
                  t(row.rating),
                  ratingVariant(row.rating),
                ),
                score: row.score === null ? "-" : String(row.score),
                onTime: percent(row.onTimeRate),
                fill: percent(row.fillRate),
                bill: percent(row.billAccuracyRate),
                response: percent(row.responseRate),
                lead: dash(row.avgLeadTimeDays),
                orders: `${row.orders} / ${row.deliveries}`,
              },
            }))}
          />
          {data.series.length > 0 ? (
            <RecordTable
              label={t("fields.series")}
              compact={
                <DetailGrid columns={1}>
                  {data.series.map((point) => (
                    <DetailField
                      key={point.month}
                      label={formatDocMonth(point.month, locale)}
                      value={`${t("fields.score")} ${point.score ?? "-"} · ${t("fields.onTimeRate")} ${percent(point.onTimeRate)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "month", label: t("fields.month") },
                {
                  id: "deliveries",
                  label: t("fields.deliveries"),
                  numeric: true,
                },
                {
                  id: "onTime",
                  label: t("fields.onTimeRate"),
                  numeric: true,
                },
                { id: "fill", label: t("fields.fillRate"), numeric: true },
                { id: "score", label: t("fields.score"), numeric: true },
              ]}
              rows={data.series.map((point) => ({
                id: point.month,
                cells: {
                  month: formatDocMonth(point.month, locale),
                  deliveries: String(point.deliveries),
                  onTime: percent(point.onTimeRate),
                  fill: percent(point.fillRate),
                  score: point.score === null ? "-" : String(point.score),
                },
              }))}
            />
          ) : null}
        </>
      ) : (
        <LoadingBlock />
      )}
    </WidgetShell>
  );
}
