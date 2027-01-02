/**
 * Copy or move a week
 * POST: take the planned jobs of one week into another, weekday by weekday.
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

import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsDateSchema,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  employeeFilterField,
  projectsCompanyFilterField,
} from "../../shared/list-fields";

const PlanCopyWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlanCopyWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "plan", "copy-week"],
  aliases: ["week-plan-copy"],
  title: "plan.copy.title" as const,
  titleShort: "plan.copy.title" as const,
  description: "plan.copy.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "copy" as const,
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
    render: PlanCopyWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: projectsCompanyFilterField,
      fromWeek: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.fromWeek.label" as const,
        description: "plan.fields.fromWeek.description" as const,
        columns: 6,
        schema: projectsDateSchema,
      }),
      toWeek: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "plan.fields.toWeek.label" as const,
        description: "plan.fields.toWeek.description" as const,
        columns: 6,
        schema: projectsDateSchema,
      }),
      employeeId: employeeFilterField,
      move: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "plan.fields.move.label" as const,
        description: "plan.fields.move.description" as const,
        columns: 12,
        schema: z.boolean().default(false),
      }),

      toMonday: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.fields.toWeek.label" as const,
        schema: z.iso.date(),
      }),
      copied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.copied" as const,
        schema: z.number().int(),
      }),
      alreadyPlanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.alreadyPlanned" as const,
        schema: z.number().int(),
      }),
      clashCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "plan.response.clashCount" as const,
        schema: z.number().int(),
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "plan.copy.success.title" as const,
    description: "plan.copy.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        fromWeek: "2027-01-04",
        toWeek: "2027-01-11",
        move: false,
      },
    },
    responses: {
      default: {
        toMonday: "2027-01-11",
        copied: 12,
        alreadyPlanned: 0,
        clashCount: 1,
      },
    },
  },
});

export type PlanCopyRequestOutput = typeof POST.types.RequestOutput;
export type PlanCopyResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
