/**
 * Sales Order Line Add
 * POST: add a product or service line to a DRAFT order. Without a unit
 * price the order's pricelist (or the product list price) sets it.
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

import { lineShapeInput } from "@/finance/line-shape";

import { scopedTranslation } from "../../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
} from "../../../shared/endpoint-basics";

const LineAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderLineAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "[orderId]", "lines", "add"],
  aliases: ["sales-order-line-add"],
  title: "orderLineAdd.title" as const,
  titleShort: "orderLineAdd.titleShort" as const,
  description: "orderLineAdd.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "plus" as const,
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
    render: LineAddWidgetLazy,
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
      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
        label: "fields.productId.label" as const,
        description: "fields.productId.description" as const,
        placeholder: "fields.productId.placeholder" as const,
        emptyLabel: "fields.productId.placeholder" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description.label" as const,
        description: "fields.description.description" as const,
        placeholder: "fields.description.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(500),
      }),
      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quantity.label" as const,
        description: "fields.quantity.description" as const,
        placeholder: "fields.quantity.placeholder" as const,
        columns: 3,
        schema: z.coerce.number().min(0.0001).max(99_999_999),
      }),
      unitPrice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.unitPrice.label" as const,
        description: "fields.unitPrice.description" as const,
        placeholder: "fields.unitPrice.placeholder" as const,
        columns: 3,
        // Empty with a product: the price comes from the order's pricelist.
        schema: z.coerce.number().nonnegative().max(99_999_999).optional(),
      }),
      discountPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.discountPercent.label" as const,
        description: "fields.discountPercent.description" as const,
        placeholder: "fields.discountPercent.placeholder" as const,
        columns: 3,
        schema: z.coerce.number().min(0).max(100).default(0),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent",
        label: "fields.taxRate.label" as const,
        description: "fields.taxRate.description" as const,
        placeholder: "fields.taxRate.placeholder" as const,
        columns: 3,
        schema: z.coerce.number().min(0).max(1).default(0),
      }),

      positionNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.positionNumber" as const,
        description: "lineShape.positionNumberHelp" as const,
        columns: 4,
        schema: lineShapeInput.positionNumber,
      }),

      unit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.unit" as const,
        description: "lineShape.unitHelp" as const,
        columns: 4,
        schema: lineShapeInput.unit,
      }),

      section: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "lineShape.section" as const,
        description: "lineShape.sectionHelp" as const,
        columns: 4,
        schema: lineShapeInput.section,
      }),

      order: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          lineId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.lineId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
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
    title: "orderLineAdd.success.title" as const,
    description: "orderLineAdd.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    requests: {
      default: {
        description: "Assembly on site",
        quantity: 3,
        unitPrice: 60,
        discountPercent: 0,
        taxRate: 0.19,
      },
    },
    responses: {
      default: {
        order: {
          lineId: SALES_EXAMPLE_IDS.line,
          subtotal: 180,
          taxAmount: 34.2,
          total: 214.2,
        },
      },
    },
  },
});

export type SalesOrderLineAddRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderLineAddResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
