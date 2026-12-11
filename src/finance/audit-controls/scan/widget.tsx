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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AuditControlsScanWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("scan.title")}
      description={t("scan.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "list.scanAction" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="success" title={t("scan.success")} />
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.newFindings")}
                value={String(data.newFindings)}
              />
              <DetailField
                label={t("fields.existingFindings")}
                value={String(data.existingFindings)}
              />
              <DetailField
                label={t("fields.scannedRules")}
                value={
                  data.scannedRules
                    .map((rule) => t(`rules.${rule}`))
                    .join(", ") || "-"
                }
              />
              <DetailField
                label={t("fields.skippedRules")}
                value={
                  data.skippedRules
                    .map((rule) => t(`rules.${rule}`))
                    .join(", ") || "-"
                }
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("list.periodLabel")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <NumberFieldWidget
          fieldName="approvalThreshold"
          field={withValue(c.approvalThreshold, undefined, null)}
        />
        <TextFieldWidget
          fieldName="periodFrom"
          field={withValue(c.periodFrom, undefined, null)}
        />
        <TextFieldWidget
          fieldName="periodTo"
          field={withValue(c.periodTo, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
