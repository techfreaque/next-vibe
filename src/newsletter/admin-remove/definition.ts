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

import { scopedTranslation } from "./i18n";
const render = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.AdminRemoveNewsletterWidget,
  })),
);

const failure = {
  title: "title",
  description: "failed",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "admin-remove"],
  aliases: ["newsletter-admin-remove"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "bell-off",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  cli: { firstCliArgKey: "subscriptionId" },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      email: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "email",
        schema: z
          .string()
          .trim()
          .pipe(z.union([z.email(), z.literal("").transform(() => undefined)]))
          .optional(),
      }),
      subscriptionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "subscriptionId",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dryRun",
        description: "dryRunHelp",
        schema: z.boolean().default(true),
      }),
      subscriptionEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "email",
        schema: z.email(),
      }),
      matchedSubscriptionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "subscriptionId",
        schema: z.uuid(),
      }),
      subscriberName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.name",
        schema: z.string().optional(),
      }),
      preview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dryRun",
        schema: z.boolean(),
      }),
      wouldRemove: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "wouldRemove",
        schema: z.boolean(),
      }),
      removed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "removed",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: { title: "title", description: "missing" },
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: {
      default: {
        subscriptionId: "00000000-0000-4000-8000-000000000001",
        dryRun: true,
      },
    },
    responses: {
      default: {
        preview: true,
        wouldRemove: true,
        removed: false,
        subscriptionEmail: "subscriber@example.com",
        matchedSubscriptionId: "00000000-0000-4000-8000-000000000001",
      },
    },
  },
});

export type AdminRemoveInput = typeof POST.types.RequestOutput;
export type AdminRemoveOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
