"use client";

import { Div } from "next-vibe/ui/components/div";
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
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CustomFieldUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  // Only choice fields have options in the list's prefilled request.
  const showChoices = form?.formState.defaultValues?.optionsText !== "";
  const c = field.children;

  return (
    <AdminForm
      title={t("update.title")}
      description={t("update.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "update.action" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("update.success")}
            message={data.savedLabel}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("fields.settings")} columns={2}>
        <TextFieldWidget
          fieldName="label"
          field={withValue(c.label, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="position"
          field={withValue(c.position, undefined, null)}
        />
        {showChoices ? (
          <Div className="col-span-full min-w-0">
            <TextareaFieldWidget
              fieldName="optionsText"
              field={withValue(c.optionsText, undefined, null)}
            />
          </Div>
        ) : null}
        <BooleanFieldWidget
          fieldName="required"
          field={withValue(c.required, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="showInList"
          field={withValue(c.showInList, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="isActive"
          field={withValue(c.isActive, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
