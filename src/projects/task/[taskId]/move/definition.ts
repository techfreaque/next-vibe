/**
 * Task Move
 * POST: move a task to another kanban column (status) and position. Moving
 * it to DONE stamps completedAt; moving it out of DONE clears it.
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

import {
  ProjectTaskStatus,
  ProjectTaskStatusDB,
  ProjectTaskStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";
import { taskAgentField, taskSummaryResponse } from "../../shared/fields";

const TaskMoveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskMoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "task", "[taskId]", "move"],
  aliases: ["projects-task-move", "project-task-move", "task-move"],
  title: "taskMove.title" as const,
  titleShort: "taskMove.titleShort" as const,
  description: "taskMove.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "move" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project-task", scope: "company" },
  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TaskMoveWidgetLazy,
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
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.taskStatus.label" as const,
        description: "fields.moveStatus.description" as const,
        columns: 6,
        options: ProjectTaskStatusOptions,
        schema: z.enum(ProjectTaskStatusDB),
      }),
      sortOrder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.sortOrder.label" as const,
        description: "fields.sortOrder.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(0).max(100_000).optional(),
      }),
      agent: taskAgentField,

      task: taskSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskMove.success.title" as const,
    description: "taskMove.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { taskId: PROJECTS_EXAMPLE_IDS.task } },
    requests: { default: { status: ProjectTaskStatus.DONE } },
    responses: {
      default: {
        task: {
          id: PROJECTS_EXAMPLE_IDS.task,
          projectId: PROJECTS_EXAMPLE_IDS.project,
          title: "Design the start page",
          status: ProjectTaskStatus.DONE,
          completedAt: "2026-12-14T16:20:00.000Z",
        },
      },
    },
  },
});

export type TaskMoveRequestOutput = typeof POST.types.RequestOutput;
export type TaskMoveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
