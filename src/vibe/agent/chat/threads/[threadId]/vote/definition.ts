import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { success } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const fields = {
  threadId: requestUrlPathParamsField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.UUID,
    label: "post.threadId.label",
    schema: z.uuid(),
  }),
  upvotes: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "post.response.upvotes.content",
    schema: z.number().int().nonnegative(),
  }),
  downvotes: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "post.response.downvotes.content",
    schema: z.number().int().nonnegative(),
  }),
  userVote: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "post.response.userVote.content",
    schema: z.enum(["up", "down", "none"]),
  }),
};

const common = {
  scopedTranslation,
  path: ["vibe", "agent", "chat", "threads", "[threadId]", "vote"],
  icon: "thumbs-up",
  category: "ai",
  tags: ["tags.messages"],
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
      description: "threadVote.signIn",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.incognitoNotAllowed",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title",
      description: "threadVote.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.title",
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
} as const;

const exampleThread = { threadId: "550e8400-e29b-41d4-a716-446655440000" };
const exampleVote = { upvotes: 2, downvotes: 1, userVote: "up" } as const;

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  allowedRoles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN] as const,
  title: "threadVote.read",
  titleShort: "threadVote.score",
  description: "threadVote.read",
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "threadVote.score",
    layoutType: LayoutType.STACKED,
    usage: { request: "urlPathParams", response: true },
    children: fields,
  }),
  successTypes: { title: "threadVote.score", description: "threadVote.read" },
  examples: {
    urlPathParams: { default: exampleThread },
    responses: { default: exampleVote },
  },
});

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  title: "threadVote.cast",
  titleShort: "threadVote.cast",
  description: "threadVote.cast",
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "threadVote.cast",
    layoutType: LayoutType.STACKED,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      ...fields,
      vote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "post.vote.label",
        description: "post.vote.description",
        options: [
          { label: "post.vote.options.upvote", value: "up" },
          { label: "post.vote.options.downvote", value: "down" },
          { label: "post.vote.options.remove", value: "remove" },
        ],
        schema: z.enum(["up", "down", "remove"]),
      }),
    },
  }),
  options: {
    mutationOptions: {
      onSuccess: async ({ pathParams, responseData, logger }) => {
        apiClient.updateEndpointData(GET, logger, () => success(responseData), {
          urlPathParams: pathParams,
        });
        const { default: feed } =
          await import("../../../public-feed/definition");
        await apiClient.refetchEndpointVariants(feed.GET, logger);
      },
    },
  },
  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },
  examples: {
    urlPathParams: { default: exampleThread },
    requests: { default: { vote: "up" } },
    responses: { default: exampleVote },
  },
});

export type ThreadVote = typeof GET.types.ResponseOutput;
export type ThreadVoteDirection = typeof POST.types.RequestOutput.vote;

export default { GET, POST };
