/**
 * Project Update
 * PATCH: change a project. Undefined keeps a value, an empty text clears it.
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

import { ProjectStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import {
  projectEditableFields,
  projectStatusField,
  projectSummaryResponse,
} from "../../fields";

const ProjectUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["projects", "project", "[projectId]", "update"],
  aliases: ["projects-project-update"],
  title: "projectUpdate.title" as const,
  titleShort: "projectUpdate.titleShort" as const,
  description: "projectUpdate.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "pencil" as const,
  tags: ["tags.projects" as const, "tags.project" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshProjectViews } = await import("../../../shared/refresh");
        await refreshProjectViews(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: ProjectUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      projectId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(200).optional(),
      }),
      status: projectStatusField,
      ...projectEditableFields,

      project: projectSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectUpdate.success.title" as const,
    description: "projectUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { projectId: PROJECTS_EXAMPLE_IDS.project } },
    requests: { default: { hourlyRate: 95, status: ProjectStatus.ON_HOLD } },
    responses: {
      default: {
        project: {
          id: PROJECTS_EXAMPLE_IDS.project,
          companyId: PROJECTS_EXAMPLE_IDS.company,
          name: "Website relaunch",
          code: "WEB-26",
          status: ProjectStatus.ON_HOLD,
          dimensionId: PROJECTS_EXAMPLE_IDS.dimension,
        },
      },
    },
  },
});

export type ProjectUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type ProjectUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
