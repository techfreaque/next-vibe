"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ExpenseActionPage } from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportCancelWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("cancel.title")}
      consequence={t("cancel.widget.consequence")}
      tone="warning"
      allowed={(report) => report.canCancel}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "cancel.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("cancel.success.title")}
      doneMessage={t("cancel.success.description")}
    ></ExpenseActionPage>
  );
}
