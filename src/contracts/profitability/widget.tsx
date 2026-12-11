"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { cellPill, percent, statusVariant } from "../widget-parts";
import type definition from "./definition";

export function ContractProfitabilityWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const currency = data?.currency ?? "EUR";
  const money = (value: number): string =>
    formatMoney(value, currency, intlLocale);
  const rows = data?.contracts ?? [];

  const openOne = (contractId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[contractId]/definition");
      push(def.default.GET, { urlPathParams: { contractId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("profitability.title")}
      description={t("profitability.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "list.show" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={3}>
              <DetailField
                label={t("profitability.revenue")}
                value={money(data.totalRevenue)}
              />
              <DetailField
                label={t("profitability.cost")}
                value={money(data.totalCost)}
              />
              <DetailField
                label={t("profitability.margin")}
                value={money(data.totalMargin)}
              />
            </DetailGrid>
            <RecordTable
              label={t("fields.contracts")}
              empty={{
                title: t("list.empty"),
                message: t("profitability.emptyMessage"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {rows.map((row) => (
                    <DetailField
                      key={row.contractId}
                      label={`${row.contractNumber} · ${row.partnerName}`}
                      value={`${money(row.figures.margin)} (${percent(row.figures.marginRate)})`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "number", label: t("fields.contractNumber") },
                { id: "partner", label: t("fields.partner") },
                { id: "status", label: t("fields.status") },
                {
                  id: "revenue",
                  label: t("profitability.revenue"),
                  numeric: true,
                },
                {
                  id: "bills",
                  label: t("profitability.billCost"),
                  numeric: true,
                },
                {
                  id: "labour",
                  label: t("profitability.labourCost"),
                  numeric: true,
                },
                {
                  id: "margin",
                  label: t("profitability.margin"),
                  numeric: true,
                },
                {
                  id: "rate",
                  label: t("profitability.marginRate"),
                  numeric: true,
                },
                {
                  id: "remaining",
                  label: t("profitability.remaining"),
                  numeric: true,
                },
              ]}
              rows={rows.map((row) => ({
                id: row.contractId,
                onOpen: (): void => openOne(row.contractId),
                cells: {
                  number: `${row.contractNumber} ${row.title}`,
                  partner: row.partnerName,
                  status: cellPill(
                    row.status,
                    t(row.status),
                    statusVariant(row.status),
                  ),
                  revenue: money(row.figures.revenue),
                  bills: money(row.figures.billCost),
                  labour: money(row.figures.labourCost),
                  margin: money(row.figures.margin),
                  rate: percent(row.figures.marginRate),
                  remaining:
                    row.figures.remainingValue === null
                      ? "-"
                      : money(row.figures.remainingValue),
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("profitability.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="kind" field={c.kind} />
        <SelectFieldWidget fieldName="status" field={c.status} />
      </AdminFormSection>
    </AdminForm>
  );
}
