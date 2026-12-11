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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function RfqInviteWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const companyId = useWidgetForm<typeof definition.POST>()?.watch("companyId");
  return (
    <AdminForm
      title={t("rfqs.invite.title")}
      description={t("rfqs.invite.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "rfqs.invite.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("rfqs.invite.success")}: ${data.vendorName}`}
            message={`${t("fields.invited")}: ${data.invited}`}
          />
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("rfqs.invite.titleShort")}>
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={field.children.vendorId}
          listData={{ companyId }}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
