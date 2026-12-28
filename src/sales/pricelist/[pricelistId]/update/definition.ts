/**
 * Pricelist Update
 * PATCH: rename a pricelist or make it the company default for its currency.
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
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  examplePricelist,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistSummaryResponse,
} from "../../shared/endpoint-basics";

const PricelistUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["sales", "pricelist", "[pricelistId]", "update"],
  aliases: ["sales-pricelist-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "pencil" as const,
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
    render: PricelistUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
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
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(120).optional(),
      }),
      isDefault: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isDefault.label" as const,
        description: "fields.isDefault.description" as const,
        columns: 12,
        schema: z.boolean().optional(),
      }),

      pricelist: pricelistSummaryResponse,
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { pricelistId: PRICELIST_EXAMPLE_IDS.pricelist },
    },
    requests: { default: { name: "VIP customers", isDefault: true } },
    responses: {
      default: { pricelist: { ...examplePricelist, isDefault: true } },
    },
  },
});

export type PricelistUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type PricelistUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
