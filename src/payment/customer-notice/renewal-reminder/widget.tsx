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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function RenewalReminderRunWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <AdminForm
      width="wide"
      title={t("run.title")}
      description={t("run.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "run.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={2}>
              <DetailField label={t("run.due")} value={String(data.due)} />
              <DetailField label={t("run.sent")} value={String(data.sent)} />
            </DetailGrid>
            <RecordTable
              label={t("run.steps")}
              empty={{
                title: t("run.nothing"),
                message: t("run.nothingHint"),
              }}
              compact={
                <DetailGrid columns={1}>
                  {data.steps.map((step) => (
                    <DetailField
                      key={step.subscriptionId}
                      label={step.renewsAt.slice(0, 10)}
                      value={t(`run.outcome.${step.outcome}`)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "subscription", label: t("run.subscription") },
                { id: "renews", label: t("run.renewsAt") },
                { id: "outcome", label: t("run.outcomeLabel") },
              ]}
              rows={data.steps.map((step) => ({
                id: step.subscriptionId,
                cells: {
                  subscription: step.subscriptionId,
                  renews: step.renewsAt.slice(0, 10),
                  outcome: t(`run.outcome.${step.outcome}`),
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("run.titleShort")} columns={1}>
        <BooleanFieldWidget fieldName="dryRun" field={field.children.dryRun} />
        <BooleanFieldWidget
          fieldName="endingPlans"
          field={field.children.endingPlans}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
