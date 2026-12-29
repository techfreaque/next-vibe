/**
 * Task Comment
 * POST: add a comment to a task's activity log, optionally moving it to
 * another status in the same step ("done, deployed in abc123").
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

import { ProjectTaskStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";
import {
  taskAgentField,
  taskStatusField,
  taskSummaryResponse,
} from "../../shared/fields";

const TaskCommentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskCommentWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "task", "[taskId]", "comment"],
  aliases: ["projects-task-comment", "project-task-comment"],
  title: "taskComment.title" as const,
  titleShort: "taskComment.titleShort" as const,
  description: "taskComment.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "message-square" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project-task", scope: "company" },
  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TaskCommentWidgetLazy,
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
      body: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MARKDOWN_TEXTAREA,
        label: "fields.comment.label" as const,
        description: "fields.comment.description" as const,
        placeholder: "fields.comment.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(20_000),
      }),
      status: taskStatusField,
      agent: taskAgentField,

      activityId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.activityId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      task: taskSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskComment.success.title" as const,
    description: "taskComment.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { taskId: PROJECTS_EXAMPLE_IDS.task } },
    requests: {
      default: {
        body: "Deployed in abc1234. The start page now loads in 1.2 s.",
        status: ProjectTaskStatus.DONE,
        agent: "Release bot",
      },
    },
    responses: {
      default: {
        activityId: PROJECTS_EXAMPLE_IDS.line,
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

export type TaskCommentRequestOutput = typeof POST.types.RequestOutput;
export type TaskCommentResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
