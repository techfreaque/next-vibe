"use client";

import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { MarkdownTextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/markdown-textarea-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsActionPage } from "../../../shared/action-page";
import type definition from "./definition";

export function TaskCommentWidget({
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
      title={t("taskComment.title")}
      description={data?.task.title}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.postComment" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("taskComment.success.title")}
      doneMessage={t("taskComment.success.description")}
      doneAction={{
        label: t("widget.openTask"),
        onClick: () => {
          void import("../get/definition").then((def) =>
            navigation.push(def.default.GET, { urlPathParams: { taskId } }),
          );
        },
      }}
    >
      <MarkdownTextareaFieldWidget
        fieldName="body"
        field={field.children.body}
      />
      <SelectFieldWidget fieldName="status" field={field.children.status} />
    </ProjectsActionPage>
  );
}
