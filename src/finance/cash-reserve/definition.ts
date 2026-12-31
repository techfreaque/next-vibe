/**
 * Minimum cash reserve: how much cash must stay in the bank, and whether the
 * planned bill payments leave enough.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  cashAccountSchema,
  cashReserveErrorTypes,
  cashReserveRoles,
  costMonthSchema,
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_COMPANY_ID,
  policySchema,
  reserveDaySchema,
} from "./definition-shared";
import { ReserveState, ReserveStateDB } from "./enum";
import { scopedTranslation } from "./i18n";
import { CASH_RESERVE_ALIAS } from "./layout";

const CashReserveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CashReserveWidget })),
);

export { CASH_RESERVE_ALIAS } from "./layout";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.horizonEnd",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "cash-reserve"],
  aliases: [CASH_RESERVE_ALIAS, "minimum-cash-reserve"],
  allowedRoles: cashReserveRoles,
  title: "reserve.title" as const,
  titleShort: "reserve.titleShort" as const,
  description: "reserve.description" as const,
  category: "finance",
  subCategory: "Monitoring",
  icon: "shield" as const,
  tags: ["tags.cash" as const, "tags.reserve" as const],
  ui: { kind: "report", job: "pay-bills", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: CashReserveWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "fields.horizonEnd",
        figures: "reserve.titleShort",
      }),
      reserveStatus: senseFigureField(scopedTranslation, "status", {
        label: "figureNames.reserveStatus",
      }),
      cashFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.cash",
      }),
      requiredFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.requiredReserve",
      }),
      freeFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.freeCash",
      }),
      costFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.monthlyCosts",
      }),
      paymentsFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.plannedPayments",
      }),
      receivablesFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.receivablesDue",
      }),
      lowestFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.lowestBalance",
      }),
      heldFigure: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.heldBills",
      }),
      forecastDays: senseFigureField(scopedTranslation, "records", {
        label: "figureNames.forecastDays",
      }),
      accountBalances: senseFigureField(scopedTranslation, "records", {
        label: "fields.cashAccounts",
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      today: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      horizonEnd: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.horizonEnd" as const,
        schema: z.string(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      policy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.policy" as const,
        schema: policySchema,
      }),
      state: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.state" as const,
        schema: z.enum(ReserveStateDB),
      }),
      cash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cash" as const,
        schema: z.string(),
      }),
      cashAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cashAccounts" as const,
        schema: z.array(cashAccountSchema),
      }),
      monthlyCosts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthlyCosts" as const,
        schema: z.string(),
      }),
      costMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.costMonths" as const,
        schema: z.array(costMonthSchema),
      }),
      requiredReserve: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.requiredReserve" as const,
        schema: z.string(),
      }),
      plannedPayments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plannedPayments" as const,
        schema: z.string(),
      }),
      plannedPaymentsBuffered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plannedPaymentsBuffered" as const,
        schema: z.string(),
      }),
      heldBills: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.heldBills" as const,
        schema: z.string(),
      }),
      receivablesDue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.receivablesDue" as const,
        schema: z.string(),
      }),
      receivablesCounted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.receivablesCounted" as const,
        schema: z.string(),
      }),
      projectedCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.projectedCash" as const,
        schema: z.string(),
      }),
      lowestBalance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lowestBalance" as const,
        schema: z.string(),
      }),
      lowestDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lowestDate" as const,
        schema: z.string(),
      }),
      headroom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.headroom" as const,
        schema: z.string(),
      }),
      freeCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.freeCash" as const,
        schema: z.string(),
      }),
      breachDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.breachDate" as const,
        schema: z.string().nullable(),
      }),
      days: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.days" as const,
        schema: z.array(reserveDaySchema),
      }),
      excludedCurrencies: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.excludedCurrencies" as const,
        schema: z.array(z.string()),
      }),
    },
  }),
  errorTypes: cashReserveErrorTypes,
  successTypes: {
    title: "reserve.success" as const,
    description: "reserve.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        currency: "EUR",
        today: "2026-12-11",
        horizonEnd: "2027-01-10",
        canManage: true,
        policy: {
          reserveMonths: 1,
          minimumAmount: "5000.00",
          horizonDays: 30,
          outflowBufferPercent: 10,
          receivablesPercent: 0,
          averageMonths: 3,
          saved: true,
        },
        state: ReserveState.OK,
        cash: "18000.00",
        cashAccounts: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            code: "221",
            name: "Bank account",
            balance: "18000.00",
          },
        ],
        monthlyCosts: "9000.00",
        costMonths: [
          { month: "2026-09", amount: "8800.00" },
          { month: "2026-10", amount: "9100.00" },
          { month: "2026-11", amount: "9100.00" },
        ],
        requiredReserve: "9000.00",
        plannedPayments: "8000.00",
        plannedPaymentsBuffered: "8800.00",
        heldBills: "0.00",
        receivablesDue: "4000.00",
        receivablesCounted: "0.00",
        projectedCash: "9200.00",
        lowestBalance: "9200.00",
        lowestDate: "2026-12-28",
        headroom: "200.00",
        freeCash: "200.00",
        breachDate: null,
        days: [
          {
            date: "2026-12-28",
            outflow: "8800.00",
            inflow: "0.00",
            balance: "9200.00",
            belowReserve: false,
          },
        ],
        excludedCurrencies: [],
      },
    },
  },
});

export type CashReserveRequest = typeof GET.types.RequestOutput;
export type CashReserveResponse = typeof GET.types.ResponseOutput;

export default { GET };
