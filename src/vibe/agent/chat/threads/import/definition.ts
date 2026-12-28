/**
 * Chat History Import API Definition
 * POST /vibe/agent/chat/threads/import
 *
 * Import a ChatGPT or Claude `conversations.json` export into private threads
 * owned by the caller, inside one "Imported from <source>" folder. Format is
 * auto-detected. Nothing in the file is executed or fetched. Idempotent per
 * user + conversation: importing the same file again skips existing threads.
 * Free: no credits, no AI calls.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CHAT_LARGE_UPLOAD_MAX_PARTS } from "../../uploads/constants";
import { CHAT_IMPORT_ALIAS, CHAT_IMPORT_MAX_BYTES } from "./constants";
import { ChatImportSource, ChatImportSourceDB } from "./enum";
import { scopedTranslation } from "./i18n";

const ChatImportContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ChatImportContainer })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "threads", "import"],
  aliases: [CHAT_IMPORT_ALIAS] as const,
  // Signed-in users only. AI tools cannot pass an export file.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
  ] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "upload",
  category: "ai",
  subCategory: "threadsManagement",
  tags: ["tags.threads" as const, "tags.import" as const],

  fields: customWidgetObject({
    render: ChatImportContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      // CLI compatibility for raw JSON. Browser files use the upload receipt.
      conversations: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "post.conversations.label" as const,
        description: "post.conversations.description" as const,
        accept: ".json,.zip,application/json,application/zip",
        columns: 12,
        schema: z.string().max(CHAT_IMPORT_MAX_BYTES).optional(),
      }),
      uploadToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        hidden: true,
        schema: z.string().min(20).max(4096).optional(),
      }),
      parts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        hidden: true,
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
          .max(CHAT_LARGE_UPLOAD_MAX_PARTS)
          .optional(),
      }),

      // === RESPONSE ===
      source: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.source.content" as const,
        schema: z.enum(ChatImportSourceDB),
      }),
      imported: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.imported.content" as const,
        schema: z.number().int(),
      }),
      duplicates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.duplicates.content" as const,
        schema: z.number().int(),
      }),
      messages: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.messages.content" as const,
        schema: z.number().int(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failed.content" as const,
        schema: z.number().int(),
      }),
      remaining: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.remaining.content" as const,
        schema: z.number().int(),
      }),
      failedChatNames: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failed.content",
        schema: z.string().optional(),
      }),
      folderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.folderId.content" as const,
        schema: z.uuid(),
      }),
      folderUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.folderUrl.content" as const,
        schema: z.string(),
      }),

      // === BUTTONS ===
      backButton: backButton(scopedTranslation, {
        label: "post.backButton.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data" },
      }),
      submitButton: submitButton(scopedTranslation, {
        label: "post.submitButton.label" as const,
        loadingText: "post.submitButton.loadingText" as const,
        icon: "upload",
        variant: "primary",
        className: "ml-auto",
        usage: { request: "data" },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      claude: {
        conversations:
          '[{"uuid":"5f0c2a8e-1b7d-4c6e-9a3f-2d8b7e6c5a41","name":"Trip plan","created_at":"2025-03-01T10:00:00Z","chat_messages":[{"sender":"human","text":"Plan three days in Lisbon.","created_at":"2025-03-01T10:00:00Z"},{"sender":"assistant","text":"Day 1: Alfama and the castle.","created_at":"2025-03-01T10:00:05Z"}]}]',
      },
    },
    responses: {
      claude: {
        source: ChatImportSource.CLAUDE,
        imported: 1,
        duplicates: 0,
        messages: 2,
        failed: 0,
        remaining: 0,
        folderId: "6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
        folderUrl:
          "/en-US/threads/private/6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
      },
    },
  },
});

export type ChatImportPostRequestOutput = typeof POST.types.RequestOutput;
export type ChatImportPostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
