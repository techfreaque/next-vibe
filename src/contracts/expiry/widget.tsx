"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ExpiryRunWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      width="wide"
      title={t("expiry.title")}
      description={t("expiry.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "expiry.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={3}>
              <DetailField
                label={t("expiry.checked")}
                value={String(data.checked)}
              />
              <DetailField
                label={t("expiry.reminded")}
                value={String(data.reminded)}
              />
              <DetailField
                label={t("expiry.renewed")}
                value={String(data.renewed)}
              />
              <DetailField
                label={t("expiry.expired")}
                value={String(data.expired)}
              />
              <DetailField
                label={t("expiry.notifications")}
                value={String(data.notifications)}
              />
            </DetailGrid>
            <RecordTable
              label={t("expiry.steps")}
              empty={{
                title: t("expiry.nothing"),
                message: t("expiry.nothingHint"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {data.steps.map((step) => (
                    <DetailField
                      key={step.contractId}
                      label={step.contractNumber}
                      value={t(`expiry.outcome.${step.outcome}`)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "number", label: t("fields.contractNumber") },
                { id: "outcome", label: t("expiry.steps") },
                { id: "end", label: t("fields.endDate") },
              ]}
              rows={data.steps.map((step) => ({
                id: step.contractId,
                cells: {
                  number: step.contractNumber,
                  outcome: t(`expiry.outcome.${step.outcome}`),
                  end: step.endDate ?? "-",
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("expiry.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="asOf" field={c.asOf} />
        <BooleanFieldWidget fieldName="dryRun" field={c.dryRun} />
      </AdminFormSection>
    </AdminForm>
  );
}
