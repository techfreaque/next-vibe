/**
 * Our posts and answers on X with their numbers, and the drafts. The list
 * comes from our own tables: only `x-refresh` reads from X, because that costs.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { X_POSTS_ALIAS, X_SIGN_IN_RESULTS } from "../constants";
import {
  EXAMPLE_POST,
  EXAMPLE_STATUS,
  xErrorTypes,
  xPostSchema,
  xRoles,
  xStatusSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const XPostsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XPostsWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["social", "x", "posts"],
  aliases: [X_POSTS_ALIAS],
  title: "posts.title" as const,
  titleShort: "posts.titleShort" as const,
  description: "posts.description" as const,
  icon: "list" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: xRoles,
  ui: { kind: "collection", scope: "platform" },
  options: { queryOptions: { staleTime: 30_000 } },
  fields: customWidgetObject({
    render: XPostsWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.page" as const,
        schema: z.coerce.number().int().min(1).default(1),
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.text" as const,
        hidden: true,
        schema: z.string().trim().max(200).optional(),
      }),
      signIn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "connect.title" as const,
        hidden: true,
        schema: z.enum(X_SIGN_IN_RESULTS).optional(),
      }),

      posts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "posts.titleShort" as const,
        schema: z.array(xPostSchema),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account" as const,
        schema: xStatusSchema,
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.page" as const,
        schema: z.number().int(),
      }),
      pageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.pageCount" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "posts.success" as const,
    description: "posts.description" as const,
  },
  examples: {
    requests: { default: { page: 1 } },
    responses: {
      default: {
        posts: [EXAMPLE_POST],
        status: EXAMPLE_STATUS,
        currentPage: 1,
        pageCount: 1,
      },
    },
  },
});

export type XPostsRequest = typeof GET.types.RequestOutput;
export type XPostsResponse = typeof GET.types.ResponseOutput;

export default { GET };
