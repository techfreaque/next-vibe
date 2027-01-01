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
  EXAMPLE_ORDER_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../../shared/endpoint-basics";
import {
  EXAMPLE_ORDER_VIEW,
  travelOrderViewSchema,
} from "../../shared/order-fields";
import { tripRequestFields } from "../../shared/trip-request-fields";

const TravelOrderUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderUpdateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "orders", "[orderId]", "update"],
  aliases: ["travel-order-update"],
  allowedRoles: travelAllowedRoles,
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "edit" as const,
  tags: ["tags.travel" as const],
  ui: { kind: "action", recordOf: "travel-order", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshTravelOrders } = await import("../../shared/refresh");
        await refreshTravelOrders(data.logger, data.responseData.order.id);
      },
    },
  },
  fields: customWidgetObject({
    render: TravelOrderUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.orderNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      ...tripRequestFields,

      order: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.orderNumber" as const,
        schema: travelOrderViewSchema,
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "update.success" as const,
    description: "update.description" as const,
  },
  examples: {
    requests: {
      default: {
        purpose: "Customer workshop",
        destination: "Vienna",
        destinationCountry: "AT",
        departAt: new Date("2026-03-10T07:00:00.000Z"),
        returnAt: new Date("2026-03-11T19:30:00.000Z"),
        transport: "enums.transport.privateCar",
        distanceKm: 160,
        foreignDailyRate: 45,
      },
    },
    urlPathParams: { default: { orderId: EXAMPLE_ORDER_ID } },
    responses: { default: { order: EXAMPLE_ORDER_VIEW } },
  },
});

export type TravelOrderUpdateRequest = typeof POST.types.RequestOutput;
export type TravelOrderUpdateResponse = typeof POST.types.ResponseOutput;
export type TravelOrderUpdateUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
