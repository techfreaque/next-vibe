/**
 * Public Quote View Endpoint
 * Unauthenticated: the customer opens the quote from the emailed link. The
 * HMAC token in the query is the only credential.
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { lineShapeOutput } from "@/finance/line-shape";

import { EstimateStatus, EstimateStatusDB } from "../../../enum";
import { scopedTranslation } from "./i18n";

const EstimatePublicViewWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimatePublicViewWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "estimate", "[estimateId]", "public-view"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  admin: { hidden: true },
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.payment" as const, "tags.estimate" as const],
  allowedRoles: [UserRole.PUBLIC] as const,

  fields: customWidgetObject({
    render: EstimatePublicViewWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      estimateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "estimateId.label" as const,
        description: "estimateId.description" as const,
        schema: z.uuid(),
        hidden: true,
      }),

      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "token.label" as const,
        description: "token.description" as const,
        columns: 12,
        schema: z.string().min(1),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.id" as const,
        schema: z.string(),
      }),
      estimateNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.estimateNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.status" as const,
        schema: z.enum(EstimateStatusDB),
      }),
      canRespond: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.canRespond" as const,
        schema: z.boolean(),
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.companyName" as const,
        schema: z.string().nullable(),
      }),
      companyEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.companyEmail" as const,
        schema: z.string().nullable(),
      }),
      customerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.customerName" as const,
        schema: z.string().nullable(),
      }),
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.title" as const,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.currency" as const,
        schema: z.string(),
      }),
      validUntil: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "get.response.validUntil" as const,
        schema: dateSchema.nullable(),
      }),
      sentAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.sentAt" as const,
        schema: dateSchema.nullable(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.notes" as const,
        schema: z.string().nullable(),
      }),
      terms: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.terms" as const,
        schema: z.string().nullable(),
      }),
      subtotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.subtotal" as const,
        schema: z.number(),
      }),
      taxAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.taxAmount" as const,
        schema: z.number(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.total" as const,
        schema: z.number(),
      }),
      acceptedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.acceptedName" as const,
        schema: z.string().nullable(),
      }),
      acceptedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.acceptedAt" as const,
        schema: dateSchema.nullable(),
      }),
      declineReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.declineReason" as const,
        schema: z.string().nullable(),
      }),
      declinedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.declinedAt" as const,
        schema: dateSchema.nullable(),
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
              label: "get.response.lineId" as const,
              schema: z.string(),
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineDescription" as const,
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
            quantity: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.quantity" as const,
              schema: z.number(),
            }),
            unitPrice: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.unitPrice" as const,
              schema: z.number(),
            }),
            taxRate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.taxRate" as const,
              schema: z.number(),
            }),
            taxAmount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.taxAmount" as const,
              schema: z.number(),
            }),
            lineTotal: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "get.response.lineTotal" as const,
              schema: z.number(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  examples: {
    urlPathParams: {
      default: { estimateId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    requests: {
      default: { token: "abc123hmactoken" },
    },
    responses: {
      default: {
        id: "456e7890-e89b-12d3-a456-426614174000",
        estimateNumber: "EST-3042",
        status: EstimateStatus.SENT,
        canRespond: true,
        companyName: "Harbour Ledger & Supply",
        companyEmail: "sales@example.com",
        customerName: "Atlas Print Studio",
        title: "Winter catalogue",
        currency: "EUR",
        validUntil: "2026-12-31T00:00:00.000Z",
        sentAt: "2026-12-01T00:00:00.000Z",
        notes: null,
        terms: "Payment within 30 days of invoice.",
        subtotal: 150,
        taxAmount: 30,
        total: 180,
        acceptedName: null,
        acceptedAt: null,
        declineReason: null,
        declinedAt: null,
        lines: [
          {
            id: "456e7890-e89b-42d3-a456-426614174001",
            description: "Catalogue design",
            unit: null,
            positionNumber: null,
            section: null,
            quantity: 2,
            unitPrice: 75,
            taxRate: 0.2,
            taxAmount: 30,
            lineTotal: 180,
          },
        ],
      },
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },
});

export type EstimatePublicViewUrlPathParams =
  typeof GET.types.UrlVariablesOutput;
export type EstimatePublicViewRequestOutput = typeof GET.types.RequestOutput;
export type EstimatePublicViewResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
