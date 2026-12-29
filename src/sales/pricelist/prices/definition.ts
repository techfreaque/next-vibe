/**
 * Prices
 * GET: what a customer pays for products, before a document is saved.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import {
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
} from "../shared/endpoint-basics";

const PricesWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricesWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "pricelist", "prices"],
  aliases: ["sales-prices"],
  allowedRoles: pricelistAllowedRoles,
  title: "prices.title" as const,
  titleShort: "prices.titleShort" as const,
  description: "prices.description" as const,
  category: "sales",
  icon: "tag",
  tags: ["tags.sales" as const, "tags.pricelist" as const],
  options: {
    autoFetchRequires: ["companyId", "items"],
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  fields: customWidgetObject({
    render: PricesWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        placeholder: "fields.companyId.placeholder" as const,
        schema: z.uuid(),
        includeInCacheKey: true,
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
        label: "prices.customer" as const,
        description: "prices.customerHint" as const,
        schema: z.uuid().nullable().optional(),
        includeInCacheKey: true,
      }),
      pricelistId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "name",
        label: "fields.pricelistId.label" as const,
        schema: z.uuid().nullable().optional(),
        includeInCacheKey: true,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        schema: z.enum(CurrenciesArr).optional(),
        includeInCacheKey: true,
      }),
      items: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "prices.items" as const,
        description: "prices.itemsHint" as const,
        schema: z
          .array(
            z.object({
              productId: z.uuid(),
              quantity: z.coerce.number().positive().default(1),
            }),
          )
          .min(1)
          .max(100),
        includeInCacheKey: true,
      }),

      priceCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      prices: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            productId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            productName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.product" as const,
              schema: z.string().nullable(),
            }),
            quantity: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "prices.quantity" as const,
              schema: z.number(),
            }),
            unitPrice: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.price" as const,
              schema: z.number().nullable(),
            }),
            pricelistName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.pricelistId.label" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes: pricelistErrorTypes,
  successTypes: {
    title: "prices.title" as const,
    description: "prices.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: PRICELIST_EXAMPLE_IDS.company,
        items: [{ productId: PRICELIST_EXAMPLE_IDS.product, quantity: 10 }],
      },
    },
    responses: {
      default: {
        priceCurrency: "EUR",
        prices: [
          {
            productId: PRICELIST_EXAMPLE_IDS.product,
            productName: "Oak table 180 cm",
            quantity: 10,
            unitPrice: 70,
            pricelistName: "VIP customers",
          },
        ],
      },
    },
  },
});

export type PricesRequestOutput = typeof GET.types.RequestOutput;
export type PricesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
