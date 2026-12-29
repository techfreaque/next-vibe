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
  TaskInbox,
  TaskInboxDB,
  TaskInboxOptions,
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
import taskComment from "../[taskId]/comment/definition";
import taskDetail from "../[taskId]/get/definition";
import taskMove from "../[taskId]/move/definition";
import { PROJECTS_TASKS_ALIAS } from "./constants";

const TaskListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskListWidget })),
);
const TaskCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TaskCollectionControls })),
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
    inbox: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.inbox.label" as const,
      description: "fields.inbox.description" as const,
      columns: 4,
      options: TaskInboxOptions,
      includeInCacheKey: true,
      schema: z.enum(TaskInboxDB).optional(),
    }),
    tag: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.tagFilter.label" as const,
      description: "fields.tagFilter.description" as const,
      placeholder: "fields.tagFilter.placeholder" as const,
      columns: 4,
      schema: z.string().trim().max(60).optional(),
    }),
    activitySince: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATETIME,
      label: "fields.activitySince.label" as const,
      description: "fields.activitySince.description" as const,
      columns: 4,
      schema: z.coerce.date().optional(),
    }),
    ...projectsPagingFields,

    ...projectsListResponseFields,
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.statusCounts" as const,
      hidden: true,
      schema: z.record(z.string(), z.number()),
    }),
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
          tags: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.tags.label" as const,
            hidden: true,
            schema: z.array(z.string()),
          }),
          tagLine: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.tags.label" as const,
            schema: z.string().nullable(),
          }),
          newFromPeople: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.newFromPeople" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          lastActivityAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.lastActivityAt" as const,
            schema: z.string(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.deadline.label" as const,
            schema: z.string().nullable().optional(),
          }),
          overdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "enums.inbox.overdue" as const,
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
  aliases: [PROJECTS_TASKS_ALIAS, "project-task-list"] as const,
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
      presentation: {
        reference: "projectName",
        priority: ["dueDate", "status", "assigneeName"],
      },
      columns: [
        "title",
        "projectName",
        "assigneeName",
        "priority",
        "tagLine",
        "dueDate",
        "lastActivityAt",
        "status",
      ],
      filters: [
        "search",
        "scope",
        "inbox",
        "projectId",
        "assigneeEmployeeId",
        "status",
        "tag",
      ],
      paging: PROJECTS_PAGING,
      company: PROJECTS_COMPANY_BINDING,
      defaultLayout: "list",
      group: {
        field: "status",
        filter: "status",
        counts: "statusCounts",
        move: resourceViewRef(fields, "tasks", taskMove.POST, {
          urlPathParams: { taskId: "id" },
          data: { status: "status" },
        }),
      },
      calendar: { field: "dueDate", basis: "date" },
      controls: TaskCollectionControls,
      savable: ["scope", "inbox", "projectId", "status"],
      empty: { title: "widget.emptyTasks", hint: "widget.emptyTasksHint" },
      presets: [
        {
          id: "overdue",
          title: "enums.inbox.overdue",
          request: { inbox: TaskInbox.OVERDUE },
        },
        {
          id: "open",
          title: "enums.inbox.open",
          request: { inbox: TaskInbox.OPEN },
        },
        {
          id: "mine",
          title: "widget.myTasks",
          request: { scope: ProjectsScope.MINE, inbox: TaskInbox.OPEN },
        },
        {
          id: "new-from-people",
          title: "enums.inbox.newFromPeople",
          request: { inbox: TaskInbox.NEW_FROM_PEOPLE },
        },
        {
          id: "waiting-decision",
          title: "enums.taskStatus.waitingDecision",
          request: { status: ProjectTaskStatus.WAITING_DECISION },
        },
        {
          id: "waiting-deploy",
          title: "enums.taskStatus.waitingDeploy",
          request: { status: ProjectTaskStatus.WAITING_DEPLOY },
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
      actions: [
        resourceViewRef(
          fields,
          "tasks",
          taskComment.POST,
          { urlPathParams: { taskId: "id" } },
          { ask: ["body"] },
        ),
      ],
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
        statusCounts: { [ProjectTaskStatus.IN_PROGRESS]: 1 },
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
            tags: ["website"],
            tagLine: "#website",
            newFromPeople: false,
            lastActivityAt: "2026-12-11T09:30:00.000Z",
            deadline: "2026-12-18",
            dueDate: "2026-12-18",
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
