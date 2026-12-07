/**
 * Shared task field declarations
 * Editable fields used by create and update and the saved summary returned
 * by create, update and move.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ProjectTaskStatusDB,
  ProjectTaskStatusOptions,
  TaskPriorityDB,
  TaskPriorityOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { projectsDateSchema } from "../shared/definition-shared";

export const taskEditableFields = {
  description: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.taskDescription.label" as const,
    description: "fields.taskDescription.description" as const,
    placeholder: "fields.taskDescription.placeholder" as const,
    columns: 12,
    schema: z.string().max(8000).optional(),
  }),
  parentId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.parentId.label" as const,
    description: "fields.parentId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("./list/definition")).default.GET,
    labelField: "title",
  }),
  assigneeEmployeeId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.assigneeEmployeeId.label" as const,
    description: "fields.assigneeEmployeeId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("@/hr/employee/list/definition")).default.GET,
    labelField: "name",
  }),
  priority: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.priority.label" as const,
    description: "fields.priority.description" as const,
    columns: 4,
    options: TaskPriorityOptions,
    schema: z.enum(TaskPriorityDB).optional(),
  }),
  deadline: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.deadline.label" as const,
    description: "fields.deadline.description" as const,
    columns: 4,
    schema: projectsDateSchema.optional(),
  }),
  plannedHours: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.plannedHours.label" as const,
    description: "fields.plannedHours.description" as const,
    placeholder: "fields.plannedHours.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(100_000).optional(),
  }),
};

export const taskStatusField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.taskStatus.label" as const,
  description: "fields.taskStatus.description" as const,
  columns: 4,
  options: ProjectTaskStatusOptions,
  schema: z.enum(ProjectTaskStatusDB).optional(),
});

/** Saved task returned by create, update and move. */
export const taskSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.task" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      schema: z.uuid(),
    }),
    projectId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.projectId.label" as const,
      schema: z.uuid(),
    }),
    title: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.title.label" as const,
      schema: z.string(),
    }),
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.taskStatus.label" as const,
      options: ProjectTaskStatusOptions,
      schema: z.enum(ProjectTaskStatusDB),
    }),
    completedAt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.completedAt" as const,
      schema: z.string().nullable(),
    }),
  },
});
