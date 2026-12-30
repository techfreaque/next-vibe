/**
 * Project Create
 * POST: open a project for a customer, billed by the hour, at a fixed price
 * or not at all. Optionally opens a matching PROJECT cost dimension.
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

import { ProjectBillingMode, ProjectStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import { projectViewMutationOptions } from "../../shared/refresh";
import {
  projectEditableFields,
  projectSummaryResponse,
} from "../shared/fields";

const ProjectCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "project", "create"],
  aliases: ["projects-project-create"],
  title: "projectCreate.title" as const,
  titleShort: "projectCreate.titleShort" as const,
  description: "projectCreate.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "folder-plus" as const,
  tags: ["tags.projects" as const, "tags.project" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project", scope: "company" },

  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: ProjectCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 6,
        schema: z
          .string({ error: "errors.nameRequired" })
          .trim()
          .min(1, { error: "errors.nameRequired" })
          .max(200),
      }),
      ...projectEditableFields,
      createDimension: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.createDimension.label" as const,
        description: "fields.createDimension.description" as const,
        columns: 6,
        schema: z.boolean().optional(),
      }),

      project: projectSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectCreate.success.title" as const,
    description: "projectCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        name: "Website relaunch",
        code: "WEB-26",
        partnerId: PROJECTS_EXAMPLE_IDS.partner,
        billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
        hourlyRate: 90,
        currency: "EUR",
        budgetHours: 120,
        startDate: "2026-12-01",
        createDimension: true,
      },
    },
    responses: {
      default: {
        project: {
          id: PROJECTS_EXAMPLE_IDS.project,
          companyId: PROJECTS_EXAMPLE_IDS.company,
          name: "Website relaunch",
          code: "WEB-26",
          status: ProjectStatus.ACTIVE,
          dimensionId: PROJECTS_EXAMPLE_IDS.dimension,
        },
      },
    },
  },
});

export type ProjectCreateRequestOutput = typeof POST.types.RequestOutput;
export type ProjectCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
