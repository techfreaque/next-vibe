/**
 * Favorites Batch-Create API Definition
 * Add several favorites (every variant of the skills a new user picked during
 * onboarding) in one request. One POST per variant meant ~40 sequential writes
 * per signup on a phone, any of which could be lost mid-onboarding; one batch
 * is one request and one idempotency key, so a resend replays the first
 * answer instead of creating the favorites again.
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

import { FAVORITES_CREATE_BATCH_ALIAS } from "../constants";
import favoriteCreateDefinitions from "../create/definition";
import { scopedTranslation } from "./i18n";

/** Upper bound of one batch: every variant of every built-in skill fits. */
export const FAVORITES_CREATE_BATCH_MAX = 200;

const FavoritesCreateBatchWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FavoritesCreateBatchWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "skills", "favorites", "create-batch"],
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  allowedClientRoles: [UserRole.PUBLIC] as const, // public users via client route

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "star" as const,
  category: "ai",
  subCategory: "chatFavorites",
  tags: ["tags.favorites" as const],

  aliases: [FAVORITES_CREATE_BATCH_ALIAS],

  fields: customWidgetObject({
    render: FavoritesCreateBatchWidget,
    usage: { request: "data", response: true } as const,
    children: {
      favorites: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "post.favorites.label" as const,
        description: "post.favorites.description" as const,
        schema: z
          .array(favoriteCreateDefinitions.POST.requestSchema)
          .min(1)
          .max(FAVORITES_CREATE_BATCH_MAX),
      }),
      created: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(z.object({ id: z.string(), skillId: z.string() })),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.array(z.string()),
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
      createBatch: {
        favorites: [
          { skillId: "thea__cheap" },
          { skillId: "thea__uncensored" },
          { skillId: "coder__sol" },
        ],
      },
    },
    responses: {
      createBatch: {
        created: [
          { id: "thea-cheap", skillId: "thea__cheap" },
          { id: "thea-uncensored", skillId: "thea__uncensored" },
          { id: "coder-sol", skillId: "coder__sol" },
        ],
        failed: [],
      },
    },
  },
});

export type FavoritesCreateBatchRequestOutput = typeof POST.types.RequestOutput;
export type FavoritesCreateBatchResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
