/**
 * Delete one of our posts on X, or throw a draft away.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { X_DELETE_ALIAS } from "../../constants";
import { EXAMPLE_POST_ID, xChangeRoles, xErrorTypes } from "../../fields";
import { scopedTranslation } from "../../i18n";

const XDeleteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XDeleteWidget })),
);

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["social", "x", "posts", "[postId]"],
  aliases: [X_DELETE_ALIAS],
  title: "delete.title" as const,
  titleShort: "delete.titleShort" as const,
  description: "delete.description" as const,
  icon: "trash" as const,
  category: "publishing",
  subCategory: "xAccount",
  tags: ["tags.x" as const],
  allowedRoles: xChangeRoles,
  requiresConfirmation: true,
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
    render: XDeleteWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      postId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () => (await import("../definition")).default.GET,
        labelField: "text",
        label: "fields.postId" as const,
        description: "fields.postIdHint" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      deletedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postId" as const,
        schema: z.uuid(),
      }),
      wasPublic: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "enums.state.sent" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "delete.success" as const,
    description: "delete.description" as const,
  },
  examples: {
    urlPathParams: { default: { postId: EXAMPLE_POST_ID } },
    responses: { default: { deletedId: EXAMPLE_POST_ID, wasPublic: true } },
  },
});

export type XDeleteResponse = typeof DELETE.types.ResponseOutput;

export default { DELETE };
