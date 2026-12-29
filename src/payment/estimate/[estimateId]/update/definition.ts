/**
 * Edit Quote
 * PATCH: replaces customer, dates, lines, notes and terms of a DRAFT quote.
 * A sent quote stays as the customer knows it: duplicate it to change it.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../create/i18n";
import {
  estimateDraftErrorTypes,
  estimateDraftFields,
  estimateDraftLineSchema,
} from "../../shared/draft-fields";

const EstimateUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimateUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["payment", "estimate", "[estimateId]", "update"],
  aliases: ["payment-estimate-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "pencil" as const,
  tags: ["tags.payment" as const, "tags.estimate" as const, "tags.ar" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "get-paid", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshEstimateDocuments } =
          await import("@/finance/document-cache");
        await refreshEstimateDocuments(data.logger, data.pathParams.estimateId);
      },
    },
  },

  fields: customWidgetObject({
    render: EstimateUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      estimateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.response.estimate.title" as const,
        description: "update.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "estimateNumber",
      }),

      ...estimateDraftFields,

      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lines.label" as const,
        description: "update.linesDescription" as const,
        columns: 12,
        schema: z.array(estimateDraftLineSchema).max(500),
      }),

      estimate: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          estimateNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.estimateNumber" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.currency" as const,
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.total" as const,
            schema: z.number(),
          }),
        },
      }),
    },
  }),

  errorTypes: estimateDraftErrorTypes,

  successTypes: {
    title: "update.success" as const,
    description: "update.success" as const,
  },

  examples: {
    urlPathParams: {
      default: { estimateId: "789e0123-e89b-42d3-a456-426614174000" },
    },
    requests: {
      default: {
        partnerId: "00000000-0000-4000-8000-000000000002",
        lines: [
          {
            description: "Oak shelf, oiled",
            quantity: 2,
            unitPrice: 240,
            taxRate: 0.19,
          },
        ],
      },
    },
    responses: {
      default: {
        estimate: {
          id: "789e0123-e89b-42d3-a456-426614174000",
          estimateNumber: "EST-2026-0001",
          currency: "EUR",
          total: 571.2,
        },
      },
    },
  },
});

export type EstimateUpdateRequestInput = typeof PATCH.types.RequestInput;
export type EstimateUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type EstimateUpdateResponseInput = typeof PATCH.types.ResponseInput;
export type EstimateUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const endpoints = { PATCH };
export default endpoints;
