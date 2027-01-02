/** Fields and shapes the weekly plan's endpoints share. */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PlanClashDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { PROJECTS_EXAMPLE_IDS } from "../../shared/definition-shared";

/** "07:30" */
export const planClockSchema = z
  .string()
  .regex(/^([01]?\d|2[0-3]):[0-5]\d(:00)?$/);

export const planStartField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TIME,
  label: "fields.startTime.label" as const,
  description: "plan.fields.startTime" as const,
  columns: 6,
  schema: planClockSchema,
});

export const planEndField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TIME,
  label: "fields.endTime.label" as const,
  description: "plan.fields.endTime" as const,
  columns: 6,
  schema: planClockSchema,
});

export const planProjectSchema = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.projectId.label" as const,
  description: "plan.fields.project" as const,
  columns: 6,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../../project/list/definition")).default.GET,
  labelField: "name",
} as const;

export const planTaskField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.taskId.label" as const,
  description: "plan.fields.task" as const,
  columns: 6,
  schema: z.uuid().nullable().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../../task/list/definition")).default.GET,
  labelField: "title",
});

export const planNoteField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "plan.fields.note.label" as const,
  description: "plan.fields.note.description" as const,
  columns: 12,
  schema: z.string().trim().max(500).nullable().optional(),
});

export const planAssignmentSchema = z.object({
  id: z.uuid(),
  employeeId: z.uuid(),
  employeeName: z.string(),
  date: z.iso.date(),
  startTime: z.string(),
  endTime: z.string(),
  projectId: z.uuid(),
  projectName: z.string(),
  taskId: z.uuid().nullable(),
  taskTitle: z.string().nullable(),
  note: z.string().nullable(),
  /** Empty: nothing speaks against this job. */
  clashes: z.array(z.enum(PlanClashDB)),
});
export type PlanAssignment = z.infer<typeof planAssignmentSchema>;

export const PLAN_EXAMPLE_ASSIGNMENT: PlanAssignment = {
  id: PROJECTS_EXAMPLE_IDS.entry,
  employeeId: PROJECTS_EXAMPLE_IDS.employee,
  employeeName: "Anna Weber",
  date: "2027-01-05",
  startTime: "07:00",
  endTime: "15:30",
  projectId: PROJECTS_EXAMPLE_IDS.project,
  projectName: "Bathroom, Gartenstr. 4",
  taskId: null,
  taskTitle: null,
  note: null,
  clashes: [],
};
