"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrActionPage } from "../../../../shared/action-page";
import { useTimeOffResult } from "../../../../shared/widget-parts";
import type definition from "./definition";

export function TimeOffRequestCancelWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const requestId = useWidgetForm<typeof definition.POST>()?.watch("requestId");
  const saved = data?.request;
  const result = useTimeOffResult(saved ? undefined : requestId);
  const request = saved ?? result.current;

  return (
    <HrActionPage
      title={t("requestCancel.title")}
      description={
        request ? result.describe(request) : t("requestCancel.description")
      }
      consequence={t("requestCancel.widget.consequence")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.cancelRequest" }}
        />
      }
      done={saved !== undefined}
      doneTitle={t("requestCancel.success.title")}
      doneMessage={t("requestCancel.success.description")}
      doneAction={
        saved
          ? {
              label: t("requestList.titleShort"),
              onClick: () => result.open(saved),
            }
          : undefined
      }
    />
  );
}
