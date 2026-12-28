import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import {
  customWidgetObject,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "providers", "whop", "cli"],
  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "payments",
  subCategory: "Providers",
  icon: "credit-card" as const,
  tags: ["tags.whop" as const, "tags.cli" as const, "tags.webhook" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.WEB_OFF,
    UserRole.MCP_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.PRODUCTION_OFF,
  ],
  aliases: ["whop"],
  timeoutMs: 0,
  cli: { firstCliArgKey: "command" },

  examples: {
    requests: {
      default: { command: "listen", port: 3000 },
    },
    responses: { default: { message: "Whop sandbox listener stopped." } },
  },

  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({ default: m.WhopListenerWidget })),
    ),
    usage: { request: "data", response: true },
    children: {
      command: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "form.fields.command.label",
        schema: z.literal("listen").default("listen"),
      }),
      events: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "form.fields.events.label",
        description: "form.fields.events.description",
        schema: z.string().optional(),
      }),
      checkoutIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "form.fields.checkouts.label",
        description: "form.fields.checkouts.description",
        schema: z
          .string()
          .regex(/^ch_[a-zA-Z0-9]+(?:\s*,\s*ch_[a-zA-Z0-9]+)*$/u)
          .optional(),
      }),
      port: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "form.fields.port.label" as const,
        description: "form.fields.port.description" as const,
        columns: 6,
        schema: z.coerce.number().int().min(1).max(65535).optional(),
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.serverError.title" as const,
      description: "errors.serverError.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
});

export type WhopListenerRequestInput = typeof POST.types.RequestInput;
export type WhopListenerRequestOutput = typeof POST.types.RequestOutput;

const endpoints = { POST };
export default endpoints;
