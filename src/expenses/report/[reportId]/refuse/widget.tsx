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

import { ExpenseActionPage } from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportRefuseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("refuse.title")}
      consequence={t("refuse.widget.consequence")}
      tone="warning"
      allowed={(report) => report.canDecide}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "refuse.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("refuse.success.title")}
      doneMessage={t("refuse.success.description")}
    >
      {() => (
        <TextareaFieldWidget
          fieldName="reason"
          field={withValue(field.children.reason, undefined, null)}
        />
      )}
    </ExpenseActionPage>
  );
}
