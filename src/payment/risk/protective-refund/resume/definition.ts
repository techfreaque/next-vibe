/**
 * Protective refund resume - Definition
 * POST (admin, cron):
 * 1. Credit packs bought on a first-period plan are checked 24 h after the
 *    pack: plan + pack credits used below 10% open the automatic protective
 *    refund case, otherwise the candidate is dropped (Max 2026-12-18).
 * 2. Refunds the provider refused for lack of merchant balance (Whop 400
 *    not_enough_balance) are sent again, and cases a killed process left
 *    half done are carried on. Credits stay until a refund confirms; the customer notice goes out when the case completes.
 * Client+server safe. No server imports.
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
  import("./widget").then((m) => ({ default: m.ProtectiveRefundResumeWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "risk", "protective-refund", "resume"],
  aliases: ["payment-protective-refund-resume"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "payments",
  subCategory: "Providers",
  icon: "rotate-ccw",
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
      packsChecked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.packsChecked",
        schema: z.number().int(),
      }),
      packsRefunded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.packsRefunded",
        schema: z.number().int(),
      }),
      packsDropped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.packsDropped",
        schema: z.number().int(),
      }),
      waitingCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.waitingCount",
        schema: z.number().int(),
      }),
      completedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.completedCount",
        schema: z.number().int(),
      }),
      stillWaitingCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.stillWaitingCount",
        schema: z.number().int(),
      }),
      noticesSent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.noticesSent",
        schema: z.number().int(),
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
        packsChecked: 3,
        packsRefunded: 1,
        packsDropped: 2,
        waitingCount: 2,
        completedCount: 1,
        stillWaitingCount: 1,
        noticesSent: 1,
      },
    },
  },
});

export type ProtectiveRefundResumeRequestOutput =
  typeof POST.types.RequestOutput;
export type ProtectiveRefundResumeResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
