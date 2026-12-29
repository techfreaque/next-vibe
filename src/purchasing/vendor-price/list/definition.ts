/**
 * Vendor Price List
 * GET: what each vendor charges per product, from which quantity and with
 * which lead time. Filter by product, vendor or text.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import archive from "../[priceId]/archive/definition";
import update from "../[priceId]/update/definition";
import {
  VENDOR_PRICE_EXAMPLE_IDS,
  vendorPriceAllowedRoles,
  vendorPriceErrorTypes,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";
import { PURCHASING_VENDOR_PRICES_ALIAS } from "./constants";

const VendorPriceListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPriceListWidget })),
);

const VendorPriceCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.VendorPriceCollectionControls,
  })),
);

const DAY = /^\d{4}-\d{2}-\d{2}$/u;

const fields = customWidgetObject({
  render: VendorPriceListWidgetLazy,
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
    productId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/products/catalog/list/definition")).default.GET,
      labelField: "name",
      label: "fields.productId.label" as const,
      description: "fields.productId.description" as const,
      placeholder: "fields.productId.placeholder" as const,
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
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(100).optional(),
    }),
    includeArchived: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.includeArchived.label" as const,
      description: "fields.includeArchived.description" as const,
      schema: z.boolean().optional(),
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
    prices: responseArrayField(scopedTranslation, {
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
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendorId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          vendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.vendorName" as const,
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
          vendorProductCode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendorProductCode.label" as const,
            schema: z.string().nullable(),
          }),
          vendorProductName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendorProductName.label" as const,
            hidden: true,
            schema: z.string().nullable(),
          }),
          price: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "fields.price.label" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency.label" as const,
            schema: z.string(),
          }),
          minQuantity: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "fields.minQuantity.label" as const,
            schema: z.number(),
          }),
          leadTimeDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "fields.leadTimeDays.label" as const,
            schema: z.number().int(),
          }),
          isPreferred: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isPreferred.label" as const,
            schema: z.boolean(),
          }),
          validFrom: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.validFrom.label" as const,
            schema: z.string().regex(DAY).nullable(),
          }),
          validTo: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.validTo.label" as const,
            schema: z.string().regex(DAY).nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.isActive" as const,
            schema: z.boolean(),
          }),
          isExpired: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.widget.expired" as const,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "vendor-price", "list"],
  aliases: [PURCHASING_VENDOR_PRICES_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "tag" as const,
  tags: ["tags.purchasing" as const, "tags.vendorPrice" as const],
  allowedRoles: vendorPriceAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "pay-bills",
    recordOf: "vendor-price",
    scope: "company",
    view: {
      rows: "prices",
      identity: "id",
      title: "productName",
      presentation: {
        priority: ["price", "vendorName", "validTo", "isPreferred"],
      },
      columns: [
        "productName",
        "vendorName",
        "vendorProductCode",
        "price",
        "currency",
        "minQuantity",
        "leadTimeDays",
        "isPreferred",
        "validTo",
      ],
      filters: ["search", "productId", "vendorId", "includeArchived"],
      paging: { kind: "complete", max: 1000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      empty: { title: "list.widget.empty" },
      controls: VendorPriceCollectionControls,
      actions: [
        resourceViewRef(
          fields,
          "prices",
          update.PATCH,
          {
            urlPathParams: { priceId: "id" },
            data: {
              price: "price",
              currency: "currency",
              minQuantity: "minQuantity",
              leadTimeDays: "leadTimeDays",
              isPreferred: "isPreferred",
              vendorProductCode: "vendorProductCode",
              vendorProductName: "vendorProductName",
              validFrom: "validFrom",
              validTo: "validTo",
            },
          },
          { placement: "button", when: { field: "isActive", in: [true] } },
        ),
        resourceViewRef(
          fields,
          "prices",
          archive.POST,
          { urlPathParams: { priceId: "id" } },
          { openForm: true, when: { field: "isActive", in: [true] } },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: vendorPriceErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: VENDOR_PRICE_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: VENDOR_PRICE_EXAMPLE_IDS.company,
        canWrite: true,
        prices: [
          {
            id: VENDOR_PRICE_EXAMPLE_IDS.price,
            vendorId: VENDOR_PRICE_EXAMPLE_IDS.vendor,
            vendorName: "Acme GmbH",
            productId: VENDOR_PRICE_EXAMPLE_IDS.product,
            productName: "Office chair",
            vendorProductCode: "ACM-4711",
            vendorProductName: null,
            price: 89.5,
            currency: "EUR",
            minQuantity: 10,
            leadTimeDays: 7,
            isPreferred: true,
            validFrom: null,
            validTo: null,
            isActive: true,
            isExpired: false,
          },
        ],
      },
    },
  },
});

export type VendorPriceListRequestOutput = typeof GET.types.RequestOutput;
export type VendorPriceListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
