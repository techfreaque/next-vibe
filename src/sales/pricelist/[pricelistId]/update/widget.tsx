"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PricelistFormPage } from "../../shared/form-page";
import type definition from "./definition";

export function PricelistUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  return (
    <PricelistFormPage
      title={t("update.title")}
      description={t("update.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.pricelist !== undefined}
      doneTitle={t("update.success.title")}
      doneMessage={t("update.success.description")}
    >
      <Div className="flex flex-col gap-4">
        <TextFieldWidget
          fieldName="name"
          field={withValue(field.children.name, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="isDefault"
          field={withValue(field.children.isDefault, undefined, null)}
        />
      </Div>
    </PricelistFormPage>
  );
}
