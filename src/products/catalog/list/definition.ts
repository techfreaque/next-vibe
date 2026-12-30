/**
 * Catalog Product List API Route Definition
 * GET: list catalog products with optional filters
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  customColumnFilterSchema,
  customColumnSchema,
  customColumnValuesSchema,
} from "next-vibe/core/definition/custom-columns";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  resourceBulkEdit,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "@/products/allowed-roles";

import { ProductType, ProductTypeOptions } from "../../enum";
import productDeactivate from "../[productId]/deactivate/definition";
import productGet from "../[productId]/get/definition";
import productBulkUpdate, {
  priceChangeRateSchema,
  PRODUCT_BULK_FIELDS,
} from "../bulk-update/definition";
import { PRODUCTS_CATALOG_LIST_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const CatalogListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CatalogListWidget })),
);
const CatalogCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CatalogCollectionControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: CatalogListWidget,
  children: {
    // === REQUEST FILTERS ===
    filters: objectOptionalField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      layoutType: LayoutType.GRID_2_COLUMNS,
      usage: { request: "data" },
      children: {
        search: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.TEXT,
          label: "get.widget.searchPage",
          placeholder: "get.widget.searchPage",
          schema: z.string().trim().max(100).optional(),
        }),
        companyId: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.ENTITY_PICKER,
          listEndpoint: async () =>
            (await import("@/companies/list/definition")).default.GET,
          labelField: "name",
          label: "get.companyId.label",
          description: "get.companyId.description",
          schema: z.uuid().optional(),
        }),
        categoryId: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.ENTITY_PICKER,
          listEndpoint: async () =>
            (await import("@/products/category/list/definition")).default.GET,
          labelField: "name",
          label: "get.categoryId.label",
          description: "get.categoryId.description",
          schema: z.uuid().optional(),
        }),
        type: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.SELECT,
          label: "get.type.label",
          description: "get.type.description",
          placeholder: "get.type.placeholder",
          options: ProductTypeOptions,
          schema: z.enum(ProductType).optional(),
        }),
        isActive: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.BOOLEAN,
          label: "get.isActive.label",
          description: "get.isActive.description",
          schema: z.boolean().optional(),
        }),
        customFilters: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.TEXT_ARRAY,
          label: "get.customFilters",
          hidden: true,
          schema: customColumnFilterSchema.optional(),
        }),
      },
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.page.label",
      description: "get.page.description",
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.pageSize.label",
      description: "get.pageSize.description",
      schema: z.number().int().min(1).max(100).optional(),
    }),

    priceChangeRate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.response.basePrice",
      hidden: true,
      schema: priceChangeRateSchema,
    }),
    // === RESPONSE FIELDS ===
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.total",
      schema: z.number(),
    }),
    typeCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.type",
      hidden: true,
      schema: z.record(z.string(), z.number()).optional(),
    }),
    companyName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.companyId.label",
      hidden: true,
      schema: z.string().optional(),
    }),
    selectedCategoryId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.categoryId.label",
      hidden: true,
      schema: z.uuid().optional(),
    }),
    selectedCategoryName: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.categoryId.label",
      hidden: true,
      schema: z.string().optional(),
    }),
    customFields: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.customFields",
      hidden: true,
      schema: z.array(customColumnSchema).optional(),
    }),
    products: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.name",
            schema: z.string(),
          }),
          type: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "get.response.type",
            enumOptions: ProductTypeOptions,
            schema: z.enum(ProductType),
          }),
          sku: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.sku",
            schema: z.string().nullable(),
          }),
          previewPrice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.basePrice",
            hidden: true,
            schema: z.number().nullable().optional(),
          }),
          basePrice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.basePrice",
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          defaultTaxRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.defaultTaxRate",
            hidden: true,
            schema: z.number().nullable().optional(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.currency",
            schema: z.string(),
          }),
          unit: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.unit",
            schema: z.string().nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isActive",
            schema: z.boolean(),
          }),
          isSubscription: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isSubscription",
            hidden: true,
            schema: z.boolean(),
          }),
          billingInterval: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.billingInterval",
            hidden: true,
            schema: z.string().nullable(),
          }),
          categoryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.categoryId",
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.createdAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          custom: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.custom",
            hidden: true,
            schema: customColumnValuesSchema,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["products", "catalog", "list"],
  aliases: [PRODUCTS_CATALOG_LIST_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort" as const,
  description: "get.description",
  category: "products",
  subCategory: "Catalog Management",
  tags: ["tags.products", "tags.catalog", "tags.list"],
  allowedRoles: productsAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN],
  icon: "package",

  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "catalog-product",
    scope: "company",
    view: {
      rows: "products",
      identity: "id",
      title: "name",
      presentation: {
        priority: ["basePrice", "sku", "type"],
      },
      columns: ["name", "sku", "type", "basePrice", "unit", "isActive"],
      filters: [
        "filters.search",
        "filters.type",
        "filters.isActive",
        "filters.categoryId",
      ],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
      },
      company: { request: "filters.companyId" },
      group: { field: "type", filter: "filters.type", counts: "typeCounts" },
      money: [{ field: "basePrice", currency: "currency" }],
      savable: ["filters.type", "filters.isActive"],
      presets: [
        {
          id: "active",
          title: "get.widget.active",
          request: { "filters.isActive": true },
        },
        {
          id: "inactive",
          title: "get.widget.inactive",
          request: { "filters.isActive": false },
        },
      ],
      empty: {
        title: "get.widget.emptyTitle",
        hint: "get.widget.emptyMessage",
      },
      controls: CatalogCollectionControls,
      open: resourceViewRef(fields, "products", productGet.GET, {
        urlPathParams: { productId: "id" },
      }),
      actions: [
        // Deactivating keeps the product on past documents; only active ones.
        resourceViewRef(
          fields,
          "products",
          productDeactivate.POST,
          { urlPathParams: { productId: "id" } },
          { when: { field: "isActive", in: [true] } },
        ),
      ],
      bulkEdit: resourceBulkEdit(productBulkUpdate.PATCH, {
        ids: "ids",
        fields: PRODUCT_BULK_FIELDS,
        results: "results",
      }),
      custom: {
        fields: "customFields",
        values: "custom",
        filter: "filters.customFilters",
      },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: {
      default: {
        filters: {
          isActive: true,
        },
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        total: 1,
        products: [
          {
            id: "123e4567-e89b-12d3-a456-426614174000",
            name: "Web Design Package",
            type: ProductType.SERVICE,
            sku: "WD-001",
            basePrice: 1500,
            currency: "EUR",
            unit: "project",
            isActive: true,
            isSubscription: false,
            billingInterval: null,
            categoryId: null,
            createdAt: new Date("2024-01-01T00:00:00.000Z"),
            custom: {},
          },
        ],
      },
    },
  },
});

export type CatalogListGetResponseOutput = typeof GET.types.ResponseOutput;
export type CatalogListGetRequestOutput = typeof GET.types.RequestOutput;
export type CatalogListGetRequestInput = typeof GET.types.RequestInput;

const definitions = {
  GET,
} as const;
export default definitions;
