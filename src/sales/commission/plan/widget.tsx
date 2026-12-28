"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PlanAction } from "../enum";
import type definition from "./definition";
import { SalespersonPicker } from "./salesperson-picker";

export function CommissionPlanWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const form = useWidgetForm<typeof definition.POST>();

  const who = (name: string | null, id: string | null): string =>
    id === null ? t("plan.companyDefault") : (name ?? id);

  return (
    <AdminForm
      title={t("plan.title")}
      description={t("plan.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "plan.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="success" title={t("plan.success")} />
            <RecordTable
              label={t("fields.plans")}
              empty={
                data.plans.length === 0
                  ? { title: t("fields.plans"), message: t("plan.noPlans") }
                  : undefined
              }
              compact={
                <DetailGrid columns={1}>
                  {data.plans.map((plan) => (
                    <DetailField
                      key={plan.salespersonUserId ?? "default"}
                      label={who(plan.salespersonName, plan.salespersonUserId)}
                      value={`${plan.ratePercent} % · ${t(plan.basis)}`}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "who", label: t("fields.salesperson") },
                { id: "rate", label: t("fields.ratePercent"), numeric: true },
                { id: "basis", label: t("fields.basis") },
                { id: "updatedAt", label: t("fields.updatedAt") },
              ]}
              rows={data.plans.map((plan) => ({
                id: plan.salespersonUserId ?? "default",
                cells: {
                  who: who(plan.salespersonName, plan.salespersonUserId),
                  rate: `${plan.ratePercent} %`,
                  basis: t(plan.basis),
                  updatedAt: plan.updatedAt.slice(0, 10),
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("plan.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="action" field={c.action} />
        <SalespersonPicker
          companyId={form.watch("companyId")}
          value={form.watch("salespersonUserId")}
          onChange={(value) =>
            form.setValue("salespersonUserId", value, { shouldDirty: true })
          }
        />
        {form.watch("action") === PlanAction.REMOVE ? null : (
          <>
            <NumberFieldWidget fieldName="ratePercent" field={c.ratePercent} />
            <SelectFieldWidget fieldName="basis" field={c.basis} />
          </>
        )}
      </AdminFormSection>
    </AdminForm>
  );
}
