"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PricelistFormPage } from "../../../shared/form-page";
import type definition from "./definition";

export function PricelistItemAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <PricelistFormPage
      title={t("itemAdd.title")}
      description={t("itemAdd.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "itemAdd.title" }}
        />
      }
      done={data?.item !== undefined}
      doneTitle={t("itemAdd.success.title")}
      doneMessage={t("itemAdd.success.description")}
    >
      <Div className="flex flex-col gap-4">
        <EntityPickerFieldWidget
          fieldName="productId"
          field={field.children.productId}
        />
        <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-3">
          <NumberFieldWidget
            fieldName="minQuantity"
            field={field.children.minQuantity}
          />
          <NumberFieldWidget
            fieldName="fixedPrice"
            field={withValue(field.children.fixedPrice, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="discountPercent"
            field={withValue(field.children.discountPercent, undefined, null)}
          />
        </Div>
        <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-3">
          <DateFieldWidget
            fieldName="validFrom"
            utcCalendarDay
            field={withValue(field.children.validFrom, undefined, null)}
          />
          <DateFieldWidget
            fieldName="validTo"
            utcCalendarDay
            field={withValue(field.children.validTo, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="sortOrder"
            field={field.children.sortOrder}
          />
        </Div>
      </Div>
    </PricelistFormPage>
  );
}
