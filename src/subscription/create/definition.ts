/**
 * Subscription Create API Endpoint Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  PaymentProvider,
  PaymentProviderDB,
  PaymentProviderOptions,
} from "../../payment/enum";
import {
  BillingInterval,
  BillingIntervalOptions,
  SubscriptionPlan,
  SubscriptionPlanOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const SubscriptionCreateContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SubscriptionCreateContainer })),
);

/**
 * POST endpoint for creating subscription
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  // Own guard: it proxies to the checkout flow (a provider checkout session,
  // nothing charged until paid; an active subscription is refused).
  idempotencyKey: false,
  path: ["subscription", "create"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "package-plus",
  category: "payments",
  subCategory: "Management",
  tags: ["tags.subscription" as const, "tags.create" as const],
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: SubscriptionCreateContainer,
    usage: { request: "data", response: true } as const,
    children: {
      // REQUEST FIELDS
      plan: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.planId.label" as const,
        description: "form.fields.planId.description" as const,
        options: SubscriptionPlanOptions,
        schema: z.enum(SubscriptionPlan).default(SubscriptionPlan.SUBSCRIPTION),
      }),
      billingInterval: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.billingInterval.label" as const,
        description: "form.fields.billingInterval.description" as const,
        options: BillingIntervalOptions,
        schema: z.enum(BillingInterval).default(BillingInterval.MONTHLY),
      }),
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.provider.label" as const,
        description: "form.fields.provider.description" as const,
        options: PaymentProviderOptions,
        schema: z.enum(PaymentProviderDB).default(PaymentProvider.STRIPE),
        hidden: true,
      }),
      prefillPaymentEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "form.fields.prefillPaymentEmail.label" as const,
        description: "form.fields.prefillPaymentEmail.description" as const,
        hidden: true,
        schema: z.boolean().default(true),
      }),
      payOnce: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "form.fields.payOnce.label" as const,
        description: "form.fields.payOnce.description" as const,
        hidden: true,
        schema: z.boolean().default(false),
      }),
      catalogProductId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
        label: "form.fields.catalogProductId.label" as const,
        description: "form.fields.catalogProductId.description" as const,
        hidden: true,
        schema: z.string().uuid().optional(),
      }),
      pendingPaymentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "response.unpaidCheckout",
        description: "response.unpaidCheckout",
        hidden: true,
        schema: z
          .string()
          .regex(/^pay_[A-Za-z0-9_-]+$/)
          .optional(),
      }),

      // RESPONSE FIELDS
      checkoutUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.checkoutUrl" as const,
        schema: z.string().url(),
      }),
      sessionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.sessionId" as const,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },

  examples: {
    requests: {
      default: {
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        provider: PaymentProvider.STRIPE,
      },
    },
    responses: {
      default: {
        checkoutUrl: "https://checkout.stripe.com/c/pay/cs_test_...",
        sessionId: "cs_test_123456789",
      },
    },
  },
});

export default { POST } as const;

export type SubscriptionCreatePostRequestOutput =
  typeof POST.types.RequestOutput;
export type SubscriptionCreatePostResponseOutput =
  typeof POST.types.ResponseOutput;
