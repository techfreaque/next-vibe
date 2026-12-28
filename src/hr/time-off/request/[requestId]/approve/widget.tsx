"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import { useTimeOffResult } from "../../../../shared/widget-parts";
import type definition from "./definition";

export function TimeOffRequestApproveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const requestId = useWidgetForm<typeof definition.POST>()?.watch("requestId");
  const saved = data?.request;
  const result = useTimeOffResult(saved ? undefined : requestId);
  const request = saved ?? result.current;

  return (
    <HrActionPage
      title={t("requestApprove.title")}
      description={
        request ? result.describe(request) : t("requestApprove.description")
      }
      consequence={t("requestApprove.widget.consequence")}
      tone="info"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.approve" }}
        />
      }
      done={saved !== undefined}
      doneTitle={t("requestApprove.success.title")}
      doneMessage={t("requestApprove.success.description")}
      doneAction={
        saved
          ? {
              label: t("requestList.titleShort"),
              onClick: () => result.open(saved),
            }
          : undefined
      }
    >
      <TextareaFieldWidget
        fieldName="decisionNote"
        field={withValue(field.children.decisionNote, undefined, null)}
      />
    </HrActionPage>
  );
}
