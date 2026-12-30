/**
 * Catalog Product Bulk Update Endpoint
 * PATCH: set one field on many products of a list selection. Every product
 * runs through the normal product update (its own permission check), and
 * the answer says per product whether it changed and why not.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  BULK_EDIT_MAX_RECORDS,
  bulkEditResultSchema,
} from "next-vibe/core/definition/custom-columns";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectOptionalField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "@/products/allowed-roles";

import { ProductType, ProductTypeOptions } from "../../enum";
import { scopedTranslation } from "./i18n";

const ProductBulkUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProductBulkUpdateWidget })),
);

/** The product fields a selection can set at once. */
export const PRODUCT_BULK_FIELDS = [
  "type",
  "categoryId",
  "isActive",
  "unit",
  "currency",
  "defaultTaxRate",
] as const;

export const priceChangeRateSchema = z.number().gt(-1).max(10).optional();

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["products", "catalog", "bulk-update"],
  aliases: ["products-catalog-bulk-update"],
  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  category: "products",
  subCategory: "Catalog Management",
  icon: "pencil" as const,
  tags: ["tags.products" as const],
  allowedRoles: productsAllowedRoles,
  ui: { kind: "action", recordOf: "catalog-product", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, list, product] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../[productId]/get/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(list.default.GET, logger),
          apiClient.refetchEndpointVariants(product.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: ProductBulkUpdateWidget,
    usage: { request: "data", response: true },
    children: {
      ids: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "fields.ids" as const,
        hidden: true,
        schema: z.array(z.uuid()).max(BULK_EDIT_MAX_RECORDS),
      }),
      type: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.type" as const,
        options: ProductTypeOptions,
        schema: z.enum(ProductType).optional(),
      }),
      categoryId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/products/category/list/definition")).default.GET,
        labelField: "name",
        label: "fields.categoryId" as const,
        schema: z.uuid().optional(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isActive" as const,
        description: "fields.isActiveHint" as const,
        schema: z.boolean().optional(),
      }),
      unit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.unit" as const,
        placeholder: "fields.unitPlaceholder" as const,
        schema: z.string().trim().max(50).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        schema: z.string().length(3).optional(),
      }),
      defaultTaxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.defaultTaxRate" as const,
        presentation: "percent" as const,
        schema: z.number().min(0).max(1).optional(),
      }),

      priceGroup: objectOptionalField(scopedTranslation, {
        usage: { request: "data" },
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        children: {
          companyId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "group.category",
            hidden: true,
            schema: z.uuid().optional(),
          }),
          categoryId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.ENTITY_PICKER,
            listEndpoint: async () =>
              (await import("@/products/category/list/definition")).default.GET,
            labelField: "name",
            label: "group.category",
            schema: z.uuid().optional(),
          }),
          rate: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "group.percent",
            description: "group.hint",
            presentation: "percent",
            schema: priceChangeRateSchema,
          }),
        },
      }),
      updated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.updated" as const,
        schema: z.number().int().nonnegative(),
      }),
      failed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.failed" as const,
        schema: z.number().int().nonnegative(),
      }),
      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.results" as const,
        schema: z.array(bulkEditResultSchema),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },
  examples: {
    requests: {
      default: {
        ids: [
          "123e4567-e89b-12d3-a456-426614174000",
          "123e4567-e89b-12d3-a456-426614174001",
        ],
        isActive: false,
      },
    },
    responses: {
      default: {
        updated: 2,
        failed: 0,
        results: [
          {
            id: "123e4567-e89b-12d3-a456-426614174000",
            ok: true,
            message: null,
          },
          {
            id: "123e4567-e89b-12d3-a456-426614174001",
            ok: true,
            message: null,
          },
        ],
      },
    },
  },
});

export type ProductBulkUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type ProductBulkUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
