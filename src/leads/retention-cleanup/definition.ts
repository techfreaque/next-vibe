/**
 * Lead Retention Cleanup Endpoint Definition
 * Deletes visitor leads that never became an account and were inactive for
 * 12 months, with their sessions and dependent rows. Run daily by cron.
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

import { LEAD_RETENTION_BATCH_SIZE } from "./constants";
import { scopedTranslation } from "./i18n";

const serverError = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "retention-cleanup"],
  aliases: ["lead-retention-cleanup"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "trash",
  tags: ["tags.maintenance"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  // The cron runner owns the deadline and sends its cancellation signal.
  timeoutMs: 0,

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      batchSize: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.batchSize.label",
        description: "post.fields.batchSize.description",
        columns: 4,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(LEAD_RETENTION_BATCH_SIZE)
          .default(LEAD_RETENTION_BATCH_SIZE),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 4,
        schema: z.boolean().default(true),
      }),

      cutoff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.cutoff",
        columns: 4,
        schema: z.string(),
      }),
      leadsScanned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.leadsScanned",
        columns: 4,
        schema: z.number(),
      }),
      eligibleLeads: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.eligibleLeads",
        columns: 4,
        schema: z.number(),
      }),
      leadsDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.leadsDeleted",
        columns: 4,
        schema: z.number(),
      }),
      sessionsDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.sessionsDeleted",
        columns: 4,
        schema: z.number(),
      }),
      relatedRowsDeleted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.relatedRowsDeleted",
        columns: 4,
        schema: z.number(),
      }),
      skippedAccountLinked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedAccountLinked",
        columns: 4,
        schema: z.number(),
      }),
      skippedNotGuest: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedNotGuest",
        columns: 4,
        schema: z.number(),
      }),
      skippedNewsletter: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedNewsletter",
        columns: 4,
        schema: z.number(),
      }),
      skippedPaidCredits: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedPaidCredits",
        columns: 4,
        schema: z.number(),
      }),
      skippedCrm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedCrm",
        columns: 4,
        schema: z.number(),
      }),
      skippedPublished: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedPublished",
        columns: 4,
        schema: z.number(),
      }),
      skippedRecentActivity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedRecentActivity",
        columns: 4,
        schema: z.number(),
      }),
      skippedComponentTooLarge: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedComponentTooLarge",
        columns: 4,
        schema: z.number(),
      }),
      skippedChanged: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.skippedChanged",
        columns: 4,
        schema: z.number(),
      }),
      deferred: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.deferred",
        columns: 4,
        schema: z.number(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failed",
        columns: 4,
        schema: z.number(),
      }),
      scanComplete: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.scanComplete",
        columns: 4,
        schema: z.boolean(),
      }),
      executionTimeMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.executionTimeMs",
        columns: 4,
        schema: z.number(),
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
    title: "post.success.title",
    description: "post.success.description",
  },

  examples: {
    requests: {
      default: {
        batchSize: LEAD_RETENTION_BATCH_SIZE,
        dryRun: true,
      },
    },
    responses: {
      default: {
        cutoff: "2025-11-30T00:00:00.000Z",
        leadsScanned: 1200,
        eligibleLeads: 830,
        leadsDeleted: 0,
        sessionsDeleted: 0,
        relatedRowsDeleted: 0,
        skippedAccountLinked: 140,
        skippedNotGuest: 0,
        skippedNewsletter: 12,
        skippedPaidCredits: 3,
        skippedCrm: 0,
        skippedPublished: 5,
        skippedRecentActivity: 210,
        skippedComponentTooLarge: 0,
        skippedChanged: 0,
        deferred: 0,
        failed: 0,
        scanComplete: true,
        executionTimeMs: 2400,
      },
    },
  },
});

export type LeadRetentionCleanupPostRequestOutput =
  typeof POST.types.RequestOutput;
export type LeadRetentionCleanupPostResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
