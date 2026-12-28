"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PricelistFormPage } from "../shared/form-page";
import type definition from "./definition";

export function PricelistCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <PricelistFormPage
      title={t("create.title")}
      description={t("create.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.create" }}
        />
      }
      done={data?.pricelist !== undefined}
      doneTitle={t("create.success.title")}
      doneMessage={t("create.success.description")}
    >
      <Div className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <TextFieldWidget fieldName="name" field={field.children.name} />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(field.children.currency, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="isDefault"
          field={field.children.isDefault}
        />
      </Div>
    </PricelistFormPage>
  );
}
