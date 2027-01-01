/**
 * Read new answers and the numbers of our posts from X. X bills each read,
 * so nothing else in this module does it.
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

import { X_REFRESH_ALIAS } from "../constants";
import { xChangeRoles, xErrorTypes } from "../fields";
import { scopedTranslation } from "../i18n";

const XRefreshWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XRefreshWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["social", "x", "refresh"],
  aliases: [X_REFRESH_ALIAS],
  title: "refresh.title" as const,
  titleShort: "refresh.titleShort" as const,
  description: "refresh.description" as const,
  icon: "refresh-cw" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: xChangeRoles,
  ui: { kind: "action", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { reloadXLists } = await import("../reload-lists");
        await reloadXLists(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: XRefreshWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      posts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "refresh.posts" as const,
        schema: z.boolean().default(true),
      }),
      replies: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "refresh.replies" as const,
        schema: z.boolean().default(true),
      }),
      postsRead: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "refresh.postsRead" as const,
        schema: z.number().int(),
      }),
      newReplies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "refresh.newReplies" as const,
        schema: z.number().int(),
      }),
      costUsd: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.price" as const,
        schema: z.number(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "refresh.success" as const,
    description: "refresh.description" as const,
  },
  examples: {
    requests: { default: { posts: true, replies: true } },
    responses: {
      default: { postsRead: 7, newReplies: 2, costUsd: 0.065 },
    },
  },
});

export type XRefreshRequest = typeof POST.types.RequestOutput;
export type XRefreshResponse = typeof POST.types.ResponseOutput;

export default { POST };
