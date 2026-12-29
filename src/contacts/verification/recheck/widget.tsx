"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VerificationResultCards } from "../shared/result-cards";
import type definition from "./definition";

export function VerificationRecheckWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("recheck.title")}
      description={t("recheck.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "recheck.action" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner
              variant={data.warnings > 0 ? "warning" : "success"}
              title={t("recheck.success")}
            />
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.partnersChecked")}
                value={String(data.partnersChecked)}
              />
              <DetailField
                label={t("fields.partnersRemaining")}
                value={String(data.partnersRemaining)}
              />
              <DetailField
                label={t("fields.checked")}
                value={String(data.checked)}
              />
              <DetailField
                label={t("fields.warnings")}
                value={String(data.warnings)}
              />
            </DetailGrid>
            <VerificationResultCards results={data.results} showPartner />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("recheck.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <BooleanFieldWidget
          fieldName="vendorsOnly"
          field={withValue(c.vendorsOnly, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="olderThanDays"
          field={withValue(c.olderThanDays, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="limit"
          field={withValue(c.limit, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
