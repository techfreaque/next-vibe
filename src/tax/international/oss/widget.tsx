"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Pre } from "next-vibe/ui/components/pre";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

function percent(bps: number | null): string {
  return bps === null ? "-" : `${(bps / 100).toFixed(2)} %`;
}

type Row = NonNullable<
  typeof definition.POST.types.ResponseOutput
>["rows"][number];

export function OssReturnWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const money = (cents: number, currency: string): string =>
    formatMoney(cents / 100, currency, intlLocale);
  const table = (
    label: string,
    rows: readonly (Row & { period?: string })[],
  ): JSX.Element => (
    <RecordTable
      label={label}
      compact={
        <DetailGrid columns={1}>
          {rows.map((row) => (
            <DetailField
              key={`${row.period ?? ""}${row.currency}${row.country}${row.rateBps}`}
              label={`${row.period ? `${row.period} ` : ""}${row.country} ${percent(row.rateBps)}`}
              value={money(row.vatCents, row.currency)}
            />
          ))}
        </DetailGrid>
      }
      columns={[
        { id: "country", label: t("fields.country") },
        { id: "rate", label: t("fields.rate"), numeric: true },
        { id: "standard", label: t("fields.standardRate"), numeric: true },
        { id: "documents", label: t("fields.documents"), numeric: true },
        { id: "net", label: t("fields.net"), numeric: true },
        { id: "vat", label: t("fields.vat"), numeric: true },
      ]}
      rows={rows.map((row) => ({
        id: `${row.period ?? ""}${row.currency}${row.country}${row.rateBps}`,
        cells: {
          country: row.period
            ? `${row.country} (${t("fields.correctedPeriod")} ${row.period})`
            : row.country,
          rate:
            row.standardRateBps !== null && row.standardRateBps !== row.rateBps
              ? `${percent(row.rateBps)} *`
              : percent(row.rateBps),
          standard: percent(row.standardRateBps),
          documents: String(row.documentCount),
          net: money(row.netCents, row.currency),
          vat: money(row.vatCents, row.currency),
        },
      }))}
    />
  );

  return (
    <AdminForm
      title={t("oss.title")}
      description={t("oss.description")}
      alert={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "oss.submit" }}
        />
      }
      result={
        data ? (
          <>
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.period")}
                value={`${data.reportPeriod} (${data.from} / ${data.through})`}
              />
              <DetailField
                label={t("fields.totalVat")}
                value={money(data.totalVatCents, data.filingCurrency)}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={data.legalBasis}
              />
            </DetailGrid>
            {data.thresholdExceededInPeriod ? (
              <ResultBanner
                variant="info"
                title={t("fields.thresholdExceeded")}
              />
            ) : null}
            {data.rows.some(
              (row) =>
                row.standardRateBps !== null &&
                row.standardRateBps !== row.rateBps,
            ) ? (
              <ResultBanner variant="warning" title={t("oss.rateMismatch")} />
            ) : null}
            {data.rows.length === 0 && data.corrections.length === 0 ? (
              <ResultBanner variant="info" title={t("oss.noSupplies")} />
            ) : (
              table(t("fields.rows"), data.rows)
            )}
            {data.corrections.length > 0
              ? table(t("fields.corrections"), data.corrections)
              : null}
            {data.excluded.length > 0 ? (
              <DetailGrid columns={2}>
                {data.excluded.map((item) => (
                  <DetailField
                    key={item.reason}
                    label={t(item.reason)}
                    value={String(item.count)}
                  />
                ))}
              </DetailGrid>
            ) : null}
            <Pre>{data.csv}</Pre>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("oss.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="scheme" field={c.scheme} />
        <TextFieldWidget fieldName="period" field={c.period} />
      </AdminFormSection>
    </AdminForm>
  );
}
