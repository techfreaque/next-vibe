"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useProductName } from "@/inventory/_shared/record-names";

import { VendorPriceFields, VendorPriceFormPage } from "../form-page";
import type definition from "./definition";

export function VendorPriceCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const productName = useProductName(form?.watch("productId"));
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
          showPrefilled
          selectedLabel={productName}
          fieldName="productId"
          field={field.children.productId}
        />
        <EntityPickerFieldWidget
          fieldName="vendorId"
          field={field.children.vendorId}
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
          fieldName="leadTimeDays"
          field={field.children.leadTimeDays}
        />
        <BooleanFieldWidget
          fieldName="isPreferred"
          field={field.children.isPreferred}
        />
      </VendorPriceFields>
      <AdminFormMore title={t("widget.more")}>
        <TextFieldWidget
          fieldName="vendorProductCode"
          field={field.children.vendorProductCode}
        />
        <TextFieldWidget
          fieldName="vendorProductName"
          field={field.children.vendorProductName}
        />
        <NumberFieldWidget
          fieldName="minQuantity"
          presentation="quantity"
          field={field.children.minQuantity}
        />
        <DateFieldWidget
          fieldName="validFrom"
          field={field.children.validFrom}
        />
        <DateFieldWidget fieldName="validTo" field={field.children.validTo} />
      </AdminFormMore>
    </VendorPriceFormPage>
  );
}
