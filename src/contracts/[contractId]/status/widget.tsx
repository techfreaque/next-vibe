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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ContractAction } from "../../enum";
import type definition from "./definition";

export function ContractStatusWidget({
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
      title={t("status.title")}
      description={t("status.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "status.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.contractNumber}: ${t(data.status)}`}
            message={
              data.endDate
                ? `${t("fields.endDate")}: ${data.endDate} · ${t("fields.version")} ${data.version}`
                : undefined
            }
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("status.titleShort")}>
        <SelectFieldWidget fieldName="action" field={c.action} />
        {action === ContractAction.RENEW ? (
          <TextFieldWidget fieldName="newEndDate" field={c.newEndDate} />
        ) : null}
        {action === ContractAction.TERMINATE ? (
          <TextFieldWidget fieldName="effectiveDate" field={c.effectiveDate} />
        ) : null}
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
