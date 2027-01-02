/**
 * Get Estimate Endpoint
 * GET — retrieve a single estimate with all its line items
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { lineShapeOutput } from "@/finance/line-shape";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import {
  EstimateStatus,
  EstimateStatusDB,
  EstimateStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "./i18n";

const EstimateGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimateGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "estimate", "[estimateId]", "get"],
  aliases: ["payment-estimate-get"],
  ui: {
    kind: "record",
    // Send, accept and invoice move the quote; declined and expired show
    // only while the quote is in them.
    status: {
      field: "status",
      stages: [
        EstimateStatus.DRAFT,
        EstimateStatus.SENT,
        EstimateStatus.ACCEPTED,
        EstimateStatus.CONVERTED,
      ],
    },
  },
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.payment" as const, "tags.estimate" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: EstimateGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      estimateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "estimateId.label" as const,
        description: "estimateId.description" as const,
        schema: z.uuid(),
        // Typed as any endpoint: the list's view opens this record, so its
        // literal type would make the two definitions infer each other.
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "estimateNumber",
      }),

      // RESPONSE FIELDS
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string(),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.message",
        schema: z.string().nullable(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.message" as const,
        schema: z.string(),
      }),
      estimateNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: EstimateStatusOptions,
        schema: z.enum(EstimateStatusDB),
      }),
      customerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      customerEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      partnerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      orderId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable().optional(),
      }),
      customerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      projectId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "projectName" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      projectName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "projectName" as const,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string(),
      }),
      lineSettlement: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "lineRounding",
        hidden: true,
        schema: z.literal(LINE_SETTLEMENT_V1).optional(),
      }),
      validUntil: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "post.response.success" as const,
        schema: dateSchema.nullable(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      terms: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      subtotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.number(),
      }),
      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.number(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.number(),
      }),
      invoiceId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: z.string().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: dateSchema,
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.success" as const,
        schema: dateSchema,
      }),

      portalAcceptedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "portal.acceptedName" as const,
        schema: z.string().nullable(),
      }),
      portalAcceptedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "portal.acceptedAt" as const,
        schema: dateSchema.nullable(),
      }),
      portalDeclineReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "portal.declineReason" as const,
        schema: z.string().nullable(),
      }),
      portalDeclinedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "portal.declinedAt" as const,
        schema: dateSchema.nullable(),
      }),
      customerLink: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "portal.customerLink" as const,
        schema: z.string().nullable(),
      }),
      lines: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        columns: 12,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.string(),
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.string(),
            }),
            unit: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "lineShape.unit" as const,
              schema: lineShapeOutput.unit,
            }),
            positionNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "lineShape.positionNumber" as const,
              schema: lineShapeOutput.positionNumber,
            }),
            section: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "lineShape.section" as const,
              schema: lineShapeOutput.section,
            }),
            productId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.string().nullable(),
            }),
            quantity: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number(),
            }),
            unitPrice: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number(),
            }),
            taxRate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number(),
            }),
            taxAmount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number(),
            }),
            lineTotal: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number(),
            }),
            sortOrder: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.success" as const,
              schema: z.number().nullable(),
            }),
          },
        }),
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
    urlPathParams: {
      default: { estimateId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    responses: {
      default: {
        id: "456e7890-e89b-12d3-a456-426614174000",
        companyName: "Harbour Ledger & Supply",
        canManage: true,
        companyId: "00000000-0000-0000-0000-000000000001",
        estimateNumber: "EST-3042",
        status: EstimateStatus.ACCEPTED,
        customerId: null,
        customerEmail: null,
        projectId: null,
        projectName: null,
        customerName: "Atlas Print Studio",
        currency: "EUR",
        validUntil: "2026-12-12T00:00:00.000Z",
        title: null,
        notes: null,
        terms: null,
        subtotal: 150,
        taxAmount: 30,
        total: 180,
        invoiceId: null,
        portalAcceptedName: "Jane Doe",
        portalAcceptedAt: "2026-12-07T10:00:00.000Z",
        portalDeclineReason: null,
        portalDeclinedAt: null,
        customerLink: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        lines: [
          {
            id: "456e7890-e89b-42d3-a456-426614174001",
            description: "Catalogue design",
            unit: null,
            positionNumber: null,
            section: null,
            productId: null,
            quantity: 2,
            unitPrice: 75,
            taxRate: 0.2,
            taxAmount: 30,
            lineTotal: 180,
            sortOrder: 0,
          },
        ],
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type EstimateGetUrlPathParams = typeof GET.types.UrlVariablesOutput;
export type EstimateGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
