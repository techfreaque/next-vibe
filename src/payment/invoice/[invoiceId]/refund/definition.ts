/**
 * Settle what a customer paid beyond an invoice, for example after a credit
 * note: give the money back or keep it for the next invoice.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { CustomerCreditUse, CustomerCreditUseOptions } from "./enum";
import { scopedTranslation } from "./i18n";

const InvoiceRefundWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceRefundWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "[invoiceId]", "refund"],
  aliases: ["invoice-refund"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "payments",
  subCategory: "Transactions",
  icon: "banknote",
  tags: ["tags.payment", "tags.invoice"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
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
    render: InvoiceRefundWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoiceId.label",
        description: "invoiceId.description",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      use: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "use.label",
        description: "use.description",
        options: CustomerCreditUseOptions,
        schema: z.enum(CustomerCreditUse),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "amount.label",
        description: "amount.description",
        schema: z.coerce.number().positive().max(99_999_999).optional(),
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "date.label",
        description: "date.description",
        schema: accountingDateSchema.optional(),
      }),
      accountNodeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "accountNodeId.label",
        description: "accountNodeId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      settledAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.settledAmount",
        schema: z.number(),
      }),
      remainingCredit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.remainingCredit",
        schema: z.number(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency",
        schema: z.string(),
      }),
      settledAs: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "use.label",
        enumOptions: CustomerCreditUseOptions,
        schema: z.enum(CustomerCreditUse),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    urlPathParams: {
      default: { invoiceId: "00000000-0000-4000-8000-000000000001" },
      nextInvoice: { invoiceId: "00000000-0000-4000-8000-000000000001" },
    },
    requests: {
      default: { use: CustomerCreditUse.PAY_BACK, amount: 53.55 },
      nextInvoice: { use: CustomerCreditUse.NEXT_INVOICE },
    },
    responses: {
      default: {
        settledAmount: 53.55,
        remainingCredit: 0,
        currency: "EUR",
        settledAs: CustomerCreditUse.PAY_BACK,
      },
      nextInvoice: {
        settledAmount: 53.55,
        remainingCredit: 0,
        currency: "EUR",
        settledAs: CustomerCreditUse.NEXT_INVOICE,
      },
    },
  },
});

export type InvoiceRefundRequest = typeof POST.types.RequestOutput;
export type InvoiceRefundResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
