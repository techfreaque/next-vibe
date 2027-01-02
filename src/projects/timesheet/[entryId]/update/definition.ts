/**
 * Timesheet Entry Update
 * PATCH: correct logged hours. Billed hours are locked.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";
import {
  timesheetBillableField,
  timesheetBreakField,
  timesheetEndField,
  timesheetEntryResponse,
  timesheetRateField,
  timesheetStartField,
  timesheetTaskField,
} from "../../shared/fields";

const TimesheetUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimesheetUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["projects", "timesheet", "[entryId]", "update"],
  aliases: ["projects-timesheet-update"],
  title: "timesheetUpdate.title" as const,
  titleShort: "timesheetUpdate.titleShort" as const,
  description: "timesheetUpdate.description" as const,
  category: "projects",
  subCategory: "Projects: Timesheets",
  icon: "pencil" as const,
  tags: ["tags.projects" as const, "tags.timesheet" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "timesheet-entry", scope: "company" },

  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TimesheetUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      entryId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.entryId.label" as const,
        description: "fields.entryId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "description",
      }),
      taskId: timesheetTaskField,
      entryDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.entryDate.label" as const,
        description: "fields.entryDate.updateDescription" as const,
        columns: 3,
        schema: projectsDateSchema.optional(),
      }),
      hours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.hours.label" as const,
        description: "fields.hours.description" as const,
        placeholder: "fields.hours.placeholder" as const,
        columns: 3,
        // At least 0.01 h: less rounds to 0 at the stored precision.
        schema: z.coerce.number().min(0.01).max(24).optional(),
      }),
      startTime: timesheetStartField,
      endTime: timesheetEndField,
      breakMinutes: timesheetBreakField,
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.entryDescription.label" as const,
        description: "fields.entryDescription.description" as const,
        placeholder: "fields.entryDescription.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(1000).optional(),
      }),
      billable: timesheetBillableField,
      hourlyRate: timesheetRateField,

      entry: timesheetEntryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "timesheetUpdate.success.title" as const,
    description: "timesheetUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { entryId: PROJECTS_EXAMPLE_IDS.entry } },
    requests: { default: { endTime: "10:00" } },
    responses: {
      default: {
        entry: {
          id: PROJECTS_EXAMPLE_IDS.entry,
          employeeId: PROJECTS_EXAMPLE_IDS.employee,
          employeeName: "Jana Wolf",
          projectId: PROJECTS_EXAMPLE_IDS.project,
          projectName: "Website relaunch",
          entryDate: "2026-12-07",
          hours: 3,
          startTime: "07:00",
          endTime: "10:30",
          breakMinutes: 0,
          billable: true,
          workingTimeNotes: [],
        },
      },
    },
  },
});

export type TimesheetUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type TimesheetUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
