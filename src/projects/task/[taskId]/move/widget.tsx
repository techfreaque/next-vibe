"use client";

import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function TaskMoveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const taskId = useWidgetForm<typeof definition.POST>()?.watch("taskId") ?? "";

  return (
    <ProjectsActionPage
      title={t("taskMove.title")}
      description={data?.task.title}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.move" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("taskMove.success.title")}
      doneMessage={
        data ? t("widget.movedTo", { status: t(data.task.status) }) : ""
      }
      doneAction={{
        label: t("widget.openTask"),
        onClick: () => {
          void import("../get/definition").then((def) =>
            navigation.push(def.default.GET, { urlPathParams: { taskId } }),
          );
        },
      }}
    >
      <SelectFieldWidget fieldName="status" field={field.children.status} />
    </ProjectsActionPage>
  );
}
