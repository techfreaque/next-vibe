/**
 * Vendor Price Archive
 * POST: stop using a vendor price for new orders. Existing orders keep their
 * prices.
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
import { vendorPriceSummaryResponse } from "../../fields";
import { scopedTranslation } from "../../i18n";

const VendorPriceArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorPriceArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "vendor-price", "[priceId]", "archive"],
  aliases: ["purchasing-vendor-price-archive"],
  title: "archive.title" as const,
  titleShort: "archive.titleShort" as const,
  description: "archive.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "archive" as const,
  tags: ["tags.purchasing" as const, "tags.vendorPrice" as const],
  allowedRoles: vendorPriceAllowedRoles,
  ui: {
    kind: "action",
    job: "pay-bills",
    recordOf: "vendor-price",
    scope: "company",
  },

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshVendorPrices } = await import("../../cache");
        await refreshVendorPrices(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: VendorPriceArchiveWidgetLazy,
    usage: { request: "urlPathParams", response: true },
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

      vendorPrice: vendorPriceSummaryResponse,
    },
  }),

  errorTypes: vendorPriceErrorTypes,

  successTypes: {
    title: "archive.success.title" as const,
    description: "archive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { priceId: VENDOR_PRICE_EXAMPLE_IDS.price } },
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
          isPreferred: false,
          isActive: false,
          validFrom: null,
          validTo: null,
        },
      },
    },
  },
});

export type VendorPriceArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
