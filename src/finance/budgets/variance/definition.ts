import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { BUDGET_ACCOUNT_TYPES, BUDGET_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";
import { BUDGET_VARIANCE_ALIAS } from "./layout";

const BudgetVarianceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BudgetVarianceWidget })),
);

const varianceLineSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  accountType: z.enum(BUDGET_ACCOUNT_TYPES),
  budgetAmount: z.number(),
  actualAmount: z.number(),
  variance: z.number(),
  variancePercent: z.number().nullable(),
  isFavorable: z.boolean(),
  overBudgetAlert: z.boolean(),
  underTargetAlert: z.boolean(),
});

const monthlyTotalSchema = z.object({
  month: z.number().int().min(1).max(12),
  budgetRevenue: z.number(),
  actualRevenue: z.number(),
  budgetExpenses: z.number(),
  actualExpenses: z.number(),
  budgetNetProfit: z.number(),
  actualNetProfit: z.number(),
  netProfitVariance: z.number(),
});

const availableBudgetSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  fiscalYear: z.number().int(),
  currency: z.string(),
  status: z.enum(BUDGET_STATUSES),
  dimensionCode: z.string().nullable(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_BUDGET_ID = "00000000-0000-4000-8000-000000000301";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "budgets", "variance"],
  aliases: [BUDGET_VARIANCE_ALIAS],
  ui: { kind: "report", scope: "company", job: "pay-bills" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "variance.title" as const,
  titleShort: "variance.titleShort" as const,
  description: "variance.description" as const,
  icon: "bar-chart-2" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  tags: [
    "tags.finance" as const,
    "tags.budgets" as const,
    "tags.variance" as const,
  ],
  options: { formOptions: { autoSubmit: true, debounceMs: 250 } },
  fields: customWidgetObject({
    render: BudgetVarianceWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "fields.fromMonth" }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "fields.companyId" as const,
        placeholder: "placeholders.companyId" as const,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.uuid().optional(),
      }),
      budgetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        includeInCacheKey: true,
        label: "fields.budgetId" as const,
        placeholder: "placeholders.budgetId" as const,
        schema: z.uuid().optional(),
      }),
      fromMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        includeInCacheKey: true,
        label: "fields.fromMonth" as const,
        schema: z.coerce.number().int().min(1).max(12).optional(),
      }),
      toMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        includeInCacheKey: true,
        label: "fields.toMonth" as const,
        schema: z.coerce.number().int().min(1).max(12).optional(),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        schema: z.uuid(),
      }),
      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        schema: z.string(),
      }),
      reportCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      budgetIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgetId" as const,
        schema: z.uuid().nullable(),
      }),
      budgetName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string().nullable(),
      }),
      fiscalYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fiscalYear" as const,
        schema: z.number().int().nullable(),
      }),
      budgetStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(BUDGET_STATUSES).nullable(),
      }),
      dimensionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensionId" as const,
        schema: z.uuid().nullable(),
      }),
      dimensionCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensionId" as const,
        schema: z.string().nullable(),
      }),
      dimensionName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensionId" as const,
        schema: z.string().nullable(),
      }),
      fromMonthOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fromMonth" as const,
        schema: z.number().int().min(1).max(12),
      }),
      toMonthOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.toMonth" as const,
        schema: z.number().int().min(1).max(12),
      }),
      fromDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fromMonth" as const,
        schema: z.iso.date().nullable(),
      }),
      toDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.toMonth" as const,
        schema: z.iso.date().nullable(),
      }),
      totalBudgetRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalBudgetRevenue" as const,
        schema: z.number(),
      }),
      totalActualRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalActualRevenue" as const,
        schema: z.number(),
      }),
      revenueVariance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revenueVariance" as const,
        schema: z.number(),
      }),
      revenueVariancePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.variancePercent" as const,
        schema: z.number().nullable(),
      }),
      totalBudgetExpenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalBudgetExpenses" as const,
        schema: z.number(),
      }),
      totalActualExpenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalActualExpenses" as const,
        schema: z.number(),
      }),
      expenseVariance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseVariance" as const,
        schema: z.number(),
      }),
      expenseVariancePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.variancePercent" as const,
        schema: z.number().nullable(),
      }),
      budgetNetProfit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgetNetProfit" as const,
        schema: z.number(),
      }),
      actualNetProfit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.actualNetProfit" as const,
        schema: z.number(),
      }),
      netProfitVariance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netProfitVariance" as const,
        schema: z.number(),
      }),
      netProfitVariancePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.variancePercent" as const,
        schema: z.number().nullable(),
      }),
      overBudgetCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.overBudgetCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      underTargetCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.underTargetCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      excludedOtherCurrencyLinesCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.number().int().nonnegative(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(varianceLineSchema),
      }),
      monthlyTotals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthlyTotals" as const,
        schema: z.array(monthlyTotalSchema),
      }),
      availableBudgets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgets" as const,
        schema: z.array(availableBudgetSchema),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },
  successTypes: {
    title: "variance.success" as const,
    description: "variance.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        budgetId: EXAMPLE_BUDGET_ID,
        fromMonth: 1,
        toMonth: 12,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: BUDGET_VARIANCE_ALIAS,
          title: "Budget and actual figures",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        reportCompanyId: EXAMPLE_COMPANY_ID,
        reportCompanyName: "Example company",
        reportCurrency: "EUR",
        budgetIdOut: EXAMPLE_BUDGET_ID,
        budgetName: "FY 2026 Operating Budget",
        fiscalYear: 2026,
        budgetStatus: "ACTIVE",
        dimensionId: null,
        dimensionCode: null,
        dimensionName: null,
        fromMonthOut: 1,
        toMonthOut: 12,
        fromDate: "2026-01-01",
        toDate: "2026-12-31",
        totalBudgetRevenue: 0,
        totalActualRevenue: 0,
        revenueVariance: 0,
        revenueVariancePercent: null,
        totalBudgetExpenses: 0,
        totalActualExpenses: 0,
        expenseVariance: 0,
        expenseVariancePercent: null,
        budgetNetProfit: 0,
        actualNetProfit: 0,
        netProfitVariance: 0,
        netProfitVariancePercent: null,
        overBudgetCount: 0,
        underTargetCount: 0,
        excludedOtherCurrencyLinesCount: 0,
        lines: [],
        monthlyTotals: [],
        availableBudgets: [],
      },
    },
  },
});

export type BudgetVarianceRequest = typeof GET.types.RequestOutput;
export type BudgetVarianceDashboardResponse = typeof GET.types.ResponseOutput;
export type BudgetVarianceResponse = Omit<
  BudgetVarianceDashboardResponse,
  "view"
>;

const definitions = { GET } as const;
export default definitions;
