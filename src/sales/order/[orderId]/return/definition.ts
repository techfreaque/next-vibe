/**
 * Sales Order Return
 * POST: take delivered goods back. Stocked products go into the warehouse at
 * the cost they left with, and the customer gets a credit note, a replacement
 * or nothing. Send the same returnId again to replay safely.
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

import {
  SalesInvoiceStatusDB,
  SalesInvoiceStatusOptions,
  SalesOrderStatusDB,
  SalesOrderStatusOptions,
  SalesReturnSettlement,
  SalesReturnSettlementDB,
  SalesReturnSettlementOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
  salesLineQuantitySchema,
} from "../../shared/endpoint-basics";

const ReturnWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderReturnWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "return"],
  aliases: ["sales-order-return"],
  title: "orderReturn.title" as const,
  titleShort: "orderReturn.titleShort" as const,
  description: "orderReturn.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "rotate-ccw" as const,
  tags: ["tags.sales" as const, "tags.delivery" as const],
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
    render: ReturnWidgetLazy,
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
      returnId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.returnId.label" as const,
        description: "fields.returnId.description" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.returnLines.label" as const,
        description: "fields.returnLines.description" as const,
        schema: z.array(salesLineQuantitySchema).min(1).max(200),
      }),
      settlement: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.settlement.label" as const,
        description: "fields.settlement.description" as const,
        options: SalesReturnSettlementOptions,
        schema: z
          .enum(SalesReturnSettlementDB)
          .default(SalesReturnSettlement.CREDIT),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.returnReason.label" as const,
        description: "fields.returnReason.description" as const,
        placeholder: "fields.returnReason.placeholder" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
        label: "fields.returnWarehouseId.label" as const,
        description: "fields.returnWarehouseId.description" as const,
        placeholder: "fields.warehouseId.placeholder" as const,
        schema: z.uuid().optional(),
      }),

      goodsReturn: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          returnId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.returnId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          returnNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.returnNumber" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: SalesOrderStatusOptions,
            schema: z.enum(SalesOrderStatusDB),
          }),
          invoiceStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.invoiceStatus" as const,
            enumOptions: SalesInvoiceStatusOptions,
            schema: z.enum(SalesInvoiceStatusDB),
          }),
          totalCogs: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.totalCogs" as const,
            schema: z.number(),
          }),
          journalEntryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.journalEntryId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          creditNotes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.creditNotes" as const,
            schema: z.array(
              z.object({
                id: z.uuid(),
                number: z.string(),
                amount: z.number(),
              }),
            ),
          }),
          replay: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.returnId.label" as const,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderReturn.success.title" as const,
    description: "orderReturn.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    requests: {
      default: {
        returnId: SALES_EXAMPLE_IDS.delivery,
        lines: [{ orderLineId: SALES_EXAMPLE_IDS.line, quantity: 1 }],
        settlement: SalesReturnSettlement.CREDIT,
        reason: "Scratched on arrival",
      },
    },
    responses: {
      default: {
        goodsReturn: {
          returnId: SALES_EXAMPLE_IDS.delivery,
          returnNumber: "RN-2026-0001",
          status: "enums.orderStatus.delivered",
          invoiceStatus: "enums.invoiceStatus.invoiced",
          totalCogs: 210,
          journalEntryId: null,
          creditNotes: [
            {
              id: SALES_EXAMPLE_IDS.invoice,
              number: "CN-000012",
              amount: 535.5,
            },
          ],
          replay: false,
        },
      },
    },
  },
});

export type SalesOrderReturnRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderReturnResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
