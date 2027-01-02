/**
 * Plan a job
 * POST: put one or several people on a project (and task) for a day or from one
 * day until another. Over several days, each person's days off and public
 * holidays are left out and named. The answer names what speaks against the
 * rest; nothing is refused for that.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PlanClashDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import { projectsCompanyFilterField } from "../../shared/list-fields";
import {
  PLAN_EXAMPLE_ASSIGNMENT,
  planAssignmentSchema,
  planClockSchema,
  planEndField,
  planNoteField,
  planProjectSchema,
  planStartField,
  planTaskField,
} from "../shared/fields";

const PlanAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlanAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "plan", "add"],
  aliases: ["week-plan-add"],
  title: "plan.add.title" as const,
  titleShort: "plan.add.title" as const,
  description: "plan.add.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "plus" as const,
  tags: ["tags.projects" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "plan-assignment", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshWeekPlan } = await import("../shared/refresh");
        await refreshWeekPlan(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PlanAddWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      /** Which company's projects the form offers. */
      companyId: projectsCompanyFilterField,
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.fromDate.label" as const,
        description: "plan.fields.fromDate.description" as const,
        columns: 6,
        schema: projectsDateSchema,
      }),
      toDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.toDate.label" as const,
        description: "plan.fields.toDate.description" as const,
        columns: 6,
        schema: projectsDateSchema.nullable().optional(),
      }),
      startTime: { ...planStartField, schema: planClockSchema.optional() },
      endTime: { ...planEndField, schema: planClockSchema.optional() },
      projectId: requestField(scopedTranslation, {
        ...planProjectSchema,
        schema: z.uuid(),
      }),
      taskId: planTaskField,
      employeeIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "plan.fields.people.label" as const,
        description: "plan.fields.people.description" as const,
        columns: 12,
        schema: z.array(z.uuid()).min(1).max(50),
      }),
      note: planNoteField,

      added: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.assignments" as const,
        schema: z.array(planAssignmentSchema),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.skipped" as const,
        schema: z.array(
          z.object({
            employeeId: z.uuid(),
            employeeName: z.string(),
            date: z.iso.date(),
            reason: z.enum(PlanClashDB),
          }),
        ),
      }),
      alreadyPlanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.alreadyPlanned" as const,
        schema: z.number().int(),
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "plan.add.success.title" as const,
    description: "plan.add.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        date: "2027-01-05",
        startTime: "07:00",
        endTime: "15:30",
        projectId: PROJECTS_EXAMPLE_IDS.project,
        employeeIds: [PROJECTS_EXAMPLE_IDS.employee],
      },
    },
    responses: {
      default: {
        added: [PLAN_EXAMPLE_ASSIGNMENT],
        skipped: [],
        alreadyPlanned: 0,
      },
    },
  },
});

export type PlanAddRequestOutput = typeof POST.types.RequestOutput;
export type PlanAddResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
