/**
 * Support view of one ticket: requester, full conversation including
 * internal notes (GET), and status/priority/category/assignee changes (PATCH).
 */

import { threadExportDocumentSchema } from "next-vibe/agent/chat/threads/[threadId]/export/format";
import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { Platform } from "next-vibe/platforms/platforms";
import { SharedCollection } from "next-vibe/realtime/core/account-collection";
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

import {
  ContactPriority,
  ContactPriorityOptions,
  ContactStatus,
  ContactStatusOptions,
  ContactSubject,
  ContactSubjectOptions,
} from "../../../enum";
import {
  SUPPORT_TICKET_ADMIN_ALIAS,
  SUPPORT_TICKET_ADMIN_UPDATE_ALIAS,
} from "../../constants";
import {
  TicketAuthorType,
  TicketAuthorTypeOptions,
  TicketCategory,
  TicketCategoryOptions,
  TicketImpact,
  TicketImpactOptions,
} from "../../enum";
import {
  assigneeField,
  EXAMPLE_AGENT_ID,
  EXAMPLE_MESSAGE_ID,
  EXAMPLE_REPLY_ID,
  EXAMPLE_TICKET_ID,
  exampleTicketFeedback,
  ticketAdminChangeRoles,
  ticketAdminRoles,
  ticketErrorTypes,
  ticketFeedbackFields,
  ticketMessageAttachmentsField,
  ticketSummaryFields,
} from "../../fields";
import { scopedTranslation } from "../../i18n";
import {
  staffNotificationIntakeStates,
  staffNotificationStates,
} from "../../staff-notifications/states";

const SupportTicketAdminWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketAdminWidget })),
);

const SupportTicketAdminUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.SupportTicketAdminUpdateWidget,
  })),
);

const ticketIdField = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.ticketId.label",
  description: "fields.ticketId.description",
  placeholder: "fields.ticketId.placeholder",
  schema: z.string().min(1).max(64),
});

const feedbackFields = {
  ...ticketFeedbackFields,
  feedbackSummary: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.summaryLabel",
    schema: z.string().nullable(),
  }),
  feedbackTopUpPromised: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.topUpLabel",
    schema: z.boolean(),
  }),
  feedbackLegacyGrantId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.legacyGrantLabel",
    schema: z.uuid().nullable(),
  }),
};

