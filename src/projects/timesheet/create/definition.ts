/**
 * Timesheet Entry Create
 * POST: log hours on a project (and task). Members log their own hours,
 * OWNER and ADMIN log for anyone. At most 24 hours per employee and day.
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
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import { projectViewMutationOptions } from "../../shared/refresh";
import {
  timesheetBillableField,
  timesheetBreakField,
  timesheetEndField,
  timesheetEntryDescriptionField,
  timesheetEntryResponse,
  timesheetRateField,
  timesheetStartField,
  timesheetTaskField,
} from "../shared/fields";

const TimesheetCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimesheetCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "timesheet", "create"],
  aliases: ["projects-timesheet-create", "log-time"],
  title: "timesheetCreate.title" as const,
  titleShort: "timesheetCreate.titleShort" as const,
  description: "timesheetCreate.description" as const,
  category: "projects",
  subCategory: "Projects: Timesheets",
  icon: "clock" as const,
  tags: ["tags.projects" as const, "tags.timesheet" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "timesheet-entry", scope: "company" },

  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TimesheetCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      projectId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.projectId.label" as const,
        description: "fields.entryProject.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../project/list/definition")).default.GET,
        labelField: "name",
      }),
      taskId: timesheetTaskField,
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        description: "fields.entryEmployee.description" as const,
        emptyLabel: "fields.entryEmployee.empty" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      entryDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.entryDate.label" as const,
        description: "fields.entryDate.description" as const,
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
      description: timesheetEntryDescriptionField,
      billable: timesheetBillableField,
      hourlyRate: timesheetRateField,

      entry: timesheetEntryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "timesheetCreate.success.title" as const,
    description: "timesheetCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        projectId: PROJECTS_EXAMPLE_IDS.project,
        taskId: PROJECTS_EXAMPLE_IDS.task,
        entryDate: "2026-12-07",
        startTime: "07:00",
        endTime: "10:30",
        breakMinutes: 30,
        description: "Wireframes for the start page",
      },
    },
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

export type TimesheetCreateRequestOutput = typeof POST.types.RequestOutput;
export type TimesheetCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
