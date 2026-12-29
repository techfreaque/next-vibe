/** Rename, move, reorder or hide a product category. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "@/products/allowed-roles";

import { scopedTranslation } from "../../i18n";

const CategoryUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CategoryUpdateWidget })),
);

const categoryList = async (): Promise<CreateApiEndpointAny> =>
  (await import("../../list/definition")).default.GET;

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["products", "category", "[categoryId]", "update"],
  aliases: ["products-category-update"],
  title: "patch.title",
  titleShort: "patch.title",
  description: "patch.description",
  category: "products",
  subCategory: "Category Management",
  tags: ["tags.products", "tags.category"],
  allowedRoles: productsAllowedRoles,
  icon: "pencil",
  ui: { kind: "action", recordOf: "product-category", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, pathParams }) => {
        const { refreshCategories } = await import("../../shared/refresh");
        await refreshCategories(logger, pathParams.categoryId);
      },
    },
  },

  fields: customWidgetObject({
    render: CategoryUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      categoryId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "tags.category",
        hidden: true,
        schema: z.uuid(),
        listEndpoint: categoryList,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.name.label",
        placeholder: "post.name.placeholder",
        schema: z.string().trim().min(1).max(255).optional(),
      }),
      parentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.parentId.label",
        description: "post.parentId.description",
        schema: z.uuid().nullish(),
        listEndpoint: categoryList,
        labelField: "name",
      }),
      sortOrder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.sortOrder.label",
        description: "post.sortOrder.description",
        schema: z.number().int().min(0).nullish(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "patch.isActiveLabel",
        description: "patch.isActiveHint",
        schema: z.boolean().optional(),
      }),
      updatedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.name.label",
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title",
      description: "post.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title",
      description: "post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title",
      description: "post.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title",
      description: "post.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title",
      description: "post.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title",
      description: "post.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title",
      description: "post.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title",
      description: "post.errors.unsavedChanges.description",
    },
  },

  successTypes: { title: "patch.saved", description: "patch.saved" },

  examples: {
    urlPathParams: {
      default: { categoryId: "123e4567-e89b-12d3-a456-426614174000" },
    },
    requests: { default: { name: "Print products", isActive: true } },
    responses: { default: { updatedName: "Print products" } },
  },
});

export type CategoryUpdateRequest = typeof PATCH.types.RequestOutput;
export type CategoryUpdateResponse = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
