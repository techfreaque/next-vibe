/**
 * Public Feed API Definition
 * Enriched public thread feed with server-side aggregated stats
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
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ThreadStreamingStateDB } from "../enum";
import { PUBLIC_FEED_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const PublicFeedContainer = lazyWidget(() =>
  import("./widget/widget").then((m) => ({ default: m.PublicFeedContainer })),
);

export const {
  enum: FeedSortMode,
  options: FeedSortModeOptions,
  Value: FeedSortModeValue,
} = createEnumOptions(scopedTranslation, {
  HOT: "sortMode.hot",
  TOP: "sortMode.top",
  NEW: "sortMode.new",
  RISING: "sortMode.rising",
});

export const FeedSortModeDB = [
  FeedSortMode.HOT,
  FeedSortMode.TOP,
  FeedSortMode.NEW,
  FeedSortMode.RISING,
] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "chat", "public-feed"],
  aliases: [PUBLIC_FEED_ALIAS] as const,
  allowedRoles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultWebPinned: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
  ] as const,

  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  icon: "globe",
  category: "ai",
  tags: ["tags.publicFeed" as const],
  ui: { readError: "widget" },

  fields: customWidgetObject({
    render: PublicFeedContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST FIELDS ===
      sortMode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "get.sortMode.label" as const,
        description: "get.sortMode.description" as const,
        columns: 6,
        options: FeedSortModeOptions,
        schema: z
          .union([
            z.enum(FeedSortModeDB),
            z
              .enum(["hot", "top", "new", "rising"])
              .transform(
                (mode): (typeof FeedSortModeDB)[number] => `sortMode.${mode}`,
              ),
          ])
          .default(FeedSortMode.HOT),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.page.label" as const,
        description: "get.page.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).optional().default(1),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.limit.label" as const,
        description: "get.limit.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).max(100).optional().default(20),
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.search.label" as const,
        description: "get.search.description" as const,
        columns: 12,
        schema: z.string().optional(),
      }),
      needsReply: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.needsReply.label" as const,
        description: "get.needsReply.description" as const,
        columns: 6,
        schema: z.boolean().optional(),
      }),

      // === RESPONSE FIELDS ===
      items: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          title: "get.response.items.item.title" as const,
          layoutType: LayoutType.GRID,
          columns: 2,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.id.content" as const,
              schema: z.uuid(),
            }),
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.threadTitle.content" as const,
              schema: z.string(),
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.preview.content" as const,
              schema: z.string().nullable(),
            }),
            folderId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.folderId.content" as const,
              schema: z.uuid().nullable(),
            }),
            folderName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.folderName.content" as const,
              schema: z.string().nullable(),
            }),
            authorId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.authorId.content" as const,
              schema: z.uuid().nullable(),
            }),
            authorName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.authorName.content" as const,
              schema: z.string().nullable(),
            }),
            messageCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.messageCount.content" as const,
              schema: z.number().int().min(0),
            }),
            authorCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.authorCount.content" as const,
              schema: z.number().int().min(0),
            }),
            openingMessageId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label:
                "get.response.items.item.openingMessageId.content" as const,
              schema: z.uuid().nullable(),
            }),
            userVote: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.userVote.content" as const,
              schema: z.enum(["up", "down"]).nullable(),
            }),
            upvotes: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.upvotes.content" as const,
              schema: z.number().int().min(0),
            }),
            downvotes: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.downvotes.content" as const,
              schema: z.number().int().min(0),
            }),
            score: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.score.content" as const,
              schema: z.number().int(),
            }),
            modelNames: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.modelNames.content" as const,
              schema: z.array(z.string()),
            }),
            startedByAI: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.startedByAI.content" as const,
              schema: z.boolean(),
            }),
            lastMessageId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.lastMessageId.content" as const,
              schema: z.uuid().nullable(),
            }),
            lastMessageIsAI: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.lastMessageIsAI.content" as const,
              schema: z.boolean().nullable(),
            }),
            lastMessageIsMine: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label:
                "get.response.items.item.lastMessageIsMine.content" as const,
              schema: z.boolean(),
            }),
            lastMessageAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.lastMessageAt.content" as const,
              schema: dateSchema.nullable(),
            }),
            streamingState: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              content:
                "get.response.items.item.streamingState.content" as const,
              schema: z.enum(ThreadStreamingStateDB),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.createdAt.content" as const,
              schema: dateSchema,
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.items.item.updatedAt.content" as const,
              schema: dateSchema,
            }),
          },
        }),
      }),
      totalCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.totalCount.content" as const,
        schema: z.number().int().min(0),
      }),
      pageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.pageCount.content" as const,
        schema: z.number().int().min(0),
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.currentPage.content" as const,
        schema: z.number().int().min(1),
      }),
      pageSize: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.pageSize.content" as const,
        schema: z.number().int().min(1),
      }),
    },
  }),

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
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
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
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

  examples: {
    requests: {
      default: { sortMode: FeedSortMode.HOT, page: 1, limit: 20 },
      needsReply: {
        sortMode: FeedSortMode.NEW,
        page: 1,
        limit: 20,
        needsReply: true,
      },
    },
    responses: {
      default: {
        items: [],
        totalCount: 0,
        pageCount: 0,
        currentPage: 1,
        pageSize: 20,
      },
    },
  },
});

export default { GET };

// Extract types
export type PublicFeedGetRequestInput = typeof GET.types.RequestInput;
export type PublicFeedGetRequestOutput = typeof GET.types.RequestOutput;
export type PublicFeedGetResponseInput = typeof GET.types.ResponseInput;
export type PublicFeedGetResponseOutput = typeof GET.types.ResponseOutput;
export type PublicFeedItem =
  PublicFeedGetResponseOutput["items"] extends (infer T)[] ? T : never;
