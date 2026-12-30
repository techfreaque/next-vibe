/**
 * Unified Inbox List API Definition
 * Lists messages from any account/folder via the MessengerProvider interface.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MESSENGER_INBOX_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const InboxWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InboxWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "inbox", "list"],
  aliases: [MESSENGER_INBOX_ALIAS] as const,
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "messenger",
  subCategory: "Inbox",
  icon: "inbox",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN],
  defaultWebPinned: [UserRole.ADMIN],
  options: {
    formOptions: {
      autoSubmit: true,
      persistFields: ["accountId", "folderPath"],
    },
  },

  fields: customWidgetObject({
    render: InboxWidget,
    usage: { request: "data", response: true },
    children: {
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "accountId.label",
        description: "accountId.description",
        listEndpoint: async () =>
          (await import("../../accounts/list/definition")).default.GET,
        labelField: "name",
        includeInCacheKey: true,
        columns: 6,
        schema: z
          .union([z.uuid(), z.literal("")])
          .optional()
          .transform((value) => value || undefined),
      }),

      folderPath: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "folderPath.label",
        description: "folderPath.description",
        placeholder: "folderPath.placeholder",
        includeInCacheKey: true,
        columns: 6,
        schema: z.string().optional(),
      }),

      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "widget.search",
        includeInCacheKey: true,
        schema: z.string().trim().max(200).optional(),
      }),
      unreadOnly: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "widget.unread",
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "widget.page",
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(100_000).optional(),
      }),
      conversationOf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messages.messageId.label",
        hidden: true,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
      }),
      attachmentOf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "widget.attachments",
        hidden: true,
        schema: z.uuid().optional(),
        includeInCacheKey: true,
      }),
      attachmentPart: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "widget.attachments",
        hidden: true,
        schema: z
          .string()
          .regex(/^\d+(?:\.\d+)*(?:-\d+)?$/)
          .max(64)
          .optional(),
        includeInCacheKey: true,
      }),
      attachments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z
          .array(
            z.object({
              partId: z.string(),
              filename: z.string(),
              mimeType: z.string(),
              size: z.number(),
              base64: z.base64().optional(),
            }),
          )
          .optional(),
        hidden: true,
      }),
      hasMore: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean().optional(),
        hidden: true,
      }),
      mailbox: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z
          .object({
            accountId: z.uuid(),
            accountName: z.string().optional(),
            folderPath: z.string().optional(),
          })
          .optional(),
        hidden: true,
      }),

      messages: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            accountId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.uuid().optional(),
              hidden: true,
            }),
            accountName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "accountId.label",
              schema: z.string().optional(),
            }),
            hasAttachments: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.boolean().optional(),
              hidden: true,
            }),
            canReply: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.boolean().optional(),
              hidden: true,
            }),
            outgoing: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.boolean().optional(),
              hidden: true,
            }),
            uid: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.uid.label",
              schema: z.number().int(),
            }),
            messageId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.messageId.label",
              schema: z.string(),
            }),
            subject: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.subject.label",
              schema: z.string(),
            }),
            from: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.from.label",
              schema: z.string(),
            }),
            senderName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.string().optional(),
              hidden: true,
            }),
            customer: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              schema: z.object({ id: z.uuid(), name: z.string() }).optional(),
              hidden: true,
            }),
            to: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.to.label",
              schema: z.string(),
            }),
            date: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.date.label",
              schema: z.coerce.date(),
            }),
            isRead: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "messages.isRead.label",
              schema: z.boolean(),
            }),
            isFlagged: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "messages.isFlagged.label",
              schema: z.boolean(),
            }),
            folderPath: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.folderPath.label",
              schema: z.string().optional(),
            }),
            bodyText: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "messages.bodyText.label",
              schema: z.string().optional(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "success.title",
    description: "success.description",
  },

  examples: {
    requests: {
      default: {
        accountId: "00000000-0000-4000-8000-000000000001",
        folderPath: "INBOX",
      },
    },
    responses: {
      default: {
        messages: [
          {
            uid: 1,
            messageId: "msg_abc123",
            subject: "Hello World",
            from: "sender@example.com",
            to: "me@example.com",
            date: new Date("2024-01-07T12:00:00.000Z"),
            isRead: false,
            isFlagged: false,
            folderPath: "INBOX",
            bodyText: "Hello!",
          },
        ],
      },
    },
  },
});

export type InboxListRequestInput = typeof GET.types.RequestInput;
export type InboxListRequestOutput = typeof GET.types.RequestOutput;
export type InboxListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
