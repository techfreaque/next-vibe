"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { pickerDay, ProjectsBackButton } from "../../../shared/widget-parts";
import { formatTaskLink } from "../../shared/links";
import { TaskFormFields } from "../../shared/task-form-fields";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function TaskUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const taskId = form?.watch("taskId") ?? "";
  const c = field.children;

  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { taskId },
        queryOptions: { enabled: taskId !== "" },
      },
    }),
    [taskId],
  );
  const saved = useEndpoint(getDefinition, getOptions, logger, user).read?.data;
  useFillFromSaved(form, saved, (fill, record) => {
    fill("title", record.title);
    fill("status", record.status);
    fill("priority", record.priority);
    fill("parentId", record.parentId);
    fill("assigneeEmployeeId", record.assigneeEmployeeId);
    fill("deadline", pickerDay(record.deadline));
    fill("plannedHours", record.plannedHours ?? undefined);
    fill("description", record.description ?? undefined);
    fill("assigneeLabel", record.assigneeLabel);
    fill("tags", record.tags);
    fill("links", record.links.map(formatTaskLink));
  });

  const openTask = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (taskId) {
      navigation.push(getDefinition.GET, { urlPathParams: { taskId } });
    }
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.task.title}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openTask}>
            {t("widget.openTask")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("taskUpdate.success.title")}
          message={t("taskUpdate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={saved ? saved.title : t("taskUpdate.title")}
      description={saved?.projectName ?? t("taskUpdate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
    >
      <TextFieldWidget
        fieldName="title"
        field={withValue(c.title, undefined, null)}
      />
      <TaskFormFields
        fields={c}
        projectId={saved?.projectId}
        companyId={saved?.companyId}
        saved={saved}
      />
    </AdminForm>
  );
}
