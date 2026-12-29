/**
 * Sales Order Confirm
 * POST: confirm a sales order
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
} from "../../shared/endpoint-basics";

const OrderConfirmWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderConfirmWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "confirm"],
  aliases: ["sales-order-confirm"],
  title: "orderConfirm.title" as const,
  titleShort: "orderConfirm.titleShort" as const,
  description: "orderConfirm.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "check-circle" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
  allowedRoles: salesAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
  },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshSalesOrder } = await import("../../shared/refresh");
        await refreshSalesOrder(data.logger, data.pathParams.orderId);
      },
    },
  },

  fields: customWidgetObject({
    render: OrderConfirmWidgetLazy,
    usage: { request: "urlPathParams", response: true },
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

      order: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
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
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderConfirm.success.title" as const,
    description: "orderConfirm.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    responses: {
      default: {
        order: {
          id: SALES_EXAMPLE_IDS.order,
          status: "enums.orderStatus.confirmed",
          invoiceStatus: "enums.invoiceStatus.toInvoice",
        },
      },
    },
  },
});

export type SalesOrderConfirmResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
