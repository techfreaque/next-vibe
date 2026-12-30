/**
 * Product Category List API Route Definition
 * GET: list product categories for a company or owner
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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

import categoryGet from "../[categoryId]/get/definition";
import { PRODUCTS_CATEGORY_LIST_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const ProductCategoryControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProductCategoryControls })),
);

const ProductCategoryListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProductCategoryListWidget })),
);

const fields = customWidgetObject({
  render: ProductCategoryListWidgetLazy,
  usage: { request: "data", response: true },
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
          label: "get.widget.search",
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
        isActive: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.BOOLEAN,
          label: "get.response.isActive",
          schema: z.boolean().optional(),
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

    // === RESPONSE FIELDS ===
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.canWrite",
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.total",
      schema: z.number(),
    }),
    categories: responseArrayField(scopedTranslation, {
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
          parentName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.parentName",
            schema: z.string().nullable(),
          }),
          productCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.productCount",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().int(),
          }),
          parentId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.parentId",
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          sortOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.sortOrder",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.isActive",
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "get.response.createdAt",
            hidden: true,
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
  path: ["products", "category", "list"],
  aliases: [PRODUCTS_CATEGORY_LIST_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort" as const,
  description: "get.description",
  category: "products",
  subCategory: "Category Management",
  tags: ["tags.products", "tags.category", "tags.list"],
  allowedRoles: productsAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN],
  icon: "folder",

  fields,
  ui: {
    kind: "collection",
    job: "operations",
    recordOf: "product-category",
    scope: "company",
    view: {
      rows: "categories",
      identity: "id",
      title: "name",
      presentation: { reference: "parentName", priority: ["productCount"] },
      columns: ["name", "parentName", "productCount", "sortOrder", "isActive"],
      filters: ["filters.search", "filters.isActive"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
      },
      company: { request: "filters.companyId" },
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
      empty: { title: "get.widget.emptyTitle", hint: "get.widget.empty" },
      controls: ProductCategoryControls,
      open: resourceViewRef(fields, "categories", categoryGet.GET, {
        urlPathParams: { categoryId: "id" },
      }),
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
        filters: {},
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        canWrite: true,
        total: 1,
        categories: [
          {
            id: "123e4567-e89b-12d3-a456-426614174000",
            name: "Design Services",
            parentName: null,
            productCount: 3,
            parentId: null,
            sortOrder: 0,
            isActive: true,
            createdAt: new Date("2024-01-01T00:00:00.000Z"),
          },
        ],
      },
    },
  },
});

export type CategoryListGetResponseOutput = typeof GET.types.ResponseOutput;
export type CategoryListGetRequestOutput = typeof GET.types.RequestOutput;

const definitions = {
  GET,
} as const;
export default definitions;
