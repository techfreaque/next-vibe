/** One product category with what is filed under it. */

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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "@/products/allowed-roles";

import { scopedTranslation } from "../../i18n";

const CategoryWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CategoryWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["products", "category", "[categoryId]", "get"],
  aliases: ["products-category-get"],
  title: "tags.category",
  titleShort: "tags.category",
  description: "patch.isActiveHint",
  category: "products",
  subCategory: "Category Management",
  tags: ["tags.products", "tags.category"],
  allowedRoles: productsAllowedRoles,
  icon: "folder",
  ui: { kind: "record", recordOf: "product-category", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },

  fields: customWidgetObject({
    render: CategoryWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      categoryId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "tags.category",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.name.label",
        schema: z.string(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.companyId.label",
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      parentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.parentId.label",
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      parentName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.parentId.label",
        schema: z.string().nullable(),
      }),
      sortOrder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.sortOrder.label",
        schema: z.number().int(),
      }),
      isActive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "patch.isActiveLabel",
        schema: z.boolean(),
      }),
      productCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "patch.productCount",
        schema: z.number().int(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "patch.edit",
        hidden: true,
        schema: z.boolean(),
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

  successTypes: { title: "tags.category", description: "tags.category" },

  examples: {
    urlPathParams: {
      default: { categoryId: "123e4567-e89b-12d3-a456-426614174000" },
    },
    responses: {
      default: {
        name: "Print products",
        companyId: null,
        parentId: null,
        parentName: null,
        sortOrder: 1,
        isActive: true,
        productCount: 3,
        canWrite: true,
      },
    },
  },
});

export type CategoryRecord = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
