/**
 * The signed-in user's (or guest's) own support tickets: status, latest reply
 * and how many messages each holds. Independent of any chat thread, so the AI
 * can check on its user's bug reports and feature requests by itself.
 */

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
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { paginationField } from "next-vibe/unified-ui/widgets/containers/pagination/types";
import { z } from "zod";

import {
  ContactPriority,
  ContactStatus,
  ContactStatusOptions,
} from "../../enum";
import {
  SUPPORT_TICKETS_ALIAS,
  SUPPORT_TICKETS_COLLECTION,
} from "../constants";
import { TicketAuthorType, TicketCategory } from "../enum";
import {
  EXAMPLE_TICKET_ID,
  ticketErrorTypes,
  ticketOwnerRoles,
  ticketSummaryFields,
} from "../fields";
import { scopedTranslation } from "../i18n";

const SupportTicketsListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketsListWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contact", "tickets", "list"],
  aliases: [SUPPORT_TICKETS_ALIAS],
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "help-circle",
  tags: ["tags.supportTickets", "tags.bugReports", "tags.featureRequests"],
  allowedRoles: ticketOwnerRoles,
  ui: {
    kind: "collection",
    recordOf: "support-ticket",
    scope: "self",
    webPage: { path: "user/support" },
  },
  options: {
    accountCollection: SUPPORT_TICKETS_COLLECTION,
    leadCollection: LeadCollection.SUPPORT,
    queryOptions: { staleTime: 0 },
  },

  fields: customWidgetObject({
    render: SupportTicketsListWidget,
    usage: { request: "data", response: true } as const,
    children: {
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.MULTISELECT,
        label: "list.status.label",
        description: "list.status.description",
        placeholder: "list.status.placeholder",
        options: ContactStatusOptions,
        columns: 12,
        schema: z.array(z.enum(ContactStatus)).optional(),
      }),
      tickets: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: ticketSummaryFields,
        }),
      }),
      openCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.openCount",
        schema: z.coerce.number(),
      }),
      paginationInfo: paginationField({ order: 2 }),
    },
  }),

  examples: {
    requests: {
      default: { paginationInfo: { page: 1, limit: 20 } },
      open: {
        status: [ContactStatus.NEW, ContactStatus.WAITING_FOR_USER],
        paginationInfo: { page: 1, limit: 20 },
      },
    },
    responses: {
      default: {
        tickets: [
          {
            id: EXAMPLE_TICKET_ID,
            ticketRef: "T-42",
            title: "Image generation stops halfway in long chats",
            category: TicketCategory.BUG,
            status: ContactStatus.WAITING_FOR_USER,
            priority: ContactPriority.HIGH,
            messageCount: 3,
            lastMessagePreview:
              "Fixed in today's release. Does it work for you now?",
            lastMessageAuthor: TicketAuthorType.SUPPORT,
            lastActivityAt: "2026-12-07T15:20:00.000Z",
            createdAt: "2026-12-06T09:12:00.000Z",
          },
        ],
        openCount: 1,
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
      open: {
        tickets: [],
        openCount: 0,
        paginationInfo: { totalCount: 0, pageCount: 0 },
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
});

export type SupportTicketsListRequestOutput = typeof GET.types.RequestOutput;
export type SupportTicketsListResponseOutput = typeof GET.types.ResponseOutput;
export type SupportTicketSummary =
  SupportTicketsListResponseOutput["tickets"][number];

const endpoints = { GET } as const;
export default endpoints;
