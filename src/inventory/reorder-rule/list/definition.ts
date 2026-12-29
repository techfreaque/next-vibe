/**
 * Reorder Rule List
 * GET: minimum stock and order quantity per product and warehouse, with the
 * current stock and whether it is below the minimum.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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
} from "../../replenishment/definition-shared";
import { scopedTranslation } from "../../replenishment/i18n";
import setDefinition from "../set/definition";
import { INVENTORY_REORDER_RULES_ALIAS } from "./constants";

const ReorderRuleListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReorderRuleListWidget })),
);

const ReorderRuleCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ReorderRuleCollectionControls,
  })),
);

const fields = customWidgetObject({
  render: ReorderRuleListWidgetLazy,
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
      includeInCacheKey: true,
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
      includeInCacheKey: true,
      schema: z.uuid().optional(),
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
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(100).optional(),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    rules: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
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
          warehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.warehouseName" as const,
            schema: z.string(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.productId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          productName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.productName" as const,
            schema: z.string(),
          }),
          sku: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.sku" as const,
            schema: z.string().nullable(),
          }),
          onHand: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.onHand" as const,
            schema: z.number(),
          }),
          reserved: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reserved" as const,
            schema: z.number(),
          }),
          reorderPoint: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reorderPoint" as const,
            schema: z.number(),
          }),
          reorderQuantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.reorderQuantity" as const,
            schema: z.number().nullable(),
          }),
          belowMinimum: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "reorderRuleList.widget.below" as const,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "reorder-rule", "list"],
  aliases: [INVENTORY_REORDER_RULES_ALIAS] as const,
  title: "reorderRuleList.title" as const,
  titleShort: "reorderRuleList.titleShort" as const,
  description: "reorderRuleList.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "settings" as const,
  tags: ["tags.inventory" as const, "tags.reorderRule" as const],
  allowedRoles: replenishmentAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "reorder-rule",
    scope: "company",
    view: {
      rows: "rules",
      identity: "id",
      title: "productName",
      presentation: {
        reference: "warehouseName",
        priority: ["belowMinimum", "onHand", "reorderPoint"],
      },
      columns: [
        "productName",
        "sku",
        "warehouseName",
        "onHand",
        "reorderPoint",
        "reorderQuantity",
        "belowMinimum",
      ],
      filters: ["search", "warehouseId", "productId"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "warehouseName", filter: "warehouseId" },
      empty: { title: "reorderRuleList.widget.empty" },
      controls: ReorderRuleCollectionControls,
      actions: [
        resourceViewRef(fields, "rules", setDefinition.POST, {
          data: {
            warehouseId: "warehouseId",
            productId: "productId",
            reorderPoint: "reorderPoint",
            reorderQuantity: "reorderQuantity",
          },
        }),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: replenishmentErrorTypes,

  successTypes: {
    title: "reorderRuleList.success.title" as const,
    description: "reorderRuleList.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: REPLENISHMENT_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: REPLENISHMENT_EXAMPLE_IDS.company,
        canWrite: true,
        rules: [
          {
            id: REPLENISHMENT_EXAMPLE_IDS.stockLevel,
            warehouseId: REPLENISHMENT_EXAMPLE_IDS.warehouse,
            warehouseName: "Main warehouse",
            productId: REPLENISHMENT_EXAMPLE_IDS.product,
            productName: "Office chair",
            sku: "CH-01",
            onHand: 5,
            reserved: 0,
            reorderPoint: 20,
            reorderQuantity: 50,
            belowMinimum: true,
          },
        ],
      },
    },
  },
});

export type ReorderRuleListRequestOutput = typeof GET.types.RequestOutput;
export type ReorderRuleListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
