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
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { MultiSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/multiselect-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function StatusIncidentCreateWidget({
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
      title={t("incidentCreate.title")}
      description={t("incidentCreate.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "incidentCreate.submit" }}
        />
      }
      result={
        data ? (
          <DetailGrid columns={2}>
            <DetailField
              label={t("incident.state")}
              value={t(data.savedState)}
            />
            <DetailField label={t("incident.id")} value={data.id} />
          </DetailGrid>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("incidentCreate.titleShort")} columns={2}>
        <TextFieldWidget fieldName="title" field={c.title} />
        <SelectFieldWidget fieldName="impact" field={c.impact} />
        <MultiSelectFieldWidget fieldName="components" field={c.components} />
        <SelectFieldWidget fieldName="state" field={c.state} />
        <DateTimeFieldWidget fieldName="startsAt" field={c.startsAt} />
      </AdminFormSection>
      <AdminFormSection title={t("incident.message")} columns={1}>
        <TextareaFieldWidget fieldName="message" field={c.message} />
      </AdminFormSection>
    </AdminForm>
  );
}
