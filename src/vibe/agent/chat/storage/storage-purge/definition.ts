/**
 * Storage Purge Endpoint Definition
 * Deletes the stored files of deleted accounts and expired guest leads
 * (storage_purge_jobs queue). Run every 15 minutes by cron; idle when the queue is empty.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const serverError = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "storage", "storage-purge"],
  aliases: ["storage-purge"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "trash",
  tags: ["tags.maintenance"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  // The cron runner owns the deadline and sends its cancellation signal.
  timeoutMs: 0,

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 4,
        schema: z.boolean().default(true),
      }),

      auditOwnerIndex: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.auditOwnerIndex.label",
        description: "post.fields.auditOwnerIndex.description",
        columns: 4,
        schema: z.boolean().optional(),
      }),

      pendingJobs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.pendingJobs",
        columns: 4,
        schema: z.number(),
      }),
      completedJobs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.completedJobs",
        columns: 4,
        schema: z.number(),
      }),
      namespacesScanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.namespacesScanned",
        columns: 4,
        schema: z.number(),
      }),
      filesMatched: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesMatched",
        columns: 4,
        schema: z.number(),
      }),
      bytesMatched: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.bytesMatched",
        columns: 4,
        schema: z.number(),
      }),
      filesDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesDeleted",
        columns: 4,
        schema: z.number(),
      }),
      bytesDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.bytesDeleted",
        columns: 4,
        schema: z.number(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failed",
        columns: 4,
        schema: z.number(),
      }),
      scanComplete: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.scanComplete",
        columns: 4,
        schema: z.boolean(),
      }),
      executionTimeMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.executionTimeMs",
        columns: 4,
        schema: z.number(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: serverError,
    [EndpointErrorTypes.FORBIDDEN]: serverError,
    [EndpointErrorTypes.SERVER_ERROR]: serverError,
    [EndpointErrorTypes.UNKNOWN_ERROR]: serverError,
    [EndpointErrorTypes.VALIDATION_FAILED]: serverError,
    [EndpointErrorTypes.NOT_FOUND]: serverError,
    [EndpointErrorTypes.CONFLICT]: serverError,
    [EndpointErrorTypes.NETWORK_ERROR]: serverError,
    [EndpointErrorTypes.UNSAVED_CHANGES]: serverError,
  },

  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: {
      default: {
        dryRun: true,
      },
    },
    responses: {
      default: {
        pendingJobs: 2,
        completedJobs: 0,
        namespacesScanned: 120,
        filesMatched: 14,
        bytesMatched: 9_200_000,
        filesDeleted: 0,
        bytesDeleted: 0,
        failed: 0,
        scanComplete: true,
        executionTimeMs: 480,
      },
    },
  },
});

export type StoragePurgePostRequestOutput = typeof POST.types.RequestOutput;
export type StoragePurgePostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
