/**
 * Cron Task History API Definition
 * Defines endpoints for task execution history following MIGRATION_GUIDE.md patterns
 */

import { SharedCollection } from "next-vibe/realtime/core/account-collection";
import { z } from "zod";

import { dateSchema } from "../../../core/definition/common.schema";
import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { errorResponseSchema } from "../../../core/route/error-response.schema";
import { WidgetDataSchema } from "../../../core/utils/json";
import { collectionSummaryFields } from "../../../dataflow/dashboard/fields";
import { UserRole } from "../../../identity/roles/enum";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  responseField,
} from "../../../unified-ui/_shared/utils-i18n";
import { TASKS_COLLECTION } from "../../constants";
import {
  CronTaskPriority,
  CronTaskPriorityDB,
  CronTaskStatus,
  CronTaskStatusDB,
} from "../../enum";
import { CRON_HISTORY_ALIAS } from "./constants";
import { TaskHistoryScope, TaskHistoryScopeOptions } from "./enum";
import { scopedTranslation } from "./i18n";

const CronHistoryContainer = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.CronHistoryContainer,
  })),
);

/**
 * GET endpoint definition - Get task execution history
 * Retrieves task execution history with filtering and pagination
 */
export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tasks", "cron", "history"],
  aliases: [CRON_HISTORY_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "clock",
  category: "devTools",
  subCategory: "tasksCron",
  allowedRoles: [
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
  ],
  defaultWebPinned: [
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
  ],
  tags: ["get.tags.tasks" as const],
  options: {
    accountCollection: TASKS_COLLECTION,
    sharedCollection: SharedCollection.ADMIN_TASKS,
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },

  fields: customWidgetObject({
    render: CronHistoryContainer,
    usage: { request: "data", response: true } as const,
    children: {
      ...collectionSummaryFields(scopedTranslation, "get.title"),
      backButton: backButton(scopedTranslation, {
        usage: { response: true },
      }),

      // === REQUEST FIELDS ===
      taskId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.taskId.label",
        description: "get.fields.taskId.description",
        placeholder: "get.fields.taskId.placeholder",
        schema: z.string().optional(),
      }),
      taskName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.taskName.label",
        description: "get.fields.taskName.description",
        placeholder: "get.fields.taskName.placeholder",
        schema: z.string().optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.status.label",
        description: "get.fields.status.description",
        placeholder: "get.fields.status.placeholder",
        columns: 6,
        schema: z.string().optional(),
      }),
      priority: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.priority.label",
        description: "get.fields.priority.description",
        placeholder: "get.fields.priority.placeholder",
        columns: 6,
        schema: z.string().optional(),
      }),
      taskScope: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.fields.taskScope.label",
        description: "get.fields.taskScope.description",
        options: TaskHistoryScopeOptions,
        hidden: true,
        schema: z.enum(TaskHistoryScope).optional(),
      }),
      startDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.startDate.label",
        description: "get.fields.startDate.description",
        columns: 6,
        schema: dateSchema.optional(),
      }),
      endDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.endDate.label",
        description: "get.fields.endDate.description",
        columns: 6,
        schema: dateSchema.optional(),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.limit.label",
        description: "get.fields.limit.description",
        placeholder: "get.fields.limit.placeholder",
        schema: z.coerce.number().int().nonnegative().optional(),
      }),
      offset: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.offset.label",
        description: "get.fields.offset.description",
        placeholder: "get.fields.offset.placeholder",
        schema: z.coerce.number().int().nonnegative().optional(),
      }),

      // === RESPONSE FIELDS ===
      executions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.executions.title",
        schema: z.array(
          z.object({
            id: z.string(),
            taskId: z.string(),
            taskName: z.string(),
            taskDisplayName: z.string().optional(),
            status: z.enum(CronTaskStatusDB),
            priority: z.enum(CronTaskPriorityDB),
            startedAt: z.string(),
            completedAt: z.string().nullable(),
            durationMs: z.coerce.number().nullable(),
            error: errorResponseSchema.nullable(),
            result: z.record(z.string(), WidgetDataSchema).nullable(),
            environment: z.string().nullable(),
            triggeredBy: z.string().nullable(),
            createdAt: z.string(),
          }),
        ),
      }),
      selectedTask: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.taskId.label",
        schema: z.object({ id: z.string(), name: z.string() }).optional(),
      }),
      totalCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.totalCount.title",
        schema: z.coerce.number(),
      }),
      statusCounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.statusCounts.title",
        schema: z.object({
          all: z.coerce.number(),
          running: z.coerce.number(),
          completed: z.coerce.number(),
          failed: z.coerce.number(),
          timeout: z.coerce.number(),
          cancelled: z.coerce.number(),
        }),
      }),
      hasMore: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.hasMore.title",
        schema: z.boolean(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.summary.title",
        schema: z.object({
          totalExecutions: z.coerce.number(),
          successfulExecutions: z.coerce.number(),
          failedExecutions: z.coerce.number(),
          averageDuration: z.coerce.number().nullable(),
          successRate: z.coerce.number(),
        }),
      }),
    },
  }),
  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.titleChanges",
      description: "get.errors.unsavedChanges.titleChanges",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },
  examples: {
    requests: {
      default: {},
      filtered: {
        taskId: "audit-job-preview",
        status: CronTaskStatus.COMPLETED,
        limit: 10,
        offset: 0,
      },
    },
    responses: {
      default: {
        executions: [],
        totalCount: 0,
        hasMore: false,
        statusCounts: {
          all: 0,
          running: 0,
          completed: 0,
          failed: 0,
          timeout: 0,
          cancelled: 0,
        },
        summary: {
          totalExecutions: 0,
          successfulExecutions: 0,
          failedExecutions: 0,
          averageDuration: null,
          successRate: 0,
        },
      },
      filtered: {
        executions: [
          {
            id: "fc57a42c-2a31-4368-9b4c-76a93ccd3d13",
            taskId: "audit-job-preview",
            taskName: "vibe.tasks.audit-preview",
            taskDisplayName: "Audit preview",
            status: CronTaskStatus.COMPLETED,
            priority: CronTaskPriority.MEDIUM,
            startedAt: "2026-11-19T09:00:00.000Z",
            completedAt: "2026-11-19T09:00:01.490Z",
            durationMs: 1490,
            error: null,
            result: { recordsRead: 4 },
            environment: "test",
            triggeredBy: "pulse",
            createdAt: "2026-11-19T09:00:00.000Z",
          },
        ],
        selectedTask: { id: "audit-job-preview", name: "Audit preview" },
        totalCount: 1,
        hasMore: false,
        statusCounts: {
          all: 2,
          running: 0,
          completed: 1,
          failed: 1,
          timeout: 0,
          cancelled: 0,
        },
        summary: {
          totalExecutions: 1,
          successfulExecutions: 1,
          failedExecutions: 0,
          averageDuration: 1490,
          successRate: 100,
        },
      },
    },
  },
});

// Export types
export type CronHistoryRequestInput = typeof GET.types.RequestInput;
export type CronHistoryRequestOutput = typeof GET.types.RequestOutput;
export type CronHistoryResponseInput = typeof GET.types.ResponseInput;
export type CronHistoryResponseOutput = typeof GET.types.ResponseOutput;
export type CronHistoryExecution =
  CronHistoryResponseOutput["executions"][number];

export type CronTaskRecentExecution = Pick<
  CronHistoryExecution,
  "status" | "completedAt" | "durationMs"
> & {
  resultSnippet: string | null;
  errorSnippet: string | null;
};

const endpoints = { GET };
export default endpoints;
