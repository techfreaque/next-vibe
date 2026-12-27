"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectTaskStatus } from "../../enum";
import { ProjectsBackButton } from "../../shared/widget-parts";
import type definition from "./definition";

export function TaskCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  if (data !== undefined) {
    const openTasks = (): void => {
      void import("../list/definition").then((def) =>
        navigation.push(def.default.GET, {
          data: { projectId: data.task.projectId },
        }),
      );
    };
    return (
      <AdminForm
        title={data.task.title}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openTasks}>
            {t("widget.openTasks")}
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
      <AdminFormSection title={t("widget.sectionTask")} columns={2}>
        <TextFieldWidget
          fieldName="title"
          field={withValue(c.title, undefined, null)}
        />
        <EntityPickerFieldWidget fieldName="projectId" field={c.projectId} />
        <EntityPickerFieldWidget
          fieldName="assigneeEmployeeId"
          field={withValue(c.assigneeEmployeeId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="parentId"
          field={withValue(c.parentId, undefined, null)}
        />
        <SelectFieldWidget
          fieldName="status"
          field={{
            ...c.status,
            options: c.status.options.filter(
              ({ value }) => value !== ProjectTaskStatus.WAITING_DEPLOY,
            ),
          }}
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
