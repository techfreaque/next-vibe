/**
 * AI Stream Incognito Resume Endpoint Definition
 *
 * GET  - Fetch any unacknowledged incognito turn delivery owned by the caller.
 * POST - Acknowledge receipt so the server deletes the buffered delivery.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import type { MessageMetadata } from "../../chat/db";
import {
  ChatMessageRole,
  ThreadStreamingState,
  ThreadStreamingStateDB,
} from "../../chat/enum";
import { ChatModelId } from "../models";
import { scopedTranslation } from "./i18n";

const ALLOWED_ROLES = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PUBLIC,
  UserRole.AI_TOOL_OFF,
  UserRole.MCP_OFF,
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "ai-stream", "resume"],
  allowedRoles: ALLOWED_ROLES,

  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "refresh-cw",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.streaming"],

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
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
  },

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "get.container.title",
    description: "get.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      // === REQUEST ===
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.threadId.label",
        description: "get.threadId.description",
        schema: z.string().uuid(),
      }),
      onlySettled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.onlySettled.label",
        description: "get.onlySettled.description",
        schema: z.boolean().optional(),
      }),

      // === RESPONSE ===
      deliveryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.deliveryId",
        schema: z.string().uuid().nullable(),
      }),
      streamingState: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "get.response.streamingState",
        schema: z.enum(ThreadStreamingStateDB).nullable(),
      }),
      messages: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "get.response.messages",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().uuid(),
            }),
            threadId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().uuid(),
            }),
            role: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              schema: z.enum(ChatMessageRole),
            }),
            content: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            parentId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().uuid().nullable(),
            }),
            sequenceId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().uuid().nullable(),
            }),
            authorId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            authorName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            isAI: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              schema: z.boolean(),
            }),
            model: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              schema: z.enum(ChatModelId).nullable(),
            }),
            skill: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            errorType: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            errorMessage: responseField(scopedTranslation, {
              type: WidgetType.ALERT,
              schema: z.string().nullable(),
            }),
            errorCode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().nullable(),
            }),
            metadata: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.custom<MessageMetadata>().nullable(),
            }),
            upvotes: responseField(scopedTranslation, {
              type: WidgetType.STAT,
              schema: z.number(),
            }),
            downvotes: responseField(scopedTranslation, {
              type: WidgetType.STAT,
              schema: z.number(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: dateSchema,
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: dateSchema,
            }),
          },
        }),
      }),
    },
  }),

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: {
      default: {
        threadId: "550e8400-e29b-41d4-a716-446655440000",
      },
    },
    responses: {
      default: {
        deliveryId: null,
        streamingState: ThreadStreamingState.IDLE,
        messages: [],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  resendSafe: true,
  path: ["vibe", "agent", "ai-stream", "resume"],
  allowedRoles: ALLOWED_ROLES,

  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  icon: "check",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.streaming"],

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

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      // === REQUEST ===
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "post.threadId.label",
        description: "post.threadId.description",
        schema: z.string().uuid(),
      }),
      deliveryId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "post.deliveryId.label",
        description: "post.deliveryId.description",
        schema: z.string().uuid().optional(),
      }),

      // === RESPONSE ===
      acknowledged: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.acknowledged",
        schema: z.boolean(),
      }),
    },
  }),

  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: {
      default: {
        threadId: "550e8400-e29b-41d4-a716-446655440000",
        deliveryId: "660e8400-e29b-41d4-a716-446655440000",
      },
    },
    responses: {
      default: {
        acknowledged: true,
      },
    },
  },
});

export type ResumeGetRequestOutput = typeof GET.types.RequestOutput;
export type ResumeGetResponseOutput = typeof GET.types.ResponseOutput;
export type ResumePostRequestOutput = typeof POST.types.RequestOutput;
export type ResumePostResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
