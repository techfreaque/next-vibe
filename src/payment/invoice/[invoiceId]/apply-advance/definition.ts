/**
 * Apply Customer Advance Endpoint
 * GET: open amount of the invoice and the advance its customer has left.
 * POST: settle the invoice (fully or in part) from that advance.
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

import {
  InvoiceStatus,
  InvoiceStatusDB,
  InvoiceStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "./i18n";

const InvoiceAdvanceGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceAdvanceGetWidget })),
);

const InvoiceApplyAdvanceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceApplyAdvanceWidget })),
);

const errorTypes = {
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
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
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
} as const;

const exampleInvoiceId = "456e7890-e89b-12d3-a456-426614174000";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "[invoiceId]", "apply-advance"],
  aliases: ["invoice-advance"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "wallet" as const,
  tags: ["tags.payment" as const, "tags.invoice" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields: customWidgetObject({
    render: InvoiceAdvanceGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoiceId.label" as const,
        description: "invoiceId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),

      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openAmount" as const,
        schema: z.number(),
      }),
      availableAdvance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.availableAdvance" as const,
        schema: z.number(),
      }),
      hasCustomer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.hasCustomer" as const,
        schema: z.boolean(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: InvoiceStatusOptions,
        schema: z.enum(InvoiceStatusDB),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { invoiceId: exampleInvoiceId } },
    responses: {
      default: {
        currency: "EUR",
        openAmount: 50,
        availableAdvance: 10,
        hasCustomer: true,
        status: InvoiceStatus.OPEN,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "[invoiceId]", "apply-advance"],
  aliases: ["invoice-apply-advance"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "wallet" as const,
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
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpoint(GET, data.logger, {
          urlPathParams: { invoiceId: data.pathParams.invoiceId },
        });
      },
    },
  },

  fields: customWidgetObject({
    render: InvoiceApplyAdvanceWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoiceId.label" as const,
        description: "invoiceId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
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

      appliedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "appliedAt.label" as const,
        description: "appliedAt.description" as const,
        columns: 6,
        schema: dateSchema.optional(),
      }),

      requestKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "requestKey.label" as const,
        description: "requestKey.description" as const,
        hidden: true,
        schema: settlementRequestKeySchema.optional(),
      }),

      appliedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.appliedAmount" as const,
        schema: z.number(),
      }),
      openAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openAmount" as const,
        schema: z.number(),
      }),
      availableAdvance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.availableAdvance" as const,
        schema: z.number(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: InvoiceStatusOptions,
        schema: z.enum(InvoiceStatusDB),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { invoiceId: exampleInvoiceId },
      partial: { invoiceId: exampleInvoiceId },
    },
    requests: {
      default: {},
      partial: { amount: 5 },
    },
    responses: {
      default: {
        appliedAmount: 10,
        openAmount: 40,
        availableAdvance: 0,
        status: InvoiceStatus.OPEN,
      },
      partial: {
        appliedAmount: 5,
        openAmount: 45,
        availableAdvance: 5,
        status: InvoiceStatus.OPEN,
      },
    },
  },
});

export type InvoiceAdvanceGetUrlPathParams =
  typeof GET.types.UrlVariablesOutput;
export type InvoiceAdvanceGetResponseOutput = typeof GET.types.ResponseOutput;
export type InvoiceApplyAdvanceUrlPathParams =
  typeof POST.types.UrlVariablesOutput;
export type InvoiceApplyAdvanceRequestOutput = typeof POST.types.RequestOutput;
export type InvoiceApplyAdvanceResponseOutput =
  typeof POST.types.ResponseOutput;

const endpoints = { GET, POST };
export default endpoints;
