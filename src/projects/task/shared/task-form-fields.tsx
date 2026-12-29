"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { MarkdownTextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/markdown-textarea-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX } from "react";

import { ProjectTaskStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { TaskGetResponseOutput } from "../[taskId]/get/definition";
import type updateDefinition from "../[taskId]/update/definition";
import type createDefinition from "../create/definition";
import type { taskEditableFields } from "./fields";

type TaskFormChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  keyof typeof taskEditableFields | "status"
>;

/** The one task form: a new task and an edit show the same fields. */
export function TaskFormFields({
  fields,
  projectId,
  companyId,
  saved,
  compact = false,
}: {
  fields: TaskFormChildren;
  projectId: string | undefined;
  companyId?: string;
  saved?: TaskGetResponseOutput;
  compact?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof updateDefinition.PATCH>();
  const parentId = form.watch("parentId");
  const { errors } = form.formState;

  const basics = (
    <>
      <SelectFieldWidget
        fieldName="status"
        field={{
          ...fields.status,
          // Set by the release, never picked for a new task.
          options: saved
            ? fields.status.options
            : fields.status.options.filter(
                ({ value }) => value !== ProjectTaskStatus.WAITING_DEPLOY,
              ),
        }}
      />
      <SelectFieldWidget fieldName="priority" field={fields.priority} />
      <EntityPickerFieldWidget
        fieldName="assigneeEmployeeId"
        field={withValue(fields.assigneeEmployeeId, undefined, null)}
        selectedLabel={saved?.assigneeName ?? undefined}
        listData={companyId ? { companyId } : undefined}
      />
      <Div className="@lg:col-span-2">
        <MarkdownTextareaFieldWidget
          fieldName="description"
          field={withValue(fields.description, undefined, null)}
        />
      </Div>
      <Div className="@lg:col-span-2">
        <TagsFieldWidget fieldName="tags" field={fields.tags} />
      </Div>
    </>
  );
  return (
    <>
      {!compact && (
        <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
          {basics}
          <DateFieldWidget
            fieldName="deadline"
            field={withValue(fields.deadline, undefined, null)}
          />
        </Div>
      )}
      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={Boolean(
          parentId ||
          saved?.assigneeLabel ||
          (saved && (saved.plannedHours !== null || saved.links.length > 0)) ||
          (compact &&
            (errors.status ||
              errors.priority ||
              errors.assigneeEmployeeId ||
              errors.description ||
              errors.tags)) ||
          errors.links ||
          errors.plannedHours ||
          errors.assigneeLabel,
        )}
      >
        {compact && basics}
        <EntityPickerFieldWidget
          fieldName="parentId"
          field={withValue(fields.parentId, undefined, null)}
          selectedLabel={saved?.parentTitle ?? undefined}
          listData={projectId ? { projectId } : undefined}
        />
        <NumberFieldWidget
          fieldName="plannedHours"
          presentation="quantity"
          field={withValue(fields.plannedHours, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="assigneeLabel"
            field={withValue(fields.assigneeLabel, undefined, null)}
          />
        </Div>
        <Div className="@lg:col-span-2">
          <TextArrayFieldWidget fieldName="links" field={fields.links} />
        </Div>
      </AdminFormMore>
    </>
  );
}
