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

import { CrmFields, CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

export function CrmStageUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  return (
    <CrmFormPage
      title={data?.stage.name ?? t("stageUpdate.title")}
      description={t("stageUpdate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.stage !== undefined}
      doneTitle={t("stageUpdate.success.title")}
      doneMessage={t("stageUpdate.success.description")}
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
