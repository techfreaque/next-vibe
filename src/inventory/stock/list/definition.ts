/**
 * Inventory Stock List API Route Definition
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import { inventoryAllowedRoles } from "@/inventory/allowed-roles";
import productGet from "@/products/catalog/[productId]/get/definition";

import { StockStatus, StockStatusDB, StockStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import stockAdjust from "../adjust/definition";
import stockIssue from "../issue/definition";
import stockReceive from "../receive/definition";
import { INVENTORY_STOCK_ALIAS } from "./constants";

const InventoryStockListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryStockListWidget })),
);

const StockCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.StockCollectionControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "stockList.get.widget.stockValue",
});

const fields = customWidgetObject({
  usage: { request: "data", response: true } as const,
  render: InventoryStockListWidget,
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "stockList.get.widget.stockValue",
      figures: "stockList.get.widget.stockValue",
    }),
    stockValueByCurrency: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.stockValueByCurrency",
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "company.label",
      description: "company.description",
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "stockList.get.search.label" as const,
      description: "stockList.get.search.description" as const,
      placeholder: "stockList.get.search.placeholder" as const,
      schema: z.string().trim().max(100).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "stockList.get.status.label" as const,
      description: "stockList.get.status.description" as const,
      options: StockStatusOptions,
      schema: z.enum(StockStatusDB).optional(),
    }),
    warehouseId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "stockList.get.warehouseId.label" as const,
      description: "stockList.get.warehouseId.description" as const,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/inventory/warehouse/list/definition")).default.GET,
      labelField: "name",
    }),
    productId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "stockList.get.productId.label" as const,
      description: "stockList.get.productId.description" as const,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/products/catalog/list/definition")).default.GET,
      labelField: "name",
    }),

    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "stockList.get.title",
      hidden: true,
      schema: z.boolean().optional(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "company.label",
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    valueTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "stockList.get.widget.stockValue",
      hidden: true,
      schema: z.array(collectionAmountSchema),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "stockList.get.widget.stockStatus",
      hidden: true,
      schema: z.record(z.string(), z.number()),
    }),
    stockLevels: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          warehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.warehouseId",
            hidden: true,
            schema: z.uuid(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.productId",
            hidden: true,
            schema: z.uuid(),
          }),
          productName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.productName",
            schema: z.string().nullable(),
          }),
          sku: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.sku",
            schema: z.string().nullable(),
          }),
          warehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.warehouseName",
            schema: z.string().nullable(),
          }),
          quantityOnHand: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.quantityOnHand",
            schema: z.number(),
          }),
          quantityReserved: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.quantityReserved",
            schema: z.number(),
          }),
          quantityOnOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.quantityOnOrder",
            schema: z.number(),
          }),
          quantityAvailable: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.quantityAvailable",
            schema: z.number(),
          }),
          reorderPoint: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.reorderPoint",
            schema: z.number().nullable(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "company.label",
            hidden: true,
            schema: z.uuid(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.currency",
            schema: z.string().nullable().optional(),
          }),
          stockValue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.widget.stockValue",
            schema: z.number().nullable().optional(),
          }),
          unitCost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.unitCost",
            schema: z.number().nullable(),
          }),
          isLowStock: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.isLowStock",
            hidden: true,
            schema: z.boolean(),
          }),
          stockStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "stockList.get.widget.stockStatus",
            options: StockStatusOptions,
            schema: z.enum(StockStatusDB),
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "stockList.get.response.updatedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "stock", "list"],
  aliases: [INVENTORY_STOCK_ALIAS] as const,
  title: "stockList.get.title" as const,
  titleShort: "stockList.get.titleShort" as const,
  description: "stockList.get.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  tags: [
    "tags.inventory" as const,
    "tags.stock" as const,
    "tags.list" as const,
  ],
  allowedRoles: inventoryAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,
  icon: "package" as const,

  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "stock-level",
    scope: "company",
    view: {
      controls: StockCollectionControls,
      rows: "stockLevels",
      identity: "id",
      title: "productName",
      presentation: {
        reference: "warehouseName",
        priority: ["quantityAvailable", "stockStatus", "sku"],
      },
      columns: [
        "productName",
        "sku",
        "warehouseName",
        "quantityAvailable",
        "quantityOnHand",
        "quantityReserved",
        "quantityOnOrder",
        "unitCost",
        "stockValue",
        "stockStatus",
      ],
      filters: ["search", "status", "warehouseId", "productId"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "stockStatus", filter: "status", counts: "statusCounts" },
      money: [
        { field: "unitCost", currency: "currency" },
        { field: "stockValue", currency: "currency" },
      ],
      savable: ["status", "warehouseId"],
      presets: [
        {
          id: "low",
          title: "enums.stockStatus.low",
          request: { status: StockStatus.LOW },
        },
        {
          id: "out",
          title: "enums.stockStatus.out",
          request: { status: StockStatus.OUT },
        },
      ],
      empty: {
        title: "stockList.get.widget.empty",
        hint: "stockList.get.widget.emptyHint",
      },
      open: resourceViewRef(fields, "stockLevels", productGet.GET, {
        urlPathParams: { productId: "productId" },
      }),
      actions: [
        // Stock in, stock out and corrections need a quantity: asked in a dialog.
        // Transfers keep their own form (several products per transfer).
        resourceViewRef(
          fields,
          "stockLevels",
          stockReceive.POST,
          { data: { warehouseId: "warehouseId", productId: "productId" } },
          { ask: ["quantity", "unitCost", "reference"] },
        ),
        resourceViewRef(
          fields,
          "stockLevels",
          stockIssue.POST,
          { data: { warehouseId: "warehouseId", productId: "productId" } },
          {
            ask: ["quantity", "reference"],
            when: {
              field: "stockStatus",
              in: [StockStatus.IN_STOCK, StockStatus.LOW],
            },
          },
        ),
        resourceViewRef(
          fields,
          "stockLevels",
          stockAdjust.POST,
          { data: { warehouseId: "warehouseId", productId: "productId" } },
          { ask: ["quantity", "reason"] },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "stockList.get.errors.validation.title",
      description: "stockList.get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "stockList.get.errors.unauthorized.title",
      description: "stockList.get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "stockList.get.errors.forbidden.title",
      description: "stockList.get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "stockList.get.errors.conflict.title",
      description: "stockList.get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "stockList.get.errors.server.title",
      description: "stockList.get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "stockList.get.errors.unknown.title",
      description: "stockList.get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "stockList.get.errors.network.title",
      description: "stockList.get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "stockList.get.errors.notFound.title",
      description: "stockList.get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "stockList.get.errors.unsavedChanges.title",
      description: "stockList.get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "stockList.get.success.title",
    description: "stockList.get.success.description",
  },

  examples: {
    requests: {
      default: {},
    },
    responses: {
      default: {
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        valueTotals: [{ currency: "EUR", amount: "550.0000" }],
        statusCounts: { [StockStatus.IN_STOCK]: 1 },
        stockLevels: [
          {
            id: "ccddee11-e89b-12d3-a456-426614174001",
            warehouseId: "aabbccdd-e89b-12d3-a456-426614174001",
            productId: "11223344-e89b-12d3-a456-426614174001",
            productName: "A5 linen notebook",
            sku: "NB-A5-LIN",
            currency: "EUR",
            companyId: "00000000-0000-4000-8000-000000000001",
            warehouseName: "Main Warehouse",
            stockValue: 550,
            quantityOnHand: 100,
            quantityReserved: 10,
            quantityOnOrder: 50,
            quantityAvailable: 90,
            reorderPoint: 20,
            unitCost: 5.5,
            isLowStock: false,
            stockStatus: StockStatus.IN_STOCK,
            updatedAt: new Date("2024-01-01T00:00:00.000Z"),
          },
        ],
      },
    },
  },
});

export type InventoryStockListGetRequestOutput = typeof GET.types.RequestOutput;
export type InventoryStockListGetResponseOutput =
  typeof GET.types.ResponseOutput;

const definitions = {
  GET,
} as const;
export default definitions;
