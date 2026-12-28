/**
 * Sales Order Line Remove
 * POST: remove a line from a DRAFT order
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

import { scopedTranslation } from "../../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
} from "../../../shared/endpoint-basics";

const LineRemoveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderLineRemoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "lines", "remove"],
  aliases: ["sales-order-line-remove"],
  title: "orderLineRemove.title" as const,
  titleShort: "orderLineRemove.titleShort" as const,
  description: "orderLineRemove.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "trash" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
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
        const { refreshSalesOrder } = await import("../../../shared/refresh");
        await refreshSalesOrder(data.logger, data.pathParams.orderId);
      },
    },
  },

  fields: customWidgetObject({
    render: LineRemoveWidgetLazy,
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
          (await import("../../../list/definition")).default.GET,
        labelField: "orderNumber",
      }),
      lineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.lineId.label" as const,
        description: "fields.lineId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      order: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          subtotal: responseField(scopedTranslation, {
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
            label: "response.total" as const,
            schema: z.number(),
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderLineRemove.success.title" as const,
    description: "orderLineRemove.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    requests: { default: { lineId: SALES_EXAMPLE_IDS.line } },
    responses: {
      default: { order: { subtotal: 0, taxAmount: 0, total: 0 } },
    },
  },
});

export type SalesOrderLineRemoveRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderLineRemoveResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
