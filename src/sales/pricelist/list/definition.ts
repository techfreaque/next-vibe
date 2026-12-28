/**
 * Pricelist List
 * GET: the company's active pricelists with their rule counts.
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

import pricelistGet from "../[pricelistId]/get/definition";
import { scopedTranslation } from "../i18n";
import {
  examplePricelist,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistSummaryChildren,
} from "../shared/endpoint-basics";

const PricelistListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistListWidget })),
);

const fields = customWidgetObject({
  render: PricelistListWidgetLazy,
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
      schema: z.uuid().optional(),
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
    pricelists: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          ...pricelistSummaryChildren,
          itemCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.itemCount" as const,
            schema: z.number().int(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "pricelist", "list"],
  aliases: ["sales-pricelists"] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "sales",
  subCategory: "Sales: Pricelists",
  icon: "tag" as const,
  tags: ["tags.sales" as const, "tags.pricelist" as const],
  allowedRoles: pricelistAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "sales-pricelist",
    scope: "company",
    view: {
      rows: "pricelists",
      identity: "id",
      title: "name",
      columns: ["name", "currency", "isDefault", "itemCount"],
      paging: { kind: "complete", max: 200 },
      company: { request: "companyId", response: "selectedCompanyId" },
      empty: { title: "list.widget.empty" },
      open: resourceViewRef(fields, "pricelists", pricelistGet.GET, {
        urlPathParams: { pricelistId: "id" },
      }),
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: PRICELIST_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: PRICELIST_EXAMPLE_IDS.company,
        canWrite: true,
        pricelists: [{ ...examplePricelist, itemCount: 2 }],
      },
    },
  },
});

export type PricelistListRequestOutput = typeof GET.types.RequestOutput;
export type PricelistListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
