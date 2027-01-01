/**
 * Support adds a message to a ticket:
 * - REPLY (default): recorded on the ticket and mailed to the user with the
 *   ticket link and "[#T-n]" in the subject, from the support mailbox when
 *   one is configured (so the answer comes back to support). Status becomes
 *   "waiting for customer" unless another status is given.
 * - NOTE: internal, never mailed or shown to the user.
 * - USER_EMAIL: files a mail the user sent (e.g. an answer to a ticket mail)
 *   as the user's message; the ticket opens again.
 *
 * CLI: vibe support-ticket-admin-reply --ticketId=T-42 --body="..."
 * On a remote instance the reply needs the operator's confirmation
 * (requiresConfirmation): answer the prompt, or pass --yes when no terminal
 * can ask, e.g. vibe --thea support-ticket-admin-reply --ticketId=T-42
 * --body="..." --yes
 */

import { translatedValueSchema } from "next-vibe/core/definition/common.schema";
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

import { mailAttachmentsField } from "@/messenger/system-mailbox/attachment-fields";

import { ContactStatus, ContactStatusOptions } from "../../../../enum";
import {
  SUPPORT_TICKET_ADMIN_REPLY_ALIAS,
  TICKET_MESSAGE_MAX_CHARS,
} from "../../../constants";
import { TicketReplyKind, TicketReplyKindOptions } from "../../../enum";
import {
  EXAMPLE_REPLY_ID,
  ticketAdminChangeRoles,
  ticketErrorTypes,
} from "../../../fields";
import { scopedTranslation } from "../../../i18n";

const SupportTicketAdminReplyWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.SupportTicketAdminReplyWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact", "tickets", "admin", "[ticketId]", "reply"],
  aliases: [SUPPORT_TICKET_ADMIN_REPLY_ALIAS],
  title: "admin.reply.title",
  titleShort: "admin.reply.titleShort",
  description: "admin.reply.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "send",
  tags: ["tags.supportTickets", "tags.supportQueue"],
  allowedRoles: ticketAdminChangeRoles,
  requiresConfirmation: true,

  fields: customWidgetObject({
    render: SupportTicketAdminReplyWidget,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      ticketId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.ticketId.label",
        description: "fields.ticketId.description",
        placeholder: "fields.ticketId.placeholder",
        schema: z.string().min(1).max(64),
      }),
      body: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "admin.reply.body.label",
        description: "admin.reply.body.description",
        placeholder: "admin.reply.body.placeholder",
        columns: 12,
        schema: z.string().trim().min(2).max(TICKET_MESSAGE_MAX_CHARS),
      }),
      attachments: requestField(scopedTranslation, mailAttachmentsField),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "admin.reply.kind.label",
        description: "admin.reply.kind.description",
        options: TicketReplyKindOptions,
        columns: 6,
        schema: z.enum(TicketReplyKind).default(TicketReplyKind.REPLY),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "admin.reply.status.label",
        description: "admin.reply.status.description",
        options: ContactStatusOptions,
        columns: 6,
        schema: z.enum(ContactStatus).optional(),
      }),
      allowSecondReply: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "replyProtection.allowSecondReply",
        schema: z.boolean().optional(),
      }),
      secondReplyReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "replyProtection.secondReplyReason",
        schema: z.string().trim().max(1000).optional(),
      }),
      success: responseField(scopedTranslation, {
        type: WidgetType.ALERT,
        schema: translatedValueSchema,
      }),
      ticketRef: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.ticketRef",
        schema: z.string(),
      }),
      ticketStatus: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "fields.status",
        enumOptions: ContactStatusOptions,
        schema: z.enum(ContactStatus),
      }),
      messageId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.id",
        hidden: true,
        schema: z.uuid(),
      }),
      emailDelivered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.emailDelivered",
        schema: z.boolean().nullable(),
      }),
      emailWaiting: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.emailWaiting",
        schema: z.boolean(),
      }),
    },
  }),

  examples: {
    urlPathParams: {
      default: { ticketId: "T-42" },
      note: { ticketId: "T-42" },
    },
    requests: {
      default: {
        body: "Fixed in today's release. Does it work for you now?",
        kind: TicketReplyKind.REPLY,
      },
      note: {
        body: "Reproduced on Atlas. Fix in the next deploy.",
        kind: TicketReplyKind.NOTE,
      },
    },
    responses: {
      default: {
        success: "Reply saved on T-42 and mailed to the customer.",
        ticketRef: "T-42",
        ticketStatus: ContactStatus.WAITING_FOR_USER,
        messageId: EXAMPLE_REPLY_ID,
        emailDelivered: true,
        emailWaiting: false,
      },
      note: {
        success: "Internal note saved on T-42.",
        ticketRef: "T-42",
        ticketStatus: ContactStatus.IN_PROGRESS,
        messageId: EXAMPLE_REPLY_ID,
        emailDelivered: null,
        emailWaiting: false,
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "admin.reply.success.title",
    description: "admin.reply.success.description",
  },
});

export type SupportTicketAdminReplyRequestOutput =
  typeof POST.types.RequestOutput;
export type SupportTicketAdminReplyResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
