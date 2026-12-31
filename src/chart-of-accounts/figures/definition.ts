/**
 * Every figure from the ledger of a company. Dashboards pick
 * from these; what they show and where lies with the dashboard.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { DIMENSION_TYPES } from "../dimensions/enum";
import { periodKindSchema } from "../reports/ratio-history/definition-shared";
import { accountingAllowedRoles } from "../shared/allowed-roles";
import { ACCOUNTING_FIGURES_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "figures"],
  aliases: [ACCOUNTING_FIGURES_ALIAS] as const,
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "accounting",
  subCategory: "Accounting",
  icon: "bar-chart-2",
  tags: ["tags.accounting"],
  allowedRoles: accountingAllowedRoles,
  ui: { scope: "company" },

  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.fields.companyId.label",
        description: "get.fields.companyId.description",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...senseSourceRequestFields(scopedTranslation, {
        range: "get.fields.range",
        figures: "get.fields.figures",
      }),
      agingCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.receivablesByAge.amount",
        schema: z.enum(CurrenciesArr).optional(),
      }),
      agingDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.range",
        schema: z.iso.date().optional(),
      }),
      agingAsOf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.range",
        schema: z.iso.date().optional(),
      }),
      agingUsePeriod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      receivablesIncludeCurrent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.figures.receivablesByAge.label",
        schema: z.boolean().optional(),
      }),
      dimensionReportType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.resultByDimension.name",
        schema: z.enum(DIMENSION_TYPES).optional(),
      }),
      dimensionReportCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.resultByDimension.label",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      dimensionReportDetail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.figures.resultByDimension.label",
        schema: z.boolean().optional(),
      }),
      dimensionReportExactRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      financialAnalysisCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.financialAnalysis.financialProfitability",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      financialAnalysisCompareFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.range",
        schema: z.iso.date().optional(),
      }),
      financialAnalysisCompareTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.fields.range",
        schema: z.iso.date().optional(),
      }),
      financialAnalysisExactRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      statementCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.ledgerTrend.currency",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      statementExactRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      recordsPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "get.fields.figures",
        schema: z.coerce.number().int().positive().optional(),
      }),
      cashDeskId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.figures.cashDesks.desk",
        schema: z.uuid().optional(),
      }),
      forecastAsOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "get.figures.cashForecast.date",
        schema: z.iso.date().optional(),
      }),
      forecastCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.cashForecast.cash",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      forecastAdjustDelay: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.figures.cashForecast.label",
        schema: z.boolean().optional(),
      }),
      ledgerForecastHistoryMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.figures.ledgerForecast.historyMonths",
        schema: z.coerce.number().int().min(6).max(60).optional(),
      }),
      ledgerForecastHorizonMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.figures.ledgerForecast.horizonMonths",
        schema: z.coerce.number().int().min(1).max(24).optional(),
      }),
      ledgerForecastCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.ledgerForecast.currency",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      ledgerForecastDimension: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.figures.ledgerForecast.dimension",
        schema: z.uuid().optional(),
      }),
      ledgerTrendCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.ledgerTrend.currency",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      ledgerTrendDimension: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.figures.ledgerTrend.dimension",
        schema: z.uuid().optional(),
      }),
      ledgerTrendRevenue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerTrend.revenue",
      }),
      ledgerTrendExpenses: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerTrend.expenses",
      }),
      ledgerTrendResult: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerTrend.result",
      }),
      ledgerTrendSummary: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerTrend.summary",
      }),
      ledgerTrendMonthly: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerTrend.monthly",
      }),
      ledgerTrendMovers: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerTrend.movers",
      }),
      ratioHistoryKind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.ratioHistory.periodKind",
        schema: periodKindSchema.optional(),
      }),
      ratioHistoryPeriods: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "get.figures.ratioHistory.periods",
        schema: z.coerce.number().int().min(2).max(12).optional(),
      }),
      ratioHistoryReportRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      ratioHistoryRatios: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ratioHistory.ratios",
      }),
      ratioHistoryAmounts: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ratioHistory.amounts",
      }),
      creditLiabilities: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.creditLiabilities.label",
        description: "get.figures.creditLiabilities.description",
      }),
      cashBalance: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.cashBalance.label",
        description: "get.figures.cashBalance.description",
      }),
      openBankLines: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openBankLines.label",
        description: "get.figures.openBankLines.description",
      }),
      cashDesks: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.cashDesks.label",
        description: "get.figures.cashDesks.description",
      }),
      cashDeskBalance: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.cashDesks.label",
        description: "get.figures.cashDesks.description",
      }),
      profit: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.profit.label",
        description: "get.figures.profit.description",
      }),
      income: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.income.label",
        description: "get.figures.income.description",
      }),
      costs: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.costs.label",
        description: "get.figures.costs.description",
      }),
      topCosts: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.topCosts.label",
        description: "get.figures.topCosts.description",
      }),
      resultByMonth: senseFigureField(scopedTranslation, "series", {
        label: "get.figures.resultByMonth.label",
        description: "get.figures.resultByMonth.description",
      }),
      resultForecast: senseFigureField(scopedTranslation, "series", {
        label: "get.figures.resultForecast.label",
        description: "get.figures.resultForecast.description",
      }),
      ledgerForecastRevenue: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerForecast.revenue",
      }),
      ledgerForecastExpenses: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerForecast.expenses",
      }),
      ledgerForecastResult: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.ledgerForecast.result",
      }),
      ledgerForecastMonths: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerForecast.months",
      }),
      ledgerForecastHistory: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerForecast.history",
      }),
      ledgerForecastNotes: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.ledgerForecast.notes",
      }),
      breakEvenCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "get.figures.ledgerTrend.currency",
        schema: z
          .string()
          .regex(/^[A-Z]{3}$/)
          .optional(),
      }),
      breakEvenDimension: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.figures.ledgerTrend.dimension",
        schema: z.uuid().optional(),
      }),
      breakEvenUnitsSold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.figures.breakEven.unitsSold",
        schema: z.coerce.number().positive().max(1_000_000_000).optional(),
      }),
      breakEvenReportRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "get.fields.range",
        schema: z.boolean().optional(),
      }),
      breakEvenStatus: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.breakEven.status",
      }),
      breakEvenSummary: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.breakEven.summary",
      }),
      breakEvenAccounts: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.breakEven.accounts",
      }),
      breakEven: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.breakEven.label",
        description: "get.figures.breakEven.description",
      }),
      safetyMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.safetyMargin.label",
        description: "get.figures.safetyMargin.description",
      }),
      resultByDimension: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.resultByDimension.label",
        description: "get.figures.resultByDimension.description",
      }),
      openingCash: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.openingCash.label",
      }),
      closingCash: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.closingCash.label",
      }),
      equityIncome: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.equityIncome.label",
      }),
      capitalMovements: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.capitalMovements.label",
      }),
      dividends: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.dividends.label",
      }),
      equity: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.equity.label",
        description: "get.figures.equity.description",
      }),
      receivablesByCustomer: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.receivablesByAge.customer",
      }),
      receivablesAgingTotal: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.receivablesByAge.amount",
      }),
      receivablesByAge: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.receivablesByAge.label",
        description: "get.figures.receivablesByAge.description",
      }),
      approvedPayables: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.payablesByAge.approved",
      }),
      receivedPayables: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.payablesByAge.received",
      }),
      disputedPayables: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.payablesByAge.disputed",
      }),
      payablesByAge: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.payablesByAge.label",
        description: "get.figures.payablesByAge.description",
      }),
      cashIn30Days: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.cashIn30Days.label",
        description: "get.figures.cashIn30Days.description",
      }),
      cashForecast: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.cashForecast.label",
        description: "get.figures.cashForecast.description",
      }),
      forecastStartingCash: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.forecastDetails.startingCash",
      }),
      forecastHorizons: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.forecastDetails.horizons",
      }),
      forecastBuckets: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.forecastDetails.buckets",
      }),
      forecastWarnings: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.forecastDetails.warnings",
      }),
      budgetVarianceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.figures.budgetVariance.budget",
        schema: z.uuid().optional(),
      }),
      planAndActual: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.planAndActual.label",
        description: "get.figures.planAndActual.description",
      }),
      budgetVarianceAccounts: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.budgetVariance.accounts",
      }),
      budgetVarianceMonths: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.budgetVariance.months",
      }),
      budgetVarianceAlerts: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.budgetVariance.alerts",
      }),
      cashFlow: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.cashFlow.label",
        description: "get.figures.cashFlow.description",
      }),
      auditFindings: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.auditFindings.label",
        description: "get.figures.auditFindings.description",
      }),
      postingProblems: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.postingProblems.label",
        description: "get.figures.postingProblems.description",
      }),
      postingMissingLines: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.postingProblems.missingLines",
      }),
      postingInvalidLegs: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.postingProblems.invalidLegs",
      }),
      postingInvoiceLinks: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.postingProblems.invoiceLink",
      }),
      postingBillLinks: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.postingProblems.billLink",
      }),
      expensesToApprove: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.expensesToApprove.label",
        description: "get.figures.expensesToApprove.description",
      }),
      expensesToReimburse: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.expensesToReimburse.label",
        description: "get.figures.expensesToReimburse.description",
      }),
      debtLeft: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.debtLeft.label",
        description: "get.figures.debtLeft.description",
      }),
      nextInstalments: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.nextInstalments.label",
        description: "get.figures.nextInstalments.description",
      }),
      ebitda: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.financialAnalysis.ebitda",
      }),
      cashConversionCycle: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.financialAnalysis.cashConversionCycle",
      }),
      financialLiquidity: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialLiquidity",
      }),
      financialProfitability: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialProfitability",
      }),
      financialDebt: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialDebt",
      }),
      financialEfficiency: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialEfficiency",
      }),
      financialDupont: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialDupont",
      }),
      financialVerticalPnl: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialVerticalPnl",
      }),
      financialVerticalBalance: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialVerticalBalance",
      }),
      financialRisk: senseFigureField(scopedTranslation, "records", {
        label: "get.figures.financialAnalysis.financialRisk",
      }),
      quickRatio: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.quickRatio.label",
        description: "get.figures.quickRatio.description",
      }),
      grossMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.grossMargin.label",
        description: "get.figures.grossMargin.description",
      }),
      netMargin: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.netMargin.label",
        description: "get.figures.netMargin.description",
      }),
      equityRatio: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.equityRatio.label",
        description: "get.figures.equityRatio.description",
      }),
      currentRatio: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.currentRatio.label",
        description: "get.figures.currentRatio.description",
      }),
      returnOnEquity: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.returnOnEquity.label",
        description: "get.figures.returnOnEquity.description",
      }),
      debtToEquity: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.debtToEquity.label",
        description: "get.figures.debtToEquity.description",
      }),
      daysToCollect: senseFigureField(scopedTranslation, "scalar", {
        label: "get.figures.daysToCollect.label",
        description: "get.figures.daysToCollect.description",
      }),
      marginsByMonth: senseFigureField(scopedTranslation, "groups", {
        label: "get.figures.marginsByMonth.label",
        description: "get.figures.marginsByMonth.description",
      }),
      books: senseFigureField(scopedTranslation, "status", {
        label: "get.figures.books.label",
        description: "get.figures.books.description",
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    requests: { default: { figures: ["cashBalance"] } },
    responses: {
      default: {
        cashBalance: {
          kind: "scalar",
          current: { value: 1250, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type AccountingFiguresRequestOutput = typeof GET.types.RequestOutput;
export type AccountingFiguresResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
