"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFields, CrmFormPage } from "../../shared/form-page";
import type definition from "./definition";

export function CrmStageCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  return (
    <CrmFormPage
      title={t("stageCreate.title")}
      description={t("stageCreate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.create" }}
        />
      }
      done={data?.stage !== undefined}
      doneTitle={t("stageCreate.success.title")}
      doneMessage={t("stageCreate.success.description")}
    >
      <CrmFields>
        <TextFieldWidget fieldName="name" field={field.children.name} />
        <NumberFieldWidget
          fieldName="probability"
          field={field.children.probability}
        />
        <BooleanFieldWidget
          fieldName="isWonStage"
          field={field.children.isWonStage}
        />
        <BooleanFieldWidget
          fieldName="isFolded"
          field={field.children.isFolded}
        />
      </CrmFields>
    </CrmFormPage>
  );
}
