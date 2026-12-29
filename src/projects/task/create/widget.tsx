"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { ProjectTaskStatus, TaskPriority } from "../../enum";
import { ProjectsBackButton } from "../../shared/widget-parts";
import { TaskFormFields } from "../shared/task-form-fields";
import type definition from "./definition";

export function TaskCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const projectId = form.watch("projectId");
  const c = field.children;

  // Show the choices an untouched task is saved with.
  useEffect(() => {
    if (form.getValues("status") === undefined) {
      form.setValue("status", ProjectTaskStatus.TODO, { shouldDirty: false });
    }
    if (form.getValues("priority") === undefined) {
      form.setValue("priority", TaskPriority.NORMAL, { shouldDirty: false });
    }
  }, [form]);

  const openTask = (taskId: string): void => {
    void import("../[taskId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { taskId } }),
    );
  };

  if (data !== undefined) {
    const openTasks = (): void => {
      void import("../list/definition").then((def) =>
        navigation.replace(def.default.GET, {
          data: { projectId: data.task.projectId },
        }),
      );
    };
    return (
      <AdminForm
        title={data.task.title}
        overrideTitle
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openTasks}>
            {t("widget.openTasks")}
          </Button>
        }
        secondaryActions={
          <Button
            type="button"
            variant="outline"
            onClick={() => openTask(data.task.id)}
          >
            {t("widget.openTask")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("taskCreate.success.title")}
          message={t("taskCreate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("taskCreate.title")}
      description={t("taskCreate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
    >
      <TextFieldWidget
        fieldName="title"
        field={withValue(c.title, undefined, null)}
      />
      <EntityPickerFieldWidget fieldName="projectId" field={c.projectId} />
      <DateFieldWidget
        fieldName="deadline"
        field={withValue(c.deadline, undefined, null)}
      />
      <TaskFormFields fields={c} projectId={projectId} compact />
    </AdminForm>
  );
}
