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

export function PlanDeleteWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const navigation = useWidgetNavigation();

  return (
    <ProjectsActionPage
      title={t("plan.delete.title")}
      consequence={t("plan.delete.description")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.DELETE>
          field={{ text: "widget.delete" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("plan.delete.success.title")}
      doneMessage={t("plan.delete.success.description")}
      doneAction={
        navigation.canGoBack
          ? { label: t("widget.back"), onClick: () => navigation.pop() }
          : undefined
      }
    />
  );
}
