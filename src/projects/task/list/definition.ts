/**
 * Task List
 * GET: tasks across projects or of one project, as a kanban by status, a
 * calendar by deadline, or "my tasks".
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ProjectsScope,
  ProjectTaskStatus,
  ProjectTaskStatusDB,
  ProjectTaskStatusOptions,
  TaskPriority,
  TaskPriorityDB,
  TaskPriorityOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../shared/definition-shared";
import {
  employeeFilterField,
  projectFilterField,
  PROJECTS_COMPANY_BINDING,
  PROJECTS_PAGING,
  projectsCompanyFilterField,
  projectsListResponseFields,
  projectsPagingFields,
  projectsScopeField,
  projectsSearchField,
} from "../../shared/list-fields";
import taskDetail from "../[taskId]/get/definition";
import { PROJECTS_TASKS_ALIAS } from "./constants";

const TaskListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskListWidget })),
);

const fields = customWidgetObject({
  render: TaskListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: projectsCompanyFilterField,
    search: projectsSearchField,
    scope: projectsScopeField,
    projectId: projectFilterField,
    assigneeEmployeeId: employeeFilterField,
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.taskStatus.label" as const,
      description: "fields.taskStatusFilter.description" as const,
      columns: 4,
      options: ProjectTaskStatusOptions,
      schema: z.enum(ProjectTaskStatusDB).optional(),
    }),
    ...projectsPagingFields,

    ...projectsListResponseFields,
    tasks: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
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
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "task", "list"],
  aliases: [PROJECTS_TASKS_ALIAS] as const,
  title: "taskList.title" as const,
  titleShort: "taskList.titleShort" as const,
  description: "taskList.description" as const,
  category: "projects",
  subCategory: "Projects: Tasks",
  icon: "square-check" as const,
  tags: ["tags.projects" as const, "tags.task" as const],
  allowedRoles: projectsAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "project-task",
    scope: "company",
    view: {
      rows: "tasks",
      identity: "id",
      title: "title",
      columns: [
        "title",
        "projectName",
        "assigneeName",
        "priority",
        "deadline",
        "plannedHours",
        "loggedHours",
        "status",
      ],
      filters: ["search", "scope", "projectId", "assigneeEmployeeId", "status"],
      paging: PROJECTS_PAGING,
      company: PROJECTS_COMPANY_BINDING,
      group: { field: "status", filter: "status" },
      calendar: { field: "deadline", basis: "date" },
      savable: ["scope", "projectId", "status"],
      empty: { title: "widget.emptyTasks", hint: "widget.emptyTasksHint" },
      presets: [
        {
          id: "mine",
          title: "widget.myTasks",
          request: { scope: ProjectsScope.MINE },
        },
        {
          id: "in-review",
          title: "enums.taskStatus.review",
          request: { status: ProjectTaskStatus.REVIEW },
        },
      ],
      open: resourceViewRef(fields, "tasks", taskDetail.GET, {
        urlPathParams: { taskId: "id" },
      }),
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "taskList.success.title" as const,
    description: "taskList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PROJECTS_EXAMPLE_IDS.company,
        projectId: PROJECTS_EXAMPLE_IDS.project,
        scope: ProjectsScope.ALL,
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        selectedCompanyId: PROJECTS_EXAMPLE_IDS.company,
        canWrite: true,
        tasks: [
          {
            id: PROJECTS_EXAMPLE_IDS.task,
            title: "Design the start page",
            projectId: PROJECTS_EXAMPLE_IDS.project,
            projectName: "Website relaunch",
            parentId: null,
            status: ProjectTaskStatus.IN_PROGRESS,
            priority: TaskPriority.HIGH,
            assigneeEmployeeId: PROJECTS_EXAMPLE_IDS.employee,
            assigneeName: "Anna Weber",
            deadline: "2026-12-18",
            plannedHours: 12,
            loggedHours: 7.5,
            completedAt: null,
          },
        ],
      },
    },
  },
});

export type TaskListRequestOutput = typeof GET.types.RequestOutput;
export type TaskListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
