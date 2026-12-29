/**
 * Create Estimate Endpoint
 * Creates a new sales estimate/quote in DRAFT status with line items
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  estimateDraftErrorTypes,
  estimateDraftFields,
  estimateDraftLineSchema,
} from "../shared/draft-fields";
import { scopedTranslation } from "./i18n";

const EstimateCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimateCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "estimate", "create"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-plus" as const,
  tags: ["tags.payment" as const, "tags.estimate" as const, "tags.ar" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshEstimateDocuments } =
          await import("@/finance/document-cache");
        const { opportunityId } = data.requestData;
        await Promise.all([
          refreshEstimateDocuments(data.logger),
          opportunityId
            ? import("@/crm/shared/refresh").then(({ refreshCrm }) =>
                refreshCrm(data.logger, opportunityId),
              )
            : undefined,
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: EstimateCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "companyId.label" as const,
        description: "companyId.description" as const,
        columns: 12,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      opportunityId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "opportunityId.label" as const,
        description: "opportunityId.description" as const,
        columns: 12,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/crm/opportunity/list/definition")).default.GET,
        labelField: "title",
      }),

      ...estimateDraftFields,

      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lines.label" as const,
        description: "lines.description" as const,
        columns: 12,
        schema: z.array(estimateDraftLineSchema).max(500).default([]),
      }),

      // RESPONSE FIELDS
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.boolean(),
      }),

      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.message" as const,
        schema: z.string().nullable(),
      }),

      estimate: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.estimate.title" as const,
        description: "post.response.estimate.subtitle" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.id" as const,
            schema: z.uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.companyId" as const,
            schema: z.uuid(),
          }),
          estimateNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.estimateNumber" as const,
            schema: z.string(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "partnerId.label" as const,
            schema: z.uuid().nullable().optional(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.status" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.currency" as const,
            schema: z.string(),
          }),
          subtotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.subtotal" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.taxAmount" as const,
            schema: z.number(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.total" as const,
            schema: z.number(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.estimate.updatedAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    },
  }),

  errorTypes: estimateDraftErrorTypes,

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        currency: "EUR",
        title: "Website Redesign Estimate",
        validUntil: "2024-03-01",
        notes: "Prices valid for 30 days",
        lines: [
          {
            description: "Web development - 40 hours",
            quantity: 40,
            unitPrice: 120,
            taxRate: 0.23,
          },
        ],
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
        estimate: {
          id: "789e0123-e89b-12d3-a456-426614174000",
          companyId: "00000000-0000-4000-8000-000000000001",
          estimateNumber: "EST-2024-0001",
          status: "DRAFT",
          currency: "EUR",
          subtotal: 4800,
          taxAmount: 1104,
          total: 5904,
          createdAt: "2024-01-01T00:00:00.000Z",
          updatedAt: "2024-01-01T00:00:00.000Z",
        },
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type EstimateCreateRequestInput = typeof POST.types.RequestInput;
export type EstimateCreateRequestOutput = typeof POST.types.RequestOutput;
export type EstimateCreateResponseInput = typeof POST.types.ResponseInput;
export type EstimateCreateResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
