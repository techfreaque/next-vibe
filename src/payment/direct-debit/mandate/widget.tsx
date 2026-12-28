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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { MandateAction } from "../enum";
import type definition from "./definition";

export function DirectDebitMandateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const c = field.children;
  const revoking = form?.watch("action") === MandateAction.REVOKE;
  const editing = Boolean(form?.watch("mandateId"));
  const mandate = data?.mandate;

  return (
    <AdminForm
      title={revoking ? t("mandate.revokeTitle") : t("mandate.title")}
      description={
        revoking ? t("mandate.revokeDescription") : t("mandate.description")
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: revoking ? "mandate.revokeSubmit" : "mandate.submit" }}
        />
      }
      saved={mandate !== undefined}
      result={
        mandate ? (
          <ResultBanner
            variant="success"
            title={`${t("mandate.success")}: ${mandate.reference}`}
            message={`${mandate.partnerName} · ${mandate.iban} · ${t(mandate.status)}`}
          />
        ) : undefined
      }
    >
      {revoking ? (
        <AdminFormSection title={t("mandate.titleShort")} columns={1}>
          <TextFieldWidget fieldName="revokeReason" field={c.revokeReason} />
        </AdminFormSection>
      ) : (
        <AdminFormSection title={t("mandate.titleShort")} columns={2}>
          {editing ? null : (
            <EntityPickerFieldWidget
              fieldName="partnerId"
              field={c.partnerId}
            />
          )}
          {editing ? null : (
            <SelectFieldWidget fieldName="scheme" field={c.scheme} />
          )}
          <TextFieldWidget fieldName="reference" field={c.reference} />
          <TextFieldWidget fieldName="signedOn" field={c.signedOn} />
          <TextFieldWidget fieldName="iban" field={c.iban} />
          <TextFieldWidget fieldName="bic" field={c.bic} />
          <TextFieldWidget fieldName="debtorName" field={c.debtorName} />
          <TextareaFieldWidget fieldName="note" field={c.note} />
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
