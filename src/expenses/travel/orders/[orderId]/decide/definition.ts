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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TravelDecisionDB, TravelDecisionOptions } from "../../../enum";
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

const TravelOrderDecideWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderDecideWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "orders", "[orderId]", "decide"],
  allowedRoles: travelAllowedRoles,
  title: "decide.title" as const,
  titleShort: "decide.titleShort" as const,
  description: "decide.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "check-circle" as const,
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
    render: TravelOrderDecideWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.orderNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      decision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.decision" as const,
        options: TravelDecisionOptions,
        schema: z.enum(TravelDecisionDB),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.note" as const,
        schema: z.string().trim().max(1000).optional(),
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
    title: "decide.success" as const,
    description: "decide.description" as const,
  },
  examples: {
    requests: { default: { decision: "enums.decision.approve" } },
    urlPathParams: { default: { orderId: EXAMPLE_ORDER_ID } },
    responses: {
      default: {
        order: { ...EXAMPLE_ORDER_VIEW, status: "enums.status.approved" },
      },
    },
  },
});

export type TravelOrderDecideRequest = typeof POST.types.RequestOutput;
export type TravelOrderDecideResponse = typeof POST.types.ResponseOutput;
export type TravelOrderDecideUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
