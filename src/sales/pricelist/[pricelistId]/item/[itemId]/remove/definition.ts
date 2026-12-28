/**
 * Pricelist Item Remove
 * POST: delete one price rule. Documents keep the prices they already have.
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
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../../i18n";
import {
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
} from "../../../../shared/endpoint-basics";

const ItemRemoveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistItemRemoveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "pricelist", "[pricelistId]", "item", "[itemId]", "remove"],
  aliases: ["sales-pricelist-item-remove"],
  title: "itemRemove.title" as const,
  titleShort: "itemRemove.titleShort" as const,
  description: "itemRemove.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "trash" as const,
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
        const { refreshPricelists } =
          await import("../../../../shared/refresh");
        await refreshPricelists(data.logger, data.pathParams.pricelistId);
      },
    },
  },

  fields: customWidgetObject({
    render: ItemRemoveWidgetLazy,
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
          (await import("../../../../list/definition")).default.GET,
        labelField: "name",
      }),
      itemId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.itemId.label" as const,
        description: "fields.itemId.description" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      removedItemId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.itemId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "itemRemove.success.title" as const,
    description: "itemRemove.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: {
        pricelistId: PRICELIST_EXAMPLE_IDS.pricelist,
        itemId: PRICELIST_EXAMPLE_IDS.item,
      },
    },
    responses: { default: { removedItemId: PRICELIST_EXAMPLE_IDS.item } },
  },
});

export type PricelistItemRemoveResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
