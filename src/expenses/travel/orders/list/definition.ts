import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EXAMPLE_COMPANY_ID,
  TRAVEL_ORDERS_ALIAS,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../definition-shared";
import { TravelOrderStatusDB, TravelOrderStatusOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { EXAMPLE_ORDER_VIEW, travelOrderViewSchema } from "../../order-fields";

const TravelOrdersListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrdersListWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "travel", "orders", "list"],
  aliases: [TRAVEL_ORDERS_ALIAS],
  allowedRoles: travelAllowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "map" as const,
  tags: ["tags.travel" as const],
  ui: { kind: "collection", scope: "company" },
  fields: customWidgetObject({
    render: TravelOrdersListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        includeInCacheKey: true,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        options: TravelOrderStatusOptions,
        schema: z.enum(TravelOrderStatusDB).optional(),
        includeInCacheKey: true,
      }),

      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileId" as const,
        schema: z.string(),
      }),
      orders: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.orders" as const,
        schema: z.array(travelOrderViewSchema),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        profileId: "SK_TRAVEL_DRAFT_2026",
        orders: [EXAMPLE_ORDER_VIEW],
      },
    },
  },
});

export type TravelOrdersListRequest = typeof GET.types.RequestOutput;
export type TravelOrdersListResponse = typeof GET.types.ResponseOutput;

export default { GET };
