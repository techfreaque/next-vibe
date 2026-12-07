"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { InventoryFormPage } from "../../_shared/inventory-form-page";
import type definition from "./definition";

export function ReorderRuleSetWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <InventoryFormPage
      title={t("reorderRuleSet.title")}
      subtitle={t("reorderRuleSet.description")}
      backLabel={t("widget.back")}
      result={
        data?.rule ? (
          <ResultBanner
            variant="success"
            title={t("reorderRuleSet.success.title")}
            message={t("reorderRuleSet.success.description")}
          />
        ) : undefined
      }
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <EntityPickerFieldWidget
        fieldName="warehouseId"
        field={field.children.warehouseId}
      />
      <EntityPickerFieldWidget
        fieldName="productId"
        field={field.children.productId}
      />
      <NumberFieldWidget
        fieldName="reorderPoint"
        presentation="quantity"
        field={field.children.reorderPoint}
      />
      <NumberFieldWidget
        fieldName="reorderQuantity"
        presentation="quantity"
        field={field.children.reorderQuantity}
      />
    </InventoryFormPage>
  );
}
