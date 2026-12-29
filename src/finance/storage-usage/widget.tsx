"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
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

import type definition from "./definition";
import { QuotaStatus } from "./enum";

const UNITS = ["B", "KiB", "MiB", "GiB", "TiB"] as const;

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
  const submitting = useWidgetIsSubmitting();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;
  const companyId = useWidgetForm<typeof definition.POST>().watch("companyId");

  const size = (bytes: number): string => formatBytes(bytes, intlLocale);
  const number = new Intl.NumberFormat(intlLocale);
  const date = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const dateTime = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const monthFormat = new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthLabel = (month: string): string =>
    monthFormat.format(new Date(`${month}-01T00:00:00Z`));
  const usage = (bytes: number, files: number): string =>
    t("usage", { size: size(bytes), count: number.format(files) });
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
    <AdminReport
      title={t("title")}
      description={t("description")}
      runFor={companyId}
      filters={
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      }
      more={{
        title: t("fields.moreOptions"),
        content: (
          <>
            <NumberFieldWidget
              fieldName="pricePerGbMonth"
              field={c.pricePerGbMonth}
            />
            <CurrencySelectFieldWidget
              fieldName="priceCurrency"
              field={c.priceCurrency}
            />
            <NumberFieldWidget fieldName="quotaMb" field={c.quotaMb} />
          </>
        ),
      }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "submit" }}
        />
      }
    >
      {submitting ? (
        <LoadingBlock message={t("loading")} />
      ) : data ? (
        <>
          <SectionGroup title={t("fields.stores")} subtitle={t("scope")}>
            <Div className="flex min-w-0 flex-col gap-4">
              <DetailGrid columns={3}>
                <DetailField
                  label={t("fields.reportCompanyName")}
                  value={data.reportCompanyName}
                />
                <DetailField
                  label={t("fields.snapshotAt")}
                  value={
                    data.snapshotAt
                      ? t("utc", {
                          time: dateTime.format(new Date(data.snapshotAt)),
                        })
                      : t("unknown")
                  }
                />
                <DetailField
                  label={t("fields.totalBytes")}
                  value={usage(data.totalBytes, data.totalFiles)}
                />
              </DetailGrid>
              <RecordTable
                label={t("fields.stores")}
                compact={
                  <DetailGrid columns={1}>
                    {data.stores.map((store) => (
                      <DetailField
                        key={store.store}
                        label={t(store.store)}
                        value={usage(store.bytes, store.files)}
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
                    files: number.format(store.files),
                    bytes: size(store.bytes),
                  },
                }))}
              />
              {data.duplicateFiles > 0 ? (
                <ResultBanner
                  variant="info"
                  title={t("duplicateNote", {
                    count: number.format(data.duplicateFiles),
                    size: size(data.duplicateBytes),
                  })}
                />
              ) : null}
            </Div>
          </SectionGroup>
          <SectionGroup title={t("estimates")}>
            <Div className="flex min-w-0 flex-col gap-4">
              {data.usedPercent === null ? null : (
                <ResultBanner
                  variant={quotaVariant}
                  title={`${t(data.quotaStatus)} (${number.format(data.usedPercent)} %)`}
                />
              )}
              <DetailGrid columns={3}>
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
                <DetailField
                  label={t("fields.quotaStatus")}
                  value={
                    data.quotaBytes === null
                      ? t(QuotaStatus.NO_QUOTA)
                      : size(data.quotaBytes)
                  }
                />
                {data.quotaBytes === null ? null : (
                  <DetailField
                    label={t("fields.monthsUntilFull")}
                    value={
                      data.monthsUntilFull === null
                        ? t("unknown")
                        : number.format(data.monthsUntilFull)
                    }
                  />
                )}
              </DetailGrid>
            </Div>
          </SectionGroup>
          <SectionGroup title={t("fields.growth")} subtitle={t("growthScope")}>
            <RecordTable
              label={t("fields.growth")}
              compact={
                <DetailGrid columns={1}>
                  {data.growth.map((month) => (
                    <DetailField
                      key={month.month}
                      label={monthLabel(month.month)}
                      value={t("growthRow", {
                        added: size(month.addedBytes),
                        count: number.format(month.addedFiles),
                        total: size(month.cumulativeBytes),
                      })}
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
                  month: monthLabel(month.month),
                  files: number.format(month.addedFiles),
                  added: size(month.addedBytes),
                  total: size(month.cumulativeBytes),
                },
              }))}
            />
          </SectionGroup>
          <SectionGroup title={t("fields.largestFiles")}>
            <RecordTable
              label={t("fields.largestFiles")}
              empty={
                data.largestFiles.length === 0
                  ? { title: t("noFiles") }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.largestFiles.map((file) => (
                    <DetailField
                      key={file.id}
                      className="[overflow-wrap:anywhere]"
                      label={file.filename}
                      value={t("fileRow", {
                        store: t(file.store),
                        date: date.format(new Date(file.storedAt)),
                        size: size(file.bytes),
                      })}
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
                  storedAt: date.format(new Date(file.storedAt)),
                  bytes: size(file.bytes),
                },
              }))}
            />
          </SectionGroup>
        </>
      ) : null}
    </AdminReport>
  );
}
