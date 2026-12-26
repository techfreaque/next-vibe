/**
 * Cortex pin backfill.
 * Pins the standing-rules files saved before the write tools did it
 * themselves. A dry run (the default) only counts them.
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
  path: ["vibe", "agent", "cortex", "pin-backfill"],
  aliases: ["cortex-pin-backfill"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "database",
  tags: ["tags.maintenance"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],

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
      userId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.userId.label",
        description: "post.fields.userId.description",
        columns: 8,
        schema: z.uuid().optional(),
      }),

      files: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.files",
        columns: 4,
        schema: z.number(),
      }),
      users: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.users",
        columns: 4,
        schema: z.number(),
      }),
      filesOverLimit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesOverLimit",
        columns: 4,
        schema: z.number(),
      }),
      filesPinned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesPinned",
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
        files: 66,
        users: 53,
        filesOverLimit: 2,
        filesPinned: 0,
      },
    },
  },
});

export type PinBackfillRequestOutput = typeof POST.types.RequestOutput;
export type PinBackfillResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
