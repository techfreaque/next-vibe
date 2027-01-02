/**
 * Platform Mailbox - Read one message
 * Full body of one INBOX message by UID. Never marks it as read.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MailListFolder, MailListFolderOptions } from "../enum";
import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import { answeredField } from "../mail-fields";

const SystemMailMessageContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemMailMessageContainer })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "system-mailbox", "message"],
  aliases: [
    "system-mail-read",
    "mail-read",
    "mail-get",
    "mail-message",
  ] as const,
  title: "message.title",
  titleShort: "message.titleShort",
  description: "message.description",
  category: "messenger",
  subCategory: "Messages",
  icon: "mail-open",
  tags: ["tag" as const],
  allowedRoles: [UserRole.ADMIN],

  fields: customWidgetObject({
    render: SystemMailMessageContainer,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),

      messageUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "message.fields.uid.label",
        description: "message.fields.uid.description",
        placeholder: "message.fields.uid.placeholder",
        columns: 12,
        schema: z.coerce.number().int().min(1).max(4294967295),
      }),
      uidValidity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "ops.uidValidity.label",
        description: "ops.uidValidity.description",
        schema: z.coerce.number().int().min(1).max(4294967295).optional(),
      }),
      folder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "inbox.fields.folder.label",
        options: MailListFolderOptions,
        includeInCacheKey: true,
        schema: z.enum(MailListFolder).optional(),
      }),
      selectedFolder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(MailListFolder).optional(),
        hidden: true,
      }),
      inboxUidValidity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.uidValidity.label",
        schema: z.number(),
      }),

      uid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.uid",
        schema: z.coerce.number(),
      }),
      from: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.from",
        schema: z.string(),
      }),
      to: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.to",
        schema: z.string(),
      }),
      subject: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.subject",
        schema: z.string(),
      }),
      date: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.date",
        schema: z.string(),
      }),
      messageId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.messageId",
        schema: z.string(),
      }),
      unread: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.unread",
        schema: z.boolean(),
      }),
      answered: answeredField,
      bodyText: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.bodyText",
        schema: z.string(),
      }),
      attachments: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          title: "message.response.attachments.title",
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            partId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "message.response.attachments.partId",
              schema: z.string(),
            }),
            filename: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "message.response.attachments.filename",
              schema: z.string(),
            }),
            mimeType: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "message.response.attachments.mimeType",
              schema: z.string(),
            }),
            size: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "message.response.attachments.size",
              schema: z.number(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: systemMailboxErrorTypes,

  successTypes: {
    title: "message.success.title",
    description: "message.success.description",
  },

  examples: {
    requests: { default: { messageUid: 42, uidValidity: 12345 } },
    responses: {
      default: {
        uid: 42,
        inboxUidValidity: 12345,
        from: "Someone <someone@example.com>",
        to: "ops@example.com",
        subject: "Re: Deploy finished",
        date: "2026-11-07T08:00:00.000Z",
        messageId: "<abc@example.com>",
        unread: true,
        answered: false,
        bodyText: "Thanks, looks good.\n",
        attachments: [
          {
            partId: "2",
            filename: "invoice.pdf",
            mimeType: "application/pdf",
            size: 24576,
          },
        ],
      },
    },
  },
});

export type SystemMailMessageRequestOutput = typeof GET.types.RequestOutput;
export type SystemMailMessageResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
