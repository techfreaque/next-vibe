/**
 * Pricelist Archive
 * POST: stop using a pricelist for new lines. Documents keep their prices;
 * partners on it fall back to the company default.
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

import { scopedTranslation } from "../../i18n";
import {
  examplePricelist,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistSummaryResponse,
} from "../../shared/endpoint-basics";

const PricelistArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "pricelist", "[pricelistId]", "archive"],
  aliases: ["sales-pricelist-archive"],
  title: "archive.title" as const,
  titleShort: "archive.titleShort" as const,
  description: "archive.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "archive" as const,
  tags: ["tags.sales" as const, "tags.pricelist" as const],
  allowedRoles: pricelistAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "sales-pricelist",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshPricelists } = await import("../../shared/refresh");
        await refreshPricelists(data.logger, data.pathParams.pricelistId);
      },
    },
  },

  fields: customWidgetObject({
    render: PricelistArchiveWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      pricelistId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.pricelistId.label" as const,
        description: "fields.pricelistId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),

      pricelist: pricelistSummaryResponse,
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "archive.success.title" as const,
    description: "archive.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { pricelistId: PRICELIST_EXAMPLE_IDS.pricelist },
    },
    responses: {
      default: { pricelist: { ...examplePricelist, isActive: false } },
    },
  },
});

export type PricelistArchiveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
