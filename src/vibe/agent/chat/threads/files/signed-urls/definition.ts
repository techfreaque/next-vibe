/**
 * Signed chat file links: short-lived links to stored chat files for players
 * and downloads that cannot send our cookies (Android media player and
 * download manager, proxy browsers).
 *
 * POST takes the storage paths shown on the page and returns a signed link
 * for each file the caller may read (same access check as the file route).
 * Browser plumbing behind chat media: hidden from AI tools, MCP and CLI.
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

import {
  MAX_CHAT_PASSES,
  MAX_CHATS_PER_REQUEST,
} from "../../../storage/chat-pass/constants";
import { scopedTranslation } from "./i18n";

/** Most links one request may ask for (one page of chat media). */
export const SIGNED_URLS_MAX_PATHS = 50;
export const MAX_INCOGNITO_VIDEO_RECOVERY_MESSAGES = 10;

const incognitoVideoResultsSchema = z.object({
  threadId: z.uuid(),
  messageIds: z
    .array(z.uuid())
    .min(1)
    .max(MAX_INCOGNITO_VIDEO_RECOVERY_MESSAGES),
});

const chatPassSchema = z.string().regex(/^[0-9a-f]{64}$/);

/**
 * Open an incognito chat's media for the current guest id with the proof the
 * browser keeps next to the chat's text (storage/chat-pass).
 */
const openIncognitoChatSchema = z.object({
  threadId: z.uuid(),
  passes: z.array(chatPassSchema).max(MAX_CHAT_PASSES),
});

const openedIncognitoChatSchema = z.object({
  threadId: z.uuid(),
  passes: z.array(chatPassSchema),
});

const recoveredVideoSchema = z.object({
  messageId: z.uuid(),
  videoUrl: z.string(),
});

const signedUrlSchema = z.object({
  /** The storage path as the caller sent it. */
  path: z.string(),
  /** Root-relative signed link to the same file. */
  url: z.string(),
  /** Unix seconds. */
  expiresAt: z.number().int().positive(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "threads", "files", "signed-urls"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.CLI_OFF,
  ] as const,
  title: "post.title",
  titleShort: "post.title",
  description: "post.description",
  icon: "link",
  category: "ai",
  subCategory: "messagesFiles",
  tags: ["tags.files"],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      paths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.paths.label",
        description: "post.paths.description",
        schema: z.array(z.string().min(1).max(512)).max(SIGNED_URLS_MAX_PATHS),
      }),
      incognitoVideoResults: requestField(scopedTranslation, {
        hidden: true,
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: incognitoVideoResultsSchema.optional(),
      }),
      openIncognitoChat: requestField(scopedTranslation, {
        hidden: true,
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: openIncognitoChatSchema.optional(),
      }),
      /** All chats a browser keeps, collected in the background. */
      openIncognitoChats: requestField(scopedTranslation, {
        hidden: true,
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        schema: z
          .array(openIncognitoChatSchema)
          .max(MAX_CHATS_PER_REQUEST)
          .optional(),
      }),
      urls: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.urls",
        schema: z.array(signedUrlSchema),
      }),
      recoveredVideos: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.array(recoveredVideoSchema).optional(),
      }),
      chatPasses: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.array(chatPassSchema).optional(),
      }),
      openedIncognitoChats: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.array(openedIncognitoChatSchema).optional(),
      }),
      refusedPaths: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.array(z.string()).max(SIGNED_URLS_MAX_PATHS).optional(),
      }),
      // Of the refused paths, those that name a file the chat never stored.
      neverStoredPaths: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.array(z.string()).max(SIGNED_URLS_MAX_PATHS).optional(),
      }),
      missingReasons: responseField(scopedTranslation, {
        hidden: true,
        type: WidgetType.TEXT,
        schema: z.record(z.string(), z.number().int().positive()).optional(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title",
      description: "post.errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title",
      description: "post.errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title",
      description: "post.errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title",
      description: "post.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title",
      description: "post.errors.conflict.description",
    },
  },
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    requests: {
      default: {
        paths: [
          "/api/en-GLOBAL/vibe/agent/chat/threads/files/550e8400-e29b-41d4-a716-446655440000/7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4",
        ],
      },
    },
    responses: {
      default: {
        urls: [
          {
            path: "/api/en-GLOBAL/vibe/agent/chat/threads/files/550e8400-e29b-41d4-a716-446655440000/7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4",
            url: "/api/en-GLOBAL/vibe/agent/chat/threads/files/550e8400-e29b-41d4-a716-446655440000/7c9e6679-7425-40de-944b-e07fc1f90ae7.mp4?fileExpires=1766150000&fileSig=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
            expiresAt: 1_766_150_000,
          },
        ],
      },
    },
  },
});

export type SignedChatFileUrlsRequestOutput = typeof POST.types.RequestOutput;
export type SignedChatFileUrlsResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };

export default definitions;
