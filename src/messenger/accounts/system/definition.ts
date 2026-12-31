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

const SystemMailStatus = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemMailStatus })),
);
const SystemMailForm = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemMailForm })),
);

const unavailable = {
  title: "unavailable",
  description: "unavailable",
} as const;

const base = {
  scopedTranslation,
  path: ["messenger", "accounts", "system"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "messenger",
  subCategory: "Accounts",
  icon: "mail",
  tags: ["tag"],
  // It takes a password: for people, not for a model.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: unavailable,
    [EndpointErrorTypes.NETWORK_ERROR]: unavailable,
    [EndpointErrorTypes.UNAUTHORIZED]: unavailable,
    [EndpointErrorTypes.FORBIDDEN]: unavailable,
    [EndpointErrorTypes.NOT_FOUND]: unavailable,
    [EndpointErrorTypes.SERVER_ERROR]: unavailable,
    [EndpointErrorTypes.UNKNOWN_ERROR]: unavailable,
    [EndpointErrorTypes.UNSAVED_CHANGES]: unavailable,
    [EndpointErrorTypes.CONFLICT]: unavailable,
  },
  successTypes: { title: "title", description: "description" },
} as const;

/** True on a development server, which keeps mails instead of sending them. */
const captured = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "captured",
  schema: z.boolean(),
});

const { GET } = createEndpoint({
  ...base,
  method: Methods.GET,
  aliases: ["system-mail"],
  fields: customWidgetObject({
    render: SystemMailStatus,
    usage: { response: true } as const,
    children: {
      sender: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sender.label",
        schema: z.string().nullable(),
      }),
      server: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.host.label",
        schema: z.string().nullable(),
      }),
      captured,
    },
  }),
  examples: {
    responses: {
      default: {
        sender: "office@example.com",
        server: "smtp.example.com",
        captured: false,
      },
    },
  },
});

const { POST } = createEndpoint({
  ...base,
  method: Methods.POST,
  aliases: ["system-mail-save"],
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: SystemMailForm,
    usage: { request: "data", response: true } as const,
    children: {
      sender: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "fields.sender.label",
        description: "fields.sender.hint",
        schema: z.email(),
      }),
      senderName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.senderName.label",
        description: "fields.senderName.hint",
        schema: z.string().trim().min(1).max(200),
      }),
      host: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.host.label",
        description: "fields.host.hint",
        schema: z.string().trim().min(1).max(253),
      }),
      port: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.port.label",
        description: "fields.port.hint",
        schema: z.coerce.number().int().min(1).max(65535).default(587),
      }),
      username: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.username.label",
        description: "fields.username.hint",
        schema: z.string().trim().min(1),
      }),
      password: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.PASSWORD,
        label: "fields.password.label",
        description: "fields.password.hint",
        schema: z.string().min(1),
      }),
      sentTo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.string(),
      }),
      captured,
    },
  }),
  examples: {
    requests: {
      default: {
        sender: "office@example.com",
        senderName: "Example Ltd",
        host: "smtp.example.com",
        port: 587,
        username: "office@example.com",
        password: "your-mail-password",
      },
    },
    responses: { default: { sentTo: "you@example.com", captured: false } },
  },
});

export type SystemMailGetResponseOutput = typeof GET.types.ResponseOutput;
export type SystemMailPostRequestOutput = typeof POST.types.RequestOutput;
export type SystemMailPostResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { GET, POST };
export default endpoints;
