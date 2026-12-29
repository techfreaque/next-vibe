/**
 * Task Update
 * PATCH: change a task. Moving it to DONE stamps completedAt.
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

import { ProjectTaskStatus, TaskPriority } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";
import {
  taskAgentField,
  taskEditableFields,
  taskStatusField,
  taskSummaryResponse,
} from "../../shared/fields";

const TaskUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["projects", "task", "[taskId]", "update"],
  aliases: ["projects-task-update", "project-task-update"],
  title: "taskUpdate.title" as const,
  titleShort: "taskUpdate.titleShort" as const,
  description: "taskUpdate.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "pencil" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project-task", scope: "company" },

  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TaskUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      taskId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.taskId.label" as const,
        description: "fields.taskId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "title",
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(300).optional(),
      }),
      status: taskStatusField,
      ...taskEditableFields,
      agent: taskAgentField,
      expectedUpdatedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "response.updatedAt",
        description: "taskUpdate.expectedUpdatedAt",
        hidden: true,
        schema: z.iso.datetime().optional(),
      }),

      task: taskSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskUpdate.success.title" as const,
    description: "taskUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { taskId: PROJECTS_EXAMPLE_IDS.task } },
    requests: {
      default: { priority: TaskPriority.URGENT, deadline: "2026-12-15" },
    },
    responses: {
      default: {
        task: {
          id: PROJECTS_EXAMPLE_IDS.task,
          projectId: PROJECTS_EXAMPLE_IDS.project,
          title: "Design the start page",
          status: ProjectTaskStatus.IN_PROGRESS,
          completedAt: null,
        },
      },
    },
  },
});

export type TaskUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type TaskUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
