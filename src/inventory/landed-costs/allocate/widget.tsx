"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { PreviewSubmitWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/preview-submit";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { AllocationLines } from "../allocation-lines";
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
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive() && Boolean(form);
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;
  const money = (amount: string): string =>
    formatMoney(amount, data?.currency ?? "EUR", locale);

  const landedCostId = data?.landedCostId;

  return (
    <AdminForm
      width="wide"
      saved={Boolean(landedCostId)}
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
            >
              {landedCostId && (
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void import("../[landedCostId]/definition").then(
                      ({ default: endpoint }) =>
                        push(endpoint.GET, { urlPathParams: { landedCostId } }),
                    );
                  }}
                >
                  {t("allocate.openAllocation")}
                </Button>
              )}
            </ResultBanner>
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
            <AllocationLines lines={data.lines} currency={data.currency} />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("allocate.sourceSection")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={c.companyId}
          onValueChange={() => {
            form?.setValue("billId", undefined, { shouldDirty: true });
            form?.setValue("counterAccountId", undefined, {
              shouldDirty: true,
            });
            form?.setValue("lots", undefined, { shouldDirty: true });
            form?.setValue("receipt", undefined, { shouldDirty: true });
          }}
        />
        <EntityPickerFieldWidget
          fieldName="billId"
          field={c.billId}
          listData={{ companyId }}
        />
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
            // Reset the picker search when changing company.
            key={companyId}
            companyId={companyId}
            value={form.watch("lots")}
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
        <DateFieldWidget fieldName="date" field={c.date} utcCalendarDay />
        <TextFieldWidget fieldName="reference" field={c.reference} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormMore>
    </AdminForm>
  );
}
