/**
 * Sales Order Invoice
 * POST: create a DRAFT customer invoice from the order: delivered quantities
 * (services by ordered quantity), a down payment, or chosen quantities. The
 * invoice that completes the order deducts earlier down payments.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  SalesInvoiceMode,
  SalesInvoiceModeDB,
  SalesInvoiceModeOptions,
  SalesInvoiceStatusDB,
  SalesInvoiceStatusOptions,
  SalesOrderInvoiceKindDB,
  SalesOrderInvoiceKindOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
  salesLineQuantitySchema,
} from "../../shared/endpoint-basics";

const InvoiceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderInvoiceWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "invoice"],
  aliases: ["sales-order-invoice"],
  title: "orderInvoice.title" as const,
  titleShort: "orderInvoice.titleShort" as const,
  description: "orderInvoice.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "receipt" as const,
  tags: ["tags.sales" as const, "tags.invoice" as const],
  allowedRoles: salesAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
  },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const [{ refreshSalesOrder }, { refreshInvoiceDocuments }] =
          await Promise.all([
            import("../../shared/refresh"),
            import("@/finance/document-cache"),
          ]);
        await Promise.all([
          refreshSalesOrder(data.logger, data.pathParams.orderId),
          refreshInvoiceDocuments(data.logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: InvoiceWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.orderId.label" as const,
        description: "fields.orderId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "orderNumber",
      }),
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.mode.label" as const,
        description: "fields.mode.description" as const,
        options: SalesInvoiceModeOptions,
        schema: z.enum(SalesInvoiceModeDB).default(SalesInvoiceMode.DELIVERED),
      }),
      downPaymentPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.downPaymentPercent.label" as const,
        description: "fields.downPaymentPercent.description" as const,
        placeholder: "fields.downPaymentPercent.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().gt(0).max(100).optional(),
      }),
      downPaymentAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.downPaymentAmount.label" as const,
        description: "fields.downPaymentAmount.description" as const,
        placeholder: "fields.downPaymentAmount.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().gt(0).max(99_999_999).optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.invoiceLines.label" as const,
        description: "fields.invoiceLines.description" as const,
        schema: z.array(salesLineQuantitySchema).max(200).optional(),
      }),
      dueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.dueDate.label" as const,
        description: "fields.dueDate.description" as const,
        placeholder: "fields.dueDate.placeholder" as const,
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),

      invoice: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.invoiceKind" as const,
            enumOptions: SalesOrderInvoiceKindOptions,
            schema: z.enum(SalesOrderInvoiceKindDB),
          }),
          netAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.subtotal" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.taxAmount" as const,
            schema: z.number(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.invoiceAmount" as const,
            schema: z.number(),
          }),
          lineCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.lineCount" as const,
            schema: z.number().int(),
          }),
          invoiceStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.invoiceStatus" as const,
            enumOptions: SalesInvoiceStatusOptions,
            schema: z.enum(SalesInvoiceStatusDB),
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderInvoice.success.title" as const,
    description: "orderInvoice.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { orderId: SALES_EXAMPLE_IDS.order },
      downPayment: { orderId: SALES_EXAMPLE_IDS.order },
    },
    requests: {
      default: { mode: "enums.invoiceMode.delivered" },
      downPayment: {
        mode: "enums.invoiceMode.downPayment",
        downPaymentPercent: 30,
      },
    },
    responses: {
      default: {
        invoice: {
          invoiceId: SALES_EXAMPLE_IDS.invoice,
          kind: "enums.invoiceKind.regular",
          netAmount: 405,
          taxAmount: 76.95,
          total: 481.95,
          lineCount: 1,
          invoiceStatus: "enums.invoiceStatus.partiallyInvoiced",
        },
      },
    },
  },
});

export type SalesOrderInvoiceRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderInvoiceResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
