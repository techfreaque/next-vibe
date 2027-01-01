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

const PublicCapAlertWidget = lazyWidget(() => import("./widget"));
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
  path: ["credits", "public-cap", "alert"],
  aliases: ["free-tier-quota-alert"],
  title: "quotaAlertTitle",
  titleShort: "action",
  description: "description",
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "bell",
  tags: ["quotaAlertTitle"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render: PublicCapAlertWidget,
    usage: { response: true },
    children: {
      alertsSent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "alertsSent",
        schema: z.number().int().min(0).max(2),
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
  examples: { responses: { default: { alertsSent: 1 } } },
});

export type PublicCapAlertResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
