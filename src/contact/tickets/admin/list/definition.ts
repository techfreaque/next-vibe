/**
 * Support queue: every ticket with filters by status, category and priority.
 * In /tools it renders as the Odoo list and a status kanban; on the CLI and
 * for Thea it is a plain queue.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import {
  dashboardViewSchema,
  sensePeriodSchema,
} from "next-vibe/dataflow/dashboard/schema";
import { SharedCollection } from "next-vibe/realtime/core/account-collection";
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
  ContactPriorityOptions,
  ContactStatus,
  ContactStatusOptions,
} from "../../../enum";
import { SUPPORT_TICKETS_ADMIN_ALIAS } from "../../constants";
import {
  TicketAssigneeFilter,
  TicketAssigneeFilterOptions,
  TicketAuthorType,
  TicketCategory,
  TicketCategoryOptions,
} from "../../enum";
import {
  EXAMPLE_TICKET_ID,
  exampleTicketFeedback,
  ticketAdminRoles,
  ticketErrorTypes,
  ticketFeedbackFields,
  ticketSummaryFields,
} from "../../fields";
import { scopedTranslation } from "../../i18n";
import adminTicketDefinition from "../[ticketId]/definition";

const SupportTicketsAdminListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.SupportTicketsAdminListWidget,
  })),
);

const SupportQueueControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportQueueControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "admin.workflow.replyTimes",
});

const fields = customWidgetObject({
  render: SupportTicketsAdminListWidget,
  usage: { request: "data", response: true } as const,
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "admin.workflow.replyTimes",
      figures: "admin.list.countsByStatus",
    }),
    customerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.userId",
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    partnerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.requesterName",
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    beforeCreatedAt: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.createdAt",
      hidden: true,
      includeInCacheKey: true,
      schema: dateSchema.optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "admin.list.search.label",
      description: "admin.list.search.description",
      placeholder: "admin.list.search.placeholder",
      columns: 12,
      schema: z.string().trim().max(200).optional(),
    }),
    needsReply: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "admin.list.presets.needsReply",
      schema: z.boolean().optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.MULTISELECT,
      label: "list.status.label",
      description: "list.status.description",
      placeholder: "list.status.placeholder",
      options: ContactStatusOptions,
      columns: 4,
      schema: z.array(z.enum(ContactStatus)).optional(),
    }),
    category: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.MULTISELECT,
      label: "admin.list.category.label",
      description: "admin.list.category.description",
      placeholder: "admin.list.category.placeholder",
      options: TicketCategoryOptions,
      columns: 4,
      schema: z.array(z.enum(TicketCategory)).optional(),
    }),
    priority: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.MULTISELECT,
      label: "admin.list.priority.label",
      description: "admin.list.priority.description",
      placeholder: "admin.list.priority.placeholder",
      options: ContactPriorityOptions,
      columns: 4,
      schema: z.array(z.enum(ContactPriority)).optional(),
    }),
    assignee: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "admin.list.assignee.label",
      description: "admin.list.assignee.description",
      placeholder: "admin.list.assignee.placeholder",
      options: TicketAssigneeFilterOptions,
      columns: 4,
      schema: z.enum(TicketAssigneeFilter).optional(),
    }),
    tickets: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          ...ticketSummaryFields,
          ...ticketFeedbackFields,
          requesterName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requesterName",
            schema: z.string(),
          }),
          requesterEmail: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requesterEmail",
            schema: z.string().nullable(),
          }),
          isGuest: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isGuest",
            schema: z.boolean(),
          }),
          waitingOnSupport: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.waitingOnSupport",
            schema: z.boolean(),
          }),
          waitingSince: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "admin.list.waitingSince",
            schema: z.coerce.date().nullable().optional(),
          }),
          assigneeName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assignee",
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
    needsReplyCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "admin.list.presets.needsReply",
      schema: z.number(),
    }),
    waitingPeople: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "admin.list.presets.needsReply",
      hidden: true,
      schema: z.number().optional(),
    }),
    waitingByPerson: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "admin.workflow.byPerson",
      hidden: true,
      schema: z
        .array(
          z.object({
            name: z.string(),
            waitingSince: z.coerce.date(),
            tickets: z.array(
              z.object({
                ticketRef: z.string(),
                title: z.string(),
                status: z.enum(ContactStatus),
                waitingSince: z.coerce.date().nullable(),
              }),
            ),
          }),
        )
        .optional(),
    }),
    countsByStatus: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "admin.list.countsByStatus",
      hidden: true,
      schema: z.object({
        new: z.number(),
        inProgress: z.number(),
        waitingForUser: z.number(),
        resolved: z.number(),
        closed: z.number(),
      }),
    }),
    replyPeriod: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "admin.workflow.replyTimes",
      hidden: true,
      includeInCacheKey: true,
      schema: sensePeriodSchema.optional(),
    }),
    firstReplyTime: senseFigureField(scopedTranslation, "scalar", {
      label: "admin.workflow.averageReplyTime",
    }),
    longestReplyTimes: senseFigureField(scopedTranslation, "records", {
      label: "admin.workflow.longestReplyTimes",
    }),
    openTickets: senseFigureField(scopedTranslation, "scalar", {
      label: "admin.list.openTickets",
    }),
    waitingTickets: senseFigureField(scopedTranslation, "scalar", {
      label: "admin.list.presets.waiting",
    }),
    closedTickets: senseFigureField(scopedTranslation, "scalar", {
      label: "admin.list.completedTickets",
    }),
    ticketsNeedingReply: senseFigureField(scopedTranslation, "scalar", {
      label: "admin.list.presets.needsReply",
    }),
    paginationInfo: paginationField({ order: 2 }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contact", "tickets", "admin", "list"],
  aliases: [SUPPORT_TICKETS_ADMIN_ALIAS],
  title: "admin.list.title",
  titleShort: "admin.list.titleShort",
  description: "admin.list.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "inbox",
  tags: ["tags.supportTickets", "tags.supportQueue"],
  allowedRoles: ticketAdminRoles,
  options: {
    sharedCollection: SharedCollection.SUPPORT_QUEUE,
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  ui: {
    kind: "collection",
    recordOf: "support-ticket",
    scope: "platform",
    view: {
      controls: SupportQueueControls,
      rows: "tickets",
      identity: "id",
      title: "title",
      presentation: {
        reference: "requesterName",
        wrapTitle: true,
        priority: ["ticketRef", "waitingSince", "status"],
      },
      columns: [
        "title",
        "ticketRef",
        "requesterName",
        "waitingSince",
        "status",
        "assigneeName",
        "lastActivityAt",
      ],
      filters: [
        "search",
        "status",
        "category",
        "priority",
        "assignee",
        "needsReply",
      ],
      paging: {
        kind: "page",
        page: "paginationInfo.page",
        pageSize: "paginationInfo.limit",
        total: "paginationInfo.totalCount",
      },
      group: {
        field: "status",
        counts: "countsByStatus",
        filter: "status",
      },
      savable: ["status", "category", "priority", "assignee", "needsReply"],
      presets: [
        {
          id: "needsReply",
          title: "admin.list.presets.needsReply",
          request: { needsReply: true },
          count: "needsReplyCount",
          default: true,
        },
        {
          id: "mine",
          title: "admin.list.presets.mine",
          request: {
            assignee: TicketAssigneeFilter.ME,
            status: [ContactStatus.NEW, ContactStatus.IN_PROGRESS],
          },
        },
        {
          id: "unassigned",
          title: "admin.list.presets.unassigned",
          request: {
            assignee: TicketAssigneeFilter.UNASSIGNED,
            status: [ContactStatus.NEW, ContactStatus.IN_PROGRESS],
          },
        },
        {
          id: "waiting",
          title: "admin.list.presets.waiting",
          request: { status: [ContactStatus.WAITING_FOR_USER] },
        },
        {
          id: "bugs",
          title: "admin.list.presets.bugs",
          request: { category: [TicketCategory.BUG] },
        },
        {
          id: "features",
          title: "admin.list.presets.features",
          request: { category: [TicketCategory.FEATURE_REQUEST] },
        },
      ],
      empty: { title: "admin.list.empty" },
      open: resourceViewRef(fields, "tickets", adminTicketDefinition.GET, {
        urlPathParams: { ticketId: "ticketRef" },
      }),
    },
  },

  fields,

  examples: {
    requests: {
      default: { paginationInfo: { page: 1, limit: 50 } },
      openBugs: {
        status: [ContactStatus.NEW],
        category: [TicketCategory.BUG],
        paginationInfo: { page: 1, limit: 50 },
      },
    },
    responses: {
      default: {
        tickets: [
          {
            ...exampleTicketFeedback,
            id: EXAMPLE_TICKET_ID,
            ticketRef: "T-42",
            title: "Image generation stops halfway in long chats",
            category: TicketCategory.BUG,
            status: ContactStatus.NEW,
            priority: ContactPriority.HIGH,
            messageCount: 1,
            lastMessagePreview:
              "Image generation stops halfway once a chat has more than 50 messages.",
            lastMessageAuthor: TicketAuthorType.USER,
            lastActivityAt: "2026-12-06T09:12:00.000Z",
            createdAt: "2026-12-06T09:12:00.000Z",
            requesterName: "Flow",
            requesterEmail: "flow@example.com",
            isGuest: false,
            waitingOnSupport: true,
            assigneeName: "Thea",
          },
        ],
        needsReplyCount: 1,
        countsByStatus: {
          new: 1,
          inProgress: 0,
          waitingForUser: 0,
          resolved: 0,
          closed: 0,
        },
        paginationInfo: { totalCount: 1, pageCount: 1 },
      },
      openBugs: {
        tickets: [],
        needsReplyCount: 0,
        countsByStatus: {
          new: 0,
          inProgress: 0,
          waitingForUser: 0,
          resolved: 0,
          closed: 0,
        },
        paginationInfo: { totalCount: 0, pageCount: 0 },
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "admin.list.success.title",
    description: "admin.list.success.description",
  },
});

export type SupportTicketsAdminListRequestOutput =
  typeof GET.types.RequestOutput;
export type SupportTicketsAdminListResponseOutput =
  typeof GET.types.ResponseOutput;
export type SupportTicketAdminRow =
  SupportTicketsAdminListResponseOutput["tickets"][number];

const endpoints = { GET } as const;
export default endpoints;
