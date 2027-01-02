/**
 * Catalog Product Update API Route Definition
 * PATCH: update fields on an existing catalog product
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "@/products/allowed-roles";

import { ProductType, ProductTypeOptions } from "../../../enum";
import { scopedTranslation } from "./i18n";

const CatalogUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CatalogUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["products", "catalog", "[productId]", "update"],
  aliases: ["catalog-product-update"] as const,
  title: "patch.title",
  titleShort: "patch.titleShort" as const,
  description: "patch.description",
  category: "products",
  subCategory: "Catalog Management",
  tags: ["tags.products", "tags.catalog", "tags.update"],
  allowedRoles: productsAllowedRoles,
  icon: "package",

  options: {
    mutationOptions: {
      onSuccess: async ({ logger, pathParams: { productId } }) => {
        const [{ apiClient }, detail, list, sales] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../get/definition"),
          import("../../list/definition"),
          import("../../sales/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpoint(detail.default.GET, logger, {
            urlPathParams: { productId },
          }),
          apiClient.refetchEndpoint(list.default.GET, logger),
          apiClient.refetchEndpointVariants(sales.default.GET, logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: CatalogUpdateWidget,
    children: {
      // URL path parameter
      productId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "patch.productId.label",
        description: "patch.productId.description",
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
      }),

      // Request data fields
      fields: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { request: "data" },
        children: {
          name: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.name.label",
            description: "patch.name.description",
            placeholder: "patch.name.placeholder",
            schema: z.string().min(1).max(255).optional(),
          }),
          type: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.SELECT,
            label: "patch.type.label",
            description: "patch.type.description",
            placeholder: "patch.type.placeholder",
            options: ProductTypeOptions,
            schema: z.enum(ProductType).optional(),
          }),
          productDescription: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXTAREA,
            label: "patch.productDescription.label",
            description: "patch.productDescription.description",
            placeholder: "patch.productDescription.placeholder",
            schema: z.string().max(2000).optional(),
          }),
          sku: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.sku.label",
            description: "patch.sku.description",
            placeholder: "patch.sku.placeholder",
            schema: z
              .string()
              .max(100)
              .refine((value) => !/[\r\n\u2028\u2029]/u.test(value))
              .optional(),
          }),
          ean: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.ean.label",
            description: "patch.ean.description",
            placeholder: "patch.ean.placeholder",
            schema: z
              .string()
              .max(20)
              .refine((value) => !/[\r\n\u2028\u2029]/u.test(value))
              .optional(),
          }),
          unit: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.unit.label",
            description: "patch.unit.description",
            placeholder: "patch.unit.placeholder",
            schema: z.string().max(50).optional(),
          }),
          basePrice: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "patch.basePrice.label",
            description: "patch.basePrice.description",
            placeholder: "patch.basePrice.placeholder",
            schema: z.number().min(0).optional(),
          }),
          purchasePrice: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "patch.purchasePrice.label",
            description: "patch.purchasePrice.description",
            schema: z.number().min(0).max(9999999999.99).optional(),
          }),
          purchasePriceCurrency: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.CURRENCY_SELECT,
            label: "patch.currency.label",
            description: "patch.currency.description",
            hidden: true,
            schema: z.string().length(3).optional(),
          }),
          currency: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.CURRENCY_SELECT,
            label: "patch.currency.label",
            description: "patch.currency.description",
            placeholder: "patch.currency.placeholder",
            schema: z.string().length(3).optional(),
          }),
          defaultTaxRate: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "patch.defaultTaxRate.label",
            description: "patch.defaultTaxRate.description",
            placeholder: "patch.defaultTaxRate.placeholder",
            schema: z.number().min(0).max(1).optional(),
          }),
          categoryId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.ENTITY_PICKER,
            listEndpoint: async () =>
              (await import("@/products/category/list/definition")).default.GET,
            labelField: "name",
            label: "patch.categoryId.label",
            description: "patch.categoryId.description",
            schema: z.uuid().nullable().optional(),
          }),
          imageUrl: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.URL,
            label: "patch.imageUrl.label",
            description: "patch.imageUrl.description",
            placeholder: "patch.imageUrl.placeholder",
            schema: z
              .union([z.string().url(), z.literal("")])
              .optional()
              .transform((v) => (v === "" ? undefined : v))
              .optional(),
          }),
          isActive: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.BOOLEAN,
            label: "patch.isActive.label",
            description: "patch.isActive.description",
            schema: z.boolean().optional(),
          }),
        },
      }),

      // Response fields
      result: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "patch.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "patch.response.name",
            schema: z.string(),
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "patch.errors.validation.title",
      description: "patch.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "patch.errors.unauthorized.title",
      description: "patch.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "patch.errors.forbidden.title",
      description: "patch.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "patch.errors.conflict.title",
      description: "patch.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "patch.errors.server.title",
      description: "patch.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "patch.errors.unknown.title",
      description: "patch.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "patch.errors.network.title",
      description: "patch.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "patch.errors.notFound.title",
      description: "patch.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "patch.errors.unsavedChanges.title",
      description: "patch.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "patch.success.title",
    description: "patch.success.description",
  },

  examples: {
    urlPathParams: {
      default: {
        productId: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        fields: {
          name: "Web Design Package Pro",
          basePrice: 2000,
        },
      },
    },
    responses: {
      default: {
        result: {
          id: "123e4567-e89b-12d3-a456-426614174000",
          name: "Web Design Package Pro",
        },
      },
    },
  },
});

export type CatalogUpdateRequestOutput = typeof PATCH.types.RequestOutput;

const definitions = {
  PATCH,
} as const;
export default definitions;
