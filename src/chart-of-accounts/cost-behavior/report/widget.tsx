"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { BreakEvenStatus, CostBehaviorChoice, CostClassChoice } from "../enum";
import type definition from "./definition";

function percent(value: number | null): string {
  return value === null ? "-" : `${value.toFixed(2)} %`;
}

export function BreakEvenReportWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const intlLocale = toIntlLocale(locale);
  const c = field.children;

  const money = (value: number | null): string =>
    value === null ? "-" : formatMoney(value, data?.reportCurrency, intlLocale);

  const openClassify = (accountId: string): void => {
    void import("../classify/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: {
          companyId,
          accountId,
          costBehavior: CostBehaviorChoice.AUTOMATIC,
          costClass: CostClassChoice.AUTOMATIC,
        },
      }),
    );
  };

  const statusVariant =
    data?.status === BreakEvenStatus.REACHED ? "success" : "warning";

  return (
    <AdminForm
      title={t("report.title")}
      description={t("report.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "report.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant={statusVariant} title={t(data.status)} />
            {data.unclassifiedAccounts > 0 ? (
              <ResultBanner
                variant="info"
                title={t("report.suggestedNote", {
                  count: data.unclassifiedAccounts,
                })}
              />
            ) : null}
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.reportCompanyName")}
                value={`${data.reportCompanyName} (${data.fromResponse} / ${data.toResponse})`}
              />
              <DetailField
                label={t("fields.revenue")}
                value={money(data.revenue)}
              />
              <DetailField
                label={t("fields.variableCosts")}
                value={money(data.variableCosts)}
              />
              <DetailField
                label={t("fields.contributionMargin")}
                value={`${money(data.contributionMargin)} (${percent(data.contributionMarginPercent)})`}
              />
              <DetailField
                label={t("fields.fixedCosts")}
                value={money(data.fixedCosts)}
              />
              <DetailField
                label={t("fields.operatingResult")}
                value={money(data.operatingResult)}
              />
              <DetailField
                label={t("fields.breakEvenRevenue")}
                value={money(data.breakEvenRevenue)}
              />
              <DetailField
                label={t("fields.marginOfSafety")}
                value={`${money(data.marginOfSafety)} (${percent(data.marginOfSafetyPercent)})`}
              />
              <DetailField
                label={t("fields.directCosts")}
                value={money(data.directCosts)}
              />
              <DetailField
                label={t("fields.indirectCosts")}
                value={money(data.indirectCosts)}
              />
              <DetailField
                label={t("fields.excludedNet")}
                value={money(data.excludedNet)}
              />
            </DetailGrid>
            {data.perUnit ? (
              <DetailGrid columns={3}>
                <DetailField
                  label={t("fields.unitsSold")}
                  value={String(data.perUnit.unitsSold)}
                />
                <DetailField
                  label={t("fields.revenuePerUnit")}
                  value={money(data.perUnit.revenuePerUnit)}
                />
                <DetailField
                  label={t("fields.variableCostPerUnit")}
                  value={money(data.perUnit.variableCostPerUnit)}
                />
                <DetailField
                  label={t("fields.contributionPerUnit")}
                  value={money(data.perUnit.contributionPerUnit)}
                />
                <DetailField
                  label={t("fields.breakEvenUnits")}
                  value={
                    data.perUnit.breakEvenUnits === null
                      ? "-"
                      : String(data.perUnit.breakEvenUnits)
                  }
                />
              </DetailGrid>
            ) : null}
            <RecordTable
              label={t("report.accountsTitle")}
              empty={
                data.accounts.length === 0
                  ? {
                      title: t("report.accountsTitle"),
                      message: t("report.noMovements"),
                    }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.accounts.map((account) => (
                    <DetailField
                      key={account.accountId}
                      label={`${account.code} ${account.name} · ${t(account.role)}`}
                      value={money(account.amount)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "code", label: t("fields.code") },
                { id: "name", label: t("fields.name") },
                { id: "role", label: t("fields.role") },
                { id: "costClass", label: t("fields.costClass") },
                { id: "amount", label: t("fields.amount"), numeric: true },
              ]}
              rows={data.accounts.map((account) => ({
                id: account.accountId,
                onOpen: companyId
                  ? (): void => openClassify(account.accountId)
                  : undefined,
                cells: {
                  code: account.code,
                  name: account.name,
                  role: account.roleSuggested
                    ? `${t(account.role)} (${t("report.automatic")})`
                    : t(account.role),
                  costClass: account.costClass
                    ? account.costClassSuggested
                      ? `${t(account.costClass)} (${t("report.automatic")})`
                      : t(account.costClass)
                    : "-",
                  amount: money(account.amount),
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("report.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="currency" field={c.currency} />
        <DateFieldWidget fieldName="from" field={c.from} />
        <DateFieldWidget fieldName="to" field={c.to} />
        {companyId && (
          <EntityPickerFieldWidget
            fieldName="dimensionId"
            field={c.dimensionId}
            listData={{ companyId }}
          />
        )}
        <NumberFieldWidget fieldName="unitsSold" field={c.unitsSold} />
      </AdminFormSection>
    </AdminForm>
  );
}
