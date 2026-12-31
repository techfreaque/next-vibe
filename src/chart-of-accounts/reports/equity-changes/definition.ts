/**
 * Chart of Accounts — Statement of Changes in Equity Endpoint Definition
 * GET — column-by-column equity roll-forward reconciled to posted GL equity accounts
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
import { EQUITY_CHANGES_ALIAS } from "./layout";

const EquityChangesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EquityChangesWidget })),
);

const equityColumnSchema = z.enum([
  "shareCapital",
  "reserves",
  "retainedEarnings",
  "currentPeriodResult",
]);

const equityMatrixRowKeySchema = z.enum([
  "openingBalance",
  "netIncome",
  "capitalContributions",
  "dividendsDistributions",
  "priorPeriodAndReserves",
  "closingBalance",
]);

const equityMatrixRowField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    rowKey: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.rowKey",
      schema: equityMatrixRowKeySchema,
    }),
    shareCapital: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.shareCapital",
      schema: z.number(),
    }),
    reserves: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.reserves",
      schema: z.number(),
    }),
    retainedEarnings: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.retainedEarnings",
      schema: z.number(),
    }),
    currentPeriodResult: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currentPeriodResult",
      schema: z.number(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.total",
      schema: z.number(),
    }),
  },
});

const equityAccountLineField = objectField(scopedTranslation, {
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
    column: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.column",
      schema: equityColumnSchema,
    }),
    openingBalance: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.openingBalance",
      schema: z.number(),
    }),
    additions: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.additions",
      schema: z.number(),
    }),
    reductions: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.reductions",
      schema: z.number(),
    }),
    transfers: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.transfers",
      schema: z.number(),
    }),
    periodChange: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.periodChange",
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
  path: ["chart-of-accounts", "reports", "equity-changes"],
  aliases: [EQUITY_CHANGES_ALIAS],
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
  icon: "layers",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.reports", "tags.equityChanges"],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: EquityChangesWidget,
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

      openingEquity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.openingEquity",
        schema: z.number(),
      }),
      closingEquity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.closingEquity",
        schema: z.number(),
      }),
      computedClosingEquity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.computedClosingEquity",
        schema: z.number(),
      }),
      netChangeInEquity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.netChangeInEquity",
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
      capitalMovements: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.capitalMovements",
        schema: z.number(),
      }),
      capitalContributions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.capitalContributions",
        schema: z.number(),
      }),
      capitalReductions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.capitalReductions",
        schema: z.number(),
      }),
      dividendsDistributions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.dividendsDistributions",
        schema: z.number(),
      }),
      retainedEarningsMovements: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.retainedEarningsMovements",
        schema: z.number(),
      }),
      reserveMovements: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.reserveMovements",
        schema: z.number(),
      }),
      priorPeriodAndReserveAdjustments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.priorPeriodAndReserveAdjustments",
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

      matrix: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: equityMatrixRowField,
      }),
      accounts: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: equityAccountLineField,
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
        openingEquity: 0,
        closingEquity: 0,
        computedClosingEquity: 0,
        netChangeInEquity: 0,
        netIncome: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        capitalMovements: 0,
        capitalContributions: 0,
        capitalReductions: 0,
        dividendsDistributions: 0,
        retainedEarningsMovements: 0,
        reserveMovements: 0,
        priorPeriodAndReserveAdjustments: 0,
        difference: 0,
        reconciles: true,
        matrix: [],
        accounts: [],
      },
    },
  },
});

export type EquityChangesRequestInput = typeof GET.types.RequestInput;
export type EquityChangesRequestOutput = typeof GET.types.RequestOutput;
export type EquityChangesResponseInput = typeof GET.types.ResponseInput;
export type EquityChangesResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
