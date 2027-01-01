/**
 * Write a post or an answer on X. Without `send` it is only checked and
 * saved as a draft. The same post is never sent twice.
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

import { X_POST_ALIAS } from "../constants";
import {
  EXAMPLE_LINK,
  EXAMPLE_POST,
  EXAMPLE_TEXT,
  xChangeRoles,
  xErrorTypes,
  xPostSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { X_IMAGE_DATA_LENGTH } from "../text";

const XPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.XPostWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["social", "x", "post"],
  aliases: [X_POST_ALIAS],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "send" as const,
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
        const { reloadXLists } = await import("../reload-lists");
        await reloadXLists(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: XPostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      text: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.text" as const,
        description: "fields.textHint" as const,
        schema: z.string().trim().optional(),
      }),
      link: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.link" as const,
        description: "fields.linkHint" as const,
        schema: z.union([z.literal(""), z.url().max(500)]).optional(),
      }),
      image: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.image" as const,
        description: "fields.imageHint" as const,
        // The picker on the web sends the file itself as a data URI.
        schema: z
          .string()
          .trim()
          .refine(
            (value) =>
              value.length <=
              (value.startsWith("data:") ? X_IMAGE_DATA_LENGTH : 2048),
            { message: "post.imageUnusable" },
          )
          .optional(),
      }),
      replyToId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.replyToId" as const,
        description: "fields.replyToIdHint" as const,
        schema: z.string().regex(/^\d+$/u).optional(),
      }),
      /** The message above the form, for the person who answers it. */
      replyToText: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.replyToId" as const,
        hidden: true,
        schema: z.string().optional(),
      }),
      draftId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.draftId" as const,
        description: "fields.draftIdHint" as const,
        schema: z.uuid().optional(),
      }),
      key: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.key" as const,
        description: "fields.keyHint" as const,
        // The prefixes the tool gives by itself stay its own.
        schema: z
          .string()
          .regex(/^(?!(?:post|reply|x):)[a-z\d:-]{3,80}$/u)
          .optional(),
      }),
      send: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.send" as const,
        description: "fields.sendHint" as const,
        schema: z.boolean().default(false),
      }),

      post: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.titleShort" as const,
        schema: xPostSchema,
      }),
      alreadySent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.alreadySent" as const,
        schema: z.boolean(),
      }),
      characters: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.characters" as const,
        schema: z.number().int(),
      }),
      priceUsd: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.price" as const,
        schema: z.number(),
      }),
    },
  }),
  errorTypes: xErrorTypes,
  successTypes: {
    title: "post.success" as const,
    description: "post.description" as const,
  },
  examples: {
    requests: {
      default: { text: EXAMPLE_TEXT, link: EXAMPLE_LINK, send: false },
    },
    responses: {
      default: {
        post: EXAMPLE_POST,
        alreadySent: false,
        characters: 70,
        priceUsd: 0.2,
      },
    },
  },
});

export type XPostRequest = typeof POST.types.RequestOutput;
export type XPostResponse = typeof POST.types.ResponseOutput;

export default { POST };
