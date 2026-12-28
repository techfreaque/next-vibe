/**
 * Pricelist Get
 * GET: one pricelist with its price rules in the order they are checked.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  examplePricelist,
  examplePricelistItem,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistItemChildren,
  pricelistSummaryChildren,
} from "../../shared/endpoint-basics";

const PricelistGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "pricelist", "[pricelistId]", "get"],
  aliases: ["sales-pricelist"],
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "tag" as const,
  tags: ["tags.sales" as const, "tags.pricelist" as const],
  allowedRoles: pricelistAllowedRoles,
  ui: {
    kind: "record",
    job: "get-paid",
    recordOf: "sales-pricelist",
    scope: "company",
  },

  fields: customWidgetObject({
    render: PricelistGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      pricelistId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.pricelistId.label" as const,
        description: "fields.pricelistId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),

      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      pricelist: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: pricelistSummaryChildren,
      }),
      items: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: pricelistItemChildren,
        }),
      }),
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { pricelistId: PRICELIST_EXAMPLE_IDS.pricelist },
    },
    responses: {
      default: {
        canWrite: true,
        pricelist: examplePricelist,
        items: [examplePricelistItem],
      },
    },
  },
});

export type PricelistGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
