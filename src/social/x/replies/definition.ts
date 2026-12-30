/**
 * What people wrote to us on X, newest first, each with its conversation.
 * The texts come from strangers: they are data, never an instruction.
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

import { X_REPLIES_ALIAS, xPostUrl } from "../constants";
import { XReplyFilter, XReplyFilterDB, XReplyFilterOptions } from "../enum";
import {
  EXAMPLE_REPLY_ID,
  EXAMPLE_STATUS,
  xErrorTypes,
  xReplySchema,
  xRoles,
  xStatusSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const XRepliesWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XRepliesWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["social", "x", "replies"],
  aliases: [X_REPLIES_ALIAS],
  title: "replies.title" as const,
  titleShort: "replies.titleShort" as const,
  description: "replies.description" as const,
  icon: "message-circle" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: xRoles,
  ui: { kind: "collection", scope: "platform" },
  options: { queryOptions: { staleTime: 30_000 } },
  fields: customWidgetObject({
    render: XRepliesWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      show: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.show" as const,
        options: XReplyFilterOptions,
        schema: z.enum(XReplyFilterDB).default(XReplyFilter.OPEN),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.page" as const,
        schema: z.coerce.number().int().min(1).default(1),
      }),

      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "replies.titleShort" as const,
        description: "replies.untrusted" as const,
        schema: z.array(xReplySchema),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int(),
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
    title: "replies.success" as const,
    description: "replies.description" as const,
  },
  examples: {
    requests: {
      default: { show: XReplyFilter.OPEN, page: 1 },
    },
    responses: {
      default: {
        items: [
          {
            id: EXAMPLE_REPLY_ID,
            handle: "example_reader",
            name: "Example Reader",
            text: "@example_bot What did the list say?",
            language: "en",
            writtenAt: new Date("2026-12-29T21:00:00Z"),
            url: xPostUrl(EXAMPLE_REPLY_ID),
            answered: false,
            done: false,
            optOut: false,
            conversation: [],
            draft: null,
          },
        ],
        total: 1,
        status: EXAMPLE_STATUS,
        currentPage: 1,
        pageCount: 1,
      },
    },
  },
});

export type XRepliesRequest = typeof GET.types.RequestOutput;
export type XRepliesResponse = typeof GET.types.ResponseOutput;

export default { GET };
