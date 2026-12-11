"use client";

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
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { MilestoneAction } from "../../../enum";
import type definition from "./definition";

export function MilestoneActionWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const action = form?.watch("action");
  const c = field.children;
  return (
    <AdminForm
      title={t("milestone.title")}
      description={t("milestone.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "milestone.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t(data.status)}
            message={
              data.invoiceNumber
                ? `${t("milestone.invoiceNumber")}: ${data.invoiceNumber}. ${t("milestone.invoiceNext")}`
                : undefined
            }
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("milestone.titleShort")}>
        <SelectFieldWidget fieldName="action" field={c.action} />
        {action === MilestoneAction.INVOICE ? (
          <NumberFieldWidget fieldName="taxRate" field={c.taxRate} />
        ) : null}
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
