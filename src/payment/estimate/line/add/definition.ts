/**
 * Add Estimate Line Endpoint
 * Adds a line item to a draft estimate, auto-calculating tax and totals
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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

import { lineShapeInput } from "@/finance/line-shape";

import { scopedTranslation } from "./i18n";

const EstimateLineAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimateLineAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "estimate", "line", "add"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "plus" as const,
  tags: [
    "tags.payment" as const,
    "tags.estimate" as const,
    "tags.lines" as const,
  ],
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
        await refreshEstimateDocuments(
          data.logger,
          data.requestData.estimateId,
        );
      },
    },
  },

  fields: customWidgetObject({
    render: EstimateLineAddWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      estimateId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "estimateId.label" as const,
        description: "estimateId.description" as const,
        placeholder: "estimateId.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
      }),

      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "description.label" as const,
        description: "description.description" as const,
        placeholder: "description.placeholder" as const,
        columns: 12,
        schema: z.string().min(1).max(500),
      }),

      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "productId.label" as const,
        description: "productId.description" as const,
        placeholder: "productId.placeholder" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),

      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "quantity.label" as const,
        description: "quantity.description" as const,
        placeholder: "quantity.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().positive().default(1),
      }),

      unitPrice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "unitPrice.label" as const,
        description: "unitPrice.description" as const,
        placeholder: "unitPrice.placeholder" as const,
        columns: 6,
        // Empty with a product: the quote's pricelist sets the price.
        schema: z.coerce.number().nonnegative().optional(),
      }),

      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent",
        label: "taxRate.label" as const,
        description: "taxRate.description" as const,
        placeholder: "taxRate.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().min(0).max(1).default(0),
      }),

      positionNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.positionNumber" as const,
        description: "lineShape.positionNumberHelp" as const,
        columns: 4,
        schema: lineShapeInput.positionNumber,
      }),

      unit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.unit" as const,
        description: "lineShape.unitHelp" as const,
        columns: 4,
        schema: lineShapeInput.unit,
      }),

      section: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.section" as const,
        description: "lineShape.sectionHelp" as const,
        columns: 4,
        schema: lineShapeInput.section,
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

      line: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.line.title" as const,
        description: "post.response.line.subtitle" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.currency",
            schema: z.string().optional(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.id" as const,
            schema: z.uuid(),
          }),
          estimateId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.estimateId" as const,
            schema: z.uuid(),
          }),
          description: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.lineDescription" as const,
            schema: z.string(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.productId" as const,
            schema: z.uuid().nullable(),
          }),
          quantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.quantity" as const,
            schema: z.number(),
          }),
          unitPrice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.unitPrice" as const,
            schema: z.number(),
          }),
          taxRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.taxRate" as const,
            schema: z.number().nullable(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.taxAmount" as const,
            schema: z.number(),
          }),
          lineTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.lineTotal" as const,
            schema: z.number(),
          }),
          sortOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.sortOrder" as const,
            schema: z.number().nullable(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.line.updatedAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  examples: {
    requests: {
      default: {
        estimateId: "456e7890-e89b-12d3-a456-426614174000",
        description: "Web development - 10 hours",
        quantity: 10,
        unitPrice: 120,
        taxRate: 0.23,
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
        line: {
          id: "789e0123-e89b-12d3-a456-426614174000",
          estimateId: "456e7890-e89b-12d3-a456-426614174000",
          description: "Web development - 10 hours",
          productId: null,
          quantity: 10,
          unitPrice: 120,
          taxRate: 0.23,
          taxAmount: 276,
          lineTotal: 1476,
          sortOrder: 0,
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type EstimateLineAddRequestInput = typeof POST.types.RequestInput;
export type EstimateLineAddRequestOutput = typeof POST.types.RequestOutput;
export type EstimateLineAddResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
