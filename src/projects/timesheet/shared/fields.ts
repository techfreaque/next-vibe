/**
 * Shared timesheet field declarations and the saved entry returned by
 * create and update.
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

import { clockTime } from "@/hr/shared/working-time";

import { scopedTranslation } from "../../i18n";

export const timesheetTaskField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.taskId.label" as const,
  description: "fields.entryTask.description" as const,
  columns: 6,
  schema: z.uuid().nullable().optional(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../../task/list/definition")).default.GET,
  labelField: "title",
});

export const timesheetEntryDescriptionField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.entryDescription.label" as const,
  description: "fields.entryDescription.description" as const,
  placeholder: "fields.entryDescription.placeholder" as const,
  columns: 12,
  schema: z.string().trim().min(1).max(1000),
});

/** "07:30"; empty or null takes the recorded time away again. */
const clockSchema = z
  .string()
  .regex(/^(([01]?\d|2[0-3]):[0-5]\d(:00)?)?$/)
  .nullable()
  .optional();

export const timesheetStartField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TIME,
  label: "fields.startTime.label" as const,
  description: "fields.startTime.description" as const,
  columns: 4,
  schema: clockSchema,
});

export const timesheetEndField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TIME,
  label: "fields.endTime.label" as const,
  description: "fields.endTime.description" as const,
  columns: 4,
  schema: clockSchema,
});

export const timesheetBreakField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.breakMinutes.label" as const,
  description: "fields.breakMinutes.description" as const,
  columns: 4,
  schema: z.coerce.number().int().min(0).max(720).optional(),
});

export const timesheetBillableField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.billable.label" as const,
  description: "fields.billable.description" as const,
  columns: 4,
  schema: z.boolean().optional(),
});

export const timesheetRateField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.entryRate.label" as const,
  description: "fields.entryRate.description" as const,
  placeholder: "fields.entryRate.placeholder" as const,
  columns: 4,
  schema: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
});

/** Saved entry returned by create and update. */
export const timesheetEntryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.entry" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      schema: z.uuid(),
    }),
    employeeId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.employeeId.label" as const,
      schema: z.uuid(),
    }),
    employeeName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.employeeId.label" as const,
      schema: z.string(),
    }),
    projectId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.projectId.label" as const,
      schema: z.uuid(),
    }),
    projectName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.projectId.label" as const,
      schema: z.string(),
    }),
    entryDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.entryDate.label" as const,
      schema: z.string(),
    }),
    hours: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.hours.label" as const,
      schema: z.number(),
    }),
    startTime: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.startTime.label" as const,
      schema: z.string().nullable(),
    }),
    endTime: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.endTime.label" as const,
      schema: z.string().nullable(),
    }),
    breakMinutes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.breakMinutes.label" as const,
      schema: z.number(),
    }),
    billable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.billable.label" as const,
      schema: z.boolean(),
    }),
    workingTimeNotes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.workingTimeNotes" as const,
      schema: z.array(z.string()),
    }),
  },
});

export function entrySummary(row: {
  id: string;
  employeeId: string;
  employeeName: string;
  projectId: string;
  projectName: string;
  entryDate: string;
  hours: string;
  startTime: string | null;
  endTime: string | null;
  breakMinutes: number;
  billable: boolean;
}): {
  id: string;
  employeeId: string;
  employeeName: string;
  projectId: string;
  projectName: string;
  entryDate: string;
  hours: number;
  startTime: string | null;
  endTime: string | null;
  breakMinutes: number;
  billable: boolean;
} {
  return {
    ...row,
    hours: Number(row.hours),
    startTime: clockTime(row.startTime),
    endTime: clockTime(row.endTime),
  };
}
