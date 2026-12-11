"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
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
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { QuotaStatus } from "./enum";

const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

function formatBytes(bytes: number, intlLocale: string): string {
  let value = bytes;
  let unit = 0;
  while (Math.abs(value) >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value)} ${UNITS[unit]}`;
}

export function StorageUsageWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const size = (bytes: number): string => formatBytes(bytes, intlLocale);
  const money = (value: number | null): string =>
    value === null
      ? t("noPrice")
      : formatMoney(value, data?.priceCurrencyResponse, intlLocale);

  const quotaVariant =
    data?.quotaStatus === QuotaStatus.OVER
      ? "danger"
      : data?.quotaStatus === QuotaStatus.NEAR
        ? "warning"
        : "success";

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "submit" }}
        />
      }
      result={
        data ? (
          <>
            {data.quotaStatus === QuotaStatus.NO_QUOTA ? null : (
              <ResultBanner
                variant={quotaVariant}
                title={`${t(data.quotaStatus)} (${data.usedPercent ?? 0} %)`}
              />
            )}
            {data.duplicateFiles > 0 ? (
              <ResultBanner
                variant="info"
                title={t("duplicateNote", {
                  count: data.duplicateFiles,
                  size: size(data.duplicateBytes),
                })}
              />
            ) : null}
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.reportCompanyName")}
                value={data.reportCompanyName}
              />
              <DetailField
                label={t("fields.totalBytes")}
                value={`${size(data.totalBytes)} (${data.totalFiles})`}
              />
              <DetailField
                label={t("fields.monthlyCost")}
                value={money(data.monthlyCost)}
              />
              <DetailField
                label={t("fields.averageMonthlyGrowthBytes")}
                value={size(data.averageMonthlyGrowthBytes)}
              />
              <DetailField
                label={t("fields.projectedBytes12Months")}
                value={size(data.projectedBytes12Months)}
              />
              <DetailField
                label={t("fields.projectedMonthlyCost12Months")}
                value={money(data.projectedMonthlyCost12Months)}
              />
              {data.quotaBytes === null ? null : (
                <DetailField
                  label={t("fields.quotaMb")}
                  value={size(data.quotaBytes)}
                />
              )}
              {data.monthsUntilFull === null ? null : (
                <DetailField
                  label={t("fields.monthsUntilFull")}
                  value={String(data.monthsUntilFull)}
                />
              )}
            </DetailGrid>
            <RecordTable
              label={t("fields.stores")}
              compact={
                <DetailGrid columns={1}>
                  {data.stores.map((store) => (
                    <DetailField
                      key={store.store}
                      label={t(store.store)}
                      value={`${size(store.bytes)} (${store.files})`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "store", label: t("fields.store") },
                { id: "files", label: t("fields.files"), numeric: true },
                { id: "bytes", label: t("fields.size"), numeric: true },
              ]}
              rows={data.stores.map((store) => ({
                id: store.store,
                cells: {
                  store: t(store.store),
                  files: String(store.files),
                  bytes: size(store.bytes),
                },
              }))}
            />
            <RecordTable
              label={t("fields.growth")}
              compact={
                <DetailGrid columns={1}>
                  {data.growth.map((month) => (
                    <DetailField
                      key={month.month}
                      label={month.month}
                      value={`+${size(month.addedBytes)} = ${size(month.cumulativeBytes)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "month", label: t("fields.month") },
                { id: "files", label: t("fields.addedFiles"), numeric: true },
                { id: "added", label: t("fields.addedBytes"), numeric: true },
                {
                  id: "total",
                  label: t("fields.cumulativeBytes"),
                  numeric: true,
                },
              ]}
              rows={data.growth.map((month) => ({
                id: month.month,
                cells: {
                  month: month.month,
                  files: String(month.addedFiles),
                  added: size(month.addedBytes),
                  total: size(month.cumulativeBytes),
                },
              }))}
            />
            <RecordTable
              label={t("fields.largestFiles")}
              empty={
                data.largestFiles.length === 0
                  ? { title: t("fields.largestFiles"), message: t("noFiles") }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.largestFiles.map((file) => (
                    <DetailField
                      key={file.id}
                      label={file.filename}
                      value={size(file.bytes)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "filename", label: t("fields.filename") },
                { id: "store", label: t("fields.store") },
                { id: "storedAt", label: t("fields.storedAt") },
                { id: "bytes", label: t("fields.size"), numeric: true },
              ]}
              rows={data.largestFiles.map((file) => ({
                id: file.id,
                cells: {
                  filename: file.filename,
                  store: t(file.store),
                  storedAt: file.storedAt,
                  bytes: size(file.bytes),
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <NumberFieldWidget
          fieldName="pricePerGbMonth"
          field={c.pricePerGbMonth}
        />
        <TextFieldWidget fieldName="priceCurrency" field={c.priceCurrency} />
        <NumberFieldWidget fieldName="quotaMb" field={c.quotaMb} />
      </AdminFormSection>
    </AdminForm>
  );
}
