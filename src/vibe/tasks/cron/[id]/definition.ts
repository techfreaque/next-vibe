/**
 * Individual Cron Task API Definition
 * Endpoints for managing individual cron tasks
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
import { UserRole } from "../../../identity/roles/enum";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
  submitButton,
  widgetField,
} from "../../../unified-ui/_shared/utils-i18n";
import { TASKS_COLLECTION } from "../../constants";
import {
  CronTaskPriority,
  CronTaskPriorityOptions,
  CronTaskStatusOptions,
  TaskCategory,
  TaskOutputModeOptions,
} from "../../enum";
import {
  CronTaskPriorityDB,
  CronTaskStatusDB,
  TaskCategoryDB,
  TaskOutputModeDB,
} from "../../enum";
import { taskInputSchema, taskOwnerSchema } from "../db";
import { makeTaskInputRequestSchema } from "../task-input-schema";
import {
  CRON_DELETE_ALIAS,
  CRON_GET_ALIAS,
  CRON_UPDATE_ALIAS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const taskInputRequestSchema = makeTaskInputRequestSchema({
  invalidJson: "put.fields.taskInput.invalidJson",
  notObject: "put.fields.taskInput.notObject",
});

const CronTaskDetailContainer = lazyWidget(() =>
  import("./widget/widget").then((m) => ({
    default: m.CronTaskDetailContainer,
  })),
);

const CronTaskEditContainer = lazyWidget(() =>
  import("./widget/widget").then((m) => ({
    default: m.CronTaskEditContainer,
  })),
);

const CronTaskDeleteContainer = lazyWidget(() =>
  import("./widget/widget").then((module) => ({
    default: module.CronTaskDeleteContainer,
  })),
);

/**
 * GET /cron/task/[id] - Get individual task
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tasks", "cron", "[id]"],
  options: {
    accountCollection: TASKS_COLLECTION,
    sharedCollection: SharedCollection.ADMIN_TASKS,
  },
  aliases: [CRON_GET_ALIAS],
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
    render: CronTaskDetailContainer,
    usage: { request: "urlPathParams", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { response: true },
      }),

      // URL parameter
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.id.label",
        description: "get.fields.id.description",
        schema: z.string(),
      }),

      // Response fields
      task: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "get.response.task.title",
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.id",
            schema: z.string(),
          }),
          shortId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.shortId",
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
          taskInput: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.taskInput",
            schema: taskInputSchema.optional().default({}),
          }),
          runOnce: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.runOnce",
            schema: z.boolean(),
          }),
          outputMode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.outputMode",
            schema: z.enum(TaskOutputModeDB),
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
          consecutiveFailures: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.consecutiveFailures",
            schema: z.number(),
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
          owner: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.task.owner",
            schema: taskOwnerSchema,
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
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.internal.title",
      description: "get.errors.internal.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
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
  examples: {
    urlPathParams: {
      default: {
        id: "task-123",
      },
    },
    responses: {
      default: {
        task: {
          id: "task-123",
          shortId: "task-123",
          routeId: "system_unified-interface_tasks_cron_stats_GET",
          displayName: "Example Task",
          description: "An example cron task",
          version: "1.0.0",
          category: TaskCategory.SYSTEM,
          schedule: "0 0 * * *",
          timezone: "UTC",
          enabled: true,
          hidden: false,
          priority: CronTaskPriority.MEDIUM,
          timeout: 3600,
          retries: 3,
          retryDelay: 5000,
          taskInput: {},
          runOnce: false,
          outputMode: TaskOutputModeDB[0],
          notificationTargets: [],
          lastExecutedAt: null,
          lastExecutionStatus: null,
          lastExecutionError: null,
          lastExecutionDuration: null,
          nextExecutionAt: "2024-01-02T00:00:00Z",
          executionCount: 0,
          successCount: 0,
          errorCount: 0,
          averageExecutionTime: null,
          consecutiveFailures: 0,
          targetInstance: null,
          tags: [],
          owner: { type: "system" },
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      },
    },
  },
});

/**
 * PUT /cron/task/[id] - Update task
 */
