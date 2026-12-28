"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ExpenseActionPage } from "../../../../../shared/widget-parts";
import type definition from "./definition";

export function ExpenseLineRemoveWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const reportId = form?.watch("reportId") ?? "";
  const lineId = form?.watch("lineId");

  return (
    <ExpenseActionPage
      reportId={reportId}
      title={t("lineRemove.title")}
      consequence={t("lineRemove.widget.consequence")}
      tone="warning"
      needsLine={!lineId}
      allowed={(report) => report.canEdit}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lineRemove.widget.submit" }}
        />
      }
      done={data?.report !== undefined}
      doneTitle={t("lineRemove.success.title")}
      doneMessage={t("lineRemove.success.description")}
    />
  );
}
