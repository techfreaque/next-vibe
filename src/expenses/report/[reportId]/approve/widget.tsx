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

export function ExpenseReportApproveWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("approve.title")}
      consequence={t("approve.widget.consequence")}
      tone="info"
      allowed={(report) => report.canDecide}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "approve.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("approve.success.title")}
      doneMessage={t("approve.success.description")}
    ></ExpenseActionPage>
  );
}
