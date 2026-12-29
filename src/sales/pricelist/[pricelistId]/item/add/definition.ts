/**
 * Pricelist Item Add
 * POST: a price rule for one product or all products: a fixed unit price or
 * a discount on the list price, from a minimum quantity, optionally dated.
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
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "../../../i18n";
import {
  examplePricelistItem,
  PRICELIST_EXAMPLE_IDS,
  pricelistAllowedRoles,
  pricelistErrorTypes,
  pricelistItemChildren,
} from "../../../shared/endpoint-basics";

const ItemAddWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PricelistItemAddWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "pricelist", "[pricelistId]", "item", "add"],
  aliases: ["sales-pricelist-item-add"],
  title: "itemAdd.title" as const,
  titleShort: "itemAdd.titleShort" as const,
  description: "itemAdd.description" as const,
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
        const { refreshPricelists } = await import("../../../shared/refresh");
        await refreshPricelists(data.logger, data.pathParams.pricelistId);
      },
    },
  },

  fields: customWidgetObject({
    render: ItemAddWidgetLazy,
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
          (await import("../../../list/definition")).default.GET,
        labelField: "name",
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
        emptyLabel: "fields.productId.placeholder" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),
      minQuantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.minQuantity.label" as const,
        description: "fields.minQuantity.description" as const,
        placeholder: "fields.minQuantity.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().min(0).max(99_999_999).default(1),
      }),
      fixedPrice: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.fixedPrice.label" as const,
        description: "fields.fixedPrice.description" as const,
        placeholder: "fields.fixedPrice.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().nonnegative().max(99_999_999).optional(),
      }),
      discountPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.discountPercent.label" as const,
        description: "fields.discountPercent.description" as const,
        placeholder: "fields.discountPercent.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      validFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.validFrom.label" as const,
        description: "fields.validFrom.description" as const,
        placeholder: "fields.validFrom.placeholder" as const,
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),
      validTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.validTo.label" as const,
        description: "fields.validTo.description" as const,
        placeholder: "fields.validTo.placeholder" as const,
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),
      sortOrder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.sortOrder.label" as const,
        description: "fields.sortOrder.description" as const,
        placeholder: "fields.sortOrder.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().int().min(0).max(9999).default(0),
      }),

      item: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: pricelistItemChildren,
      }),
    },
  }),

  errorTypes: pricelistErrorTypes,

  successTypes: {
    title: "itemAdd.success.title" as const,
    description: "itemAdd.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { pricelistId: PRICELIST_EXAMPLE_IDS.pricelist },
    },
    requests: {
      default: {
        productId: PRICELIST_EXAMPLE_IDS.product,
        minQuantity: 10,
        fixedPrice: 70,
        sortOrder: 0,
      },
    },
    responses: { default: { item: examplePricelistItem } },
  },
});

export type PricelistItemAddRequestOutput = typeof POST.types.RequestOutput;
export type PricelistItemAddResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
