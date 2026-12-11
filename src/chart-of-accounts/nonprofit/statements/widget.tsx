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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { NonprofitControl } from "../enum";
import type definition from "./definition";

function controlVariant(control: string): "danger" | "warning" | "info" {
  if (
    control === NonprofitControl.NOT_BALANCED ||
    control === NonprofitControl.THRESHOLD_EXCEEDED
  ) {
    return "danger";
  }
  return control === NonprofitControl.TAXABLE_PROFIT ||
    control === NonprofitControl.NO_COUNTRY_PROFILE
    ? "info"
    : "warning";
}

export function NonprofitStatementsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const money = (value: number | null): string =>
    value === null ? "-" : formatMoney(value, data?.reportCurrency, intlLocale);

  const sphereColumns = data
    ? data.spheres.map((sphere, i) => ({
        id: `s${i}`,
        label: t(sphere.sphere),
        numeric: true,
      }))
    : [];

  return (
    <AdminForm
      title={t("statements.title")}
      description={t("statements.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "statements.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="warning" title={t("statements.draftNote")} />
            {data.controls.map((control) => (
              <ResultBanner
                key={`${control.control}-${control.sphere ?? ""}`}
                variant={controlVariant(control.control)}
                title={t(control.control, {
                  sphere: control.sphere ? t(control.sphere) : "",
                  amount: money(control.amount),
                })}
              />
            ))}
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.reportCompanyName")}
                value={`${data.reportCompanyName} (${data.country}, ${data.fromResponse} / ${data.toResponse})`}
              />
              <DetailField
                label={t("fields.totalResult")}
                value={money(data.totalResult)}
              />
              <DetailField
                label={t("fields.netAssets")}
                value={money(data.netAssets)}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={
                  data.legalBasis.length
                    ? data.legalBasis.join("; ")
                    : t("statements.genericProfile")
                }
              />
            </DetailGrid>
            <RecordTable
              label={t("statements.bySphereTitle")}
              compact={
                <DetailGrid columns={1}>
                  {data.spheres.map((sphere) => (
                    <DetailField
                      key={sphere.sphere}
                      label={t(sphere.sphere)}
                      value={`${money(sphere.revenue)} - ${money(sphere.expenses)} = ${money(sphere.result)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "sphere", label: t("fields.sphere") },
                {
                  id: "revenue",
                  label: t("fields.totalRevenue"),
                  numeric: true,
                },
                {
                  id: "expenses",
                  label: t("fields.totalExpenses"),
                  numeric: true,
                },
                { id: "result", label: t("fields.totalResult"), numeric: true },
                { id: "taxable", label: t("fields.taxable") },
              ]}
              rows={data.spheres.map((sphere) => ({
                id: sphere.sphere,
                cells: {
                  sphere: t(sphere.sphere),
                  revenue: money(sphere.revenue),
                  expenses: money(sphere.expenses),
                  result: money(sphere.result),
                  taxable: sphere.taxable ? t("yes") : t("no"),
                },
              }))}
            />
            <RecordTable
              label={t("statements.incomeTitle")}
              empty={
                data.incomeAccounts.length === 0
                  ? {
                      title: t("statements.incomeTitle"),
                      message: t("statements.noMovements"),
                    }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.incomeAccounts.map((line) => (
                    <DetailField
                      key={line.accountId}
                      label={`${line.code} ${line.name}`}
                      value={money(line.total)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "code", label: t("fields.code") },
                { id: "name", label: t("fields.name") },
                ...sphereColumns,
                { id: "total", label: t("fields.total"), numeric: true },
              ]}
              rows={data.incomeAccounts.map((line) => ({
                id: line.accountId,
                cells: {
                  code: line.code,
                  name: line.isRevenue
                    ? `${line.name} (${t("fields.income")})`
                    : line.name,
                  ...Object.fromEntries(
                    line.amounts.map((amount, i) => [`s${i}`, money(amount)]),
                  ),
                  total: money(line.total),
                },
              }))}
            />
            <RecordTable
              label={t("statements.assetsTitle")}
              compact={
                <DetailGrid columns={1}>
                  {[...data.assets, ...data.liabilities].map((line) => (
                    <DetailField
                      key={line.accountId}
                      label={`${line.code} ${line.name}`}
                      value={money(line.amount)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "code", label: t("fields.code") },
                { id: "name", label: t("fields.name") },
                { id: "kind", label: t("fields.kind") },
                { id: "amount", label: t("fields.amount"), numeric: true },
              ]}
              rows={[
                ...data.assets.map((line) => ({
                  id: line.accountId,
                  cells: {
                    code: line.code,
                    name: line.name,
                    kind: t("fields.assets"),
                    amount: money(line.amount),
                  },
                })),
                ...data.liabilities.map((line) => ({
                  id: line.accountId,
                  cells: {
                    code: line.code,
                    name: line.name,
                    kind: t("fields.liabilities"),
                    amount: money(line.amount),
                  },
                })),
              ]}
            />
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.totalAssets")}
                value={money(data.totalAssets)}
              />
              <DetailField
                label={t("fields.totalLiabilities")}
                value={money(data.totalLiabilities)}
              />
              <DetailField
                label={t("fields.netAssets")}
                value={money(data.netAssets)}
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("statements.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="currency" field={c.currency} />
        <DateFieldWidget fieldName="from" field={c.from} />
        <DateFieldWidget fieldName="to" field={c.to} />
      </AdminFormSection>
    </AdminForm>
  );
}
