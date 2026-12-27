/**
 * Platform Mailbox - Inbox
 * Recent INBOX messages of the platform mailbox (newest first).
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

const SystemMailInboxContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SystemMailInboxContainer })),
);

export const SYSTEM_MAIL_INBOX_DEFAULTS = { limit: 20, unreadOnly: false };

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "system-mailbox", "inbox"],
  aliases: ["system-mail-inbox", "mail-inbox", "mail-list"] as const,
  title: "inbox.title",
  titleShort: "inbox.titleShort",
  description: "inbox.description",
  category: "messenger",
  subCategory: "Providers",
  icon: "inbox",
  tags: ["tag" as const],
  allowedRoles: [UserRole.ADMIN],
  options: { formOptions: { autoSubmit: true, persistForm: false } },

  fields: customWidgetObject({
    render: SystemMailInboxContainer,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),

      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "inbox.fields.limit.label",
        description: "inbox.fields.limit.description",
        placeholder: "inbox.fields.limit.placeholder",
        columns: 6,
        includeInCacheKey: true,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(200)
          .default(SYSTEM_MAIL_INBOX_DEFAULTS.limit),
      }),
      unreadOnly: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "inbox.fields.unreadOnly.label",
        description: "inbox.fields.unreadOnly.description",
        columns: 6,
        includeInCacheKey: true,
        schema: z.boolean().default(SYSTEM_MAIL_INBOX_DEFAULTS.unreadOnly),
      }),

      beforeUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "inbox.fields.beforeUid.label",
        description: "inbox.fields.beforeUid.description",
        columns: 12,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(4_294_967_295).optional(),
      }),

      folder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "inbox.fields.folder.label",
        description: "inbox.fields.folder.description",
        options: MailListFolderOptions,
        columns: 12,
        includeInCacheKey: true,
        schema: z.enum(MailListFolder).optional(),
      }),

      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "inbox.widget.search",
        schema: z
          .string()
          .trim()
          .max(200)
          .regex(/^\P{Cc}*$/u)
          .optional(),
        includeInCacheKey: true,
      }),

      messageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "message.response.messageId",
        includeInCacheKey: true,
        schema: z.preprocess(
          (value) => (value === "" ? undefined : value),
          z
            .string()
            .trim()
            .min(1)
            .max(998)
            .regex(/^\P{Cc}+$/u)
            .optional(),
        ),
      }),

      selectedFolder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.enum(MailListFolder).optional(),
        hidden: true,
      }),
      address: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "inbox.response.address",
        schema: z.string(),
      }),
      uidValidity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.uidValidity.label",
        schema: z.number(),
      }),
      unreadCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.unreadCount",
        schema: z.number(),
      }),
      matchingCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.matchingCount",
        schema: z.number(),
      }),
      nextBeforeUid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "inbox.response.nextBeforeUid",
        schema: z.number().optional(),
      }),
      messages: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          title: "inbox.response.messages.title",
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            uid: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.uid",
              schema: z.coerce.number(),
            }),
            from: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.from",
              schema: z.string(),
            }),
            forwardedFrom: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.forwardedFromLabel",
              schema: z.string().optional(),
            }),
            subject: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.subject",
              schema: z.string(),
            }),
            date: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.date",
              schema: z.string(),
            }),
            snippet: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.snippet",
              schema: z.string(),
            }),
            unread: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "inbox.response.messages.unread",
              schema: z.boolean(),
            }),
            answered: answeredField,
          },
        }),
      }),
    },
  }),

  errorTypes: systemMailboxErrorTypes,

  successTypes: {
    title: "inbox.success.title",
    description: "inbox.success.description",
  },

  examples: {
    requests: {
      default: { ...SYSTEM_MAIL_INBOX_DEFAULTS, folder: MailListFolder.INBOX },
    },
    responses: {
      default: {
        address: "ops@example.com",
        uidValidity: 12345,
        unreadCount: 1,
        matchingCount: 1,
        messages: [
          {
            uid: 42,
            from: "Someone <someone@example.com>",
            subject: "Re: Deploy finished",
            date: "2026-11-07T08:00:00.000Z",
            snippet: "Thanks, looks good.",
            unread: true,
            answered: false,
          },
        ],
      },
    },
  },
});

export type SystemMailInboxRequestOutput = typeof GET.types.RequestOutput;
export type SystemMailInboxResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
