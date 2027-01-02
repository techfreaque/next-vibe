/**
 * Change a planned job
 * PATCH: move it to another day, time or person, or change project, task and
 * note. Fields left out stay as they are.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import {
  PLAN_EXAMPLE_ASSIGNMENT,
  planAssignmentSchema,
  planClockSchema,
  planNoteField,
  planProjectSchema,
  planTaskField,
} from "../../shared/fields";

const PlanUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlanUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["projects", "plan", "[assignmentId]", "update"],
  aliases: ["week-plan-move"],
  title: "plan.update.title" as const,
  titleShort: "plan.update.title" as const,
  description: "plan.update.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "pencil" as const,
  tags: ["tags.projects" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "plan-assignment", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshWeekPlan } = await import("../../shared/refresh");
        await refreshWeekPlan(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PlanUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      assignmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "plan.fields.assignmentId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.date.label" as const,
        description: "plan.fields.date.description" as const,
        columns: 6,
        schema: projectsDateSchema.optional(),
      }),
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        description: "plan.fields.person" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      startTime: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TIME,
        label: "fields.startTime.label" as const,
        description: "plan.fields.startTime" as const,
        columns: 6,
        schema: planClockSchema.optional(),
      }),
      endTime: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TIME,
        label: "fields.endTime.label" as const,
        description: "plan.fields.endTime" as const,
        columns: 6,
        schema: planClockSchema.optional(),
      }),
      projectId: requestField(scopedTranslation, {
        ...planProjectSchema,
        schema: z.uuid().optional(),
      }),
      taskId: planTaskField,
      note: planNoteField,

      assignment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.assignments" as const,
        schema: planAssignmentSchema,
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "plan.update.success.title" as const,
    description: "plan.update.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { assignmentId: PROJECTS_EXAMPLE_IDS.entry } },
    requests: { default: { date: "2027-01-06" } },
    responses: {
      default: {
        assignment: { ...PLAN_EXAMPLE_ASSIGNMENT, date: "2027-01-06" },
      },
    },
  },
});

export type PlanUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type PlanUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
