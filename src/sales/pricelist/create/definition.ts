/**
 * Pricelist Create
 * POST: a new pricelist for one currency, optionally the company default.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import {
  examplePricelist,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistSummaryResponse,
} from "../shared/endpoint-basics";

const PricelistCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "pricelist", "create"],
  aliases: ["sales-pricelist-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "plus" as const,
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
        const { refreshPricelists } = await import("../shared/refresh");
        await refreshPricelists(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PricelistCreateWidgetLazy,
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
        schema: z.uuid(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 8,
        schema: z.string().trim().min(1).max(120),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        description: "fields.currency.description" as const,
        placeholder: "fields.currency.placeholder" as const,
        columns: 4,
        schema: z.enum(CurrenciesArr).optional(),
      }),
      isDefault: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isDefault.label" as const,
        description: "fields.isDefault.description" as const,
        columns: 12,
        schema: z.boolean().default(false),
      }),

      pricelist: pricelistSummaryResponse,
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PRICELIST_EXAMPLE_IDS.company,
        name: "VIP customers",
        currency: "EUR",
        isDefault: false,
      },
    },
    responses: { default: { pricelist: examplePricelist } },
  },
});

export type PricelistCreateRequestOutput = typeof POST.types.RequestOutput;
export type PricelistCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
