/**
 * Chart of Accounts — Cash Flow Statement (Indirect Method) Endpoint Definition
 * GET — indirect-method cash flow statement reconciling opening & closing cash from posted GL movements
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
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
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
import { CASH_FLOW_ALIAS } from "./layout";

const CashFlowWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CashFlowWidget })),
);

const cashFlowLineField = objectField(scopedTranslation, {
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
    subtype: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.subtype",
      schema: z.string(),
    }),
    amount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.amount",
      schema: z.number(),
    }),
    openingBalance: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.openingBalance",
      schema: z.number(),
    }),
    closingBalance: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.closingBalance",
      schema: z.number(),
    }),
  },
});

const dashboard = dashboardFields(scopedTranslation, {
  period: "from.label",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "reports", "cash-flow"],
  aliases: [CASH_FLOW_ALIAS],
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
  icon: "wallet",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.reports", "tags.cashFlow"],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: CashFlowWidget,
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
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

      openingCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openingCash",
        schema: z.number(),
      }),
      closingCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.closingCash",
        schema: z.number(),
      }),
      netChangeInCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.netChangeInCash",
        schema: z.number(),
      }),

      netIncome: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.netIncome",
        schema: z.number(),
      }),
      totalRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.totalRevenue",
        schema: z.number(),
      }),
      totalExpenses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.totalExpenses",
        schema: z.number(),
      }),

      operatingNonCash: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      totalNonCashAdjustments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.totalNonCashAdjustments",
        schema: z.number(),
      }),
      operatingWorkingCapital: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      totalWorkingCapitalChanges: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.totalWorkingCapitalChanges",
        schema: z.number(),
      }),
      operatingCashFlow: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.operatingCashFlow",
        schema: z.number(),
      }),

      investing: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      investingCashFlow: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.investingCashFlow",
        schema: z.number(),
      }),

      financing: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      financingCashFlow: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.financingCashFlow",
        schema: z.number(),
      }),

      unclassified: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      unclassifiedCashFlow: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.unclassifiedCashFlow",
        schema: z.number(),
      }),

      cashSummary: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: cashFlowLineField,
      }),
      computedClosingCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.computedClosingCash",
        schema: z.number(),
      }),
      difference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.difference",
        schema: z.number(),
      }),
      reconciles: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.reconciles",
        schema: z.boolean(),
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
      },
    },
    responses: {
      default: {
        reportCompanyId: "00000000-0000-4000-8000-000000000001",
        reportCompanyName: "Example company",
        reportCurrency: "EUR",
        fromResponse: "2026-01-01",
        toResponse: "2026-12-31",
        openingCash: 0,
        closingCash: 0,
        netChangeInCash: 0,
        netIncome: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        operatingNonCash: [],
        totalNonCashAdjustments: 0,
        operatingWorkingCapital: [],
        totalWorkingCapitalChanges: 0,
        operatingCashFlow: 0,
        investing: [],
        investingCashFlow: 0,
        financing: [],
        financingCashFlow: 0,
        unclassified: [],
        unclassifiedCashFlow: 0,
        cashSummary: [],
        computedClosingCash: 0,
        difference: 0,
        reconciles: true,
      },
    },
  },
});

export type CashFlowRequestInput = typeof GET.types.RequestInput;
export type CashFlowRequestOutput = typeof GET.types.RequestOutput;
export type CashFlowResponseInput = typeof GET.types.ResponseInput;
export type CashFlowResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
