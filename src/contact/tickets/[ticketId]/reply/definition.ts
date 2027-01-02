/**
 * Add a message to one of the user's own tickets. A resolved, closed or
 * waiting ticket opens again, and support gets the message by mail.
 * `token` (from the ticket mail link) allows it without the owner's session.
 */

import { translatedValueSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { mailAttachmentsField } from "@/messenger/system-mailbox/attachment-fields";

import { ContactStatus, ContactStatusOptions } from "../../../enum";
import {
  SUPPORT_TICKET_REPLY_ALIAS,
  TICKET_MESSAGE_MAX_CHARS,
} from "../../constants";
import {
  EXAMPLE_REPLY_ID,
  ticketErrorTypes,
  ticketOwnerRoles,
} from "../../fields";
import { scopedTranslation } from "../../i18n";

const SupportTicketReplyWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketReplyWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact", "tickets", "[ticketId]", "reply"],
  aliases: [SUPPORT_TICKET_REPLY_ALIAS],
  title: "reply.title",
  titleShort: "reply.titleShort",
  description: "reply.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "send",
  tags: ["tags.supportTickets"],
  allowedRoles: [...ticketOwnerRoles, UserRole.AI_ASKS_FIRST] as const,
  requiresConfirmation: true,

  fields: customWidgetObject({
    render: SupportTicketReplyWidget,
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
      message: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "reply.message.label",
        description: "reply.message.description",
        placeholder: "reply.message.placeholder",
        columns: 12,
        schema: z.string().trim().min(2).max(TICKET_MESSAGE_MAX_CHARS),
      }),
      attachments: requestField(scopedTranslation, mailAttachmentsField),
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.accessToken.label",
        description: "fields.accessToken.description",
        hidden: true,
        schema: z.string().min(1).max(128).optional(),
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
    },
  }),

  examples: {
    urlPathParams: {
      default: { ticketId: "T-42" },
    },
    requests: {
      default: {
        message: "Works now, thanks. One more: the retry button still spins.",
      },
    },
    responses: {
      default: {
        success: "Your message is on ticket T-42. Support has it.",
        ticketRef: "T-42",
        ticketStatus: ContactStatus.NEW,
        messageId: EXAMPLE_REPLY_ID,
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "reply.success.title",
    description: "reply.success.description",
  },
});

export type SupportTicketReplyRequestOutput = typeof POST.types.RequestOutput;
export type SupportTicketReplyResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
