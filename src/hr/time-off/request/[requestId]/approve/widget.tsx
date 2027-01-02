"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import { useTimeOffResult } from "../../../../shared/widget-parts";
import { TimeOffDecisionFacts } from "../../../shared/decision-facts";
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
  const navigation = useWidgetNavigation();
  const refuse = (): void => {
    void import("../refuse/definition").then(({ default: endpoint }) =>
      navigation.replace(endpoint.POST, { urlPathParams: { requestId } }),
    );
  };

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
      otherAnswer={{ label: t("widget.refuse"), onClick: refuse }}
      done={saved !== undefined}
      doneTitle={
        saved
          ? t("requestApprove.widget.approvedFor", { name: saved.employeeName })
          : t("requestApprove.success.title")
      }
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
      {result.current ? (
        <TimeOffDecisionFacts request={result.current} />
      ) : null}
      <TextareaFieldWidget
        fieldName="decisionNote"
        field={withValue(field.children.decisionNote, undefined, null)}
      />
    </HrActionPage>
  );
}
