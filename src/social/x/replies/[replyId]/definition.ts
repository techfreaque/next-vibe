/**
 * Close a message on X that needs no answer, or open it again.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { X_REPLY_DONE_ALIAS } from "../../constants";
import { EXAMPLE_REPLY_ID, xErrorTypes, xRoles } from "../../fields";
import { scopedTranslation } from "../../i18n";

const XReplyDoneWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XReplyDoneWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["social", "x", "replies", "[replyId]"],
  aliases: [X_REPLY_DONE_ALIAS],
  title: "done.title" as const,
  titleShort: "done.titleShort" as const,
  description: "done.description" as const,
  icon: "check-circle" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: xRoles,
  ui: { kind: "action", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { reloadXLists } = await import("../../reload-lists");
        await reloadXLists(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: XReplyDoneWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      replyId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.replyToId" as const,
        description: "fields.replyToIdHint" as const,
        hidden: true,
        schema: z.string().regex(/^\d+$/u),
      }),
      done: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "done.titleShort" as const,
        description: "done.description" as const,
        schema: z.boolean().default(true),
      }),
      savedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.replyToId" as const,
        schema: z.string(),
      }),
      isDone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "done.titleShort" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "done.success" as const,
    description: "done.description" as const,
  },
  examples: {
    urlPathParams: { default: { replyId: EXAMPLE_REPLY_ID } },
    requests: { default: { done: true } },
    responses: { default: { savedId: EXAMPLE_REPLY_ID, isDone: true } },
  },
});

export type XReplyDoneResponse = typeof PATCH.types.ResponseOutput;

export default { PATCH };
