import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { productsAllowedRoles } from "../../allowed-roles";
import { scopedTranslation } from "../list/i18n";

export const PRODUCT_SALES_ALIAS = "products-sales";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["products", "catalog", "sales"],
  aliases: [PRODUCT_SALES_ALIAS] as const,
  title: "sales.title" as const,
  titleShort: "sales.title" as const,
  description: "sales.description",
  category: "products",
  subCategory: "Catalog Management",
  icon: "trending-up" as const,
  tags: ["tags.products", "tags.catalog"],
  allowedRoles: productsAllowedRoles,
  ui: {
    kind: "dashboard",
    job: "get-paid",
    scope: "company",
  },

  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.companyId.label" as const,
        description: "get.companyId.description" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      ...dashboardFields(scopedTranslation, { period: "sales.period" }),
    },
  }),

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 0,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: { default: {} },
    responses: {
      default: {
        view: {
          dashboard: PRODUCT_SALES_ALIAS,
          title: "Sales by product",
          companyId: null,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
      },
    },
  },
});

export type ProductSalesRequestOutput = typeof GET.types.RequestOutput;
export type ProductSalesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
