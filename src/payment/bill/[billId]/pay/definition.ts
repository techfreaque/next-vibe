/**
 * AP Bill Pay Endpoint Definition
 * POST: pay an approved bill in full or in part, optionally writing off a
 * small residual or parking an over-payment as a supplier advance. A
 * payment in another currency (paymentCurrency + paymentAmount) settles the
 * bill at the payment-date or entered rate; the difference to the booked
 * payable posts as realized FX gain or loss.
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

import { settlementRequestKeySchema } from "@/payment/settlement-key";

import { BillStatus, BillStatusDB, BillStatusOptions } from "../../../enum";
import { DISCOUNT_MISS_REASONS } from "../../../payment-terms/early-discount";
import { scopedTranslation } from "./i18n";

const BillPayWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BillPayWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "[billId]", "pay"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "credit-card" as const,
  tags: ["tags.payment" as const, "tags.bill" as const, "tags.ap" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshBillDocuments } =
          await import("@/finance/document-cache");
        await refreshBillDocuments(data.logger, data.pathParams.billId);
      },
    },
  },

  fields: customWidgetObject({
    render: BillPayWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      // URL PATH PARAMS
      billId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/payment/bill/list/definition")).default.GET,
        labelField: "billNumber",
        label: "post.billId.label" as const,
        description: "post.billId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      // REQUEST FIELDS
      accountNodeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "accountNodeId.label" as const,
        description: "accountNodeId.description" as const,
        columns: 6,
        schema: z.string().uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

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

      paidAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "paidAt.label" as const,
        description: "paidAt.description" as const,
        placeholder: "paidAt.placeholder" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "reference.label" as const,
        description: "reference.description" as const,
        placeholder: "reference.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(140).optional(),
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

      requestKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "requestKey.label" as const,
        description: "requestKey.description" as const,
        hidden: true,
        schema: settlementRequestKeySchema.optional(),
      }),

      // RESPONSE FIELDS
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: BillStatusOptions,
        schema: z.enum(BillStatusDB),
      }),

      paidAtResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.paidAt" as const,
        schema: z.coerce.date().nullable(),
      }),

      amountPaid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.amountPaid" as const,
        schema: z.number(),
      }),

      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.openAmount" as const,
        schema: z.number(),
      }),

      writtenOff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.writtenOff" as const,
        schema: z.number(),
      }),

      discount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.discount" as const,
        // Answers stored before discounts were booked do not have it.
        schema: z.number().optional(),
      }),

      discountMissed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.discountMissed" as const,
        schema: z.enum(DISCOUNT_MISS_REASONS).nullish(),
      }),

      discountUntil: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.discountUntil" as const,
        schema: z.string().nullish(),
      }),

      advance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.advance" as const,
        schema: z.number(),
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

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { billId: "456e7890-e89b-12d3-a456-426614174000" },
      partial: { billId: "456e7890-e89b-12d3-a456-426614174000" },
      discount: { billId: "456e7890-e89b-12d3-a456-426614174000" },
      discountMissed: { billId: "456e7890-e89b-12d3-a456-426614174000" },
      writeOff: { billId: "456e7890-e89b-12d3-a456-426614174000" },
      foreignCurrency: { billId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    requests: {
      default: {
        paidAt: "2024-01-31T10:00:00Z",
      },
      partial: {
        amount: 40,
        paidAt: "2024-01-31T10:00:00Z",
      },
      discount: {
        amount: 98,
        paidAt: "2024-01-10T10:00:00Z",
      },
      discountMissed: {
        amount: 98,
        paidAt: "2024-01-31T10:00:00Z",
      },
      writeOff: {
        amount: 99.5,
        writeOffAccountId: "789e0123-e89b-12d3-a456-426614174000",
        writeOffReason: "Supplier accepted the short payment",
      },
      foreignCurrency: {
        paymentCurrency: "EUR",
        paymentAmount: 90.91,
        exchangeRate: 1.1,
        paidAt: "2024-01-31T10:00:00Z",
      },
    },
    responses: {
      default: {
        status: BillStatus.PAID,
        paidAtResponse: new Date("2024-01-31T10:00:00Z"),
        amountPaid: 100,
        openAmount: 0,
        writtenOff: 0,
        advance: 0,
      },
      partial: {
        status: BillStatus.APPROVED,
        paidAtResponse: null,
        amountPaid: 40,
        openAmount: 60,
        writtenOff: 0,
        advance: 0,
      },
      discount: {
        status: BillStatus.PAID,
        paidAtResponse: new Date("2024-01-10T10:00:00Z"),
        amountPaid: 98,
        openAmount: 0,
        writtenOff: 0,
        discount: 2,
        discountMissed: null,
        discountUntil: null,
        advance: 0,
      },
      discountMissed: {
        status: BillStatus.APPROVED,
        paidAtResponse: null,
        amountPaid: 98,
        openAmount: 2,
        writtenOff: 0,
        discount: 0,
        discountMissed: "late",
        discountUntil: "2024-01-10",
        advance: 0,
      },
      writeOff: {
        status: BillStatus.PAID,
        paidAtResponse: new Date("2024-01-31T10:00:00Z"),
        amountPaid: 99.5,
        openAmount: 0,
        writtenOff: 0.5,
        advance: 0,
      },
      foreignCurrency: {
        status: BillStatus.PAID,
        paidAtResponse: new Date("2024-01-31T10:00:00Z"),
        amountPaid: 100,
        openAmount: 0,
        writtenOff: 0,
        advance: 0,
      },
    },
  },
});

export type BillPayUrlPathParams = typeof POST.types.UrlVariablesOutput;
export type BillPayRequestOutput = typeof POST.types.RequestOutput;
export type BillPayResponseOutput = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
