"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { PreviewSubmitWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/preview-submit";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { LandedCostMethod } from "../enum";
import type definition from "./definition";
import { LotChoice } from "./lot-choice";

export function LandedCostAllocateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive() && Boolean(form);
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;
  const money = (amount: string): string =>
    formatMoney(amount, data?.currency ?? "EUR", intlLocale);

  return (
    <AdminForm
      width="wide"
      title={t("allocate.title")}
      description={t("allocate.description")}
      primaryAction={
        <PreviewSubmitWidget
          fieldName="preview"
          action={t("allocate.action")}
          previewed={Boolean(data && !data.landedCostId && !data.skipReason)}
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
                      ? `${money(line.unitCostBefore)} → ${money(line.unitCostAfter)}`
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
        <NumberFieldWidget
          fieldName="amount"
          presentation="money"
          field={c.amount}
        />
        <SelectFieldWidget fieldName="method" field={c.method} />
      </AdminFormSection>
      <AdminFormSection title={t("allocate.lotsSection")} columns={2}>
        {interactive ? (
          <LotChoice
            // Another company has other goods: start with nothing ticked.
            key={companyId}
            companyId={companyId}
            byWeight={form.watch("method") === LandedCostMethod.WEIGHT}
            onChange={(lots) =>
              form.setValue("lots", lots || undefined, { shouldDirty: true })
            }
          />
        ) : (
          <TextareaFieldWidget fieldName="lots" field={c.lots} />
        )}
        <TextFieldWidget fieldName="receipt" field={c.receipt} />
      </AdminFormSection>
      <AdminFormMore title={t("allocate.bookingSection")}>
        <AccountFieldWidget
          fieldName="counterAccountId"
          field={c.counterAccountId}
        />
        <TextFieldWidget fieldName="date" field={c.date} />
        <TextFieldWidget fieldName="reference" field={c.reference} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormMore>
    </AdminForm>
  );
}
