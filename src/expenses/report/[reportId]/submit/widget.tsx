"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  ExpenseActionPage,
  SubmittedExpenseHandoff,
} from "../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseReportSubmitWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const reportId =
    useWidgetForm<typeof definition.POST>()?.watch("reportId") ?? "";

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("submit.title")}
      consequence={t("submit.widget.consequence")}
      tone="info"
      allowed={(report) => report.canSubmit}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "submit.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("submit.success.title")}
      doneMessage={t("submit.success.description")}
      afterDone={
        data?.report && <SubmittedExpenseHandoff reportId={data.report.id} />
      }
    ></ExpenseActionPage>
  );
}
