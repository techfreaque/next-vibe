/**
 * Sales Order Deliver
 * POST: ship all or part of the open quantities. Stocked products leave the
 * warehouse (stock movement SALES_DELIVERY) and cost of goods sold is booked
 * at the average unit cost. Send the same deliveryId again to replay safely.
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
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
  salesLineQuantitySchema,
} from "../../shared/endpoint-basics";

const DeliverWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderDeliverWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "deliver"],
  aliases: ["sales-order-deliver"],
  title: "orderDeliver.title" as const,
  titleShort: "orderDeliver.titleShort" as const,
  description: "orderDeliver.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "package-check" as const,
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
        const { refreshSalesOrder } = await import("../../shared/refresh");
        await refreshSalesOrder(data.logger, data.pathParams.orderId);
      },
    },
  },

  fields: customWidgetObject({
    render: DeliverWidgetLazy,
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
      deliveryId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.deliveryId.label" as const,
        description: "fields.deliveryId.description" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
        label: "fields.warehouseId.label" as const,
        description: "fields.warehouseId.description" as const,
        placeholder: "fields.warehouseId.placeholder" as const,
        schema: z.uuid().optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes.label" as const,
        description: "fields.notes.description" as const,
        placeholder: "fields.notes.placeholder" as const,
        schema: z.string().trim().max(2000).optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.deliveryLines.label" as const,
        description: "fields.deliveryLines.description" as const,
        schema: z.array(salesLineQuantitySchema).min(1).max(200),
      }),

      delivery: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          deliveryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.deliveryId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          deliveryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.deliveryNumber" as const,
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
          replay: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.deliveryId.label" as const,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderDeliver.success.title" as const,
    description: "orderDeliver.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    requests: {
      default: {
        deliveryId: SALES_EXAMPLE_IDS.delivery,
        lines: [{ orderLineId: SALES_EXAMPLE_IDS.line, quantity: 1 }],
      },
    },
    responses: {
      default: {
        delivery: {
          deliveryId: SALES_EXAMPLE_IDS.delivery,
          deliveryNumber: "DN-2026-0001",
          status: "enums.orderStatus.partiallyDelivered",
          invoiceStatus: "enums.invoiceStatus.toInvoice",
          totalCogs: 210,
          journalEntryId: null,
          replay: false,
        },
      },
    },
  },
});

export type SalesOrderDeliverRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderDeliverResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
