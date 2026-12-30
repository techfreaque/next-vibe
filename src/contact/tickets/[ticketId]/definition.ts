/**
 * One of the user's own support tickets with its full conversation: the
 * user's messages and the support team's replies. Internal notes never leave
 * the admin endpoints. `token` (from the link in a support reply mail) opens
 * that one ticket without the requester's session.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { LeadCollection } from "next-vibe/realtime/core/account-collection";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ContactPriority, ContactStatus } from "../../enum";
import { SUPPORT_TICKET_ALIAS, SUPPORT_TICKETS_COLLECTION } from "../constants";
import {
  TicketAuthorType,
  TicketAuthorTypeOptions,
  TicketCategory,
} from "../enum";
import {
  EXAMPLE_MESSAGE_ID,
  EXAMPLE_REPLY_ID,
  EXAMPLE_TICKET_ID,
  ticketErrorTypes,
  ticketMessageAttachmentsField,
  ticketOwnerRoles,
  ticketSummaryFields,
} from "../fields";
import { scopedTranslation } from "../i18n";

const SupportTicketDetailWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketDetailWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contact", "tickets", "[ticketId]"],
  aliases: [SUPPORT_TICKET_ALIAS],
  title: "detail.title",
  titleShort: "detail.titleShort",
  description: "detail.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "message-square",
  tags: ["tags.supportTickets", "tags.bugReports", "tags.featureRequests"],
  allowedRoles: ticketOwnerRoles,
  ui: { kind: "record", recordOf: "support-ticket", scope: "self" },
  options: {
    accountCollection: SUPPORT_TICKETS_COLLECTION,
    leadCollection: LeadCollection.SUPPORT,
    queryOptions: { staleTime: 0 },
  },

  fields: customWidgetObject({
    render: SupportTicketDetailWidget,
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
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.accessToken.label",
        description: "fields.accessToken.description",
        hidden: true,
        schema: z.string().min(1).max(128).optional(),
      }),
      attachmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "attachments.label",
        hidden: true,
        schema: z.uuid().optional(),
      }),
      ticket: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: ticketSummaryFields,
      }),
      messages: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.id",
              hidden: true,
              schema: z.uuid(),
            }),
            authorType: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              label: "fields.authorType",
              enumOptions: TicketAuthorTypeOptions,
              schema: z.enum(TicketAuthorType),
            }),
            authorName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.authorName",
              schema: z.string().nullable(),
            }),
            attachments: ticketMessageAttachmentsField,
            body: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.body",
              schema: z.string(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              fieldType: FieldDataType.DATETIME,
              label: "fields.createdAt",
              schema: dateSchema,
            }),
          },
        }),
      }),
    },
  }),

  examples: {
    urlPathParams: {
      default: { ticketId: "T-42" },
    },
    requests: {
      default: {},
    },
    responses: {
      default: {
        ticket: {
          id: EXAMPLE_TICKET_ID,
          ticketRef: "T-42",
          title: "Image generation stops halfway in long chats",
          category: TicketCategory.BUG,
          status: ContactStatus.WAITING_FOR_USER,
          priority: ContactPriority.HIGH,
          messageCount: 2,
          lastMessagePreview:
            "Fixed in today's release. Does it work for you now?",
          lastMessageAuthor: TicketAuthorType.SUPPORT,
          lastActivityAt: "2026-12-07T15:20:00.000Z",
          createdAt: "2026-12-06T09:12:00.000Z",
        },
        messages: [
          {
            id: EXAMPLE_MESSAGE_ID,
            authorType: TicketAuthorType.USER,
            authorName: "Flow",
            body: "Image generation stops halfway once a chat has more than 50 messages.",
            createdAt: "2026-12-06T09:12:00.000Z",
          },
          {
            id: EXAMPLE_REPLY_ID,
            authorType: TicketAuthorType.SUPPORT,
            authorName: "Thea",
            body: "Fixed in today's release. Does it work for you now?",
            createdAt: "2026-12-07T15:20:00.000Z",
          },
        ],
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "detail.success.title",
    description: "detail.success.description",
  },
});

export type SupportTicketDetailRequestOutput = typeof GET.types.RequestOutput;
export type SupportTicketDetailResponseOutput = typeof GET.types.ResponseOutput;
export type SupportTicketDetailUrlParams = typeof GET.types.UrlVariablesOutput;
export type SupportTicketMessage =
  SupportTicketDetailResponseOutput["messages"][number];

const endpoints = { GET } as const;
export default endpoints;
