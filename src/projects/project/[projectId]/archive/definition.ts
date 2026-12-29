/**
 * Project Close
 * POST: mark a project done or cancelled. Refused while billable hours are
 * still waiting to be invoiced.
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

import { ProjectStatus, ProjectStatusOptions } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";
import { projectSummaryResponse } from "../../shared/fields";

const ProjectArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectArchiveWidget })),
);

const CLOSED_STATUSES = [ProjectStatus.DONE, ProjectStatus.CANCELLED] as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "project", "[projectId]", "archive"],
  aliases: ["projects-project-archive"],
  title: "projectArchive.title" as const,
  titleShort: "projectArchive.titleShort" as const,
  description: "projectArchive.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "archive" as const,
  tags: ["tags.projects" as const, "tags.project" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project", scope: "company" },
  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: ProjectArchiveWidgetLazy,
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
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status.label" as const,
        description: "fields.closeStatus.description" as const,
        options: ProjectStatusOptions.filter((option) =>
          CLOSED_STATUSES.some((status) => status === option.value),
        ),
        schema: z.enum(CLOSED_STATUSES).default(ProjectStatus.DONE),
      }),

      project: projectSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectArchive.success.title" as const,
    description: "projectArchive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { projectId: PROJECTS_EXAMPLE_IDS.project } },
    requests: { default: { status: ProjectStatus.DONE } },
    responses: {
      default: {
        project: {
          id: PROJECTS_EXAMPLE_IDS.project,
          companyId: PROJECTS_EXAMPLE_IDS.company,
          name: "Website relaunch",
          code: "WEB-26",
          status: ProjectStatus.DONE,
          dimensionId: PROJECTS_EXAMPLE_IDS.dimension,
        },
      },
    },
  },
});

export type ProjectArchiveRequestOutput = typeof POST.types.RequestOutput;
export type ProjectArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
