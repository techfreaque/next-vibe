/**
 * Stored-file owner index backfill.
 * Builds the stored_file_owners rows from the files already in storage (one
 * paged scan of every namespace). A dry run only counts owned files without a
 * row, which is also the coverage check: 0 missing means the index names every
 * owned file a full scan finds.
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
  path: ["vibe", "agent", "chat", "storage", "owner-index"],
  aliases: ["storage-owner-index-backfill"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "database",
  tags: ["tags.maintenance"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  // A full-storage scan; the caller's cancellation signal stops it.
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

      namespacesScanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.namespacesScanned",
        columns: 4,
        schema: z.number(),
      }),
      filesScanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesScanned",
        columns: 4,
        schema: z.number(),
      }),
      ownedFiles: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.ownedFiles",
        columns: 4,
        schema: z.number(),
      }),
      missingRows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.missingRows",
        columns: 4,
        schema: z.number(),
      }),
      rowsWritten: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.rowsWritten",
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
        namespacesScanned: 4467,
        filesScanned: 21_300,
        ownedFiles: 6_120,
        missingRows: 6_120,
        rowsWritten: 0,
        scanComplete: true,
        executionTimeMs: 94_000,
      },
    },
  },
});

export type OwnerIndexBackfillRequestOutput = typeof POST.types.RequestOutput;
export type OwnerIndexBackfillResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
