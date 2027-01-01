/**
 * Payment accounting capture retry - Definition
 * POST (admin, cron): payment webhooks whose accounting capture or posting
 * did not finish on delivery are captured again with backoff. Same path for
 * Whop, Stripe and NOWPayments. Client+server safe. No server imports.
 */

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

import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CaptureRetryWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "accounting", "capture-retry"],
  aliases: ["payment-accounting-capture-retry"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "payments",
  subCategory: "Providers",
  icon: "receipt",
  tags: ["post.tag"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CRON_ALLOWED,
    UserRole.AI_ASKS_FIRST,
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
        columns: 6,
        schema: z.coerce.number().int().min(1).max(200).default(50),
      }),
      whopPaymentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.whopPaymentId.label",
        description: "post.fields.whopPaymentId.description",
        columns: 6,
        schema: z
          .string()
          .regex(/^pay_[a-zA-Z0-9_]{1,120}$/u)
          .optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 6,
        schema: z.boolean().optional().default(false),
      }),
      dueCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.dueCount",
        schema: z.number().int(),
      }),
      postedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.postedCount",
        schema: z.number().int(),
      }),
      pendingCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.pendingCount",
        schema: z.number().int(),
      }),
      abandonedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.abandonedCount",
        schema: z.number().int(),
      }),
      dryRunApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.dryRun",
        schema: z.boolean(),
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
      default: { limit: 50, dryRun: true },
    },
    responses: {
      default: {
        dueCount: 2,
        postedCount: 1,
        pendingCount: 1,
        abandonedCount: 0,
        dryRunApplied: false,
      },
    },
  },
});

export type CaptureRetryRequestOutput = typeof POST.types.RequestOutput;
export type CaptureRetryResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
