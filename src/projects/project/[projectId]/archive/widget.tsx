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

export function ProjectArchiveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const projectId =
    useWidgetForm<typeof definition.POST>()?.watch("projectId") ?? "";

  return (
    <ProjectsActionPage
      title={t("projectArchive.title")}
      description={data?.project.name}
      consequence={t("projectArchive.widget.consequence")}
      tone="warning"
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.closeProject" }}
        />
      }
      done={data !== undefined}
      doneTitle={t("projectArchive.success.title")}
      doneMessage={t("projectArchive.success.description")}
      doneAction={{
        label: t("widget.openProject"),
        onClick: () => {
          void import("../get/definition").then((def) =>
            navigation.push(def.default.GET, {
              urlPathParams: { projectId },
            }),
          );
        },
      }}
    >
      <SelectFieldWidget fieldName="status" field={field.children.status} />
    </ProjectsActionPage>
  );
}
