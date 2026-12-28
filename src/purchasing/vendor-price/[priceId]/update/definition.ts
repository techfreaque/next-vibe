/**
 * Vendor Price Update
 * PATCH: change a vendor price's amount, quantity, lead time, validity or
 * preferred flag.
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
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  VENDOR_PRICE_EXAMPLE_IDS,
  vendorPriceAllowedRoles,
  vendorPriceErrorTypes,
} from "../../definition-shared";
import {
  vendorPriceCodeField,
  vendorPriceCurrencyField,
  vendorPriceLeadTimeField,
  vendorPriceMinQuantityField,
  vendorPriceNameField,
  vendorPricePreferredField,
  vendorPricePriceOptionalField,
  vendorPriceSummaryResponse,
  vendorPriceValidFromField,
  vendorPriceValidToField,
} from "../../fields";
import { scopedTranslation } from "../../i18n";

const VendorPriceUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPriceUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["purchasing", "vendor-price", "[priceId]", "update"],
  aliases: ["purchasing-vendor-price-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "pencil" as const,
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
        const { refreshVendorPrices } = await import("../../cache");
        await refreshVendorPrices(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: VendorPriceUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      priceId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.priceId.label" as const,
        description: "fields.priceId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "vendorName",
      }),
      vendorProductCode: vendorPriceCodeField,
      vendorProductName: vendorPriceNameField,
      currency: vendorPriceCurrencyField,
      price: vendorPricePriceOptionalField,
      minQuantity: vendorPriceMinQuantityField,
      leadTimeDays: vendorPriceLeadTimeField,
      isPreferred: vendorPricePreferredField,
      validFrom: {
        ...vendorPriceValidFromField,
        schema: vendorPriceValidFromField.schema.nullable(),
      },
      validTo: {
        ...vendorPriceValidToField,
        schema: vendorPriceValidToField.schema.nullable(),
      },

      vendorPrice: vendorPriceSummaryResponse,
    },
  }),

  errorTypes: vendorPriceErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { priceId: VENDOR_PRICE_EXAMPLE_IDS.price } },
    requests: { default: { price: 84, isPreferred: true } },
    responses: {
      default: {
        vendorPrice: {
          id: VENDOR_PRICE_EXAMPLE_IDS.price,
          companyId: VENDOR_PRICE_EXAMPLE_IDS.company,
          vendorId: VENDOR_PRICE_EXAMPLE_IDS.vendor,
          productId: VENDOR_PRICE_EXAMPLE_IDS.product,
          currency: "EUR",
          price: 84,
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

export type VendorPriceUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type VendorPriceUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
