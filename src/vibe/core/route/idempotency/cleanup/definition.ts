/**
 * Idempotency claim cleanup: deletes idempotent_requests rows past their
 * retention in small batches. Runs hourly as a cron task; admins can run it
 * by hand.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

const serverError = {
  title: "cleanup.errors.server.title" as const,
  description: "cleanup.errors.server.description" as const,
};

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Deleting expired rows again changes nothing.
  resendSafe: true,
  path: ["vibe", "core", "route", "idempotency", "cleanup"],
  aliases: ["idempotency-cleanup"],
  title: "cleanup.post.title" as const,
  titleShort: "cleanup.post.titleShort" as const,
  description: "cleanup.post.description" as const,
  category: "devTools",
  subCategory: "tasksCron",
  icon: "trash",
  tags: ["cleanup.tag" as const],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "cleanup.post.container.title" as const,
    description: "cleanup.post.container.description" as const,
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { response: true },
    children: {
      deleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "cleanup.post.response.deleted" as const,
        schema: z.number().int(),
      }),
      batches: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "cleanup.post.response.batches" as const,
        schema: z.number().int(),
      }),
      retentionHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "cleanup.post.response.retentionHours" as const,
        schema: z.number().int(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: serverError,
    [EndpointErrorTypes.FORBIDDEN]: serverError,
    [EndpointErrorTypes.SERVER_ERROR]: serverError,
    [EndpointErrorTypes.UNKNOWN_ERROR]: serverError,
    [EndpointErrorTypes.VALIDATION_FAILED]: serverError,
    [EndpointErrorTypes.NOT_FOUND]: serverError,
    [EndpointErrorTypes.CONFLICT]: serverError,
    [EndpointErrorTypes.NETWORK_ERROR]: serverError,
    [EndpointErrorTypes.UNSAVED_CHANGES]: serverError,
  },

  successTypes: {
    title: "cleanup.post.success.title" as const,
    description: "cleanup.post.success.description" as const,
  },

  examples: {
    responses: {
      default: { deleted: 1840, batches: 1, retentionHours: 24 },
    },
  },
});

export type IdempotencyCleanupResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
