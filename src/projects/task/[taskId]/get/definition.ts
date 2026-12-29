/**
 * Task Record
 * GET: one task with its project, assignee, planned against logged hours
 * and sub-tasks.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ProjectTaskStatus,
  ProjectTaskStatusDB,
  ProjectTaskStatusOptions,
  TaskActivityKind,
  TaskActivityKindDB,
  TaskActivityKindOptions,
  TaskPriority,
  TaskPriorityDB,
  TaskPriorityOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";

const TaskGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "task", "[taskId]", "get"],
  aliases: ["projects-task", "project-task-get"],
  title: "taskGet.title" as const,
  titleShort: "taskGet.titleShort" as const,
  description: "taskGet.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "square-check" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "record", recordOf: "project-task", scope: "company" },

  fields: customWidgetObject({
    render: TaskGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      taskId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.taskId.label" as const,
        description: "fields.taskId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "title",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title.label" as const,
        schema: z.string(),
      }),
      description: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.taskDescription.label" as const,
        schema: z.string().nullable(),
      }),
      projectId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.projectId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      projectName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.projectId.label" as const,
        schema: z.string(),
      }),
      parentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.parentId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      parentTitle: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.parentId.label" as const,
        schema: z.string().nullable(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.taskStatus.label" as const,
        options: ProjectTaskStatusOptions,
        schema: z.enum(ProjectTaskStatusDB),
      }),
      priority: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.priority.label" as const,
        options: TaskPriorityOptions,
        schema: z.enum(TaskPriorityDB),
      }),
      assigneeEmployeeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assigneeEmployeeId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      assigneeName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assigneeEmployeeId.label" as const,
        schema: z.string().nullable(),
      }),
      assigneeLabel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assigneeLabel.label" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      tags: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.tags.label" as const,
        schema: z.array(z.string()),
      }),
      links: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            target: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.linkTarget" as const,
              schema: z.string(),
            }),
            label: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.linkLabel" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
      dueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.deadline.label" as const,
        schema: z.string().nullable().optional(),
      }),
      overdue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "enums.inbox.overdue" as const,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      deadline: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.deadline.label" as const,
        schema: z.string().nullable(),
      }),
      plannedHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plannedHours.label" as const,
        schema: z.number().nullable(),
      }),
      createdByName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdBy" as const,
        schema: z.string().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdAt" as const,
        schema: z.string(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updatedAt" as const,
        schema: z.string(),
      }),
      newFromPeople: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.newFromPeople" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      loggedHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.loggedHours" as const,
        schema: z.number(),
      }),
      completedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.completedAt" as const,
        schema: z.string().nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      activities: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.id" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            kind: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "response.activityKind" as const,
              options: TaskActivityKindOptions,
              schema: z.enum(TaskActivityKindDB),
            }),
            body: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.comment.label" as const,
              schema: z.string().nullable(),
            }),
            fromStatus: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.fromStatus" as const,
              schema: z.enum(ProjectTaskStatusDB).nullable(),
            }),
            toStatus: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.toStatus" as const,
              schema: z.enum(ProjectTaskStatusDB).nullable(),
            }),
            changedFields: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.changedFields" as const,
              schema: z.array(z.string()),
            }),
            authorName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.author" as const,
              schema: z.string().nullable(),
            }),
            authorAgent: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.agent.label" as const,
              schema: z.string().nullable(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.createdAt" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      subtasks: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.id" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.title.label" as const,
              schema: z.string(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.taskStatus.label" as const,
              options: ProjectTaskStatusOptions,
              schema: z.enum(ProjectTaskStatusDB),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskGet.success.title" as const,
    description: "taskGet.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { taskId: PROJECTS_EXAMPLE_IDS.task } },
    responses: {
      default: {
        id: PROJECTS_EXAMPLE_IDS.task,
        companyId: PROJECTS_EXAMPLE_IDS.company,
        title: "Design the start page",
        description: null,
        projectId: PROJECTS_EXAMPLE_IDS.project,
        projectName: "Website relaunch",
        parentId: null,
        parentTitle: null,
        status: ProjectTaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        assigneeEmployeeId: PROJECTS_EXAMPLE_IDS.employee,
        assigneeName: "Anna Weber",
        assigneeLabel: null,
        tags: ["website"],
        links: [{ target: "https://example.com/start", label: "Preview" }],
        deadline: "2026-12-18",
        plannedHours: 12,
        createdByName: "Anna Weber",
        createdAt: "2026-12-08T08:00:00.000Z",
        updatedAt: "2026-12-11T09:30:00.000Z",
        newFromPeople: false,
        loggedHours: 7.5,
        completedAt: null,
        canWrite: true,
        activities: [
          {
            id: PROJECTS_EXAMPLE_IDS.line,
            kind: TaskActivityKind.COMMENT,
            body: "First draft is on the preview link.",
            fromStatus: null,
            toStatus: null,
            changedFields: [],
            authorName: "Anna Weber",
            authorAgent: null,
            createdAt: "2026-12-11T09:30:00.000Z",
          },
        ],
        subtasks: [],
      },
    },
  },
});

export type TaskGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
