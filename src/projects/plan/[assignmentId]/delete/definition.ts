/**
 * Remove a planned job
 * DELETE: take one person off one job on one day.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";

const PlanDeleteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PlanDeleteWidget })),
);

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["projects", "plan", "[assignmentId]", "delete"],
  aliases: ["week-plan-remove"],
  title: "plan.delete.title" as const,
  titleShort: "plan.delete.title" as const,
  description: "plan.delete.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "trash" as const,
  tags: ["tags.projects" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "plan-assignment", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshWeekPlan } = await import("../../shared/refresh");
        await refreshWeekPlan(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PlanDeleteWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      assignmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "plan.fields.assignmentId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      deletedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.deletedId" as const,
        schema: z.uuid(),
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "plan.delete.success.title" as const,
    description: "plan.delete.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { assignmentId: PROJECTS_EXAMPLE_IDS.entry } },
    responses: { default: { deletedId: PROJECTS_EXAMPLE_IDS.entry } },
  },
});

export type PlanDeleteResponseOutput = typeof DELETE.types.ResponseOutput;

const definitions = { DELETE } as const;
export default definitions;
