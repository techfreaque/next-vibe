/**
 * Replenishment Order
 * POST: turn replenishment rows into draft purchase orders, one per vendor,
 * warehouse and currency, at the vendor price.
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
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  REPLENISHMENT_EXAMPLE_IDS,
  replenishmentAllowedRoles,
  replenishmentErrorTypes,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const ReplenishmentOrderWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReplenishmentOrderWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "replenishment", "order"],
  aliases: ["inventory-replenishment-order"],
  title: "order.title" as const,
  titleShort: "order.titleShort" as const,
  description: "order.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "shopping-cart" as const,
  tags: ["tags.inventory" as const, "tags.replenishment" as const],
  allowedRoles: replenishmentAllowedRoles,
  ui: {
    kind: "action",
    job: "operations",
    recordOf: "replenishment-line",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshReplenishment } = await import("../cache");
        await refreshReplenishment(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: ReplenishmentOrderWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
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
      stockLevelId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.stockLevelIds.label" as const,
        description: "fields.stockLevelIds.description" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      stockLevelIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.stockLevelIds.label" as const,
        description: "fields.stockLevelIds.description" as const,
        hidden: true,
        schema: z.array(z.uuid()).max(500).optional(),
      }),

      orders: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            poId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "order.response.poId" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            poNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "order.response.poNumber" as const,
              schema: z.string(),
            }),
            vendorName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "order.response.vendorName" as const,
              schema: z.string(),
            }),
            warehouseName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "order.response.warehouseName" as const,
              schema: z.string(),
            }),
            lineCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              fieldType: FieldDataType.NUMBER,
              label: "order.response.lineCount" as const,
              schema: z.number().int(),
            }),
            total: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              fieldType: FieldDataType.NUMBER,
              label: "order.response.total" as const,
              schema: z.number(),
            }),
            currency: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "order.response.currency" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      withoutVendor: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.INLINE,
          usage: { response: true },
          children: {
            productName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.productName" as const,
              schema: z.string(),
            }),
            warehouseName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.warehouseName" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes: replenishmentErrorTypes,

  successTypes: {
    title: "order.success.title" as const,
    description: "order.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: REPLENISHMENT_EXAMPLE_IDS.company },
      oneRow: {
        companyId: REPLENISHMENT_EXAMPLE_IDS.company,
        stockLevelId: REPLENISHMENT_EXAMPLE_IDS.stockLevel,
      },
    },
    responses: {
      default: {
        orders: [
          {
            poId: REPLENISHMENT_EXAMPLE_IDS.order,
            poNumber: "PO-2026-0042",
            vendorName: "Acme GmbH",
            warehouseName: "Main warehouse",
            lineCount: 1,
            total: 4475,
            currency: "EUR",
          },
        ],
        withoutVendor: [],
      },
      oneRow: {
        orders: [
          {
            poId: REPLENISHMENT_EXAMPLE_IDS.order,
            poNumber: "PO-2026-0042",
            vendorName: "Acme GmbH",
            warehouseName: "Main warehouse",
            lineCount: 1,
            total: 4475,
            currency: "EUR",
          },
        ],
        withoutVendor: [],
      },
    },
  },
});

export type ReplenishmentOrderRequestOutput = typeof POST.types.RequestOutput;
export type ReplenishmentOrderResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
