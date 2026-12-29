"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { MultiSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/multiselect-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VerificationResultCards } from "../shared/result-cards";
import type definition from "./definition";

export function VerificationCheckWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("check.title")}
      description={t("check.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "check.action" }}
        />
      }
      result={
        data ? (
          <>
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.partnerName")}
                value={data.partnerName}
              />
              <DetailField
                label={t("fields.country")}
                value={data.country ?? "-"}
              />
            </DetailGrid>
            <VerificationResultCards
              results={data.results}
              showPartner={false}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("fields.partnerId")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="partnerId" field={c.partnerId} />
        <MultiSelectFieldWidget
          fieldName="checkKinds"
          field={withValue(c.checkKinds, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