const EXAMPLE_TICKET = {
  ...exampleTicketFeedback,
  feedbackSummary: null,
  feedbackTopUpPromised: false,
  feedbackLegacyGrantId: null,
  id: EXAMPLE_TICKET_ID,
  ticketRef: "T-42",
  title: "Image generation stops halfway in long chats",
  category: TicketCategory.BUG,
  status: ContactStatus.IN_PROGRESS,
  priority: ContactPriority.HIGH,
  messageCount: 2,
  lastMessagePreview:
    "Image generation stops halfway once a chat has more than 50 messages.",
  lastMessageAuthor: TicketAuthorType.USER,
  lastActivityAt: "2026-12-06T09:12:00.000Z",
  createdAt: "2026-12-06T09:12:00.000Z",
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contact", "tickets", "admin", "[ticketId]"],
  aliases: [SUPPORT_TICKET_ADMIN_ALIAS],
  title: "admin.detail.title",
  titleShort: "admin.detail.titleShort",
  description: "admin.detail.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "message-square",
  tags: ["tags.supportTickets", "tags.supportQueue"],
  allowedRoles: ticketAdminRoles,
  ui: { kind: "record", recordOf: "support-ticket", scope: "platform" },
  options: {
    sharedCollection: SharedCollection.SUPPORT_QUEUE,
    queryOptions: { staleTime: 0 },
  },

  fields: customWidgetObject({
    render: SupportTicketAdminWidget,
    usage: { request: "urlPathParams", response: true } as const,
    children: {
      ticketId: ticketIdField,
      ticket: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          ...ticketSummaryFields,
          ...feedbackFields,
          subject: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "fields.subject",
            enumOptions: ContactSubjectOptions,
            schema: z.enum(ContactSubject),
          }),
          assignee: assigneeField,
        },
      }),
      supportAgents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.supportAgents",
        hidden: true,
        schema: z.array(z.object({ userId: z.uuid(), name: z.string() })),
      }),
      legacyGrants: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "feedback.legacyGrantLabel",
        hidden: true,
        schema: z
          .array(
            z.object({
              id: z.uuid(),
              amount: z.number(),
              createdAt: dateSchema,
            }),
          )
          .optional(),
      }),
      requester: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requesterName",
            schema: z.string(),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requesterEmail",
            schema: z.string().nullable(),
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.userId",
            schema: z.uuid().nullable(),
          }),
          leadId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.leadId",
            schema: z.uuid().nullable(),
          }),
          locale: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.locale",
            schema: z.string().nullable(),
          }),
          page: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.page",
            schema: z.string().nullable(),
          }),
          isGuest: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isGuest",
            schema: z.boolean(),
          }),
        },
      }),
      attachedChat: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.attachedChat",
        schema: z
          .object({
            label: z.string(),
            sharedByUser: z.literal(true),
            snapshot: threadExportDocumentSchema,
            expiresAt: dateSchema,
          })
          .optional(),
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
            emailDelivered: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.emailDelivered",
              schema: z.boolean().nullable(),
            }),
            emailWaiting: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.emailWaiting",
              schema: z.boolean().optional(),
            }),
            staffNotifications: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "staffNotifications.title",
              schema: z
                .array(
                  z.object({
                    intake: z.enum(staffNotificationIntakeStates).nullable(),
                    recipient: z.string().nullable(),
                    messageId: z.string().nullable(),
                    state: z.enum(staffNotificationStates).nullable(),
                    attemptToken: z.uuid().nullable(),
                    nextAttemptAt: dateSchema.nullable(),
                    downstreamFailure: z.boolean(),
                    downstreamDelay: z.boolean(),
                  }),
                )
                .optional(),
            }),
            sourceMailbox: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.sourceMailbox",
              schema: z.string().nullable(),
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
    responses: {
      default: {
        ticket: {
          ...EXAMPLE_TICKET,
          subject: ContactSubject.BUG_REPORT,
          assignee: { userId: EXAMPLE_AGENT_ID, name: "Thea" },
        },
        supportAgents: [{ userId: EXAMPLE_AGENT_ID, name: "Thea" }],
        requester: {
          name: "Flow",
          email: "flow@example.com",
          userId: "3a4b5c6d-7e8f-4a0b-9c1d-2e3f4a5b6c7d",
          leadId: "4b5c6d7e-8f90-4b1c-8d2e-3f4a5b6c7d8e",
          locale: "en-US",
          page: "/en-US/threads/private",
          isGuest: false,
        },
        messages: [
          {
            id: EXAMPLE_MESSAGE_ID,
            authorType: TicketAuthorType.USER,
            authorName: "Flow",
            body: "Image generation stops halfway once a chat has more than 50 messages.",
            emailDelivered: null,
            sourceMailbox: null,
            createdAt: "2026-12-06T09:12:00.000Z",
          },
          {
            id: EXAMPLE_REPLY_ID,
            authorType: TicketAuthorType.NOTE,
            authorName: "Thea",
            body: "Reproduced on Atlas. Fix in the next deploy.",
            emailDelivered: null,
            sourceMailbox: null,
            createdAt: "2026-12-06T11:40:00.000Z",
          },
          {
            id: "6d7e8f90-a1b2-4c3d-8e4f-5a6b7c8d9e0f",
            authorType: TicketAuthorType.SUPPORT,
            authorName: "Support",
            body: "Fixed in today's release. Does it work for you now?",
            emailDelivered: true,
            sourceMailbox: "support@example.com",
            createdAt: "2026-12-06T15:05:00.000Z",
          },
        ],
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "admin.detail.success.title",
    description: "admin.detail.success.description",
  },
});

