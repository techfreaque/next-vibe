/**
 * Vendor Price Create
 * POST: record what a vendor charges for a product, from which quantity and
 * with which lead time.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  VENDOR_PRICE_EXAMPLE_IDS,
  vendorPriceAllowedRoles,
  vendorPriceErrorTypes,
} from "../definition-shared";
import {
  vendorPriceCodeField,
  vendorPriceCurrencyField,
  vendorPriceLeadTimeField,
  vendorPriceMinQuantityField,
  vendorPriceNameField,
  vendorPricePreferredField,
  vendorPricePriceField,
  vendorPriceProductField,
  vendorPriceSummaryResponse,
  vendorPriceValidFromField,
  vendorPriceValidToField,
  vendorPriceVendorField,
} from "../fields";
import { scopedTranslation } from "../i18n";

const VendorPriceCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPriceCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "vendor-price", "create"],
  aliases: ["purchasing-vendor-price-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "plus" as const,
  tags: ["tags.purchasing" as const, "tags.vendorPrice" as const],
  allowedRoles: vendorPriceAllowedRoles,
  ui: {
    kind: "action",
    job: "pay-bills",
    recordOf: "vendor-price",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshVendorPrices } = await import("../cache");
        await refreshVendorPrices(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: VendorPriceCreateWidgetLazy,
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
        columns: 12,
        schema: z.uuid().optional(),
      }),
      vendorId: vendorPriceVendorField,
      productId: vendorPriceProductField,
      vendorProductCode: vendorPriceCodeField,
      vendorProductName: vendorPriceNameField,
      currency: vendorPriceCurrencyField,
      price: vendorPricePriceField,
      minQuantity: vendorPriceMinQuantityField,
      leadTimeDays: vendorPriceLeadTimeField,
      isPreferred: vendorPricePreferredField,
      validFrom: vendorPriceValidFromField,
      validTo: vendorPriceValidToField,

      vendorPrice: vendorPriceSummaryResponse,
    },
  }),

  errorTypes: vendorPriceErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: VENDOR_PRICE_EXAMPLE_IDS.company,
        vendorId: VENDOR_PRICE_EXAMPLE_IDS.vendor,
        productId: VENDOR_PRICE_EXAMPLE_IDS.product,
        vendorProductCode: "ACM-4711",
        price: 89.5,
        minQuantity: 10,
        leadTimeDays: 7,
        isPreferred: true,
      },
    },
    responses: {
      default: {
        vendorPrice: {
          id: VENDOR_PRICE_EXAMPLE_IDS.price,
          companyId: VENDOR_PRICE_EXAMPLE_IDS.company,
          vendorId: VENDOR_PRICE_EXAMPLE_IDS.vendor,
          productId: VENDOR_PRICE_EXAMPLE_IDS.product,
          currency: "EUR",
          price: 89.5,
          minQuantity: 10,
          leadTimeDays: 7,
          isPreferred: true,
          isActive: true,
          validFrom: null,
          validTo: null,
        },
      },
    },
  },
});

export type VendorPriceCreateRequestOutput = typeof POST.types.RequestOutput;
export type VendorPriceCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
