import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  perDiemDaySchema,
  travelOrderViewSchema,
} from "../../shared/order-fields";

const TravelOrderSettleWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderSettleWidget })),
);

const accountPicker = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/chart-of-accounts/account/list/definition")).default.GET;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "orders", "[orderId]", "settle"],
  allowedRoles: travelAllowedRoles,
  title: "settle.title" as const,
  titleShort: "settle.titleShort" as const,
  description: "settle.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "wallet" as const,
  tags: ["tags.travel" as const],
  ui: { kind: "action", recordOf: "travel-order", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshTravelOrders } = await import("../../shared/refresh");
        await refreshTravelOrders(data.logger, data.responseData.order.id);
        const { refreshExpenseReports } =
          await import("@/expenses/shared/refresh");
        await refreshExpenseReports(data.logger);
      },
    },
  },
  fields: customWidgetObject({
    render: TravelOrderSettleWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.orderNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      returnAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "fields.returnAt" as const,
        schema: dateSchema.optional(),
      }),
      distanceKm: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.distanceKm" as const,
        schema: z.coerce.number().int().min(0).max(100_000).optional(),
      }),
      breakfasts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.breakfasts" as const,
        description: "fields.mealsHelp" as const,
        schema: z.coerce.number().int().min(0).max(366).optional(),
      }),
      lunches: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.lunches" as const,
        schema: z.coerce.number().int().min(0).max(366).optional(),
      }),
      dinners: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.dinners" as const,
        schema: z.coerce.number().int().min(0).max(366).optional(),
      }),
      perDiemAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.perDiemAccountId" as const,
        description: "fields.accountHelp" as const,
        schema: z.uuid().optional(),
        listEndpoint: accountPicker,
        labelField: "name",
      }),
      mileageAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.mileageAccountId" as const,
        description: "fields.accountHelp" as const,
        schema: z.uuid().optional(),
        listEndpoint: accountPicker,
        labelField: "name",
      }),

      order: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.orderNumber" as const,
        schema: travelOrderViewSchema,
      }),
      days: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.days" as const,
        schema: z.array(perDiemDaySchema),
      }),
      expenseReportId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseReport" as const,
        schema: z.uuid(),
      }),
      reportNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseReport" as const,
        schema: z.string(),
      }),
      totalCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int(),
      }),
      netDueCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netDue" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "settle.success" as const,
    description: "settle.description" as const,
  },
  examples: {
    requests: { default: { distanceKm: 162 } },
    urlPathParams: { default: { orderId: EXAMPLE_ORDER_ID } },
    responses: {
      default: {
        order: {
          ...EXAMPLE_ORDER_VIEW,
          status: "enums.status.settled",
          expenseReportId: "00000000-0000-4000-8000-000000000005",
        },
        days: [
          {
            day: "2026-03-10",
            hours: 12.5,
            allowanceCents: 3420,
            mealCutCents: 0,
            amountCents: 3420,
          },
        ],
        expenseReportId: "00000000-0000-4000-8000-000000000005",
        reportNumber: "EXP-2026-0007",
        totalCents: 7794,
        netDueCents: 7794,
      },
    },
  },
});

export type TravelOrderSettleRequest = typeof POST.types.RequestOutput;
export type TravelOrderSettleResponse = typeof POST.types.ResponseOutput;
export type TravelOrderSettleUrlParams = typeof POST.types.UrlVariablesOutput;

export default { POST };
