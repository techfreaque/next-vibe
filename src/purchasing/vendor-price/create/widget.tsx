"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorPriceFields, VendorPriceFormPage } from "../form-page";
import type definition from "./definition";

export function VendorPriceCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <VendorPriceFormPage
      title={t("create.title")}
      description={t("create.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.create" }}
        />
      }
      done={data?.vendorPrice !== undefined}
      doneTitle={t("create.success.title")}
      doneMessage={t("create.success.description")}
    >
      <VendorPriceFields>
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={field.children.vendorId}
        />
        <EntityPickerFieldWidget
          fieldName="productId"
          field={field.children.productId}
        />
        <TextFieldWidget
          fieldName="vendorProductCode"
          field={field.children.vendorProductCode}
        />
        <TextFieldWidget
          fieldName="vendorProductName"
          field={field.children.vendorProductName}
        />
        <NumberFieldWidget
          fieldName="price"
          presentation="money"
          field={field.children.price}
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={field.children.currency}
        />
        <NumberFieldWidget
          fieldName="minQuantity"
          presentation="quantity"
          field={field.children.minQuantity}
        />
        <NumberFieldWidget
          fieldName="leadTimeDays"
          field={field.children.leadTimeDays}
        />
        <DateFieldWidget
          fieldName="validFrom"
          field={field.children.validFrom}
        />
        <DateFieldWidget fieldName="validTo" field={field.children.validTo} />
        <BooleanFieldWidget
          fieldName="isPreferred"
          field={field.children.isPreferred}
        />
      </VendorPriceFields>
    </VendorPriceFormPage>
  );
}
