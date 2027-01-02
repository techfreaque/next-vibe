/**
 * The user confirms one of their own tickets is solved: it becomes resolved.
 * A later message from them opens it again.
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

import { ContactStatus, ContactStatusOptions } from "../../../enum";
import { SUPPORT_TICKET_RESOLVE_ALIAS } from "../../constants";
import { ticketErrorTypes, ticketOwnerRoles } from "../../fields";
import { scopedTranslation } from "../../i18n";

const SupportTicketResolveWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupportTicketResolveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact", "tickets", "[ticketId]", "resolve"],
  aliases: [SUPPORT_TICKET_RESOLVE_ALIAS],
  title: "resolve.title",
  titleShort: "resolve.titleShort",
  description: "resolve.description",
  category: "support",
  subCategory: "appMenuTickets",
  icon: "check-circle",
  tags: ["tags.supportTickets"],
  allowedRoles: [...ticketOwnerRoles, UserRole.AI_ASKS_FIRST] as const,
  requiresConfirmation: true,

  fields: customWidgetObject({
    render: SupportTicketResolveWidget,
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
        success:
          "Ticket T-42 is resolved. Write on it any time to open it again.",
        ticketRef: "T-42",
        ticketStatus: ContactStatus.RESOLVED,
      },
    },
  },
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "resolve.success.title",
    description: "resolve.success.description",
  },
});

export type SupportTicketResolveRequestOutput = typeof POST.types.RequestOutput;
export type SupportTicketResolveResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { POST } as const;
export default endpoints;
