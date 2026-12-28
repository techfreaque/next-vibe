"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorPriceFields, VendorPriceFormPage } from "../../form-page";
import type definition from "./definition";

export function VendorPriceUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  return (
    <VendorPriceFormPage
      title={t("update.title")}
      description={t("update.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.vendorPrice !== undefined}
      doneTitle={t("update.success.title")}
      doneMessage={t("update.success.description")}
    >
      <VendorPriceFields>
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
        <TextFieldWidget
          fieldName="vendorProductCode"
          field={field.children.vendorProductCode}
        />
        <TextFieldWidget
          fieldName="vendorProductName"
          field={field.children.vendorProductName}
        />
        <DateFieldWidget
          utcCalendarDay
          fieldName="validFrom"
          field={field.children.validFrom}
        />
        <DateFieldWidget
          utcCalendarDay
          fieldName="validTo"
          field={field.children.validTo}
        />
        <BooleanFieldWidget
          fieldName="isPreferred"
          field={field.children.isPreferred}
        />
      </VendorPriceFields>
    </VendorPriceFormPage>
  );
}
