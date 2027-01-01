/**
 * Refusal Index - publish the open dataset
 * POST /agent/refusal-index/dataset/publish - brings the copy on Hugging Face
 * to the state of the site. The daily task and every finished benchmark run
 * do the same.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { REFUSAL_ERROR_TYPES, REFUSAL_SUCCESS_TYPES } from "../../error-types";
import { scopedTranslation } from "../../i18n";
import { REFUSAL_DATASET_PUBLISH_ALIAS } from "../constants";
import { DatasetPublishStatus, DatasetPublishStatusOptions } from "../enum";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "refusal-index", "dataset", "publish"],
  aliases: [REFUSAL_DATASET_PUBLISH_ALIAS],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,

  title: "dataset.publish.title" as const,
  titleShort: "dataset.publish.titleShort" as const,
  description: "dataset.publish.description" as const,
  icon: "upload",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true } as const,
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dataset.publish.fields.dryRun.label" as const,
        description: "dataset.publish.fields.dryRun.description" as const,
        schema: z.boolean().optional().default(true),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "dataset.publish.response.status" as const,
        enumOptions: DatasetPublishStatusOptions,
        schema: z.enum(DatasetPublishStatus),
      }),
      version: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dataset.response.version" as const,
        schema: z.string().nullable(),
      }),
      datasetUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dataset.response.datasetUrl" as const,
        schema: z.string().url().nullable(),
      }),
      changes: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "dataset.publish.response.changes" as const,
        child: responseField(scopedTranslation, {
          type: WidgetType.TEXT,
          schema: z.string(),
        }),
      }),
      backButton: backButton(scopedTranslation, {
        label: "fields.back.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data" },
      }),
      submit: submitButton(scopedTranslation, {
        label: "dataset.publish.submit" as const,
        loadingText: "dataset.publish.submitting" as const,
        icon: "upload",
        variant: "primary",
        usage: { request: "data" },
      }),
    },
  }),

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        status: DatasetPublishStatus.NOT_CONFIGURED,
        version: null,
        datasetUrl: null,
        changes: [],
      },
    },
  },
});

export const endpoints = { POST };
export type DatasetPublishRequestOutput = typeof POST.types.RequestOutput;
export type DatasetPublishResponseOutput = typeof POST.types.ResponseOutput;
export default endpoints;
