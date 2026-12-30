import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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

import { scopedTranslation } from "../../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_ORDER_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  EXAMPLE_ORDER_ROW,
  travelOrderRowFields,
} from "../../shared/order-fields";

const TravelOrderGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "travel", "orders", "[orderId]", "get"],
  aliases: ["travel-order-get"],
  allowedRoles: travelAllowedRoles,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "map" as const,
  tags: ["tags.travel" as const],
  ui: { kind: "record", recordOf: "travel-order", scope: "company" },
  fields: customWidgetObject({
    render: TravelOrderGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.orderNumber" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "orderNumber",
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      ...travelOrderRowFields,
      vehicleAssetId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      loggedDistanceKm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.loggedDistance",
        schema: z.number().int().nullable(),
      }),
      decisionNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.note" as const,
        schema: z.string().nullable(),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "get.success" as const,
    description: "get.description" as const,
  },
  examples: {
    urlPathParams: { default: { orderId: EXAMPLE_ORDER_ID } },
    responses: {
      default: {
        ...EXAMPLE_ORDER_ROW,
        companyId: EXAMPLE_COMPANY_ID,
        vehicleAssetId: null,
        loggedDistanceKm: null,
        decisionNote: null,
      },
    },
  },
});

export type TravelOrderGetUrlParams = typeof GET.types.UrlVariablesOutput;
export type TravelOrderGetResponse = typeof GET.types.ResponseOutput;

export default { GET };
