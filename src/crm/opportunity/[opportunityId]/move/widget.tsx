"use client";

import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFields, CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

export function CrmOpportunityMoveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const opportunityId =
    useWidgetForm<typeof definition.POST>()?.watch("opportunityId") ?? "";
  const openOpportunity = (): void => {
    void import("../get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={data?.opportunity.title ?? t("opportunityMove.title")}
      description={t("opportunityMove.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "opportunityMove.title" }}
        />
      }
      done={data?.opportunity !== undefined}
      doneTitle={t("opportunityMove.success.title")}
      doneMessage={t("opportunityMove.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <CrmFields>
        <EntityPickerFieldWidget
          fieldName="stageId"
          field={field.children.stageId}
        />
        <NumberFieldWidget
          fieldName="probability"
          field={field.children.probability}
        />
      </CrmFields>
    </CrmFormPage>
  );
}
