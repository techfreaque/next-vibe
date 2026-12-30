/**
 * Revenue and expense forecast: statistical projection of the booked months
 * (trend, seasonality once two years exist) with an 80 % band, a backtest on
 * the last three known months and contracted recurring revenue as a floor.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import {
  EXAMPLE_COMPANY_ID,
  ledgerTrendErrorTypes,
} from "../definition-shared";
import { ForecastMethodDB, ForecastMethodOptions } from "../enum";
import { scopedTranslation } from "../i18n";
import { LEDGER_FORECAST_ALIAS } from "./layout";

const LedgerForecastWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LedgerForecastWidget })),
);

const forecastMonthSchema = z.object({
  month: z.string(),
  revenue: z.number(),
  revenueLow: z.number(),
  revenueHigh: z.number(),
  contractedRevenue: z.number(),
  expenses: z.number(),
  expensesLow: z.number(),
  expensesHigh: z.number(),
  result: z.number(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "ledger-trends", "forecast"],
  aliases: [LEDGER_FORECAST_ALIAS, "revenue-expense-forecast"],
  allowedRoles: accountingAllowedRoles,
  title: "forecast.title" as const,
  titleShort: "forecast.titleShort" as const,
  description: "forecast.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "line-chart" as const,
  tags: [
    "tags.accounting" as const,
    "tags.planning" as const,
    "tags.forecast" as const,
  ],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: LedgerForecastWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "fields.historyTo" }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      historyMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.historyMonths" as const,
        description: "fields.historyMonthsHelp" as const,
        schema: z.coerce.number().int().min(6).max(60).optional(),
      }),
      horizonMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.horizonMonths" as const,
        description: "fields.horizonMonthsHelp" as const,
        schema: z.coerce.number().int().min(1).max(24).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        placeholder: "fields.currencyPlaceholder" as const,
        description: "fields.currencyHelp" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),
      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.dimensionId" as const,
        description: "fields.dimensionHelp" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/dimensions/manage/definition"))
            .default.GET,
        labelField: "name",
      }),

      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reportCompanyName" as const,
        schema: z.string(),
      }),
      reportCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reportCurrency" as const,
        schema: z.string(),
      }),
      historyFrom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.historyFrom" as const,
        schema: z.string(),
      }),
      historyTo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.historyTo" as const,
        schema: z.string(),
      }),
      bookedHistoryMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bookedHistoryMonths" as const,
        schema: z.number().int(),
      }),
      revenueMethod: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.revenueMethod" as const,
        options: ForecastMethodOptions,
        schema: z.enum(ForecastMethodDB),
      }),
      expensesMethod: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.expensesMethod" as const,
        options: ForecastMethodOptions,
        schema: z.enum(ForecastMethodDB),
      }),
      revenueBacktestErrorPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revenueBacktestErrorPercent" as const,
        schema: z.number().nullable(),
      }),
      expensesBacktestErrorPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expensesBacktestErrorPercent" as const,
        schema: z.number().nullable(),
      }),
      historyAverageRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.historyAverageRevenue" as const,
        schema: z.number(),
      }),
      historyAverageExpenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.historyAverageExpenses" as const,
        schema: z.number(),
      }),
      totalRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalRevenue" as const,
        schema: z.number(),
      }),
      totalExpenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalExpenses" as const,
        schema: z.number(),
      }),
      totalResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalResult" as const,
        schema: z.number(),
      }),
      contractedFloorMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractedFloorMonths" as const,
        schema: z.number().int(),
      }),
      contractedIncluded: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractedIncluded" as const,
        schema: z.boolean(),
      }),
      forecastMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.forecastMonths" as const,
        schema: z.array(forecastMonthSchema),
      }),
    },
  }),
  errorTypes: ledgerTrendErrorTypes,
  successTypes: {
    title: "forecast.success" as const,
    description: "forecast.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        historyMonths: 24,
        horizonMonths: 6,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: LEDGER_FORECAST_ALIAS,
          title: "Revenue and expense forecast",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        reportCompanyName: "Example s.r.o.",
        reportCurrency: "EUR",
        historyFrom: "2024-12",
        historyTo: "2026-11",
        bookedHistoryMonths: 24,
        revenueMethod: "enums.method.seasonal",
        expensesMethod: "enums.method.linear",
        revenueBacktestErrorPercent: 6.4,
        expensesBacktestErrorPercent: 3.1,
        historyAverageRevenue: 10_000,
        historyAverageExpenses: 8000,
        totalRevenue: 66_000,
        totalExpenses: 49_200,
        totalResult: 16_800,
        contractedFloorMonths: 0,
        contractedIncluded: true,
        forecastMonths: [
          {
            month: "2026-12",
            revenue: 10_900,
            revenueLow: 9800,
            revenueHigh: 12_000,
            contractedRevenue: 4000,
            expenses: 8200,
            expensesLow: 7900,
            expensesHigh: 8500,
            result: 2700,
          },
        ],
      },
    },
  },
});

export type LedgerForecastRequest = typeof POST.types.RequestOutput;
export type LedgerForecastResponse = Omit<
  typeof POST.types.ResponseOutput,
  "view"
>;
export type LedgerForecastDashboardResponse = typeof POST.types.ResponseOutput;

export default { POST };
