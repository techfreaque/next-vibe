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
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ContractDocumentWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form?.watch("companyId");
  const c = field.children;
  return (
    <AdminForm
      title={t("documents.title")}
      description={t("documents.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "documents.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${data.contractNumber}: ${t("documents.success")}`}
            message={`${t("documents.linkedCount")}: ${data.linked}`}
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("documents.titleShort")}>
        <EntityPickerFieldWidget
          fieldName="invoiceId"
          field={c.invoiceId}
          listData={{ companyId }}
        />
        <EntityPickerFieldWidget
          fieldName="billId"
          field={c.billId}
          listData={{ companyId }}
        />
        <BooleanFieldWidget fieldName="unlink" field={c.unlink} />
      </AdminFormSection>
    </AdminForm>
  );
}
