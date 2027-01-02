/**
 * Refusal Index - open dataset (public, read-only)
 * GET /agent/refusal-index/dataset - the tables that are published on
 * Hugging Face, and whether the copy there holds the current state.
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
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { REFUSAL_ERROR_TYPES, REFUSAL_SUCCESS_TYPES } from "../error-types";
import { scopedTranslation } from "../i18n";
import { REFUSAL_DATASET_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "refusal-index", "dataset"],
  allowedInPublicChat: true,
  aliases: [REFUSAL_DATASET_ALIAS],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.ADMIN,
  ] as const,

  title: "dataset.title" as const,
  titleShort: "dataset.titleShort" as const,
  description: "dataset.description" as const,
  icon: "database",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true } as const,
    children: {
      withContent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dataset.fields.withContent.label" as const,
        description: "dataset.fields.withContent.description" as const,
        schema: z.boolean().optional().default(false),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dataset.response.updatedAt" as const,
        schema: z.string().datetime().nullable(),
      }),
      datasetUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dataset.response.datasetUrl" as const,
        schema: z.string().url().nullable(),
      }),
      publishedVersion: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dataset.response.version" as const,
        schema: z.string().nullable(),
      }),
      inSync: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "dataset.response.inSync" as const,
        schema: z.boolean().nullable(),
      }),
      files: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          noCard: true,
          usage: { response: true } as const,
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "dataset.response.path" as const,
              schema: z.string(),
            }),
            rows: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "dataset.response.rows" as const,
              schema: z.number().int().nonnegative(),
            }),
            sha256: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "dataset.response.sha256" as const,
              schema: z.string(),
            }),
            content: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "dataset.response.content" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: { default: { withContent: false } },
    responses: {
      default: {
        updatedAt: null,
        datasetUrl: null,
        publishedVersion: null,
        inSync: null,
        files: [],
      },
    },
  },
});

export const endpoints = { GET };
export type DatasetGetRequestOutput = typeof GET.types.RequestOutput;
export type DatasetGetResponseOutput = typeof GET.types.ResponseOutput;
export default endpoints;
