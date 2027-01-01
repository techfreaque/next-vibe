"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordFieldGroup } from "next-vibe/unified-ui/templates/record/form-view";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { type JSX, useEffect } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import { scopedTranslation as calendarTranslation } from "../../calendar/i18n";
import { taxPeriodName } from "../../filings/shared/period-name";
import { TaxPeriodSelect } from "../../filings/shared/period-select";
import { OssExclusion, OssScheme } from "../enum";
import type definition from "./definition";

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
  const { t: exportT } = calendarTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const [companyId, scheme, period] = form.watch([
    "companyId",
    "scheme",
    "period",
  ]);
  const only = scheme === OssScheme.IMPORT ? "month" : "quarter";
  // A quarter means nothing to the monthly import scheme, and the other way round.
  const chosen =
    period && period.includes("Q") === (only === "quarter")
      ? period
      : undefined;
  useEffect(() => {
    if (period && !chosen) {
      form.setValue("period", undefined);
    }
  }, [form, period, chosen]);

  const percent = (bps: number | null): string =>
    bps === null ? "-" : formatPercent(bps / 10_000, locale);
  const country = (code: string): string =>
    formatCountryDisplayName(code, locale);
  const missingCountry =
    data?.excluded.find(({ reason }) => reason === OssExclusion.NO_COUNTRY)
      ?.count ?? 0;

  // The missing countries have their own warning above.
  const notIncluded =
    data?.excluded.filter(({ reason }) => reason !== OssExclusion.NO_COUNTRY) ??
    [];

  const money = (cents: number, currency: string): string =>
    formatMoney(cents / 100, currency, locale);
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
              label={`${row.period ? `${taxPeriodName(row.period, locale)} ` : ""}${country(row.country)} ${percent(row.rateBps)}`}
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
            ? `${country(row.country)} (${t("fields.correctedPeriod")} ${taxPeriodName(row.period, locale)})`
            : country(row.country),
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
    <AdminReport
      title={t("oss.title")}
      description={t("oss.description")}
      runFor={companyId ? `${companyId} ${scheme} ${chosen ?? ""}` : undefined}
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <SelectFieldWidget fieldName="scheme" field={c.scheme} />
          <TaxPeriodSelect
            value={chosen}
            onChange={(next) => form.setValue("period", next)}
            label={t("fields.period")}
            emptyLabel={t("oss.currentPeriod")}
            locale={locale}
            only={only}
          />
        </>
      }
      submit={null}
      actions={
        data && (data.rows.length > 0 || data.corrections.length > 0) ? (
          <DocumentTextExportButton
            variant="outline"
            filename={`oss-${data.reportPeriod}.csv`}
            content={data.csv}
            mimeType="text/csv;charset=utf-8"
            downloadLabel={exportT("widget.downloadCsv")}
            copyLabel={exportT("widget.copyCsv")}
            copiedLabel={exportT("widget.copiedCsv")}
            copyErrorLabel={exportT("widget.copyFailed")}
          />
        ) : undefined
      }
      notice={
        <ResultBanner
          variant="warning"
          title={t("draft.title")}
          message={t("draft.notice")}
        />
      }
    >
      {data ? (
        <>
          <DetailGrid columns={2}>
            <DetailField
              label={t("fields.period")}
              value={`${taxPeriodName(data.reportPeriod, locale)} (${formatDocDate(data.from, locale)} – ${formatDocDate(data.through, locale)})`}
            />
            <DetailField
              label={t("fields.totalVat")}
              value={money(data.totalVatCents, data.filingCurrency)}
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
          {missingCountry > 0 ? (
            <ResultBanner
              variant="warning"
              title={t("oss.missingCountry", { count: missingCountry })}
            >
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  void import("@/contacts/partner/list/definition").then(
                    ({ default: list }) =>
                      navigation.push(list.GET, { data: { companyId } }),
                  );
                }}
              >
                {t("oss.openCustomers")}
              </Button>
            </ResultBanner>
          ) : null}
          {data.rows.length === 0 && data.corrections.length === 0 ? (
            <ResultBanner variant="info" title={t("oss.noSupplies")} />
          ) : (
            table(t("fields.rows"), data.rows)
          )}
          {data.corrections.length > 0
            ? table(t("fields.corrections"), data.corrections)
            : null}
          {notIncluded.length > 0 ? (
            <RecordFieldGroup
              title={t("fields.excluded")}
              fields={notIncluded.map((item) => ({
                id: item.reason,
                label: t(item.reason),
                value: String(item.count),
              }))}
            />
          ) : null}
          <P className="text-xs text-muted-foreground">
            {`${t("fields.legalBasis")}: ${data.legalBasis}`}
          </P>
        </>
      ) : null}
    </AdminReport>
  );
}
