/**
 * The signed-in user's own support tickets: status, latest reply
 * and how many messages each holds. Independent of any chat thread, so the AI
 * can check on its user's bug reports and feature requests by itself.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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
import ticket from "../[ticketId]/definition";
import reply from "../[ticketId]/reply/definition";
import resolve from "../[ticketId]/resolve/definition";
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

const SupportTicketsListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketsListControls })),
);

export const ticketStatusFilters = {
  open: [ContactStatus.NEW, ContactStatus.IN_PROGRESS],
  waiting: [ContactStatus.WAITING_FOR_USER],
  done: [ContactStatus.RESOLVED, ContactStatus.CLOSED],
};

const fields = customWidgetObject({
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
      includeInCacheKey: true,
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
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contact", "tickets", "list"],
  aliases: [SUPPORT_TICKETS_ALIAS, "tickets-list"],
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
    view: {
      rows: "tickets",
      identity: "id",
      title: "title",
      columns: [
        "title",
        "ticketRef",
        "status",
        "category",
        "lastActivityAt",
        "lastMessagePreview",
      ],
      presentation: {
        reference: "ticketRef",
        priority: [
          "status",
          "lastActivityAt",
          "category",
          "lastMessagePreview",
        ],
      },
      filters: ["status"],
      paging: {
        kind: "page",
        page: "paginationInfo.page",
        pageSize: "paginationInfo.limit",
        total: "paginationInfo.totalCount",
      },
      presets: [
        {
          id: "open",
          title: "widget.filters.open",
          request: { status: ticketStatusFilters.open },
        },
        {
          id: "waiting",
          title: "widget.filters.waiting",
          request: { status: ticketStatusFilters.waiting },
        },
        {
          id: "done",
          title: "widget.filters.done",
          request: { status: ticketStatusFilters.done },
        },
      ],
      create: false,
      empty: { title: "widget.emptyTitle", hint: "widget.emptyHint" },
      controls: SupportTicketsListControls,
      open: resourceViewRef(fields, "tickets", ticket.GET, {
        urlPathParams: { ticketId: "ticketRef" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "tickets",
          reply.POST,
          {
            urlPathParams: { ticketId: "ticketRef" },
          },
          { ask: ["message"] },
        ),
        resourceViewRef(
          fields,
          "tickets",
          resolve.POST,
          {
            urlPathParams: { ticketId: "ticketRef" },
          },
          {
            openForm: true,
            when: {
              field: "status",
              in: [...ticketStatusFilters.open, ...ticketStatusFilters.waiting],
            },
          },
        ),
      ],
    },
  },
  options: {
    accountCollection: SUPPORT_TICKETS_COLLECTION,
    leadCollection: LeadCollection.SUPPORT,
    queryOptions: { staleTime: 0 },
  },

  fields,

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
