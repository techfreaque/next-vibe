"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFields, CrmFormPage } from "../../shared/form-page";
import type definition from "./definition";

export function CrmActivityCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const opportunityId = data?.activity.opportunityId;
  const openOpportunity = (): void => {
    if (!opportunityId) {
      return;
    }
    void import("../../opportunity/[opportunityId]/get/definition").then(
      (def) =>
        navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={t("activityCreate.title")}
      description={t("activityCreate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "activityCreate.title" }}
        />
      }
      done={data?.activity !== undefined}
      doneTitle={t("activityCreate.success.title")}
      doneMessage={t("activityCreate.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <EntityPickerFieldWidget
        fieldName="opportunityId"
        field={field.children.opportunityId}
      />
      <TextFieldWidget fieldName="summary" field={field.children.summary} />
      <CrmFields>
        <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        <DateFieldWidget fieldName="dueDate" field={field.children.dueDate} />
        <UuidFieldWidget
          fieldName="assignedUserId"
          field={field.children.assignedUserId}
        />
      </CrmFields>
      <TextareaFieldWidget fieldName="note" field={field.children.note} />
    </CrmFormPage>
  );
}
