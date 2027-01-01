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

import { scopedTranslation } from "../i18n";

const AlertCasesCheckWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AlertCasesCheckWidget })),
);

const failed = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;
const access = {
  title: "errors.access.title",
  description: "errors.access.description",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "alert-cases", "check"],
  aliases: ["alert-cases-check"],
  title: "check.title",
  titleShort: "check.title",
  description: "check.description",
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
    render: AlertCasesCheckWidget,
    usage: { response: true },
    children: {
      closed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "check.closed",
        schema: z.number().int().min(0),
      }),
      waiting: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "check.waiting",
        schema: z.number().int().min(0),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: access,
    [EndpointErrorTypes.FORBIDDEN]: access,
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NOT_FOUND]: failed,
    [EndpointErrorTypes.CONFLICT]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
  },
  successTypes: { title: "check.title", description: "check.description" },
  examples: { responses: { default: { closed: 1, waiting: 0 } } },
});

export type AlertCasesCheckResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
