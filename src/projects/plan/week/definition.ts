/**
 * Weekly plan
 * GET: one week, who is where on which day from when to when, with leave,
 * holidays, trips and double bookings as clashes.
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

import { TeamDayState, TeamDayStateDB } from "@/hr/enum";

import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  projectFilterField,
  projectsCompanyFilterField,
  projectsScopeField,
} from "../../shared/list-fields";
import { PROJECTS_WEEK_PLAN_ALIAS } from "../constants";
import {
  PLAN_EXAMPLE_ASSIGNMENT,
  planAssignmentSchema,
} from "../shared/fields";

const WeekPlanWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WeekPlanWidget })),
);

const planPersonSchema = z.object({
  employeeId: z.uuid(),
  employeeName: z.string(),
  /** Whether the person is there that day; the kind of leave is not shown. */
  days: z.array(
    z.object({ date: z.iso.date(), state: z.enum(TeamDayStateDB) }),
  ),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "plan", "week"],
  aliases: [PROJECTS_WEEK_PLAN_ALIAS],
  title: "plan.week.title" as const,
  titleShort: "plan.week.title" as const,
  description: "plan.week.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "calendar" as const,
  tags: ["tags.projects" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "report", scope: "company" },

  fields: customWidgetObject({
    render: WeekPlanWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: projectsCompanyFilterField,
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.week.label" as const,
        description: "plan.fields.week.description" as const,
        includeInCacheKey: true,
        schema: projectsDateSchema.optional(),
      }),
      scope: { ...projectsScopeField, includeInCacheKey: true },
      projectId: projectFilterField,

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.selectedCompanyId" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      dayApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.fields.week.label" as const,
        schema: z.iso.date(),
      }),
      clashCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.clashCount" as const,
        schema: z.number().int(),
      }),
      people: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.people" as const,
        schema: z.array(planPersonSchema),
      }),
      assignments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.assignments" as const,
        schema: z.array(planAssignmentSchema),
      }),
    },
  }),

  options: {
    formOptions: { autoSubmit: true, debounceMs: 100, persistForm: false },
  },

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "plan.week.success.title" as const,
    description: "plan.week.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: PROJECTS_EXAMPLE_IDS.company, day: "2027-01-05" },
    },
    responses: {
      default: {
        selectedCompanyId: PROJECTS_EXAMPLE_IDS.company,
        canWrite: true,
        dayApplied: "2027-01-05",
        clashCount: 0,
        people: [
          {
            employeeId: PROJECTS_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            days: [{ date: "2027-01-05", state: TeamDayState.THERE }],
          },
        ],
        assignments: [PLAN_EXAMPLE_ASSIGNMENT],
      },
    },
  },
});

export type WeekPlanRequestOutput = typeof GET.types.RequestOutput;
export type WeekPlanResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
