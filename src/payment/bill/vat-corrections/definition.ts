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

import { scopedTranslation } from "../[billId]/vat-correction/i18n";

const render = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.OverdueVatCorrectionsWidget,
  })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "vat-corrections"],
  title: "overdue.title",
  titleShort: "overdue.title",
  description: "overdue.description",
  category: "payments",
  tags: ["tags.payment", "tags.bill"],
  icon: "file-text",
  admin: { role: "automation", hidden: true },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.WEB_OFF,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
    UserRole.CRON_ALLOWED,
  ],
  fields: customWidgetObject({
    render,
    usage: { response: true },
    children: {
      booked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overdue.booked",
        schema: z.number().int().nonnegative(),
      }),
      blocked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "overdue.blocked",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },
  successTypes: {
    title: "overdue.title",
    description: "overdue.description",
  },
  examples: { responses: { default: { booked: 1, blocked: 0 } } },
});

export type OverdueVatCorrectionsResponse = typeof POST.types.ResponseOutput;
export default { POST };
