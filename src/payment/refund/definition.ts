/**
 * Payment Refund API Endpoints
 * Defines API endpoints with validation, caching, and access control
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
  backButton,
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const PaymentRefundWidget = lazyWidget(() =>
  import("./widget").then((module) => ({
    default: module.PaymentRefundWidget,
  })),
);

/**
 * Create Refund Endpoint (POST)
 * Creates a refund for a payment transaction
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "refund"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],

  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "refresh-ccw" as const,
  tags: ["tags.refund" as const, "tags.transaction" as const],

  fields: customWidgetObject({
    render: PaymentRefundWidget,
    noFormElement: true,
    usage: { request: "data", response: true },
    children: {
      backButton: backButton(scopedTranslation, { usage: { response: true } }),
      // REQUEST FIELDS
      transactionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "form.fields.transactionId.label" as const,
        description: "form.fields.transactionId.description" as const,
        placeholder: "form.fields.transactionId.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
      }),

      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "form.fields.amount.label" as const,
        description: "form.fields.amount.description" as const,
        placeholder: "form.fields.amount.placeholder" as const,
        columns: 12,
        step: 0.01,
        schema: z.coerce.number().positive().optional(),
      }),

      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "form.fields.reason.label" as const,
        description: "form.fields.reason.description" as const,
        placeholder: "form.fields.reason.placeholder" as const,
        columns: 12,
        schema: z.string().optional(),
      }),

      metadata: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "form.fields.metadata.label" as const,
        description: "form.fields.metadata.description" as const,
        placeholder: "form.fields.metadata.placeholder" as const,
        columns: 12,
        schema: z.record(z.string(), z.string()).optional(),
      }),

      /** One per confirmed refund: repeating a request never pays twice. */
      confirmationId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "form.fields.confirmationId.label" as const,
        description: "form.fields.confirmationId.description" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),

      expectedRemainingMinor: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "form.fields.amount.label",
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),

      expectedCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.response.refund.currency",
        hidden: true,
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/u)
          .optional(),
      }),

      cancelSubscription: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "widget.endSubscription",
        schema: z.boolean().optional(),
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

      refund: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.refund.title" as const,
        description: "post.response.refund.description" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.id" as const,
            schema: z.string(),
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.userId" as const,
            // Null when the buyer's account was deleted (payment kept for tax records).
            schema: z.uuid().nullable(),
          }),
          transactionId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.transactionId" as const,
            schema: z.uuid(),
          }),
          stripeRefundId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.stripeRefundId" as const,
            schema: z.string().optional(),
          }),
          providerRefundId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.id",
            schema: z.string().optional(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.amount" as const,
            schema: z.coerce.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.currency" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.status" as const,
            schema: z.string(),
          }),
          reason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.reason" as const,
            schema: z.string(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.createdAt" as const,
            schema: dateSchema,
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.refund.updatedAt" as const,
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
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        transactionId: "123e4567-e89b-12d3-a456-426614174000",
        amount: 29.99,
        reason: "Customer requested refund",
        metadata: {
          support_ticket: "TICKET-123",
        },
      },
      partial: {
        transactionId: "123e4567-e89b-12d3-a456-426614174000",
        amount: 15.0,
        reason: "Partial refund for damaged item",
      },
      eligibleReview: {
        transactionId: "d4f2b541-0f4e-4336-b037-ac7b8913b778",
        amount: 7.5,
        reason: "Billing adjustment",
      },
      full: {
        transactionId: "123e4567-e89b-12d3-a456-426614174000",
        reason: "Product not as described",
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
        refund: {
          id: "456e7890-e89b-12d3-a456-426614174000",
          userId: "789e0123-e89b-12d3-a456-426614174000",
          transactionId: "123e4567-e89b-12d3-a456-426614174000",
          stripeRefundId: "re_1234567890",
          amount: 29.99,
          currency: "EUR",
          status: "pending",
          reason: "Customer requested refund",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      },
      partial: {
        success: true,
        message: null,
        refund: {
          id: "456e7890-e89b-12d3-a456-426614174000",
          userId: "789e0123-e89b-12d3-a456-426614174000",
          transactionId: "123e4567-e89b-12d3-a456-426614174000",
          stripeRefundId: "re_1234567890",
          amount: 15.0,
          currency: "EUR",
          status: "pending",
          reason: "Partial refund for damaged item",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      },
      full: {
        success: true,
        message: "Full refund processed",
        refund: {
          id: "456e7890-e89b-12d3-a456-426614174000",
          userId: "789e0123-e89b-12d3-a456-426614174000",
          transactionId: "123e4567-e89b-12d3-a456-426614174000",
          stripeRefundId: "re_1234567890",
          amount: 99.99,
          currency: "EUR",
          status: "pending",
          reason: "Product not as described",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
        },
      },
    },
  },
});

// Export types for repository
export type PaymentRefundRequestInput = typeof POST.types.RequestInput;
export type PaymentRefundRequestOutput = typeof POST.types.RequestOutput;
export type PaymentRefundResponseInput = typeof POST.types.ResponseInput;
export type PaymentRefundResponseOutput = typeof POST.types.ResponseOutput;

/**
 * Combined endpoints
 */
const refundEndpoints = {
  POST,
} as const;
export default refundEndpoints;
