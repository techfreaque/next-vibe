"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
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
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function LandedCostAllocateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  const money = (amount: string): string =>
    formatMoney(amount, data?.currency ?? "EUR", intlLocale);

  return (
    <AdminForm
      width="wide"
      title={t("allocate.title")}
      description={t("allocate.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "allocate.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant={data.landedCostId ? "success" : "info"}
              title={
                data.landedCostId
                  ? t("allocate.done", { reference: data.referenceOut })
                  : t("allocate.previewTitle")
              }
              message={
                data.skipReason ??
                t("allocate.summary", {
                  inventory: money(data.inventoryAmount),
                  cogs: money(data.cogsAmount),
                  account: data.counterAccountName,
                })
              }
            />
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.amount")}
                value={money(data.total)}
              />
              <DetailField
                label={t("fields.inventoryAmount")}
                value={money(data.inventoryAmount)}
              />
              <DetailField
                label={t("fields.cogsAmount")}
                value={money(data.cogsAmount)}
              />
            </DetailGrid>
            <RecordTable
              label={t("fields.lots")}
              compact={
                <DetailGrid columns={1}>
                  {data.lines.map((row) => (
                    <DetailField
                      key={row.lotId}
                      label={`${row.lotNumber} · ${row.productName}`}
                      value={`${money(row.amount)} (${t("fields.inventoryAmount")} ${money(row.inventoryAmount)}, ${t("fields.cogsAmount")} ${money(row.cogsAmount)})`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "lot", label: t("fields.lotNumber") },
                { id: "product", label: t("fields.product") },
                { id: "qty", label: t("fields.onHand"), numeric: true },
                { id: "basis", label: t("fields.basis"), numeric: true },
                { id: "amount", label: t("fields.amount"), numeric: true },
                {
                  id: "inventory",
                  label: t("fields.inventoryAmount"),
                  numeric: true,
                },
                { id: "cogs", label: t("fields.cogsAmount"), numeric: true },
                {
                  id: "unit",
                  label: t("fields.unitCostChange"),
                  numeric: true,
                },
              ]}
              rows={data.lines.map((line) => ({
                id: line.lotId,
                cells: {
                  lot: line.lotNumber,
                  product: line.productName,
                  qty: `${line.onHandQty} / ${line.receivedQty}`,
                  basis: String(line.basis),
                  amount: money(line.amount),
                  inventory: money(line.inventoryAmount),
                  cogs: money(line.cogsAmount),
                  unit:
                    line.unitCostBefore && line.unitCostAfter
                      ? `${line.unitCostBefore} → ${line.unitCostAfter}`
                      : "-",
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("allocate.sourceSection")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="billId" field={c.billId} />
        <NumberFieldWidget fieldName="amount" field={c.amount} />
        <EntityPickerFieldWidget
          fieldName="counterAccountId"
          field={c.counterAccountId}
        />
      </AdminFormSection>
      <AdminFormSection title={t("allocate.lotsSection")} columns={2}>
        <SelectFieldWidget fieldName="method" field={c.method} />
        <TextFieldWidget fieldName="receipt" field={c.receipt} />
        <TextareaFieldWidget fieldName="lots" field={c.lots} />
      </AdminFormSection>
      <AdminFormSection title={t("allocate.bookingSection")} columns={2}>
        <TextFieldWidget fieldName="reference" field={c.reference} />
        <TextFieldWidget fieldName="date" field={c.date} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
        <BooleanFieldWidget fieldName="preview" field={c.preview} />
      </AdminFormSection>
    </AdminForm>
  );
}
