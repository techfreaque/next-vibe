/**
 * Record Manual Payment Endpoint
 * Records a manual payment against an invoice, marking it as PAID if fully
 * settled. A payment may write off a small residual (bank charge, early
 * payment discount) or keep an over-payment as a customer advance. The
 * payment may arrive in another currency (paymentCurrency + paymentAmount):
 * it settles the invoice at the payment-date rate or the rate entered, and
 * the difference to the booked receivable posts as realized FX gain or loss.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ManualPaymentMethod, ManualPaymentMethodOptions } from "../../../enum";
import { scopedTranslation } from "./i18n";

const InvoiceRecordPaymentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceRecordPaymentWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "[invoiceId]", "record-payment"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "check-circle" as const,
  tags: ["tags.payment" as const, "tags.invoice" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshInvoiceDocuments } =
          await import("@/finance/document-cache");
        await refreshInvoiceDocuments(data.logger, data.pathParams.invoiceId);
      },
    },
  },

  fields: customWidgetObject({
    render: InvoiceRecordPaymentWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      // URL PATH PARAMS
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "invoiceId.label" as const,
        description: "invoiceId.description" as const,
        schema: z.uuid(),
        hidden: true,
      }),

      // REQUEST FIELDS
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "amount.label" as const,
        description: "amount.description" as const,
        placeholder: "amount.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().positive().optional(),
      }),

      paymentCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "paymentCurrency.label" as const,
        description: "paymentCurrency.description" as const,
        placeholder: "paymentCurrency.placeholder" as const,
        columns: 4,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),

      paymentAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "paymentAmount.label" as const,
        description: "paymentAmount.description" as const,
        placeholder: "paymentAmount.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().positive().optional(),
      }),

      exchangeRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "exchangeRate.label" as const,
        description: "exchangeRate.description" as const,
        placeholder: "exchangeRate.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().positive().optional(),
      }),

      method: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "method.label" as const,
        description: "method.description" as const,
        placeholder: "method.placeholder" as const,
        options: ManualPaymentMethodOptions,
        columns: 6,
        schema: z.enum(ManualPaymentMethod),
      }),

      paidAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "paidAt.label" as const,
        description: "paidAt.description" as const,
        placeholder: "paidAt.placeholder" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      accountNodeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "accountNodeId.label" as const,
        description: "accountNodeId.description" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      receiptKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "receiptKey.label",
        description: "receiptKey.description",
        schema: z
          .string()
          .min(1)
          .max(128)
          .regex(/^[a-zA-Z0-9._:-]+$/)
          .optional(),
      }),

      writeOffAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "writeOffAccountId.label" as const,
        description: "writeOffAccountId.description" as const,
        columns: 6,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      writeOffReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "writeOffReason.label" as const,
        description: "writeOffReason.description" as const,
        placeholder: "writeOffReason.placeholder" as const,
        columns: 6,
        schema: z.string().trim().min(1).max(200).optional(),
      }),

      overpaymentAsAdvance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "overpaymentAsAdvance.label" as const,
        description: "overpaymentAsAdvance.description" as const,
        columns: 12,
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
      default: {
        invoiceId: "456e7890-e89b-12d3-a456-426614174000",
      },
      discount: {
        invoiceId: "456e7890-e89b-12d3-a456-426614174000",
      },
      advance: {
        invoiceId: "456e7890-e89b-12d3-a456-426614174000",
      },
      foreignCurrency: {
        invoiceId: "456e7890-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        amount: 1476,
        method: ManualPaymentMethod.BANK_TRANSFER,
        receiptKey: "bank-receipt-2024-01-15-1",
      },
      discount: {
        amount: 1446.48,
        method: ManualPaymentMethod.BANK_TRANSFER,
        writeOffAccountId: "789e0123-e89b-12d3-a456-426614174000",
        writeOffReason: "2% early payment discount",
      },
      advance: {
        amount: 1500,
        method: ManualPaymentMethod.BANK_TRANSFER,
        overpaymentAsAdvance: true,
      },
      foreignCurrency: {
        method: ManualPaymentMethod.BANK_TRANSFER,
        paymentCurrency: "EUR",
        paymentAmount: 900,
        exchangeRate: 1.1,
      },
    },
    responses: {
      default: {
        success: true,
        message: null,
      },
      discount: {
        success: true,
        message: null,
      },
      advance: {
        success: true,
        message: null,
      },
      foreignCurrency: {
        success: true,
        message: null,
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type InvoiceRecordPaymentUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type InvoiceRecordPaymentRequestInput = typeof POST.types.RequestInput;
export type InvoiceRecordPaymentRequestOutput = typeof POST.types.RequestOutput;
export type InvoiceRecordPaymentResponseInput = typeof POST.types.ResponseInput;
export type InvoiceRecordPaymentResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
