"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CustomFieldType } from "../enum";
import type definition from "./definition";

export function CustomFieldCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const isChoice = form?.watch("fieldType") === CustomFieldType.CHOICE;
  const c = field.children;

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.action" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("create.success")}
            message={data.savedLabel}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("create.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget
          fieldName="entity"
          field={withValue(c.entity, undefined, null)}
        />
        <TextFieldWidget
          fieldName="label"
          field={withValue(c.label, undefined, null)}
        />
        <SelectFieldWidget
          fieldName="fieldType"
          field={withValue(c.fieldType, undefined, null)}
        />
        {isChoice ? (
          <TextareaFieldWidget
            fieldName="optionsText"
            field={withValue(c.optionsText, undefined, null)}
          />
        ) : null}
        <BooleanFieldWidget
          fieldName="required"
          field={withValue(c.required, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="showInList"
          field={withValue(c.showInList, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
