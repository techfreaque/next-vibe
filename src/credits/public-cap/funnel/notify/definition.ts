/**
 * Free-tier "capacity is back" mails.
 * POST (cron, top of each hour): mail every signed-in visitor who asked for it
 * while the previous hourly slot was full.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const FreeTierNotifyWidget = lazyWidget(() => import("./widget"));
const failed = {
  title: "errors.failed.title",
  description: "errors.failed.description",
} satisfies {
  title: typeof scopedTranslation.ScopedTranslationKey;
  description: typeof scopedTranslation.ScopedTranslationKey;
};

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["credits", "public-cap", "funnel", "notify"],
  aliases: ["free-tier-capacity-notify"],
  title: "title",
  titleShort: "action",
  description: "description",
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "bell",
  tags: ["title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render: FreeTierNotifyWidget,
    usage: { response: true },
    children: {
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sent",
        schema: z.number().int().min(0),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "skipped",
        schema: z.number().int().min(0),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failed,
    [EndpointErrorTypes.FORBIDDEN]: failed,
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NOT_FOUND]: failed,
    [EndpointErrorTypes.CONFLICT]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: { responses: { default: { sent: 3, skipped: 1 } } },
});

export type FreeTierNotifyResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
