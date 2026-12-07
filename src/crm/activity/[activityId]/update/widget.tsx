"use client";

import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFields, CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

export function CrmActivityUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  return (
    <CrmFormPage
      title={data?.activity.summary ?? t("activityUpdate.title")}
      description={t("activityUpdate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.activity !== undefined}
      doneTitle={t("activityUpdate.success.title")}
      doneMessage={t("activityUpdate.success.description")}
    >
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
