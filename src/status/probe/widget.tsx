"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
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

export function StatusProbeWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <AdminForm
      width="wide"
      title={t("probe.title")}
      description={t("probe.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "probe.submit" }}
        />
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            <DetailGrid columns={3}>
              {data.checks.map((check) => (
                <DetailField
                  key={check.component}
                  label={t(check.component)}
                  value={
                    check.latencyMs === null
                      ? t(check.state)
                      : `${t(check.state)} · ${t("widget.latency", { ms: check.latencyMs })}`
                  }
                />
              ))}
              <DetailField
                label={t("probe.aiTurns")}
                value={String(data.aiTurns)}
              />
              <DetailField
                label={t("probe.aiFailures")}
                value={String(data.aiFailures)}
              />
              <DetailField
                label={t("probe.pruned")}
                value={String(data.pruned)}
              />
              <DetailField
                label={t("probe.saved")}
                value={data.saved ? t("widget.yes") : t("widget.no")}
              />
            </DetailGrid>
          </Div>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("probe.titleShort")} columns={2}>
        <BooleanFieldWidget fieldName="dryRun" field={field.children.dryRun} />
      </AdminFormSection>
    </AdminForm>
  );
}
