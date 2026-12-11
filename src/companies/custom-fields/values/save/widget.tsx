"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  withValue,
  withValueNonStrict,
} from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { LazyWidgetRenderer } from "next-vibe/unified-ui/renderers/web/LazyWidgetRenderer";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

/**
 * Saving values by hand (CLI, AI, the tool page). Record pages use the
 * custom fields panel instead.
 */
export function CustomFieldSaveWidget({
  field,
}: {
  field: (typeof definition.PUT)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PUT>();
  const t = useWidgetTranslation<typeof definition.PUT>();
  const c = field.children;

  return (
    <AdminForm
      title={t("save.title")}
      description={t("save.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PUT>
          field={{ text: "save.action" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="success" title={t("save.success")} />
            <DetailGrid columns={2}>
              {Object.entries(data.saved).map(([key, value]) => (
                <DetailField key={key} label={key} value={String(value)} />
              ))}
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("save.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget
          fieldName="entity"
          field={withValue(c.entity, undefined, null)}
        />
        <UuidFieldWidget
          fieldName="recordId"
          field={withValue(c.recordId, undefined, null)}
        />
        <LazyWidgetRenderer
          fieldName="values"
          field={withValueNonStrict(c.values, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}