/** A reward is money: only a person sets it, never an AI, not even after a yes. */
const notForAi = [Platform.AI] as const;

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["contact", "tickets", "admin", "[ticketId]"],
  aliases: [SUPPORT_TICKET_ADMIN_UPDATE_ALIAS],
  title: "admin.update.title",
  titleShort: "admin.update.titleShort",
  description: "admin.update.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "pencil",
  tags: ["tags.supportTickets", "tags.supportQueue"],
  allowedRoles: ticketAdminChangeRoles,

  fields: customWidgetObject({
    render: SupportTicketAdminUpdateWidget,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      ticketId: ticketIdField,
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status",
        description: "admin.update.status.description",
        options: ContactStatusOptions,
        columns: 4,
        schema: z.enum(ContactStatus).optional(),
      }),
      priority: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.priority",
        description: "admin.update.priority.description",
        options: ContactPriorityOptions,
        columns: 4,
        schema: z.enum(ContactPriority).optional(),
      }),
      category: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.category",
        description: "admin.update.category.description",
        options: TicketCategoryOptions,
        columns: 4,
        schema: z.enum(TicketCategory).optional(),
      }),
      assignedToUserId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/users/list/definition")).default.GET,
        labelField: "privateName",
        label: "fields.assignee",
        description: "admin.update.assignee.description",
        columns: 12,
        schema: z.uuid().nullable().optional(),
      }),
      feedbackImpact: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        hiddenForPlatforms: notForAi,
        fieldType: FieldDataType.SELECT,
        label: "feedback.impactLabel",
        options: TicketImpactOptions,
        schema: z.enum(TicketImpact).nullable().optional(),
      }),
      feedbackTaskIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        hiddenForPlatforms: notForAi,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "feedback.tasksLabel",
        description: "feedback.tasksHelp",
        schema: z.array(z.uuid()).max(50).optional(),
      }),
      feedbackSummary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "feedback.summaryLabel",
        description: "feedback.summaryHelp",
        schema: z.string().trim().max(800).nullable().optional(),
      }),
      feedbackTopUpPromised: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        hiddenForPlatforms: notForAi,
        fieldType: FieldDataType.BOOLEAN,
        label: "feedback.topUpLabel",
        description: "feedback.topUpHelp",
        schema: z.boolean().optional(),
      }),
      feedbackLegacyGrantId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        hiddenForPlatforms: notForAi,
        fieldType: FieldDataType.TEXT,
        label: "feedback.legacyGrantLabel",
        description: "feedback.legacyGrantHelp",
        schema: z.uuid().nullable().optional(),
      }),
      ticket: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          ...ticketSummaryFields,
          ...feedbackFields,
          assignee: assigneeField,
        },
      }),
    },
  }),

  examples: {
    urlPathParams: {
      default: { ticketId: "T-42" },
    },
    requests: {
      default: {
        status: ContactStatus.IN_PROGRESS,
        priority: ContactPriority.HIGH,
        assignedToUserId: EXAMPLE_AGENT_ID,
        feedbackImpact: TicketImpact.BUG,
        feedbackTaskIds: exampleTicketFeedback.linkedTasks.map(
          (task) => task.id,
        ),
        feedbackSummary: "Image generation now finishes in long chats.",
      },
    },
    responses: {
      default: {
        ticket: {
          ...EXAMPLE_TICKET,
          assignee: { userId: EXAMPLE_AGENT_ID, name: "Thea" },
        },
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "admin.update.success.title",
    description: "admin.update.success.description",
  },
});

export type SupportTicketAdminResponseOutput = typeof GET.types.ResponseOutput;
export type SupportTicketAdminUpdateRequestOutput =
  typeof PATCH.types.RequestOutput;
export type SupportTicketAdminUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;
export type SupportTicketAdminMessage =
  SupportTicketAdminResponseOutput["messages"][number];

const endpoints = { GET, PATCH } as const;
export default endpoints;
