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

import { ExpenseReportStatusDB } from "@/expenses/enum";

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
  tripPaybackSchema,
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
      isOwn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      payback: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "payback.column" as const,
        schema: tripPaybackSchema,
      }),
      reportStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseReport" as const,
        schema: z.enum(ExpenseReportStatusDB).nullable(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.string(),
      }),
      loggedDistanceKm: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.loggedDistance",
        schema: z.number().int().nullable(),
      }),
      vehicleName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleId" as const,
        schema: z.string().nullable(),
      }),
      companyCity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable(),
      }),
      meals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.object({
          breakfasts: z.number().int(),
          lunches: z.number().int(),
          dinners: z.number().int(),
        }),
      }),
      foreignDailyRateCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.number().int().nullable(),
      }),
      approverNames: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.approvers" as const,
        schema: z.array(z.string()),
      }),
      decidedByName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.decidedBy" as const,
        schema: z.string().nullable(),
      }),
      decidedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.decidedOn" as const,
        schema: z.string().nullable(),
      }),
      canChange: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canWithdraw: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canAddReceipt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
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
        isOwn: true,
        payback: {
          days: [
            {
              day: "2026-03-10",
              hours: 12.5,
              allowanceCents: 3420,
              mealCutCents: 0,
              amountCents: 3420,
            },
          ],
          perDiemCents: 3420,
          distanceKm: 160,
          mileageCents: 4320,
          receipts: [],
          receiptFiles: 0,
          totalCents: 7740,
          advanceCents: 0,
          dueCents: 7740,
        },
        reportStatus: null,
        legalBasis: "Zákon 283/2002 Z. z. § 5, § 7; opatrenie MPSVR",
        loggedDistanceKm: null,
        vehicleName: null,
        companyCity: "Bratislava",
        meals: { breakfasts: 0, lunches: 0, dinners: 0 },
        foreignDailyRateCents: 4500,
        approverNames: ["Peter Horák"],
        decidedByName: null,
        decidedAt: null,
        canChange: true,
        canWithdraw: true,
        canAddReceipt: true,
        decisionNote: null,
      },
    },
  },
});

export type TravelOrderGetUrlParams = typeof GET.types.UrlVariablesOutput;
export type TravelOrderGetResponse = typeof GET.types.ResponseOutput;

export default { GET };
