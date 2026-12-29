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
    projectId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.projectId.label" as const,
      schema: z.uuid(),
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
    billable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.billable.label" as const,
      schema: z.boolean(),
    }),
  },
});

export function entrySummary(row: {
  id: string;
  employeeId: string;
  projectId: string;
  entryDate: string;
  hours: string;
  billable: boolean;
}): {
  id: string;
  employeeId: string;
  projectId: string;
  entryDate: string;
  hours: number;
  billable: boolean;
} {
  return { ...row, hours: Number(row.hours) };
}
