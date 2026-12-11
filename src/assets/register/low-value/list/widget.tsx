"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { LowValueState } from "../../enum";
import { cellPill, decimalMoney } from "../../widget-parts";
import type definition from "./definition";

export function LowValueListWidget({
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
  const items = data?.items ?? [];

  const openPolicy = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../policy/definition");
      push(def.default.POST, { data: { companyId } });
    })();
  };
  const openExpense = (assetId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../expense/definition");
      push(def.default.POST, { data: { companyId, assetId } });
    })();
  };

  const sourceLabel = (source: "company" | "profile" | "none"): string =>
    source === "company"
      ? t("lowValue.list.sourceCompany")
      : source === "profile"
        ? t("lowValue.list.sourceProfile")
        : t("lowValue.list.sourceNone");

  return (
    <AdminForm
      width="wide"
      title={t("lowValue.list.title")}
      description={t("lowValue.list.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "lowValue.list.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openPolicy}>
            {t("lowValue.list.setPolicy")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <>
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.threshold")}
                value={
                  data.threshold && data.thresholdCurrency
                    ? decimalMoney(
                        data.threshold,
                        data.thresholdCurrency,
                        intlLocale,
                      )
                    : "-"
                }
              />
              <DetailField
                label={t("fields.thresholdSource")}
                value={sourceLabel(data.thresholdSource)}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={data.legalBasis ?? "-"}
              />
            </DetailGrid>
            {data.thresholdSource === "none" ? (
              <ResultBanner
                variant="warning"
                title={t("lowValue.list.noThreshold")}
              />
            ) : null}
            {data.otherCurrencyCount > 0 ? (
              <ResultBanner
                variant="info"
                title={t("lowValue.list.otherCurrency", {
                  count: data.otherCurrencyCount,
                })}
              />
            ) : null}
            <RecordTable
              label={t("fields.items")}
              empty={{
                title: t("lowValue.list.empty"),
                message: t("lowValue.list.emptyMessage"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {items.map((item) => (
                    <DetailField
                      key={item.assetId}
                      label={`${item.inventoryNumber} ${item.name}`}
                      value={`${decimalMoney(item.acquisitionCost, item.currency, intlLocale)} · ${t(item.state)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "number", label: t("fields.inventoryNumber") },
                { id: "name", label: t("fields.name") },
                {
                  id: "cost",
                  label: t("fields.acquisitionCost"),
                  numeric: true,
                },
                { id: "location", label: t("fields.location") },
                { id: "state", label: t("fields.state") },
                { id: "action", label: "" },
              ]}
              rows={items.map((item) => ({
                id: item.assetId,
                cells: {
                  number: item.inventoryNumber,
                  name: item.name,
                  cost: decimalMoney(
                    item.acquisitionCost,
                    item.currency,
                    intlLocale,
                  ),
                  location: `${item.location} · ${item.responsiblePerson}`,
                  state: cellPill(
                    item.state,
                    item.expensedOn
                      ? `${t(item.state)} ${item.expensedOn}`
                      : t(item.state),
                    item.state === LowValueState.EXPENSED
                      ? "success"
                      : item.state === LowValueState.CAPITALIZED
                        ? "muted"
                        : "warning",
                  ),
                  action:
                    data.canManage && item.state === LowValueState.CANDIDATE ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(): void => openExpense(item.assetId)}
                      >
                        {t("lowValue.list.expense")}
                      </Button>
                    ) : null,
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("lowValue.list.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      </AdminFormSection>
    </AdminForm>
  );
}
