/**
 * Subscription Checkout API Definition
 * Defines endpoints for creating subscription checkout sessions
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

import { BillingInterval, SubscriptionPlan } from "../../subscription/enum";
import {
  PaymentProvider,
  PaymentProviderDB,
  PaymentProviderOptions,
} from "../enum";
import { scopedTranslation } from "./i18n";

/**
 * POST endpoint for creating subscription checkout sessions
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Own guard: it only opens a provider checkout session (nothing is charged
  // until the user pays) and refuses an already active subscription.
  idempotencyKey: false,
  path: ["payment", "checkout"],
  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "credit-card" as const,
  tags: [
    "tags.subscription" as const,
    "tags.checkout" as const,
    "tags.stripe" as const,
  ],
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "form.title" as const,
    description: "form.description" as const,
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      // REQUEST FIELDS
      planId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.planId.label" as const,
        description: "form.fields.planId.description" as const,
        placeholder: "form.fields.planId.placeholder" as const,
        columns: 6,
        options: [
          {
            value: SubscriptionPlan.SUBSCRIPTION,
            label: "plans.starter.title" as const,
          },
          {
            value: SubscriptionPlan.PLUS,
            label: "plans.plus.title" as const,
          },
          {
            value: SubscriptionPlan.PRO,
            label: "plans.pro.title" as const,
          },
          {
            value: SubscriptionPlan.ULTRA,
            label: "plans.ultra.title" as const,
          },
        ],
        schema: z.enum(SubscriptionPlan),
      }),

      billingInterval: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.billingInterval.label" as const,
        description: "form.fields.billingInterval.description" as const,
        placeholder: "form.fields.billingInterval.placeholder" as const,
        columns: 6,
        options: [
          {
            value: BillingInterval.MONTHLY,
            label: "billing.monthly" as const,
          },
          {
            value: BillingInterval.YEARLY,
            label: "billing.yearly" as const,
          },
        ],
        schema: z.enum(BillingInterval).default(BillingInterval.MONTHLY),
      }),

      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.provider.label" as const,
        description: "form.fields.provider.description" as const,
        placeholder: "form.fields.provider.placeholder" as const,
        columns: 12,
        options: PaymentProviderOptions,
        schema: z.enum(PaymentProviderDB).default(PaymentProvider.STRIPE),
      }),

      prefillPaymentEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "form.fields.prefillPaymentEmail.label" as const,
        description: "form.fields.prefillPaymentEmail.description" as const,
        columns: 12,
        schema: z.boolean().default(true),
      }),

      payOnce: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "form.fields.payOnce.label" as const,
        description: "form.fields.payOnce.description" as const,
        columns: 12,
        schema: z.boolean().default(false),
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

      // RESPONSE FIELDS
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.success" as const,
        schema: z.boolean(),
      }),

      sessionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.sessionId" as const,
        schema: z.string(),
      }),

      checkoutUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.checkoutUrl" as const,
        schema: z.string().url(),
      }),

      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.message" as const,
        schema: z.string().optional(),
      }),
    },
  }),

  examples: {
    requests: {
      default: {
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
      },
      yearly: {
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.YEARLY,
        metadata: { source: "pricing_page" },
      },
      starter: {
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        metadata: { trial: "true" },
      },
    },
    responses: {
      default: {
        success: true,
        sessionId: "cs_test_123456789",
        checkoutUrl: "https://checkout.stripe.com/pay/cs_test_123456789",
        message: "Subscription checkout session created successfully",
      },
      yearly: {
        success: true,
        sessionId: "cs_test_987654321",
        checkoutUrl: "https://checkout.stripe.com/pay/cs_test_987654321",
        message: "Yearly subscription checkout session created",
      },
      starter: {
        success: true,
        sessionId: "cs_test_456789123",
        checkoutUrl: "https://checkout.stripe.com/pay/cs_test_456789123",
        message: "Starter plan checkout session created",
      },
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.serverError.title" as const,
      description: "errors.serverError.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
});

// Export types for repository
export type CheckoutRequestInput = typeof POST.types.RequestInput;
export type CheckoutRequestOutput = typeof POST.types.RequestOutput;
export type CheckoutResponseInput = typeof POST.types.ResponseInput;
export type CheckoutResponseOutput = typeof POST.types.ResponseOutput;

// Additional type aliases for hooks compatibility
export type SubscriptionCheckoutRequestInputType = CheckoutRequestInput;
export type SubscriptionCheckoutRequestOutputType = CheckoutRequestOutput;
export type SubscriptionCheckoutResponseInputType = CheckoutResponseInput;
export type SubscriptionCheckoutResponseType = CheckoutResponseOutput;

// Schema types removed - use EndpointDefinition types from above instead

const endpoints = { POST };
export default endpoints;
