/**
 * Support ticket auto-resolve: tickets waiting for the customer with no
 * answer for TICKET_AUTO_RESOLVE_DAYS become resolved. Runs daily as a cron
 * task; admins can trigger it by hand. A later customer message reopens.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { SUPPORT_TICKETS_AUTO_RESOLVE_ALIAS } from "../constants";
import { ticketAdminRoles, ticketErrorTypes } from "../fields";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact", "tickets", "auto-resolve"],
  aliases: [SUPPORT_TICKETS_AUTO_RESOLVE_ALIAS],
  title: "autoResolve.title",
  titleShort: "autoResolve.titleShort",
  description: "autoResolve.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "check-circle",
  tags: ["tags.supportQueue"],
  allowedRoles: ticketAdminRoles,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "autoResolve.title",
    description: "autoResolve.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "autoResolve.dryRun.label",
        description: "autoResolve.dryRun.description",
        columns: 12,
        schema: z.boolean().optional().default(false),
      }),
      resolved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "autoResolve.resolved",
        schema: z.number().int(),
      }),
      due: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "autoResolve.due",
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: ticketErrorTypes,
  successTypes: {
    title: "autoResolve.success.title",
    description: "autoResolve.success.description",
  },
  examples: {
    requests: { default: { dryRun: false } },
    responses: { default: { resolved: 4, due: 4 } },
  },
});

export type SupportTicketsAutoResolveRequestOutput =
  typeof POST.types.RequestOutput;
export type SupportTicketsAutoResolveResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
