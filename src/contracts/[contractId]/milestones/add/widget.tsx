"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function MilestoneAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("milestoneAdd.title")}
      description={t("milestoneAdd.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "milestoneAdd.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.contractNumber}: ${t("milestoneAdd.success")}`}
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("milestoneAdd.titleShort")} columns={2}>
        <TextFieldWidget fieldName="title" field={c.title} />
        <TextFieldWidget fieldName="dueDate" field={c.dueDate} />
        <NumberFieldWidget fieldName="amount" field={c.amount} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
