/**
 * Task Create
 * POST: add a task to a project, optionally under a parent task, with an
 * assignee, deadline and planned hours.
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

import { ProjectTaskStatus, TaskPriority } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  taskAgentField,
  taskEditableFields,
  taskStatusField,
  taskSummaryResponse,
} from "../fields";

const TaskCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "task", "create"],
  aliases: ["projects-task-create", "project-task-create"],
  title: "taskCreate.title" as const,
  titleShort: "taskCreate.titleShort" as const,
  description: "taskCreate.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "square-check" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project-task", scope: "company" },

  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshProjectViews } = await import("../../shared/refresh");
        await refreshProjectViews(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: TaskCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      projectId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
        columns: 6,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../project/list/definition")).default.GET,
        labelField: "name",
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title.label" as const,
        description: "fields.title.description" as const,
        placeholder: "fields.title.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(300),
      }),
      status: taskStatusField,
      ...taskEditableFields,
      agent: taskAgentField,

      task: taskSummaryResponse,
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskCreate.success.title" as const,
    description: "taskCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        projectId: PROJECTS_EXAMPLE_IDS.project,
        title: "Design the start page",
        assigneeEmployeeId: PROJECTS_EXAMPLE_IDS.employee,
        priority: TaskPriority.HIGH,
        deadline: "2026-12-18",
        plannedHours: 12,
        tags: ["website"],
      },
    },
    responses: {
      default: {
        task: {
          id: PROJECTS_EXAMPLE_IDS.task,
          projectId: PROJECTS_EXAMPLE_IDS.project,
          title: "Design the start page",
          status: ProjectTaskStatus.TODO,
          completedAt: null,
        },
      },
    },
  },
});

export type TaskCreateRequestOutput = typeof POST.types.RequestOutput;
export type TaskCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
