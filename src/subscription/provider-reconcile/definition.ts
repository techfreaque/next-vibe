/**
 * Subscription Reconcile - Definition
 * POST (admin, cron): Stripe and Whop subscriptions that still read
 * active/trialing/past_due after their cancel date or period end are
 * re-read from the provider API and applied through the same handlers as
 * the provider webhook. Client+server safe. No server imports.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const SUBSCRIPTION_RECONCILE_GRACE_HOURS = 24;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["subscription", "provider-reconcile"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "payments",
  subCategory: "Management",
  icon: "refresh-cw",
  tags: ["post.tag"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      graceHours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.graceHours.label",
        description: "post.fields.graceHours.description",
        columns: 4,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(24 * 365)
          .default(SUBSCRIPTION_RECONCILE_GRACE_HOURS),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.limit.label",
        description: "post.fields.limit.description",
        columns: 4,
        schema: z.coerce.number().int().min(1).max(200).default(50),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 4,
        schema: z.boolean().optional().default(false),
      }),

      checkedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.checkedCount",
        schema: z.number(),
      }),
      endedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.endedCount",
        schema: z.number(),
      }),
      updatedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.updatedCount",
        schema: z.number(),
      }),
      failedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failedCount",
        schema: z.number(),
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
      default: { graceHours: 24, limit: 50, dryRun: true },
    },
    responses: {
      default: {
        checkedCount: 3,
        endedCount: 1,
        updatedCount: 1,
        failedCount: 0,
        dryRunApplied: true,
      },
    },
  },
});

export type SubscriptionReconcileRequestOutput =
  typeof POST.types.RequestOutput;
export type SubscriptionReconcileResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
