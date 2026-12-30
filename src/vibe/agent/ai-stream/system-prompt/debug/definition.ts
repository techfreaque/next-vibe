/**
 * System Prompt Debug Endpoint
 * Renders the full system prompt the caller would get in a given context.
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
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { DefaultFolderId } from "../../../../core/execution-context";
import { imageGenModelSelectionSchema } from "../../../media/image-generation/models";
import { musicGenModelSelectionSchema } from "../../../media/music-generation/models";
import { videoGenModelSelectionSchema } from "../../../media/video-generation/models";
import { scopedTranslation } from "./i18n";

const SystemPromptDebugWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemPromptDebugWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "ai-stream", "system-prompt", "debug"],
  aliases: ["system-prompt-debug"] as const,
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  icon: "terminal",
  dynamicIcon: () => "terminal" as const,
  statusBadge: {
    loading: {
      label: "get.status.loading" as const,
      color: "bg-yellow-500/10 text-yellow-500",
    },
    done: {
      label: "get.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  category: "ai",
  subCategory: "Tools",
  tags: ["get.tags.debug" as const],
  defaultExpanded: false,
  options: {
    queryOptions: {
      enabled: false,
    },
    formOptions: {
      autoSubmit: false,
    },
  },

  fields: customWidgetObject({
    render: SystemPromptDebugWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      rootFolderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.fields.rootFolderId.label" as const,
        description: "get.fields.rootFolderId.description" as const,
        placeholder: "get.fields.rootFolderId.placeholder" as const,
        options: [
          {
            value: DefaultFolderId.PRIVATE,
            label: "get.fields.rootFolderId.options.private" as const,
          },
          {
            value: DefaultFolderId.SHARED,
            label: "get.fields.rootFolderId.options.shared" as const,
          },
          {
            value: DefaultFolderId.PUBLIC,
            label: "get.fields.rootFolderId.options.public" as const,
          },
          {
            value: DefaultFolderId.INCOGNITO,
            label: "get.fields.rootFolderId.options.incognito" as const,
          },
          {
            value: DefaultFolderId.BACKGROUND,
            label: "get.fields.rootFolderId.options.background" as const,
          },
          {
            value: DefaultFolderId.REMOTE,
            label: "get.fields.rootFolderId.options.remote" as const,
          },
        ],
        schema: z
          .nativeEnum(DefaultFolderId)
          .default(DefaultFolderId.PRIVATE)
          .describe(
            "Folder context: private | public | incognito | cron | shared | support",
          ),
      }),
      memoryDisabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        schema: z.boolean().optional(),
      }),
      memoryLimit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        schema: z.number().optional(),
      }),
      userMessage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.userMessage.label" as const,
        description: "get.fields.userMessage.description" as const,
        placeholder: "get.fields.userMessage.placeholder" as const,
        schema: z
          .string()
          .optional()
          .describe(
            "User message to drive cortex embedding search - what the user would ask",
          ),
      }),
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("../../../chat/threads/definition")).default.GET,
        labelField: "title",
        label: "get.fields.threadId.label" as const,
        description: "get.fields.threadId.description" as const,
        schema: z.string().uuid().optional().describe("Thread ID for context"),
      }),
      skillId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("../../../skills/definition")).default.GET,
        labelField: "name",
        valueField: "skillId",
        label: "get.fields.skillId.label" as const,
        description: "get.fields.skillId.description" as const,
        schema: z.string().optional().describe("Skill ID to inject"),
      }),
      subFolderId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.subFolderId.label" as const,
        description: "get.fields.subFolderId.description" as const,
        placeholder: "get.fields.subFolderId.placeholder" as const,
        schema: z.string().uuid().optional().describe("Sub-folder UUID"),
      }),
      imageGenModelSelection: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.imageGenModelSelection.label" as const,
        description: "get.fields.imageGenModelSelection.description" as const,
        placeholder: "get.fields.imageGenModelSelection.placeholder" as const,
        schema: imageGenModelSelectionSchema
          .nullable()
          .optional()
          .describe("Image gen model selection (from active favorite/chat UI)"),
      }),
      musicGenModelSelection: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.musicGenModelSelection.label" as const,
        description: "get.fields.musicGenModelSelection.description" as const,
        placeholder: "get.fields.musicGenModelSelection.placeholder" as const,
        schema: musicGenModelSelectionSchema
          .nullable()
          .optional()
          .describe("Music gen model selection (from active favorite/chat UI)"),
      }),
      videoGenModelSelection: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.videoGenModelSelection.label" as const,
        description: "get.fields.videoGenModelSelection.description" as const,
        placeholder: "get.fields.videoGenModelSelection.placeholder" as const,
        schema: videoGenModelSelectionSchema
          .nullable()
          .optional()
          .describe("Video gen model selection (from active favorite/chat UI)"),
      }),

      // === RESPONSE ===
      systemPrompt: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.systemPrompt.text" as const,
        schema: z.string().describe("Full leading system prompt"),
      }),
      trailingSystemMessage: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.trailingSystemMessage.text" as const,
        schema: z.string().describe("Trailing system message (cortex context)"),
      }),
      charCount: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.charCount.text" as const,
        schema: z.number().describe("Total character count"),
      }),
      tokenEstimate: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.tokenEstimate.text" as const,
        schema: z.number().describe("Estimated token count (chars / 4)"),
      }),
      cortexDiagnostics: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.cortexDiagnostics.text" as const,
        schema: z
          .object({
            embeddingGenerated: z.boolean(),
            topScores: z.array(
              z.object({
                path: z.string(),
                baseSimilarity: z.number(),
                recencyBoost: z.number(),
                pathWeight: z.number(),
                adjustedScore: z.number(),
                passesThreshold: z.boolean(),
              }),
            ),
          })
          .optional()
          .describe("Raw embedding scores for top 20 matches (debug only)"),
      }),
      messageContextLines: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "get.response.messageContextLines.text" as const,
        schema: z
          .record(z.string(), z.string())
          .optional()
          .describe(
            "Map of messageId → context line string injected by the server (debug only)",
          ),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      private: {
        rootFolderId: DefaultFolderId.PRIVATE,
        userMessage: "What tools can you use?",
      },
      public: {
        rootFolderId: DefaultFolderId.PUBLIC,
        userMessage: "Hello, who are you?",
      },
      incognito: {
        rootFolderId: DefaultFolderId.INCOGNITO,
      },
    },
    responses: {
      default: {
        systemPrompt: "## Identity\nYou are an AI assistant...",
        trailingSystemMessage: "## Cortex (Your Persistent Brain)...",
        charCount: 12400,
        tokenEstimate: 3100,
      },
    },
  },
});

export type SystemPromptDebugResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
