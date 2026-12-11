"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { MultiSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/multiselect-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function StatusIncidentUpdateWidget({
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
      title={t("incidentUpdate.title")}
      description={t("incidentUpdate.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "incidentUpdate.submit" }}
        />
      }
      result={
        data ? (
          <DetailGrid columns={2}>
            <DetailField
              label={t("incident.title")}
              value={data.incident.title}
            />
            <DetailField
              label={t("incident.state")}
              value={t(data.incident.state)}
            />
          </DetailGrid>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("incidentUpdate.titleShort")} columns={2}>
        <SelectFieldWidget fieldName="state" field={c.state} />
        <MultiSelectFieldWidget fieldName="components" field={c.components} />
      </AdminFormSection>
      <AdminFormSection title={t("incident.message")} columns={1}>
        <TextareaFieldWidget fieldName="message" field={c.message} />
      </AdminFormSection>
    </AdminForm>
  );
}
