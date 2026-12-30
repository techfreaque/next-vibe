/**
 * Revenue and expense trends: monthly ledger series with direction, slope,
 * month-over-month and year-over-year change, 3-month moving averages and the
 * accounts that moved most.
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
import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_COMPANY_ID,
  ledgerTrendErrorTypes,
} from "../definition-shared";
import { TrendDirectionDB } from "../enum";
import { scopedTranslation } from "../i18n";
import { LEDGER_TREND_ALIAS } from "./layout";

const LedgerTrendWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LedgerTrendWidget })),
);

const summarySchema = z.object({
  total: z.number(),
  average: z.number(),
  slopePerMonth: z.number(),
  slopePercentOfAverage: z.number().nullable(),
  direction: z.enum(TrendDirectionDB),
  lastMonth: z.number(),
  monthOverMonthPercent: z.number().nullable(),
  yearOverYearPercent: z.number().nullable(),
});

const monthSchema = z.object({
  month: z.string(),
  revenue: z.number(),
  expenses: z.number(),
  result: z.number(),
  marginPercent: z.number().nullable(),
  revenueYoyPercent: z.number().nullable(),
  expensesYoyPercent: z.number().nullable(),
  revenueMovingAverage: z.number().nullable(),
  expensesMovingAverage: z.number().nullable(),
});

const moverSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  isRevenue: z.boolean(),
  recent: z.number(),
  prior: z.number(),
  change: z.number(),
  changePercent: z.number().nullable(),
});

const exampleSummary = {
  total: 120_000,
  average: 10_000,
  slopePerMonth: 250,
  slopePercentOfAverage: 2.5,
  direction: "enums.direction.up",
  lastMonth: 11_400,
  monthOverMonthPercent: 3.64,
  yearOverYearPercent: 18.75,
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "ledger-trends", "trend"],
  aliases: [LEDGER_TREND_ALIAS, "ledger-trends"],
  allowedRoles: accountingAllowedRoles,
  title: "trend.title" as const,
  titleShort: "trend.titleShort" as const,
  description: "trend.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "trending-up" as const,
  tags: [
    "tags.accounting" as const,
    "tags.reports" as const,
    "tags.planning" as const,
  ],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: LedgerTrendWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "fields.endMonth" }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      endMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.endMonth" as const,
        description: "fields.endMonthHelp" as const,
        schema: accountingDateSchema.optional(),
      }),
      months: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.months" as const,
        description: "fields.monthsHelp" as const,
        schema: z.coerce.number().int().min(3).max(36).optional(),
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
      fromMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fromMonth" as const,
        schema: z.string(),
      }),
      toMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.toMonth" as const,
        schema: z.string(),
      }),
      partialLastMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partialLastMonth" as const,
        schema: z.boolean(),
      }),
      revenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revenue" as const,
        schema: summarySchema,
      }),
      expenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenses" as const,
        schema: summarySchema,
      }),
      result: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.result" as const,
        schema: summarySchema,
      }),
      monthRows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthRows" as const,
        schema: z.array(monthSchema),
      }),
      movers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.movers" as const,
        schema: z.array(moverSchema),
      }),
    },
  }),
  errorTypes: ledgerTrendErrorTypes,
  successTypes: {
    title: "trend.success" as const,
    description: "trend.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        endMonth: "2026-11-30",
        months: 12,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: LEDGER_TREND_ALIAS,
          title: "Revenue and expense trends",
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
        fromMonth: "2025-12",
        toMonth: "2026-11",
        partialLastMonth: false,
        revenue: exampleSummary,
        expenses: {
          ...exampleSummary,
          total: 96_000,
          average: 8000,
          slopePerMonth: 40,
          slopePercentOfAverage: 0.5,
          direction: "enums.direction.flat",
          lastMonth: 8100,
          monthOverMonthPercent: 1.25,
          yearOverYearPercent: 2.53,
        },
        result: {
          ...exampleSummary,
          total: 24_000,
          average: 2000,
          slopePerMonth: 210,
          slopePercentOfAverage: 10.5,
          lastMonth: 3300,
          monthOverMonthPercent: 7.84,
          yearOverYearPercent: 106.25,
        },
        monthRows: [
          {
            month: "2026-11",
            revenue: 11_400,
            expenses: 8100,
            result: 3300,
            marginPercent: 28.95,
            revenueYoyPercent: 18.75,
            expensesYoyPercent: 2.53,
            revenueMovingAverage: 11_100,
            expensesMovingAverage: 8050,
          },
        ],
        movers: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            code: "602",
            name: "Services",
            isRevenue: true,
            recent: 33_300,
            prior: 29_100,
            change: 4200,
            changePercent: 14.43,
          },
        ],
      },
    },
  },
});

export type LedgerTrendRequest = typeof POST.types.RequestOutput;
export type LedgerTrendDashboardResponse = typeof POST.types.ResponseOutput;
export type LedgerTrendResponse = Omit<LedgerTrendDashboardResponse, "view">;

export default { POST };
