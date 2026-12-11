"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { MarkdownTextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/markdown-textarea-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { pickerDay, ProjectsBackButton } from "../../../shared/widget-parts";
import { formatTaskLink } from "../../links";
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
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || !form || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("title", saved.title, opts);
    form.setValue("status", saved.status, opts);
    form.setValue("priority", saved.priority, opts);
    form.setValue("parentId", saved.parentId, opts);
    form.setValue("assigneeEmployeeId", saved.assigneeEmployeeId, opts);
    form.setValue("deadline", pickerDay(saved.deadline), opts);
    form.setValue("plannedHours", saved.plannedHours ?? undefined, opts);
    form.setValue("description", saved.description ?? undefined, opts);
    form.setValue("assigneeLabel", saved.assigneeLabel, opts);
    form.setValue("tags", saved.tags, opts);
    form.setValue("links", saved.links.map(formatTaskLink), opts);
  }, [saved, form]);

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
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionTask")} columns={2}>
        <TextFieldWidget
          fieldName="title"
          field={withValue(c.title, undefined, null)}
        />
        <SelectFieldWidget fieldName="status" field={c.status} />
        <EntityPickerFieldWidget
          fieldName="assigneeEmployeeId"
          field={withValue(c.assigneeEmployeeId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="parentId"
          field={withValue(c.parentId, undefined, null)}
        />
        <SelectFieldWidget fieldName="priority" field={c.priority} />
        <DateFieldWidget
          fieldName="deadline"
          field={withValue(c.deadline, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="plannedHours"
          field={withValue(c.plannedHours, undefined, null)}
        />
        <TextFieldWidget
          fieldName="assigneeLabel"
          field={withValue(c.assigneeLabel, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TagsFieldWidget fieldName="tags" field={c.tags} />
        </Div>
        <Div className="@lg:col-span-2">
          <MarkdownTextareaFieldWidget
            fieldName="description"
            field={withValue(c.description, undefined, null)}
          />
        </Div>
        <Div className="@lg:col-span-2">
          <TextArrayFieldWidget fieldName="links" field={c.links} />
        </Div>
      </AdminFormSection>
    </AdminForm>
  );
}
