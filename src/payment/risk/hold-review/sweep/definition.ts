import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.WhopHoldSweepWidget,
  })),
);

const count = z.number().int().nonnegative();
const error = { title: "error", description: "error" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "risk", "hold-review", "sweep"],
  aliases: ["whop-hold-sweep"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Providers",
  icon: "clock",
  tags: ["title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CRON_ALLOWED,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dryRun",
        schema: z.boolean().default(true),
      }),
      submit: submitButton(scopedTranslation, {
        label: "submit",
        loadingText: "submit",
        usage: { request: "data" },
      }),
      matched: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "matched",
        schema: count,
      }),
      handled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "handled",
        schema: count,
      }),
      overdue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overdue",
        schema: count,
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: error,
    [EndpointErrorTypes.FORBIDDEN]: error,
    [EndpointErrorTypes.NOT_FOUND]: error,
    [EndpointErrorTypes.VALIDATION_FAILED]: error,
    [EndpointErrorTypes.CONFLICT]: error,
    [EndpointErrorTypes.SERVER_ERROR]: error,
    [EndpointErrorTypes.NETWORK_ERROR]: error,
    [EndpointErrorTypes.UNSAVED_CHANGES]: error,
    [EndpointErrorTypes.UNKNOWN_ERROR]: error,
  },
  successTypes: { title: "submit", description: "description" },
  examples: {
    requests: { default: { dryRun: true } },
    responses: { default: { matched: 2, handled: 0, overdue: 1 } },
  },
});

export type WhopHoldSweepResponse = typeof POST.types.ResponseOutput;
export default { POST };
