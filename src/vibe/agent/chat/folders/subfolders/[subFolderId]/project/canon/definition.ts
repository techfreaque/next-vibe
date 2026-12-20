import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  StoryDetail,
  StoryDetailOptions,
  StoryRetention,
  StoryRetentionOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import {
  eventSchema,
  listFields,
  proposalFields,
  reviewRequestSchema,
  storySchema,
} from "./model";

const StoryCanonWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryCanonWidget })),
);
const StoryProposalWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryProposalWidget })),
);
const StoryReviewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StoryReviewWidget })),
);

const serverError = {
  title: "get.title",
  description: "errors.failed",
} as const;
const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "get.title",
    description: "errors.invalid",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "get.title",
    description: "errors.denied",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "get.title",
    description: "errors.denied",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "get.title",
    description: "errors.missing",
  },
  [EndpointErrorTypes.SERVER_ERROR]: serverError,
  [EndpointErrorTypes.NETWORK_ERROR]: serverError,
  [EndpointErrorTypes.UNKNOWN_ERROR]: serverError,
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "get.title",
    description: "errors.invalid",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "get.title",
    description: "errors.conflict",
  },
} as const;

const common = {
  scopedTranslation,
  path: [
    "vibe",
    "agent",
    "chat",
    "folders",
    "subfolders",
    "[subFolderId]",
    "project",
    "canon",
  ],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN],
  tags: ["get.title"],
  icon: "book-open",
  category: "ai",
  subCategory: "chatOrganization",
  successTypes: { title: "get.title", description: "ui.saved" },
  errorTypes,
} as const;

const subFolderId = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.UUID,
  label: "fields.folder",
  schema: z.uuid(),
});

const examplePath = { subFolderId: "123e4567-e89b-12d3-a456-426614174000" };
const exampleStory = {
  id: "123e4567-e89b-12d3-a456-426614174001",
  threadId: "123e4567-e89b-12d3-a456-426614174002",
  messageId: "123e4567-e89b-12d3-a456-426614174003",
  title: "The lantern at low tide",
  createdAt: "2026-01-15T10:00:00.000Z",
  detailed: false,
  keepSummary: true,
  summary: "Iona reached the lighthouse before the tide turned.",
  proposal: [],
  reviewedAt: null,
  accepted: null,
};

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  aliases: ["project-story-canon"],
  title: "get.title",
  titleShort: "get.title",
  description: "get.description",
  options: {
    formOptions: { autoSubmit: true, debounceMs: 0, persistForm: false },
  },
  fields: customWidgetObject({
    render: StoryCanonWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.page",
        schema: z.coerce.number<number>().int().min(1).max(100000).default(1),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.title",
        schema: listFields.canManage,
      }),
      rootFolderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.folder",
        schema: listFields.rootFolderId,
      }),
      sources: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sources",
        schema: listFields.sources,
      }),
      stories: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.stories",
        schema: listFields.stories,
      }),
      events: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.events",
        schema: listFields.events,
      }),
      entries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.entries",
        schema: listFields.entries,
      }),
      nextPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.page",
        schema: listFields.nextPage,
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: { default: { page: 1 } },
    responses: {
      default: {
        canManage: true,
        rootFolderId: "private",
        sources: [],
        stories: [exampleStory],
        events: [],
        entries: [],
        nextPage: null,
      },
    },
  },
});

async function refreshCanon(
  folderId: string,
  logger: EndpointLogger,
): Promise<void> {
  const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
  await apiClient.refetchEndpoint(GET, logger, {
    urlPathParams: { subFolderId: folderId },
  });
}

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  aliases: ["project-story-closeout"],
  title: "post.title",
  titleShort: "post.title",
  description: "post.description",
  options: {
    mutationOptions: {
      onSuccess: ({ logger, pathParams }) =>
        refreshCanon(pathParams.subFolderId, logger),
    },
  },
  fields: customWidgetObject({
    render: StoryProposalWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.thread",
        schema: proposalFields.threadId,
      }),
      messageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.message",
        schema: proposalFields.messageId,
      }),
      detail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.detail",
        options: StoryDetailOptions,
        schema: proposalFields.detail.default(StoryDetail.BRIEF),
      }),
      retention: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.retention",
        options: StoryRetentionOptions,
        schema: proposalFields.retention.default(StoryRetention.KEEP),
      }),
      summary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.summary",
        schema: proposalFields.summary,
      }),
      changes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.changes",
        schema: proposalFields.changes.default([]),
      }),
      story: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.story",
        schema: storySchema,
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: {
      default: {
        threadId: exampleStory.threadId,
        messageId: exampleStory.messageId,
        summary: exampleStory.summary,
        detail: StoryDetail.BRIEF,
        retention: StoryRetention.KEEP,
        changes: [],
      },
    },
    responses: { default: { story: exampleStory } },
  },
});

const { PATCH } = createEndpoint({
  ...common,
  method: Methods.PATCH,
  aliases: ["project-story-review"],
  title: "patch.title",
  titleShort: "patch.title",
  description: "patch.description",
  options: {
    mutationOptions: {
      onSuccess: ({ logger, pathParams }) =>
        refreshCanon(pathParams.subFolderId, logger),
    },
  },
  fields: customWidgetObject({
    render: StoryReviewWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      subFolderId,
      decision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.decision",
        schema: reviewRequestSchema,
      }),
      story: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.story",
        schema: storySchema.nullable(),
      }),
      event: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.events",
        schema: eventSchema.nullable(),
      }),
    },
  }),
  examples: {
    urlPathParams: { default: examplePath },
    requests: {
      default: {
        decision: { action: "review", storyId: exampleStory.id, accepted: [] },
      },
    },
    responses: {
      default: {
        story: {
          ...exampleStory,
          reviewedAt: exampleStory.createdAt,
          accepted: [],
        },
        event: null,
      },
    },
  },
});

const definitions = { GET, POST, PATCH };
export default definitions;
