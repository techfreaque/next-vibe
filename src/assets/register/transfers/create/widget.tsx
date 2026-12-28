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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AssetTransferCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("transfers.create.title")}
      description={t("transfers.create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "transfers.create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("transfers.create.success")}
            message={`${data.location} · ${data.responsiblePerson}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("transfers.create.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="assetId" field={c.assetId} />
        <TextFieldWidget fieldName="transferDate" field={c.transferDate} />
        <TextFieldWidget fieldName="toLocation" field={c.toLocation} />
        <EntityPickerFieldWidget
          fieldName="toDepartmentId"
          field={c.toDepartmentId}
        />
        <EntityPickerFieldWidget
          fieldName="toEmployeeId"
          field={c.toEmployeeId}
        />
        <TextFieldWidget fieldName="toResponsible" field={c.toResponsible} />
        <TextareaFieldWidget fieldName="reason" field={c.reason} />
      </AdminFormSection>
    </AdminForm>
  );
}
