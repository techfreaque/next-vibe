/**
 * Chart of Accounts — Financial Analysis & Ratios Endpoint Definition
 * GET — deterministic liquidity, profitability, leverage, efficiency, DuPont ROE,
 * common-size vertical analysis, and draft financial health scores from posted GL balances.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "../../shared/calendar-date";
import { scopedTranslation } from "./i18n";
import { FINANCIAL_ANALYSIS_ALIAS } from "./layout";

const FinancialAnalysisWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FinancialAnalysisWidget })),
);

const comparativeRatioField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    current: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.current",
      schema: z.number().nullable(),
    }),
    prior: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.prior",
      schema: z.number().nullable(),
    }),
    delta: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.delta",
      schema: z.number().nullable(),
    }),
  },
});

const comparativeAmountField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    current: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.current",
      schema: z.number(),
    }),
    prior: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.prior",
      schema: z.number(),
    }),
    delta: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.delta",
      schema: z.number(),
    }),
  },
});

const periodTotalsField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    revenue: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.revenue",
      schema: z.number(),
    }),
    cogs: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.cogs",
      schema: z.number(),
    }),
    grossProfit: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.grossProfit",
      schema: z.number(),
    }),
    operatingExpenses: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.operatingExpenses",
      schema: z.number(),
    }),
    depreciationAmortization: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.depreciationAmortization",
      schema: z.number(),
    }),
    ebit: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.ebit",
      schema: z.number(),
    }),
    ebitda: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.ebitda",
      schema: z.number(),
    }),
    interestExpense: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.interestExpense",
      schema: z.number(),
    }),
    pbt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.pbt",
      schema: z.number(),
    }),
    taxExpense: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.taxExpense",
      schema: z.number(),
    }),
    netProfit: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.netProfit",
      schema: z.number(),
    }),
    cash: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.cash",
      schema: z.number(),
    }),
    accountsReceivable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.accountsReceivable",
      schema: z.number(),
    }),
    inventory: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.inventory",
      schema: z.number(),
    }),
    prepaid: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.prepaid",
      schema: z.number(),
    }),
    currentAssets: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currentAssets",
      schema: z.number(),
    }),
    nonCurrentAssets: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.nonCurrentAssets",
      schema: z.number(),
    }),
    totalAssets: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.totalAssets",
      schema: z.number(),
    }),
    accountsPayable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.accountsPayable",
      schema: z.number(),
    }),
    accruedLiabilities: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.accruedLiabilities",
      schema: z.number(),
    }),
    shortTermDebt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.shortTermDebt",
      schema: z.number(),
    }),
    shortTermLiabilities: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.shortTermLiabilities",
      schema: z.number(),
    }),
    longTermDebt: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.longTermDebt",
      schema: z.number(),
    }),
    totalLiabilities: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.totalLiabilities",
      schema: z.number(),
    }),
    retainedEarnings: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.retainedEarnings",
      schema: z.number(),
    }),
    unclosedEarnings: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.unclosedEarnings",
      schema: z.number(),
    }),
    totalEquity: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.totalEquity",
      schema: z.number(),
    }),
    periodDays: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodDays",
      schema: z.number().int(),
    }),
  },
});

const verticalLineField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    accountId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.accountId",
      schema: z.string(),
    }),
    code: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.code",
      schema: z.string(),
    }),
    name: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.name",
      schema: z.string(),
    }),
    type: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.type",
      schema: z.string(),
    }),
    subtype: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.subtype",
      schema: z.string(),
    }),
    group: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.group",
      schema: z.enum([
        "revenue",
        "cogs",
        "operatingExpenses",
        "financialExpense",
        "taxExpense",
        "currentAssets",
        "nonCurrentAssets",
        "shortTermLiabilities",
        "longTermLiabilities",
        "equity",
      ]),
    }),
    amount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.amount",
      schema: z.number(),
    }),
    percentOfBase: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.percentOfBase",
      schema: z.number().nullable(),
    }),
    priorAmount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.priorAmount",
      schema: z.number(),
    }),
    priorPercentOfBase: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.priorPercentOfBase",
      schema: z.number().nullable(),
    }),
    deltaAmount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.deltaAmount",
      schema: z.number(),
    }),
    deltaPercentPoints: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.deltaPercentPoints",
      schema: z.number().nullable(),
    }),
  },
});

const riskScoreComponentField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    key: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.code",
      schema: z.string(),
    }),
    weight: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.amount",
      schema: z.number(),
    }),
    value: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.current",
      schema: z.number().nullable(),
    }),
    contribution: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.score",
      schema: z.number().nullable(),
    }),
  },
});

const riskScoreZoneSchema = z.enum(["safe", "grey", "distress", "unavailable"]);
const riskMissingInputSchema = z.enum([
  "totalAssets",
  "totalLiabilities",
  "shortTermLiabilities",
  "interestExpense",
]);

const riskScoreModelField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    score: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.score",
      schema: z.number().nullable(),
    }),
    priorScore: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.prior",
      schema: z.number().nullable(),
    }),
    delta: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.delta",
      schema: z.number().nullable(),
    }),
    zone: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.zone",
      schema: riskScoreZoneSchema,
    }),
    priorZone: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.zone",
      schema: riskScoreZoneSchema,
    }),
    missingInputs: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.missingInputs",
      schema: z.array(riskMissingInputSchema),
    }),
    components: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: riskScoreComponentField,
    }),
  },
});

const zeroComparativeRatio = { current: null, prior: null, delta: null };
const zeroComparativeAmount = { current: 0, prior: 0, delta: 0 };
const zeroPeriodTotals = {
  revenue: 0,
  cogs: 0,
  grossProfit: 0,
  operatingExpenses: 0,
  depreciationAmortization: 0,
  ebit: 0,
  ebitda: 0,
  interestExpense: 0,
  pbt: 0,
  taxExpense: 0,
  netProfit: 0,
  cash: 0,
  accountsReceivable: 0,
  inventory: 0,
  prepaid: 0,
  currentAssets: 0,
  nonCurrentAssets: 0,
  totalAssets: 0,
  accountsPayable: 0,
  accruedLiabilities: 0,
  shortTermDebt: 0,
  shortTermLiabilities: 0,
  longTermDebt: 0,
  totalLiabilities: 0,
  retainedEarnings: 0,
  unclosedEarnings: 0,
  totalEquity: 0,
  periodDays: 365,
};
const unavailableRiskScore = {
  score: null,
  priorScore: null,
  delta: null,
  zone: "unavailable" as const,
  priorZone: "unavailable" as const,
  missingInputs: ["totalAssets" as const],
  components: [],
};

const { view, ...dashboard } = dashboardFields(scopedTranslation, {
  period: "from.label",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "reports", "financial-analysis"],
  aliases: [FINANCIAL_ANALYSIS_ALIAS],
  ui: { kind: "report", scope: "company", job: "close-month" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  defaultWebPinned: [UserRole.ADMIN, UserRole.PARTNER_ADMIN] as const,

  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "bar-chart-3",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.reports", "tags.financialAnalysis"],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: FinancialAnalysisWidget,
    children: {
      ...dashboard,
      recordsPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "title",
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),
      view: { ...view, schema: view.schema.optional() },
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "companyId.label",
        description: "companyId.description",
        placeholder: "companyId.placeholder",
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.string().uuid().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "currency.label",
        placeholder: "currency.placeholder",
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "from.label",
        description: "from.description",
        placeholder: "from.placeholder",
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "to.label",
        description: "to.description",
        placeholder: "to.placeholder",
        schema: accountingDateSchema.optional(),
      }),
      compareFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "compareFrom.label",
        description: "compareFrom.description",
        placeholder: "compareFrom.placeholder",
        schema: accountingDateSchema.optional(),
      }),
      compareTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "compareTo.label",
        description: "compareTo.description",
        placeholder: "compareTo.placeholder",
        schema: accountingDateSchema.optional(),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.company",
        schema: z.string(),
      }),
      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.company",
        schema: z.string(),
      }),
      reportCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency",
        schema: z.string(),
      }),
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.from",
        schema: dateSchema,
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.to",
        schema: dateSchema,
      }),
      compareFromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.compareFrom",
        schema: dateSchema,
      }),
      compareToResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.compareTo",
        schema: dateSchema,
      }),
      periodDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.periodDays",
        schema: z.number().int(),
      }),
      comparePeriodDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.comparePeriodDays",
        schema: z.number().int(),
      }),

      baseTotals: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          current: periodTotalsField,
          prior: periodTotalsField,
        },
      }),

      liquidity: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          cashRatio: comparativeRatioField,
          quickRatio: comparativeRatioField,
          currentRatio: comparativeRatioField,
          netWorkingCapital: comparativeAmountField,
          operatingWorkingCapital: comparativeAmountField,
          quickRatioAlert: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "response.quickRatioAlert",
            schema: z.boolean(),
          }),
        },
      }),

      profitability: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          grossMargin: comparativeRatioField,
          operatingMargin: comparativeRatioField,
          ebit: comparativeAmountField,
          ebitda: comparativeAmountField,
          ebitdaMargin: comparativeRatioField,
          netMargin: comparativeRatioField,
          roa: comparativeRatioField,
          roe: comparativeRatioField,
          roce: comparativeRatioField,
        },
      }),

      debt: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          debtRatio: comparativeRatioField,
          equityRatio: comparativeRatioField,
          debtToEquity: comparativeRatioField,
          netDebt: comparativeAmountField,
          debtToEbitda: comparativeRatioField,
          interestCoverage: comparativeRatioField,
        },
      }),

      efficiency: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          assetTurnover: comparativeRatioField,
          inventoryTurnover: comparativeRatioField,
          receivablesTurnover: comparativeRatioField,
          payablesTurnover: comparativeRatioField,
          dso: comparativeRatioField,
          dio: comparativeRatioField,
          dpo: comparativeRatioField,
          cashConversionCycle: comparativeRatioField,
        },
      }),

      dupont: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          netProfitMargin: comparativeRatioField,
          assetTurnover: comparativeRatioField,
          equityMultiplier: comparativeRatioField,
          reconstructedRoe: comparativeRatioField,
          primaryDriver: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.primaryDriver",
            schema: z.enum(["margin", "efficiency", "leverage", "none"]),
          }),
          marginImpact: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.marginImpact",
            schema: z.number().nullable(),
          }),
          efficiencyImpact: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.efficiencyImpact",
            schema: z.number().nullable(),
          }),
          leverageImpact: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.leverageImpact",
            schema: z.number().nullable(),
          }),
        },
      }),

      vertical: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          incomeStatement: objectField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            layoutType: LayoutType.GRID,
            usage: { response: true },
            children: {
              baseRevenue: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "response.baseRevenue",
                schema: z.number(),
              }),
              priorBaseRevenue: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "response.baseRevenue",
                schema: z.number(),
              }),
              lines: responseArrayField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                child: verticalLineField,
              }),
            },
          }),
          balanceSheet: objectField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            layoutType: LayoutType.GRID,
            usage: { response: true },
            children: {
              baseTotalAssets: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "response.baseTotalAssets",
                schema: z.number(),
              }),
              priorBaseTotalAssets: responseField(scopedTranslation, {
                type: WidgetType.TEXT,
                label: "response.baseTotalAssets",
                schema: z.number(),
              }),
              assetLines: responseArrayField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                child: verticalLineField,
              }),
              liabilityAndEquityLines: responseArrayField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                child: verticalLineField,
              }),
              unclosedEarnings: objectField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                layoutType: LayoutType.GRID,
                usage: { response: true },
                children: {
                  amount: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.unclosedEarnings",
                    schema: z.number(),
                  }),
                  percentOfBase: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.percentOfBase",
                    schema: z.number().nullable(),
                  }),
                  priorAmount: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.priorAmount",
                    schema: z.number(),
                  }),
                  priorPercentOfBase: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "response.priorPercentOfBase",
                    schema: z.number().nullable(),
                  }),
                },
              }),
            },
          }),
        },
      }),

      riskScores: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          isDraftModel: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "response.isDraftModel",
            schema: z.boolean(),
          }),
          disclaimer: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.disclaimer",
            schema: z.string(),
          }),
          altmanZPrime: riskScoreModelField,
          in05: riskScoreModelField,
          taffler: riskScoreModelField,
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },

  options: { formOptions: { autoSubmit: true, debounceMs: 300 } },

  successTypes: {
    title: "success.title",
    description: "success.description",
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        from: "2026-01-01",
        to: "2026-12-31",
        compareFrom: "2025-01-01",
        compareTo: "2025-12-31",
      },
    },
    responses: {
      default: {
        reportCompanyId: "00000000-0000-4000-8000-000000000001",
        reportCompanyName: "Example company",
        reportCurrency: "EUR",
        fromResponse: "2026-01-01",
        toResponse: "2026-12-31",
        compareFromResponse: "2025-01-01",
        compareToResponse: "2025-12-31",
        periodDays: 365,
        comparePeriodDays: 365,
        baseTotals: {
          current: zeroPeriodTotals,
          prior: zeroPeriodTotals,
        },
        liquidity: {
          cashRatio: zeroComparativeRatio,
          quickRatio: zeroComparativeRatio,
          currentRatio: zeroComparativeRatio,
          netWorkingCapital: zeroComparativeAmount,
          operatingWorkingCapital: zeroComparativeAmount,
          quickRatioAlert: false,
        },
        profitability: {
          grossMargin: zeroComparativeRatio,
          operatingMargin: zeroComparativeRatio,
          ebit: zeroComparativeAmount,
          ebitda: zeroComparativeAmount,
          ebitdaMargin: zeroComparativeRatio,
          netMargin: zeroComparativeRatio,
          roa: zeroComparativeRatio,
          roe: zeroComparativeRatio,
          roce: zeroComparativeRatio,
        },
        debt: {
          debtRatio: zeroComparativeRatio,
          equityRatio: zeroComparativeRatio,
          debtToEquity: zeroComparativeRatio,
          netDebt: zeroComparativeAmount,
          debtToEbitda: zeroComparativeRatio,
          interestCoverage: zeroComparativeRatio,
        },
        efficiency: {
          assetTurnover: zeroComparativeRatio,
          inventoryTurnover: zeroComparativeRatio,
          receivablesTurnover: zeroComparativeRatio,
          payablesTurnover: zeroComparativeRatio,
          dso: zeroComparativeRatio,
          dio: zeroComparativeRatio,
          dpo: zeroComparativeRatio,
          cashConversionCycle: zeroComparativeRatio,
        },
        dupont: {
          netProfitMargin: zeroComparativeRatio,
          assetTurnover: zeroComparativeRatio,
          equityMultiplier: zeroComparativeRatio,
          reconstructedRoe: zeroComparativeRatio,
          primaryDriver: "none",
          marginImpact: null,
          efficiencyImpact: null,
          leverageImpact: null,
        },
        vertical: {
          incomeStatement: {
            baseRevenue: 0,
            priorBaseRevenue: 0,
            lines: [],
          },
          balanceSheet: {
            baseTotalAssets: 0,
            priorBaseTotalAssets: 0,
            assetLines: [],
            liabilityAndEquityLines: [],
            unclosedEarnings: {
              amount: 0,
              percentOfBase: null,
              priorAmount: 0,
              priorPercentOfBase: null,
            },
          },
        },
        riskScores: {
          isDraftModel: true,
          disclaimer:
            "Draft model score — verify coefficients and applicability with an analyst before relying on results.",
          altmanZPrime: unavailableRiskScore,
          in05: unavailableRiskScore,
          taffler: unavailableRiskScore,
        },
      },
    },
  },
});

export type FinancialAnalysisRequestInput = typeof GET.types.RequestInput;
export type FinancialAnalysisRequestOutput = typeof GET.types.RequestOutput;
export type FinancialAnalysisResponseInput = typeof GET.types.ResponseInput;
export type FinancialAnalysisResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
