/**
 * Large chat uploads: video and audio files too big for one message request
 * go to chat storage in parts, then the message names the stored file.
 *
 * POST  starts an upload and returns a signed session token.
 * PUT   stores one part (multipart body, one CHAT_LARGE_UPLOAD_PART_BYTES
 *       slice of the file).
 * PATCH joins the parts into the stored file and returns its link.
 *
 * Browser plumbing behind the chat composer: hidden from AI tools and MCP.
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

import { DefaultFolderId } from "../../../core/execution-context";
import {
  CHAT_LARGE_UPLOAD_MAX_BYTES,
  CHAT_LARGE_UPLOAD_MAX_PARTS,
  CHAT_LARGE_UPLOAD_PART_BYTES,
  CHAT_LARGE_UPLOAD_UNNAMED_PART_BYTES,
} from "./constants";
import { scopedTranslation } from "./i18n";

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PUBLIC,
  UserRole.AI_TOOL_OFF,
  UserRole.MCP_OFF,
  UserRole.CLI_OFF,
] as const;

interface ErrorEntry<P extends string, K extends string> {
  title: `${P}.errors.${K}.title`;
  description: `${P}.errors.${K}.description`;
}

function errorEntry<P extends string, K extends string>(
  prefix: P,
  key: K,
): ErrorEntry<P, K> {
  return {
    title: `${prefix}.errors.${key}.title`,
    description: `${prefix}.errors.${key}.description`,
  };
}

function errorTypes<P extends "start" | "part" | "complete">(
  prefix: P,
): {
  [EndpointErrorTypes.VALIDATION_FAILED]: ErrorEntry<P, "validation">;
  [EndpointErrorTypes.NETWORK_ERROR]: ErrorEntry<P, "network">;
  [EndpointErrorTypes.UNAUTHORIZED]: ErrorEntry<P, "unauthorized">;
  [EndpointErrorTypes.FORBIDDEN]: ErrorEntry<P, "forbidden">;
  [EndpointErrorTypes.NOT_FOUND]: ErrorEntry<P, "notFound">;
  [EndpointErrorTypes.SERVER_ERROR]: ErrorEntry<P, "server">;
  [EndpointErrorTypes.UNKNOWN_ERROR]: ErrorEntry<P, "unknown">;
  [EndpointErrorTypes.UNSAVED_CHANGES]: ErrorEntry<P, "unsavedChanges">;
  [EndpointErrorTypes.CONFLICT]: ErrorEntry<P, "conflict">;
} {
  return {
    [EndpointErrorTypes.VALIDATION_FAILED]: errorEntry(prefix, "validation"),
    [EndpointErrorTypes.NETWORK_ERROR]: errorEntry(prefix, "network"),
    [EndpointErrorTypes.UNAUTHORIZED]: errorEntry(prefix, "unauthorized"),
    [EndpointErrorTypes.FORBIDDEN]: errorEntry(prefix, "forbidden"),
    [EndpointErrorTypes.NOT_FOUND]: errorEntry(prefix, "notFound"),
    [EndpointErrorTypes.SERVER_ERROR]: errorEntry(prefix, "server"),
    [EndpointErrorTypes.UNKNOWN_ERROR]: errorEntry(prefix, "unknown"),
    [EndpointErrorTypes.UNSAVED_CHANGES]: errorEntry(prefix, "unsavedChanges"),
    [EndpointErrorTypes.CONFLICT]: errorEntry(prefix, "conflict"),
  };
}

const uploadTokenSchema = z.string().min(20).max(4096);

const EXAMPLE_TOKEN =
  "eyJ0aHJlYWRJZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCJ9.0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "uploads"],
  allowedRoles,
  title: "start.title",
  titleShort: "start.title",
  description: "start.description",
  icon: "upload",
  category: "ai",
  subCategory: "chat",
  tags: ["tags.uploads"],
  errorTypes: errorTypes("start"),
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "start.container.title",
    description: "start.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "start.threadId.label",
        description: "start.threadId.description",
        schema: z.uuid(),
      }),
      rootFolderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "start.rootFolderId.label",
        description: "start.rootFolderId.description",
        schema: z.enum(DefaultFolderId),
      }),
      purpose: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        schema: z.literal("chat-import").optional(),
      }),
      filename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "start.filename.label",
        description: "start.filename.description",
        schema: z.string().trim().min(1).max(255),
      }),
      mimeType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "start.mimeType.label",
        description: "start.mimeType.description",
        schema: z.string().min(1).max(200),
      }),
      size: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "start.size.label",
        description: "start.size.description",
        schema: z.number().int().positive().max(CHAT_LARGE_UPLOAD_MAX_BYTES, {
          message: "start.size.validation",
        }),
      }),

      uploadToken: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "start.response.uploadToken",
        schema: uploadTokenSchema,
      }),
      partSize: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "start.response.partSize",
        schema: z.number().int().positive(),
      }),
      partCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "start.response.partCount",
        schema: z.number().int().positive(),
      }),
    },
  }),
  successTypes: {
    title: "start.success.title",
    description: "start.success.description",
  },
  examples: {
    requests: {
      default: {
        threadId: "550e8400-e29b-41d4-a716-446655440000",
        rootFolderId: DefaultFolderId.PRIVATE,
        filename: "holiday.mp4",
        mimeType: "video/mp4",
        size: 78_643_200,
      },
    },
    responses: {
      default: {
        uploadToken: EXAMPLE_TOKEN,
        partSize: CHAT_LARGE_UPLOAD_PART_BYTES,
        partCount: 10,
      },
    },
  },
});

const { PUT } = createEndpoint({
  scopedTranslation,
  method: Methods.PUT,
  path: ["vibe", "agent", "chat", "uploads"],
  allowedRoles,
  title: "part.title",
  titleShort: "part.title",
  description: "part.description",
  icon: "upload",
  category: "ai",
  subCategory: "chat",
  tags: ["tags.uploads"],
  errorTypes: errorTypes("part"),
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "part.container.title",
    description: "part.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      uploadToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "part.uploadToken.label",
        description: "part.uploadToken.description",
        schema: uploadTokenSchema,
      }),
      partNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "part.partNumber.label",
        description: "part.partNumber.description",
        schema: z.coerce.number().int().min(1).max(CHAT_LARGE_UPLOAD_MAX_PARTS),
      }),
      chunk: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "part.chunk.label",
        description: "part.chunk.description",
        schema: z
          .instanceof(File)
          .refine(
            (file) =>
              file.size > 0 &&
              file.size <= CHAT_LARGE_UPLOAD_UNNAMED_PART_BYTES,
            { message: "part.chunk.validation" },
          ),
      }),

      etag: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "part.response.etag",
        schema: z.string().min(1),
      }),
    },
  }),
  successTypes: {
    title: "part.success.title",
    description: "part.success.description",
  },
  examples: {
    requests: {
      default: {
        uploadToken: EXAMPLE_TOKEN,
        partNumber: 1,
        chunk: new File([new Uint8Array(16)], "part-1", {
          type: "application/octet-stream",
        }),
      },
    },
    responses: {
      default: {
        etag: '"9b2cf535f27731c974343645a3985328"',
      },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["vibe", "agent", "chat", "uploads"],
  allowedRoles,
  title: "complete.title",
  titleShort: "complete.title",
  description: "complete.description",
  icon: "upload",
  category: "ai",
  subCategory: "chat",
  tags: ["tags.uploads"],
  errorTypes: errorTypes("complete"),
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "complete.container.title",
    description: "complete.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      uploadToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "complete.uploadToken.label",
        description: "complete.uploadToken.description",
        schema: uploadTokenSchema,
      }),
      parts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "complete.parts.label",
        description: "complete.parts.description",
        schema: z
          .array(
            z.object({
              partNumber: z
                .number()
                .int()
                .min(1)
                .max(CHAT_LARGE_UPLOAD_MAX_PARTS),
              etag: z.string().min(1).max(200),
            }),
          )
          .min(1)
          .max(CHAT_LARGE_UPLOAD_MAX_PARTS),
      }),

      fileUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete.response.fileUrl",
        schema: z.string(),
      }),
      fileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete.response.fileId",
        schema: z.string(),
      }),
      filename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete.response.filename",
        schema: z.string(),
      }),
      mimeType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete.response.mimeType",
        schema: z.string(),
      }),
      size: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "complete.response.size",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  successTypes: {
    title: "complete.success.title",
    description: "complete.success.description",
  },
  examples: {
    requests: {
      default: {
        uploadToken: EXAMPLE_TOKEN,
        parts: [{ partNumber: 1, etag: '"9b2cf535f27731c974343645a3985328"' }],
      },
    },
    responses: {
      default: {
        fileUrl:
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/550e8400-e29b-41d4-a716-446655440000/7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4",
        fileId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
        filename: "holiday.mp4",
        mimeType: "video/mp4",
        size: 78_643_200,
      },
    },
  },
});

export type ChatUploadStartRequestOutput = typeof POST.types.RequestOutput;
export type ChatUploadStartResponseOutput = typeof POST.types.ResponseOutput;
export type ChatUploadPartRequestOutput = typeof PUT.types.RequestOutput;
export type ChatUploadPartResponseOutput = typeof PUT.types.ResponseOutput;
export type ChatUploadCompleteRequestOutput = typeof PATCH.types.RequestOutput;
export type ChatUploadCompleteResponseOutput =
  typeof PATCH.types.ResponseOutput;

const definitions = { POST, PUT, PATCH };
export default definitions;
