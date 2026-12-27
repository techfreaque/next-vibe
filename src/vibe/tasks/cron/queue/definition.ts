/**
 * Cron Queue API Definition
 * Lists enabled tasks sorted by next execution time ascending (queue order).
 * Defaults: enabled tasks only, all visibility (including hidden).
 */

import { SharedCollection } from "next-vibe/realtime/core/account-collection";
import { z } from "zod";

import { dateSchema } from "../../../core/definition/common.schema";
import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { WidgetDataSchema } from "../../../core/utils/json";
import { UserRole } from "../../../identity/roles/enum";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "../../../unified-ui/_shared/utils-i18n";
import { TASKS_COLLECTION } from "../../constants";
import {
  CronTaskHiddenFilter,
  CronTaskHiddenFilterDB,
  CronTaskHiddenFilterOptions,
  CronTaskPriorityDB,
  CronTaskPriorityOptions,
  CronTaskStatusDB,
  TaskCategoryDB,
  TaskCategoryOptions,
  TaskOutputModeDB,
} from "../../enum";
import { taskOwnerSchema } from "../db";
import { CRON_QUEUE_ALIAS } from "./constants";
import { queueFilterKey } from "./filter-key";
import { scopedTranslation } from "./i18n";

const CronQueueContainer = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.CronQueueContainer,
  })),
);

/**
 * GET /cron/queue - Upcoming task queue sorted by next execution time
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tasks", "cron", "queue"],
  aliases: [CRON_QUEUE_ALIAS, "task-queue"],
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
  tags: ["tags.cron" as const, "tags.scheduling" as const],
  fields: customWidgetObject({
    render: CronQueueContainer,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),

      // Request filters
      priority: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "get.fields.priority.label",
        description: "get.fields.priority.description",
        placeholder: "get.fields.priority.placeholder",
        options: CronTaskPriorityOptions,
        columns: 6,
        schema: z.array(z.enum(CronTaskPriorityDB)).optional(),
      }),
      category: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "get.fields.category.label",
        description: "get.fields.category.description",
        placeholder: "get.fields.category.placeholder",
        options: TaskCategoryOptions,
        columns: 6,
        schema: z.array(z.enum(TaskCategoryDB)).optional(),
      }),
      hidden: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.fields.hidden.label",
        description: "get.fields.hidden.description",
        placeholder: "get.fields.hidden.placeholder",
        options: CronTaskHiddenFilterOptions,
        columns: 6,
        schema: z
          .enum(CronTaskHiddenFilterDB)
          .optional()
          // Queue shows ALL by default (including hidden tasks)
          .default(CronTaskHiddenFilter.ALL),
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.search.label",
        description: "get.fields.search.description",
        placeholder: "get.fields.search.placeholder",
        columns: 12,
        schema: z.string().optional(),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.limit.label",
        description: "get.fields.limit.description",
        columns: 3,
        schema: z.union([z.string(), z.number().transform(String)]).optional(),
      }),
      offset: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.fields.offset.label",
        description: "get.fields.offset.description",
        columns: 3,
        schema: z.union([z.string(), z.number().transform(String)]).optional(),
      }),

      // Response fields
      tasks: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          title: "get.response.task.title",
          description: "get.response.task.description",
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.id",
              schema: z.string(),
            }),
            routeId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.routeId",
              schema: z.string(),
            }),
            displayName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.displayName",
              schema: z.string(),
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.taskDescription",
              schema: z.string().nullable(),
            }),
            version: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.version",
              schema: z.string(),
            }),
            category: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.category",
              schema: z.enum(TaskCategoryDB),
            }),
            schedule: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.schedule",
              schema: z.string(),
            }),
            timezone: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.timezone",
              schema: z.string().nullable(),
            }),
            enabled: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.enabled",
              schema: z.boolean(),
            }),
            hidden: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.hidden",
              schema: z.boolean(),
            }),
            priority: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.priority",
              schema: z.enum(CronTaskPriorityDB),
            }),
            timeout: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.timeout",
              schema: z.number().nullable(),
            }),
            retries: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.retries",
              schema: z.number().nullable(),
            }),
            retryDelay: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.retryDelay",
              schema: z.number().nullable(),
            }),
            outputMode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.outputMode",
              schema: z.enum(TaskOutputModeDB),
            }),
            owner: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.owner",
              schema: taskOwnerSchema,
            }),
            lastExecutedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.lastExecutedAt",
              schema: z.string().nullable(),
            }),
            lastExecutionStatus: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.lastExecutionStatus",
              schema: z.enum(CronTaskStatusDB).nullable(),
            }),
            lastExecutionError: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.lastExecutionError",
              schema: z.string().nullable(),
            }),
            lastExecutionDuration: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.lastExecutionDuration",
              schema: z.number().nullable(),
            }),
            nextExecutionAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.nextExecutionAt",
              schema: z.string().nullable(),
            }),
            executionCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.executionCount",
              schema: z.number(),
            }),
            consecutiveFailures: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.consecutiveFailures",
              schema: z.number(),
            }),
            successCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.successCount",
              schema: z.number(),
            }),
            errorCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.errorCount",
              schema: z.number(),
            }),
            averageExecutionTime: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.averageExecutionTime",
              schema: z.number().nullable(),
            }),
            shortId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.shortId",
              schema: z.string(),
            }),
            taskInput: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.taskInput",
              schema: z
                .record(z.string(), WidgetDataSchema)
                .optional()
                .default({}),
            }),
            runOnce: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.runOnce",
              schema: z.boolean(),
            }),
            notificationTargets: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.notificationTargets",
              schema: z
                .array(
                  z.object({
                    type: z.enum(["email", "sms", "webhook"]),
                    target: z.string(),
                  }),
                )
                .optional()
                .default([]),
            }),
            targetInstance: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.targetInstance",
              schema: z.string().nullable(),
            }),
            tags: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.tags",
              schema: z.array(z.string()).optional().default([]),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.createdAt",
              schema: dateSchema,
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.task.updatedAt",
              schema: dateSchema,
            }),
          },
        }),
      }),
      totalTasks: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.totalTasks",
        schema: z.coerce.number(),
      }),
      filterKey: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.fields.search.label",
        schema: z.string().optional(),
      }),
    },
  }),

  channel: { scope: "user" } as const,
  events: {
    "task-updated": {
      responseFields: { tasks: ["id"] as const },
      operation: "merge" as const,
    },
    "task-created": {
      responseFields: { tasks: ["id"] as const },
      operation: "upsert" as const,
    },
    "task-removed": {
      responseFields: { tasks: ["id"] as const },
      operation: "remove" as const,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.internal.title",
      description: "get.errors.internal.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsaved.title",
      description: "get.errors.unsaved.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },
  successTypes: {
    title: "get.success.retrieved.title",
    description: "get.success.retrieved.description",
  },
  options: {
    accountCollection: TASKS_COLLECTION,
    sharedCollection: SharedCollection.ADMIN_TASKS,
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },
  examples: {
    requests: {
      default: {},
    },
    responses: {
      default: {
        tasks: [],
        totalTasks: 0,
        filterKey: queueFilterKey({}),
      },
    },
  },
});

export const endpoints = { GET };

export type CronQueueListRequestInput = typeof GET.types.RequestInput;
export type CronQueueListRequestOutput = typeof GET.types.RequestOutput;
export type CronQueueListResponseInput = typeof GET.types.ResponseInput;
export type CronQueueListResponseOutput = typeof GET.types.ResponseOutput;
export type CronQueueTask = CronQueueListResponseOutput["tasks"][number];

export default endpoints;
