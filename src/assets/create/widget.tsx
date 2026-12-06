"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AssetActionForm } from "../action-form";
import type definitions from "./definition";

export function AssetCreateWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const companyId = useWidgetForm<typeof definitions.POST>().watch("companyId");
  return (
    <AssetActionForm
      title="create.title"
      description="create.description"
      companyId={companyId}
      savedId={data?.id}
    >
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={children.companyId}
      />
      <Div className="grid gap-4 @sm:grid-cols-2">
        <TextFieldWidget
          fieldName="inventoryNumber"
          field={children.inventoryNumber}
        />
        <TextFieldWidget fieldName="name" field={children.name} />
        <TextFieldWidget
          fieldName="acquisitionCost"
          field={children.acquisitionCost}
        />
        <TextFieldWidget fieldName="currency" field={children.currency} />
        <TextFieldWidget fieldName="acquiredOn" field={children.acquiredOn} />
        <TextFieldWidget fieldName="location" field={children.location} />
        <TextFieldWidget
          fieldName="responsiblePerson"
          field={children.responsiblePerson}
        />
      </Div>
      <SubmitButtonWidget<typeof definitions.POST>
        field={{ text: "create.title", className: "self-start" }}
      />
    </AssetActionForm>
  );
}
