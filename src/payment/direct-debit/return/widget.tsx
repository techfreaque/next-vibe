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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function DirectDebitReturnWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("returned.title")}
      description={t("returned.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "returned.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("returned.done", { invoice: data.invoiceNumber })}
            message={
              data.mandateRevoked
                ? t("returned.mandateRevoked")
                : t("returned.invoiceOpenAgain")
            }
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("returned.titleShort")} columns={1}>
        <TextFieldWidget fieldName="reasonCode" field={c.reasonCode} />
      </AdminFormSection>
    </AdminForm>
  );
}
