/**
 * Edit Invoice Draft
 * PATCH: replaces customer, dates, terms, lines and notes of a DRAFT invoice.
 * An issued invoice never changes: it is voided or credited.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../create/i18n";
import {
  invoiceDraftErrorTypes,
  invoiceDraftFields,
  invoiceDraftLineSchema,
} from "../../shared/draft-fields";

const InvoiceUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InvoiceUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["payment", "invoice", "[invoiceId]", "update"],
  aliases: ["payment-invoice-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "pencil" as const,
  tags: ["tags.payment" as const, "tags.invoice" as const, "tags.ar" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "invoice",
    scope: "company",
  },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshInvoiceDocuments } =
          await import("@/finance/document-cache");
        await refreshInvoiceDocuments(data.logger, data.pathParams.invoiceId);
      },
    },
  },

  fields: customWidgetObject({
    render: InvoiceUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      invoiceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "update.invoiceId.label" as const,
        description: "update.invoiceId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),

      ...invoiceDraftFields,

      lineItems: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.widget.items",
        description: "update.linesDescription",
        schema: z
          .array(invoiceDraftLineSchema.extend({ id: z.uuid().optional() }))
          .max(100),
      }),

      invoice: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.amount" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.invoice.currency" as const,
            schema: z.string(),
          }),
        },
      }),
    },
  }),

  errorTypes: invoiceDraftErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { invoiceId: "789e0123-e89b-42d3-a456-426614174000" },
    },
    requests: {
      default: {
        partnerId: "00000000-0000-4000-8000-000000000002",
        lineItems: [
          {
            description: "Flyers A5, 1,000 pcs",
            quantity: 1,
            unitPrice: 89,
            taxRate: 0.19,
          },
        ],
      },
    },
    responses: {
      default: {
        invoice: {
          id: "789e0123-e89b-42d3-a456-426614174000",
          amount: "105.91",
          currency: "EUR",
        },
      },
    },
  },
});

export type InvoiceUpdateRequestInput = typeof PATCH.types.RequestInput;
export type InvoiceUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type InvoiceUpdateResponseInput = typeof PATCH.types.ResponseInput;
export type InvoiceUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const endpoints = { PATCH };
export default endpoints;
