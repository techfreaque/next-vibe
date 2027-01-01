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

const TravelOrderWithdrawWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderWithdrawWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "orders", "[orderId]", "withdraw"],
  aliases: ["travel-order-withdraw"],
  allowedRoles: travelAllowedRoles,
  title: "withdraw.title" as const,
  titleShort: "withdraw.titleShort" as const,
  description: "withdraw.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "x-circle" as const,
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
    render: TravelOrderWithdrawWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.orderNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      order: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.orderNumber" as const,
        schema: travelOrderViewSchema,
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "withdraw.success" as const,
    description: "withdraw.description" as const,
  },
  examples: {
    urlPathParams: { default: { orderId: EXAMPLE_ORDER_ID } },
    responses: {
      default: {
        order: { ...EXAMPLE_ORDER_VIEW, status: "enums.status.withdrawn" },
      },
    },
  },
});

export type TravelOrderWithdrawResponse = typeof POST.types.ResponseOutput;
export type TravelOrderWithdrawUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
