/**
 * Replenishment
 * GET: every product/warehouse whose forecast is below its minimum, with the
 * quantity to order, the vendor, unit price, lead time and expected arrival.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { INVENTORY_REPLENISHMENT_ALIAS } from "./constants";
import {
  CALENDAR_DAY,
  REPLENISHMENT_EXAMPLE_IDS,
  replenishmentAllowedRoles,
  replenishmentErrorTypes,
} from "./definition-shared";
import { type ReplenishmentTranslationKey, scopedTranslation } from "./i18n";
import orderDefinition from "./order/definition";

const ReplenishmentCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ReplenishmentCollectionControls,
  })),
);

const ReplenishmentWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReplenishmentWidget })),
);

const fields = customWidgetObject({
  render: ReplenishmentWidgetLazy,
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
    vendorId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/purchasing/vendor/list/definition")).default.GET,
      labelField: "name",
      label: "fields.vendorId.label" as const,
      description: "fields.vendorId.description" as const,
      placeholder: "fields.vendorId.placeholder" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    noVendor: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.noVendor.label" as const,
      description: "fields.noVendor.description" as const,
      schema: z.boolean().optional(),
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
    rows: responseArrayField(scopedTranslation, {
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
            hidden: true,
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
            hidden: true,
            schema: z.number(),
          }),
          onOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.onOrder" as const,
            schema: z.number(),
          }),
          projected: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.projected" as const,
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
          suggestedQuantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.suggestedQuantity" as const,
            schema: z.number(),
          }),
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendorId.label" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          vendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.vendorName" as const,
            schema: z.string().nullable(),
          }),
          vendorPriceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.vendorName" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          unitPrice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.unitPrice" as const,
            schema: z.number().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            schema: z.string().nullable(),
          }),
          leadTimeDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.leadTimeDays" as const,
            hidden: true,
            schema: z.number().int().nullable(),
          }),
          expectedDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.expectedDate" as const,
            schema: z.string().regex(CALENDAR_DAY).nullable(),
          }),
          noVendor: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.noVendor" as const,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

type ReplenishmentPreset = NonNullable<
  ResourceViewConfig<ReplenishmentTranslationKey, typeof fields>["presets"]
>[number];

const presets: ReplenishmentPreset[] = [
  {
    id: "no-vendor",
    title: "report.widget.presetNoVendor",
    request: { noVendor: true },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "replenishment"],
  aliases: [INVENTORY_REPLENISHMENT_ALIAS] as const,
  title: "report.title" as const,
  titleShort: "report.titleShort" as const,
  description: "report.description" as const,
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "shopping-cart" as const,
  tags: ["tags.inventory" as const, "tags.replenishment" as const],
  allowedRoles: replenishmentAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "replenishment-line",
    scope: "company",
    view: {
      rows: "rows",
      identity: "id",
      title: "productName",
      presentation: {
        reference: "warehouseName",
        priority: [
          "suggestedQuantity",
          "projected",
          "reorderPoint",
          "vendorName",
          "onOrder",
          "onHand",
        ],
      },
      columns: [
        "productName",
        "warehouseName",
        "onHand",
        "onOrder",
        "projected",
        "reorderPoint",
        "reorderQuantity",
        "suggestedQuantity",
        "vendorName",
        "unitPrice",
        "expectedDate",
      ],
      filters: ["search", "warehouseId", "vendorId", "noVendor"],
      paging: { kind: "complete", max: 1000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "vendorName", filter: "vendorId" },
      presets,
      empty: { title: "report.widget.empty" },
      controls: ReplenishmentCollectionControls,
      actions: [
        resourceViewRef(
          fields,
          "rows",
          orderDefinition.POST,
          {
            data: { stockLevelId: "id", companyId: { request: "companyId" } },
          },
          {
            openForm: true,
            placement: "button",
            when: { field: "noVendor", in: [false] },
          },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
    queryOptions: { staleTime: 0 },
  },

  errorTypes: replenishmentErrorTypes,

  successTypes: {
    title: "report.success.title" as const,
    description: "report.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: REPLENISHMENT_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: REPLENISHMENT_EXAMPLE_IDS.company,
        canWrite: true,
        rows: [
          {
            id: REPLENISHMENT_EXAMPLE_IDS.stockLevel,
            warehouseId: REPLENISHMENT_EXAMPLE_IDS.warehouse,
            warehouseName: "Main warehouse",
            productId: REPLENISHMENT_EXAMPLE_IDS.product,
            productName: "Office chair",
            sku: "CH-01",
            onHand: 5,
            reserved: 0,
            onOrder: 0,
            projected: 5,
            reorderPoint: 20,
            reorderQuantity: 50,
            suggestedQuantity: 50,
            vendorId: REPLENISHMENT_EXAMPLE_IDS.vendor,
            vendorName: "Acme GmbH",
            vendorPriceId: REPLENISHMENT_EXAMPLE_IDS.order,
            unitPrice: 89.5,
            currency: "EUR",
            leadTimeDays: 7,
            expectedDate: "2026-12-14",
            noVendor: false,
          },
        ],
      },
    },
  },
});

export type ReplenishmentRequestOutput = typeof GET.types.RequestOutput;
export type ReplenishmentResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
