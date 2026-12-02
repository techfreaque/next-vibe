"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export default function CancelInvoiceWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();

  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      primaryAction={
        result ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "action" }}
          />
        )
      }
    >
      {result ? (
        <ResultBanner variant="success" title={t("success")} />
      ) : (
        <>
          {!form.formState.defaultValues?.transactionId && (
            <TextFieldWidget
              fieldName="transactionId"
              field={field.children.transactionId}
            />
          )}
          <FormAlertWidget field={{}} />
        </>
      )}
    </AdminForm>
  );
}
