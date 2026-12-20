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
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PAYMENT_RISK_RULES_VERSION } from "../rules";
import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentRiskBackfillWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "risk", "backfill"],
  aliases: ["payment-risk-backfill"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "payments",
  subCategory: "Providers",
  icon: "history",
  tags: ["post.tag"],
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
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.limit.label",
        description: "post.fields.limit.description",
        columns: 12,
        schema: z.coerce.number().int().min(1).max(100).default(20),
      }),
      rulesVersion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.rulesVersion",
        schema: z.number().int().nonnegative(),
      }),
      scored: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.scored",
        schema: z.number().int().nonnegative(),
      }),
      remaining: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.remaining",
        schema: z.number().int().nonnegative(),
      }),
      low: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.low",
        schema: z.number().int().nonnegative(),
      }),
      highUnclear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.highUnclear",
        schema: z.number().int().nonnegative(),
      }),
      clear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.clear",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title",
      description: "post.errors.validation.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
  },

  successTypes: {
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: {
      default: { limit: 20 },
    },
    responses: {
      default: {
        rulesVersion: PAYMENT_RISK_RULES_VERSION,
        scored: 20,
        remaining: 50,
        low: 45,
        highUnclear: 3,
        clear: 2,
      },
    },
  },
});

export type PaymentRiskBackfillRequest = typeof POST.types.RequestOutput;
export type PaymentRiskBackfillResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