const { PUT } = createEndpoint({
  scopedTranslation,
  method: Methods.PUT,
  path: ["vibe", "tasks", "cron", "[id]"],
  aliases: [CRON_UPDATE_ALIAS],
  title: "put.title",
  titleShort: "put.titleShort",
  description: "put.description",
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
    render: CronTaskEditContainer,
    noFormElement: true,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      actions: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.INLINE,
        gap: "2",
        noCard: true,
        usage: { request: "data&urlPathParams", response: true },
        children: {
          backButton: backButton(scopedTranslation, {
            inline: true,
            usage: { response: true, request: "data&urlPathParams" },
          }),
          submitButton: submitButton(scopedTranslation, {
            inline: true,
            className: "ml-auto",
            label: "put.submitButton.label",
            loadingText: "put.submitButton.loadingText",
            usage: { response: true, request: "data&urlPathParams" },
          }),
        },
      }),

      formAlert: widgetField(scopedTranslation, {
        type: WidgetType.FORM_ALERT,
        order: 3.5,
        usage: { request: "data&urlPathParams" },
      }),

      // URL parameter
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "put.fields.id.label",
        description: "put.fields.id.description",
        schema: z.string(),
        hidden: true,
      }),

      // Request data fields
      displayName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "put.fields.displayName.label",
        description: "put.fields.displayName.description",
        placeholder: "put.fields.displayName.placeholder",
        columns: 12,
        schema: z.string().min(1).optional(),
      }),

      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "put.fields.description.label",
        description: "put.fields.description.description",
        placeholder: "put.fields.description.placeholder",
        columns: 12,
        schema: z.string().nullable().optional(),
      }),

      schedule: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "put.fields.schedule.label",
        description: "put.fields.schedule.description",
        placeholder: "put.fields.schedule.placeholder",
        columns: 6,
        schema: z.string().min(1).optional(),
      }),

      enabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "put.fields.enabled.label",
        description: "put.fields.enabled.description",
        columns: 6,
        schema: z.boolean().optional(),
      }),

      priority: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "put.fields.priority.label",
        description: "put.fields.priority.description",
        placeholder: "put.fields.priority.placeholder",
        options: CronTaskPriorityOptions,
        columns: 6,
        schema: z.enum(CronTaskPriorityDB).optional(),
      }),

      outputMode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        options: TaskOutputModeOptions,
        label: "put.fields.outputMode.label",
        description: "put.fields.outputMode.description",
        columns: 6,
        schema: z.enum(TaskOutputModeDB).optional(),
      }),

      timeout: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "put.fields.timeout.label",
        description: "put.fields.timeout.description",
        placeholder: "put.fields.timeout.placeholder",
        columns: 6,
        schema: z.coerce.number().optional(),
      }),

      retries: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "put.fields.retries.label",
        description: "put.fields.retries.description",
        placeholder: "put.fields.retries.placeholder",
        columns: 6,
        schema: z.coerce.number().optional(),
      }),

      retryDelay: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "put.fields.retryDelay.label",
        description: "put.fields.retryDelay.description",
        placeholder: "put.fields.retryDelay.placeholder",
        columns: 6,
        schema: z.coerce.number().optional(),
      }),

      taskInput: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "put.fields.taskInput.label",
        description: "put.fields.taskInput.description",
        columns: 12,
        hidden: true,
        schema: taskInputRequestSchema.optional(),
      }),

      hidden: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "put.fields.hidden.label",
        description: "put.fields.hidden.description",
        columns: 6,
        schema: z.boolean().optional(),
      }),

      runOnce: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "put.fields.runOnce.label",
        description: "put.fields.runOnce.description",
        columns: 6,
        schema: z.boolean().optional(),
      }),
      targetInstance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "put.fields.targetInstance.label",
        description: "put.fields.targetInstance.description",
        placeholder: "put.fields.targetInstance.placeholder",
        columns: 6,
        schema: z.string().nullable().optional(),
      }),

      lastExecutionStatus: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "put.fields.lastExecutionStatus.label",
        description: "put.fields.lastExecutionStatus.description",
        placeholder: "put.fields.lastExecutionStatus.placeholder",
        options: CronTaskStatusOptions,
        columns: 6,
        schema: z.enum(CronTaskStatusDB).nullable().optional(),
      }),

      // Response fields
      task: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "put.response.task.title",
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.id",
            schema: z.string(),
          }),
          shortId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.shortId",
            schema: z.string(),
          }),
          routeId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.routeId",
            schema: z.string(),
          }),
          displayName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.displayName",
            schema: z.string(),
          }),
          description: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.taskDescription",
            schema: z.string().nullable(),
          }),
          version: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.version",
            schema: z.string(),
          }),
          category: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.category",
            schema: z.enum(TaskCategoryDB),
          }),
          schedule: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.schedule",
            schema: z.string(),
          }),
          timezone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.timezone",
            schema: z.string().nullable(),
          }),
          enabled: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.enabled",
            schema: z.boolean(),
          }),
          hidden: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.hidden",
            schema: z.boolean(),
          }),
          priority: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.priority",
            schema: z.enum(CronTaskPriorityDB),
          }),
          timeout: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.timeout",
            schema: z.number().nullable(),
          }),
          retries: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.retries",
            schema: z.number().nullable(),
          }),
          retryDelay: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.retryDelay",
            schema: z.number().nullable(),
          }),
          taskInput: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.taskInput",
            schema: taskInputSchema.optional().default({}),
          }),
          runOnce: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.runOnce",
            schema: z.boolean(),
          }),
          outputMode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.outputMode",
            schema: z.enum(TaskOutputModeDB),
          }),
          notificationTargets: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.notificationTargets",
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
          lastExecutedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.lastExecutedAt",
            schema: z.string().nullable(),
          }),
          lastExecutionStatus: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.lastExecutionStatus",
            schema: z.enum(CronTaskStatusDB).nullable(),
          }),
          lastExecutionError: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.lastExecutionError",
            schema: z.string().nullable(),
          }),
          lastExecutionDuration: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.lastExecutionDuration",
            schema: z.number().nullable(),
          }),
          nextExecutionAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.nextExecutionAt",
            schema: z.string().nullable(),
          }),
          executionCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.executionCount",
            schema: z.number(),
          }),
          successCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.successCount",
            schema: z.number(),
          }),
          errorCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.errorCount",
            schema: z.number(),
          }),
          averageExecutionTime: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.averageExecutionTime",
            schema: z.number().nullable(),
          }),
          consecutiveFailures: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.consecutiveFailures",
            schema: z.number(),
          }),
          targetInstance: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.targetInstance",
            schema: z.string().nullable(),
          }),
          tags: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.tags",
            schema: z.array(z.string()).optional().default([]),
          }),
          owner: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.owner",
            schema: taskOwnerSchema,
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.createdAt",
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "put.response.task.updatedAt",
            schema: dateSchema,
          }),
        },
      }),

      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "put.response.success.title",
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "put.errors.validation.title",
      description: "put.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "put.errors.unauthorized.title",
      description: "put.errors.unauthorized.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "put.errors.notFound.title",
      description: "put.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "put.errors.internal.title",
      description: "put.errors.internal.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "put.errors.forbidden.title",
      description: "put.errors.forbidden.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "put.errors.network.title",
      description: "put.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "put.errors.unknown.title",
      description: "put.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "put.errors.unsaved.title",
      description: "put.errors.unsaved.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "put.errors.conflict.title",
      description: "put.errors.conflict.description",
    },
  },
  successTypes: {
    title: "put.success.updated.title",
    description: "put.success.updated.description",
  },
  options: {
    mutationOptions: {
      onSuccess: async ({ responseData, pathParams, logger }) => {
        const { apiClient } = await import("../../../unified-ui/hooks/store");
        const tasksDef = await import("../tasks/definition");
        const queueDef = await import("../queue/definition");
        const updatedTask = responseData.task;

        // Update the task in the tasks list cache
        apiClient.updateEndpointData(tasksDef.default.GET, logger, (old) => {
          if (!old?.success) {
            return old;
          }
          return {
            success: true as const,
            data: {
              ...old.data,
              tasks: old.data.tasks.map((t) =>
                t.id === pathParams.id ? { ...t, ...updatedTask } : t,
              ),
            },
          };
        });

        // Update the task in the queue cache
        apiClient.updateEndpointData(queueDef.default.GET, logger, (old) => {
          if (!old?.success) {
            return old;
          }
          return {
            success: true as const,
            data: {
              ...old.data,
              tasks: old.data.tasks.map((t) =>
                t.id === pathParams.id ? { ...t, ...updatedTask } : t,
              ),
            },
          };
        });

        // Update the individual task GET cache
        apiClient.updateEndpointData(
          GET,
          logger,
          (old) => {
            if (!old?.success) {
              return old;
            }
            return { success: true as const, data: { task: updatedTask } };
          },
          { urlPathParams: { id: pathParams.id } },
        );
      },
    },
  },

  examples: {
    urlPathParams: {
      default: {
        id: "task-123",
      },
    },
    requests: {
      default: {
        displayName: "Updated Task",
        description: "An updated cron task",
        schedule: "0 */2 * * *",
        enabled: false,
        priority: CronTaskPriority.HIGH,
        outputMode: TaskOutputModeDB[0],
        timeout: 300000,
        retries: 5,
      },
    },
    responses: {
      default: {
        task: {
          id: "task-123",
          shortId: "task-123",
          routeId: "system_unified-interface_tasks_cron_stats_GET",
          displayName: "Updated Task",
          description: "An updated cron task",
          version: "1.0.0",
          category: TaskCategory.SYSTEM,
          schedule: "0 */2 * * *",
          timezone: "UTC",
          enabled: false,
          hidden: false,
          priority: CronTaskPriority.HIGH,
          timeout: 300000,
          retries: 5,
          retryDelay: 5000,
          taskInput: {},
          runOnce: false,
          outputMode: TaskOutputModeDB[0],
          notificationTargets: [],
          lastExecutedAt: null,
          lastExecutionStatus: null,
          lastExecutionError: null,
          lastExecutionDuration: null,
          nextExecutionAt: "2024-01-02T00:00:00Z",
          executionCount: 0,
          successCount: 0,
          errorCount: 0,
          averageExecutionTime: null,
          consecutiveFailures: 0,
          targetInstance: null,
          tags: [],
          owner: { type: "system" },
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-02T00:00:00Z",
        },
        success: true,
      },
    },
  },
});

