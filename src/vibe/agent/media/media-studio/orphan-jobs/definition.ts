/**
 * Studio Orphan Reaper Endpoint Definition
 * Settles Studio generations left queued/running/saving after the process
 * that owned the run died (deploy recreate, OOM, crash). Run by cron.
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

import {
  STUDIO_ORPHAN_BATCH_SIZE,
  STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
  STUDIO_ORPHAN_THRESHOLD_MINUTES,
} from "./constants";
import { scopedTranslation } from "./i18n";

const serverError = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "media-studio", "orphan-jobs"],
  aliases: ["studio-orphan-reaper"],
  title: "post.title",
  titleShort: "post.titleShort",
  description: "post.description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "refresh-cw",
  tags: ["tags.maintenance"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "post.container.title",
    description: "post.container.description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      thresholdMinutes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.thresholdMinutes.label",
        description: "post.fields.thresholdMinutes.description",
        columns: 3,
        // Never below the longest live poll (the media-job safety bound).
        schema: z.coerce
          .number()
          .int()
          .min(STUDIO_ORPHAN_THRESHOLD_MINUTES)
          .max(10080)
          .default(STUDIO_ORPHAN_THRESHOLD_MINUTES),
      }),
      providerRunningCapMinutes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.providerRunningCapMinutes.label",
        description: "post.fields.providerRunningCapMinutes.description",
        columns: 3,
        schema: z.coerce
          .number()
          .int()
          .min(STUDIO_ORPHAN_THRESHOLD_MINUTES)
          .max(10080)
          .default(STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES),
      }),
      batchSize: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.batchSize.label",
        description: "post.fields.batchSize.description",
        columns: 3,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(200)
          .default(STUDIO_ORPHAN_BATCH_SIZE),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.dryRun.label",
        description: "post.fields.dryRun.description",
        columns: 3,
        schema: z.boolean().default(false),
      }),

      candidates: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.candidates",
        columns: 3,
        schema: z.number(),
      }),
      recovered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.recovered",
        columns: 3,
        schema: z.number(),
      }),
      waiting: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.waiting",
        columns: 3,
        schema: z.number(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.failed",
        columns: 3,
        schema: z.number(),
      }),
      executionTimeMs: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.executionTimeMs",
        columns: 3,
        schema: z.number(),
      }),
      generationIds: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.generationIds",
        columns: 12,
        schema: z.string(),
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
        thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
        providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
        batchSize: STUDIO_ORPHAN_BATCH_SIZE,
        dryRun: true,
      },
    },
    responses: {
      default: {
        candidates: 2,
        recovered: 0,
        waiting: 0,
        failed: 2,
        executionTimeMs: 640,
        generationIds:
          "a010b66e-ad72-450a-b549-5b77c0496200, bb685845-e57f-43f9-97eb-24d2c176ce92",
      },
    },
  },
});

export type StudioOrphanReaperRequest = typeof POST.types.RequestOutput;
export type StudioOrphanReaperResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
