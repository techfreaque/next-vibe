"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function TimesheetDeleteWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const navigation = useWidgetNavigation();

  return (
    <ProjectsActionPage
      title={t("timesheetDelete.title")}
      consequence={t("timesheetDelete.widget.consequence")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.DELETE>
          field={{ text: "widget.delete" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("timesheetDelete.success.title")}
      doneMessage={t("timesheetDelete.success.description")}
      doneAction={
        navigation.canGoBack
          ? { label: t("widget.back"), onClick: () => navigation.pop() }
          : undefined
      }
    />
  );
}
