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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AuditControlsResolveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("resolve.title")}
      description={t("resolve.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "list.reviewAction" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={t("resolve.success")}
              message={data.finding.summary}
            />
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.previousStatus")}
                value={t(`status.${data.previousStatus}`)}
              />
              <DetailField
                label={t("fields.status")}
                value={t(`status.${data.finding.status}`)}
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("fields.finding")} columns={1}>
        <SelectFieldWidget
          fieldName="status"
          field={withValue(c.status, undefined, null)}
        />
        <TextareaFieldWidget
          fieldName="resolutionNote"
          field={withValue(c.resolutionNote, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