/**
 * DELETE /cron/task/[id] - Delete task
 */
const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "tasks", "cron", "[id]"],
  aliases: [CRON_DELETE_ALIAS],
  title: "delete.title",
  titleShort: "delete.titleShort",
  description: "delete.description",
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
    render: CronTaskDeleteContainer,
    usage: { request: "urlPathParams", response: true },
    children: {
      // URL parameter
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "delete.fields.id.label",
        description: "delete.fields.id.description",
        schema: z.string(),
      }),

      message: responseField(scopedTranslation, {
        type: WidgetType.ALERT,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "delete.errors.validation.title",
      description: "delete.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "delete.errors.unauthorized.title",
      description: "delete.errors.unauthorized.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "delete.errors.notFound.title",
      description: "delete.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "delete.errors.internal.title",
      description: "delete.errors.internal.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "delete.errors.forbidden.title",
      description: "delete.errors.forbidden.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "delete.errors.network.title",
      description: "delete.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "delete.errors.unknown.title",
      description: "delete.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "delete.errors.unsaved.title",
      description: "delete.errors.unsaved.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "delete.errors.conflict.title",
      description: "delete.errors.conflict.description",
    },
  },
  successTypes: {
    title: "delete.success.deleted.title",
    description: "delete.success.deleted.description",
  },
  options: {
    mutationOptions: {
      onSuccess: async ({ pathParams, logger }) => {
        const { apiClient } = await import("../../../unified-ui/hooks/store");
        const tasksDef = await import("../tasks/definition");
        const queueDef = await import("../queue/definition");

        // Remove from tasks list cache
        apiClient.updateEndpointData(tasksDef.default.GET, logger, (old) => {
          if (!old?.success) {
            return old;
          }
          return {
            success: true as const,
            data: {
              ...old.data,
              tasks: old.data.tasks.filter((t) => t.id !== pathParams.id),
              totalTasks: Math.max(0, old.data.totalTasks - 1),
            },
          };
        });

        // Remove from queue cache
        apiClient.updateEndpointData(queueDef.default.GET, logger, (old) => {
          if (!old?.success) {
            return old;
          }
          return {
            success: true as const,
            data: {
              ...old.data,
              tasks: old.data.tasks.filter((t) => t.id !== pathParams.id),
            },
          };
        });
      },
    },
  },

  examples: {
    urlPathParams: {
      default: {
        id: "task-123",
      },
    },
    responses: {
      default: {
        message: "Task deleted successfully",
      },
    },
  },
});

// Export the endpoints following MIGRATION_GUIDE pattern
export const endpoints = { GET, PUT, DELETE };

// Type exports for use in repository and route
export type CronTaskGetRequestInput = typeof GET.types.RequestInput;
export type CronTaskGetRequestOutput = typeof GET.types.RequestOutput;
export type CronTaskGetResponseInput = typeof GET.types.ResponseInput;
export type CronTaskGetResponseOutput = typeof GET.types.ResponseOutput;

export type CronTaskPutRequestInput = typeof PUT.types.RequestInput;
export type CronTaskPutRequestOutput = typeof PUT.types.RequestOutput;
export type CronTaskPutResponseInput = typeof PUT.types.ResponseInput;
export type CronTaskPutResponseOutput = typeof PUT.types.ResponseOutput;

export type CronTaskDeleteRequestInput = typeof DELETE.types.RequestInput;
export type CronTaskDeleteRequestOutput = typeof DELETE.types.RequestOutput;
export type CronTaskDeleteResponseInput = typeof DELETE.types.ResponseInput;
export type CronTaskDeleteResponseOutput = typeof DELETE.types.ResponseOutput;

export default endpoints;
