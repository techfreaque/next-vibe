/**
 * Media Studio history (GET)
 * The visitor's generations across the Studio, chat and the /v1 API, newest
 * first, paginated. Guests see what their lead made; incognito chats stay in
 * the browser and are never listed.
 */

import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import { studioSettingsSchema } from "../settings";
import {
  MEDIA_DELETE_ALIAS,
  MEDIA_HISTORY_ALIAS,
  MEDIA_HISTORY_SOURCES,
} from "./constants";
import { scopedTranslation } from "./i18n";

const MediaHistoryWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MediaHistoryWidget })),
);
const MediaDeleteWidget = lazyWidget(() =>
  import("./delete-widget").then((m) => ({ default: m.MediaDeleteWidget })),
);

const EXAMPLE_ITEM = {
  id: "5d0f6a3e-1c2b-4f5a-9e8d-7c6b5a4f3e2d",
  kind: "image" as const,
  title: "A lighthouse in a storm, oil painting",
  createdAt: "2026-11-20T18:30:00.000Z",
  status: "completed" as const,
  deletable: true,
  url: "storage://studio/lighthouse.png",
  transcript: null,
  credits: 0.7,
  model: "z-image-base",
  modelName: "Z Image Base",
  settings: {
    prompt: "A lighthouse in a storm, oil painting",
    model: "z-image-base",
  },
  source: "studio" as const,
  threadId: null,
  rootFolderId: null,
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "media-studio", "history"],
  aliases: [MEDIA_HISTORY_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  icon: "layers",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.studio", "tags.history"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.MCP_VISIBLE,
  ] as const,
  options: {
    formOptions: { autoSubmit: true, debounceMs: 0 },
  },
  channel: { scope: "user" } as const,
  events: {
    "generation-changed": {
      onEvent: async ({ requestData, logger }): Promise<void> => {
        await apiClient.refetchEndpoint(GET, logger, {
          requestData: { kind: requestData.kind },
        });
      },
    },
  },

  fields: customWidgetObject({
    render: MediaHistoryWidget,
    usage: { request: "data", response: true } as const,
    children: {
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.fields.kind.label",
        description: "get.fields.kind.description",
        options: [],
        includeInCacheKey: true,
        schema: z.enum(CREATE_KINDS).optional(),
      }),
      cursor: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.cursor.label",
        description: "get.fields.cursor.description",
        hidden: true,
        schema: z.string().max(200).optional(),
      }),
      requestId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.fields.requestId.label",
        description: "get.fields.requestId.description",
        hidden: true,
        schema: z.string().max(100).optional(),
      }),
      items: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.id",
              schema: z.string(),
            }),
            kind: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.kind",
              schema: z.enum(CREATE_KINDS),
            }),
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.title",
              schema: z.string(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.createdAt",
              schema: dateSchema,
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.status",
              schema: z.enum([
                "queued",
                "running",
                "saving",
                "completed",
                "failed",
              ]),
            }),
            deletable: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.deletable",
              // Older origins can still serve history during a rolling deploy.
              schema: z.boolean().default(false),
            }),
            url: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.url",
              schema: z.string().nullable(),
            }),
            transcript: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.transcript",
              schema: z.string().nullable(),
            }),
            credits: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.credits",
              schema: z.number().nullable(),
            }),
            model: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.model",
              schema: z.string().nullable(),
            }),
            modelName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.modelName",
              schema: z.string().nullable().optional(),
            }),
            settings: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.settings",
              schema: studioSettingsSchema.nullable(),
            }),
            source: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.source",
              schema: z.enum(MEDIA_HISTORY_SOURCES),
            }),
            threadId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.threadId",
              schema: z.string().nullable(),
            }),
            rootFolderId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.rootFolderId",
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
      nextCursor: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.nextCursor",
        schema: z.string().nullable(),
      }),
      paginationInfo: paginationField({ order: 2 }),
    },
  }),

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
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
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },
  examples: {
    requests: {
      default: { paginationInfo: { page: 1, limit: 12 } },
      images: { kind: "image", paginationInfo: { page: 1, limit: 12 } },
    },
    responses: {
      default: {
        items: [EXAMPLE_ITEM],
        nextCursor: null,
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
      images: {
        items: [EXAMPLE_ITEM],
        nextCursor: null,
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
    },
  },
});

export type MediaHistoryRequestOutput = typeof GET.types.RequestOutput;
export type MediaHistoryResponseOutput = typeof GET.types.ResponseOutput;
export type MediaHistoryItem = MediaHistoryResponseOutput["items"][number];

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["vibe", "agent", "media-studio", "history"],
  aliases: [MEDIA_DELETE_ALIAS] as const,
  title: "delete.title",
  titleShort: "delete.action",
  description: "delete.description",
  icon: "trash",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.studio", "tags.history"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.MCP_VISIBLE,
  ] as const,
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        await Promise.all(
          [undefined, ...CREATE_KINDS].map((kind) =>
            apiClient.refetchEndpoint(GET, logger, { requestData: { kind } }),
          ),
        );
      },
    },
  },
  fields: customWidgetObject({
    render: MediaDeleteWidget,
    usage: { request: "data", response: true } as const,
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.response.id",
        description: "delete.idHint",
        schema: z.string().min(1).max(128),
      }),
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.response.source",
        description: "delete.sourceHint",
        options: [
          { value: "studio", label: "widget.source.studio" },
          { value: "chat", label: "widget.source.chat" },
          { value: "api", label: "widget.source.api" },
        ],
        schema: z.enum(MEDIA_HISTORY_SOURCES),
      }),
      deletedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.id",
        schema: z.string(),
      }),
      deletedSource: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.source",
        schema: z.enum(MEDIA_HISTORY_SOURCES),
      }),
    },
  }),
  successTypes: { title: "delete.deleted", description: "delete.deleted" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "delete.invalid",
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
      title: "delete.notFound",
      description: "delete.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "delete.failed",
      description: "delete.failed",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "delete.failed",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "delete.inProgress",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },
  examples: {
    requests: { studio: { id: EXAMPLE_ITEM.id, source: "studio" } },
    responses: {
      studio: { deletedId: EXAMPLE_ITEM.id, deletedSource: "studio" },
    },
  },
});

export type MediaDeleteRequestOutput = typeof DELETE.types.RequestOutput;
export type MediaDeleteResponseOutput = typeof DELETE.types.ResponseOutput;

const mediaHistoryDefinitions = { GET, DELETE } as const;
export default mediaHistoryDefinitions;
