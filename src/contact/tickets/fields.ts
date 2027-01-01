/**
 * Field builders shared by the user and admin ticket endpoints. Every row and
 * detail uses the same names, so the AI, CLI and widgets read one shape.
 * Status and priority values are the contact enums; their labels are mirrored
 * in this scope (status.*, priority.*).
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ProjectTaskStatus } from "@/projects/enum";

import {
  ContactPriority,
  ContactPriorityOptions,
  ContactStatus,
  ContactStatusOptions,
} from "../enum";
import {
  TicketAuthorType,
  TicketAuthorTypeOptions,
  TicketCategory,
  TicketCategoryOptions,
  TicketFeedbackState,
  TicketFeedbackStateOptions,
  TicketImpact,
  TicketImpactOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

type TicketStatusValue = (typeof ContactStatus)[keyof typeof ContactStatus];
type TicketPriorityValue =
  (typeof ContactPriority)[keyof typeof ContactPriority];

const pill = "border-transparent rounded-full";
/** Status colours: open work stands out, finished work recedes. */
export const ticketStatusTone: Record<TicketStatusValue, string> = {
  [ContactStatus.NEW]: `${pill} bg-info/10 text-info`,
  [ContactStatus.IN_PROGRESS]: `${pill} bg-warning/10 text-warning`,
  [ContactStatus.WAITING_FOR_USER]: `${pill} bg-primary/10 text-primary`,
  [ContactStatus.RESOLVED]: `${pill} bg-success/10 text-success`,
  [ContactStatus.CLOSED]: `${pill} bg-muted text-muted-foreground`,
};
export const ticketPriorityTone: Record<TicketPriorityValue, string> = {
  [ContactPriority.LOW]: `${pill} bg-muted font-normal text-muted-foreground`,
  [ContactPriority.MEDIUM]: `${pill} bg-info/10 text-info`,
  [ContactPriority.HIGH]: `${pill} bg-warning/10 text-warning`,
  [ContactPriority.URGENT]: `${pill} bg-destructive/10 text-destructive`,
};
const neutralBadge = `${pill} bg-muted font-normal text-muted-foreground`;

const idField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.id",
  hidden: true,
  schema: z.uuid(),
});
const refField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.ticketRef",
  schema: z.string(),
});
const titleField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.title",
  schema: z.string(),
});
const categoryField = responseField(scopedTranslation, {
  type: WidgetType.BADGE,
  label: "fields.category",
  className: neutralBadge,
  enumOptions: TicketCategoryOptions,
  schema: z.enum(TicketCategory),
});
const statusField = responseField(scopedTranslation, {
  type: WidgetType.BADGE,
  label: "fields.status",
  enumOptions: ContactStatusOptions,
  getClassName: (value: TicketStatusValue) => ticketStatusTone[value],
  schema: z.enum(ContactStatus),
});
const priorityField = responseField(scopedTranslation, {
  type: WidgetType.BADGE,
  label: "fields.priority",
  enumOptions: ContactPriorityOptions,
  getClassName: (value: TicketPriorityValue) => ticketPriorityTone[value],
  schema: z.enum(ContactPriority).nullable(),
});
const messageCountField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.messageCount",
  schema: z.coerce.number(),
});
const previewField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.lastMessagePreview",
  schema: z.string().nullable(),
});
const lastAuthorField = responseField(scopedTranslation, {
  type: WidgetType.BADGE,
  label: "fields.lastMessageAuthor",
  className: neutralBadge,
  enumOptions: TicketAuthorTypeOptions,
  schema: z.enum(TicketAuthorType).nullable(),
});
const lastActivityField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  fieldType: FieldDataType.DATETIME,
  label: "fields.lastActivityAt",
  schema: dateSchema,
});
const createdAtField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  fieldType: FieldDataType.DATETIME,
  label: "fields.createdAt",
  schema: dateSchema,
});

/** Fields every ticket row carries, for the customer and for support. */
export const ticketSummaryFields = {
  id: idField,
  ticketRef: refField,
  title: titleField,
  category: categoryField,
  status: statusField,
  priority: priorityField,
  messageCount: messageCountField,
  lastMessagePreview: previewField,
  lastMessageAuthor: lastAuthorField,
  lastActivityAt: lastActivityField,
  createdAt: createdAtField,
};

/** Support agent a ticket is assigned to (admin views only). */
export const assigneeSchema = z
  .object({ userId: z.uuid(), name: z.string() })
  .nullable();
export const assigneeField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "fields.assignee",
  schema: assigneeSchema,
});

/** The 9 error types, shared by every ticket endpoint. */
export const ticketErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.serverError.title",
    description: "errors.serverError.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title",
    description: "errors.unsavedChanges.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;

/** Who may open their own tickets: everyone who can submit the contact form. */
export const ticketOwnerRoles = [
  UserRole.PUBLIC,
  UserRole.CUSTOMER,
  UserRole.ADMIN,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const ticketAdminRoles = [UserRole.ADMIN] as const;

/** A model reads text from outsiders: only a person answers customers and sets rewards. */
export const ticketAdminChangeRoles = [
  ...ticketAdminRoles,
  UserRole.AI_TOOL_OFF,
] as const;

/** Example ids shared by the endpoint examples. */
export const EXAMPLE_TICKET_ID = "7d1f3c2a-5b6e-4f80-9a1b-2c3d4e5f6a7b";
export const EXAMPLE_MESSAGE_ID = "8e2a4d3b-6c7f-4a91-8b2c-3d4e5f6a7b8c";
export const EXAMPLE_AGENT_ID = "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f";
export const EXAMPLE_REPLY_ID = "9f3b5e4c-7d80-4ba2-9c3d-4e5f6a7b8c9d";

export const ticketFeedbackFields = {
  feedbackImpact: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "feedback.impactLabel",
    enumOptions: TicketImpactOptions,
    schema: z.enum(TicketImpact).nullable(),
  }),
  feedbackTaskTitles: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.tasksLabel",
    schema: z.string(),
  }),
  linkedTasks: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.tasksLabel",
    hidden: true,
    schema: z.array(
      z.object({
        id: z.uuid(),
        title: z.string().nullable(),
        status: z.enum(ProjectTaskStatus).nullable(),
      }),
    ),
  }),
  feedbackState: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "feedback.stateLabel",
    enumOptions: TicketFeedbackStateOptions,
    schema: z.enum(TicketFeedbackState),
  }),
  feedbackGrantedCredits: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "feedback.grantedLabel",
    schema: z.number().nonnegative(),
  }),
};

export const exampleTicketFeedback = {
  feedbackImpact: TicketImpact.BUG,
  feedbackTaskTitles: "Fix image generation in long chats",
  linkedTasks: [
    {
      id: "c709f747-fceb-4225-a367-a608cb160c85",
      title: "Fix image generation in long chats",
      status: ProjectTaskStatus.WAITING_DEPLOY,
    },
  ],
  feedbackState: TicketFeedbackState.WAITING,
  feedbackGrantedCredits: 0,
};

export const ticketMessageAttachmentsField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "attachments.label",
  schema: z.array(z.object({ id: z.uuid(), filename: z.string() })).optional(),
});
