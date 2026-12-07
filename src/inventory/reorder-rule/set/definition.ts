/**
 * Reorder Rule Set
 * POST: set the minimum stock and order quantity of a product in a
 * warehouse. Creates the stock level row (quantity 0) when the product has
 * never been stocked there. An empty minimum removes the rule.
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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  REPLENISHMENT_EXAMPLE_IDS,
  replenishmentAllowedRoles,
  replenishmentErrorTypes,
} from "../../replenishment/definition-shared";
import { scopedTranslation } from "../../replenishment/i18n";

const ReorderRuleSetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReorderRuleSetWidget })),
);

const quantity = z.number().min(0).max(99_999_999);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "reorder-rule", "set"],
  aliases: ["inventory-reorder-rule-set"],
  title: "reorderRuleSet.title" as const,
  titleShort: "reorderRuleSet.titleShort" as const,
  description: "reorderRuleSet.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "settings" as const,
  tags: ["tags.inventory" as const, "tags.reorderRule" as const],
  allowedRoles: replenishmentAllowedRoles,
  ui: {
    kind: "action",
    job: "operations",
    recordOf: "reorder-rule",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshReplenishment } =
          await import("../../replenishment/cache");
        await refreshReplenishment(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: ReorderRuleSetWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
        label: "fields.warehouseId.label" as const,
        description: "fields.warehouseId.description" as const,
        placeholder: "fields.warehouseId.placeholder" as const,
        columns: 6,
        schema: z.uuid(),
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
        columns: 6,
        schema: z.uuid(),
      }),
      reorderPoint: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.reorderPoint.label" as const,
        description: "fields.reorderPoint.description" as const,
        placeholder: "fields.reorderPoint.placeholder" as const,
        columns: 6,
        schema: quantity.nullable().optional(),
      }),
      reorderQuantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.reorderQuantity.label" as const,
        description: "fields.reorderQuantity.description" as const,
        placeholder: "fields.reorderQuantity.placeholder" as const,
        columns: 6,
        schema: quantity.nullable().optional(),
      }),

      rule: objectField(scopedTranslation, {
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
          warehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.warehouseId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.productId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          onHand: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.onHand" as const,
            schema: z.number(),
          }),
          reorderPoint: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reorderPoint" as const,
            schema: z.number().nullable(),
          }),
          reorderQuantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reorderQuantity" as const,
            schema: z.number().nullable(),
          }),
        },
      }),
    },
  }),

  errorTypes: replenishmentErrorTypes,

  successTypes: {
    title: "reorderRuleSet.success.title" as const,
    description: "reorderRuleSet.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        warehouseId: REPLENISHMENT_EXAMPLE_IDS.warehouse,
        productId: REPLENISHMENT_EXAMPLE_IDS.product,
        reorderPoint: 20,
        reorderQuantity: 50,
      },
    },
    responses: {
      default: {
        rule: {
          id: REPLENISHMENT_EXAMPLE_IDS.stockLevel,
          warehouseId: REPLENISHMENT_EXAMPLE_IDS.warehouse,
          productId: REPLENISHMENT_EXAMPLE_IDS.product,
          onHand: 5,
          reorderPoint: 20,
          reorderQuantity: 50,
        },
      },
    },
  },
});

export type ReorderRuleSetRequestOutput = typeof POST.types.RequestOutput;
export type ReorderRuleSetResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
