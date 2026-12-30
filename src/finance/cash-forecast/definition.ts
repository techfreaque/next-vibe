/**
 * 30 / 60 / 90-Day Cash Flow Forecast Endpoint Definition
 * GET /finance/cash-forecast (alias: cash-flow-forecast)
 */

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

import { scopedTranslation } from "./i18n";
import { CASH_FLOW_FORECAST_ALIAS } from "./layout";
import {
  CASH_FORECAST_BUCKETS,
  CASH_FORECAST_CONFIDENCES,
  CASH_FORECAST_DIRECTIONS,
  CASH_FORECAST_ITEM_KINDS,
} from "./model";

const CashForecastWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CashForecastWidget })),
);

export { CASH_FLOW_FORECAST_ALIAS } from "./layout";

const dashboard = dashboardFields(scopedTranslation, {
  period: "asOfDate.label",
});

const horizonSummaryField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    horizonDays: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.horizonDays",
      schema: z.union([z.literal(30), z.literal(60), z.literal(90)]),
    }),
    endDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.endDate",
      schema: z.iso.date(),
    }),
    openingCash: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.openingCash",
      schema: z.number(),
    }),
    expectedInflows: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.expectedInflows",
      schema: z.number(),
    }),
    expectedOutflows: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.expectedOutflows",
      schema: z.number(),
    }),
    netFlow: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.netFlow",
      schema: z.number(),
    }),
    projectedClosingCash: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.projectedClosingCash",
      schema: z.number(),
    }),
    minimumProjectedCash: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.minimumProjectedCash",
      schema: z.number(),
    }),
    lowCashWarning: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "response.lowCashWarning",
      schema: z.boolean(),
    }),
  },
});

const bucketSummaryField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    bucket: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.bucket",
      schema: z.enum(CASH_FORECAST_BUCKETS),
    }),
    inflows: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.inflows",
      schema: z.number(),
    }),
    outflows: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.outflows",
      schema: z.number(),
    }),
    netFlow: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.netFlow",
      schema: z.number(),
    }),
    itemCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.itemCount",
      schema: z.number().int().nonnegative(),
    }),
  },
});

const excludedCurrencyField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    currency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currency",
      schema: z.string(),
    }),
    openInvoicesCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.openInvoicesCount",
      schema: z.number().int().nonnegative(),
    }),
    openBillsCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.openBillsCount",
      schema: z.number().int().nonnegative(),
    }),
    recurringSchedulesCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.recurringSchedulesCount",
      schema: z.number().int().nonnegative(),
    }),
    glLinesCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.glLinesCount",
      schema: z.number().int().nonnegative(),
    }),
  },
});

const forecastItemField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id",
      schema: z.string(),
    }),
    kind: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.kind",
      schema: z.enum(CASH_FORECAST_ITEM_KINDS),
    }),
    direction: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.direction",
      schema: z.enum(CASH_FORECAST_DIRECTIONS),
    }),
    sourceId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.sourceId",
      schema: z.string(),
    }),
    reference: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.reference",
      schema: z.string(),
    }),
    counterparty: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.counterparty",
      schema: z.string(),
    }),
    dueDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.dueDate",
      schema: z.iso.date(),
    }),
    expectedDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.expectedDate",
      schema: z.iso.date(),
    }),
    appliedDelayDays: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.appliedDelayDays",
      schema: z.number().int().nonnegative(),
    }),
    amount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.amount",
      schema: z.number(),
    }),
    bucket: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.bucket",
      schema: z.enum(CASH_FORECAST_BUCKETS),
    }),
    confidence: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.confidence",
      schema: z.enum(CASH_FORECAST_CONFIDENCES),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "cash-forecast"],
  aliases: [CASH_FLOW_FORECAST_ALIAS],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "finance",
  subCategory: "Monitoring" as const,
  tags: ["tags.finance", "tags.cashForecast", "tags.planning"],
  icon: "trending-up",
  admin: { role: "destination" },
  ui: { kind: "report", scope: "company", job: "pay-bills" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  options: {
    formOptions: { autoSubmit: true, debounceMs: 250 },
  },
  fields: customWidgetObject({
    render: CashForecastWidget,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboard.view.schema.optional() },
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
        schema: z.uuid().optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "asOfDate.label",
        description: "asOfDate.description",
        placeholder: "asOfDate.placeholder",
        schema: z.iso.date().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "currency.label",
        description: "currency.description",
        placeholder: "currency.placeholder",
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),
      usePaymentDelayAdjustment: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "usePaymentDelayAdjustment.label",
        description: "usePaymentDelayAdjustment.description",
        schema: z
          .union([
            z.boolean(),
            z.enum(["true", "false"]).transform((value) => value === "true"),
          ])
          .optional(),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.company",
        schema: z.uuid(),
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
      asOfDateResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.asOfDate",
        schema: z.iso.date(),
      }),
      usePaymentDelayAdjustmentResponse: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "response.usePaymentDelayAdjustment",
        schema: z.boolean(),
      }),
      startingCash: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.startingCash",
        schema: z.number(),
      }),
      estimatedNetVatPayable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.estimatedNetVatPayable",
        schema: z.number(),
      }),
      nextVatDueDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.nextVatDueDate",
        schema: z.iso.date().nullable(),
      }),
      customerDelaysAppliedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.customerDelaysAppliedCount",
        schema: z.number().int().nonnegative(),
      }),
      horizon30: horizonSummaryField,
      horizon60: horizonSummaryField,
      horizon90: horizonSummaryField,
      buckets: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: bucketSummaryField,
      }),
      excludedOtherCurrencies: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: excludedCurrencyField,
      }),
      items: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: forecastItemField,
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
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        asOfDate: "2026-04-15",
        currency: "EUR",
        usePaymentDelayAdjustment: true,
      },
    },
    responses: {
      default: {
        reportCompanyId: "00000000-0000-4000-8000-000000000001",
        reportCompanyName: "Example company",
        reportCurrency: "EUR",
        asOfDateResponse: "2026-04-15",
        usePaymentDelayAdjustmentResponse: true,
        startingCash: 10_000,
        estimatedNetVatPayable: 0,
        nextVatDueDate: "2026-04-27",
        customerDelaysAppliedCount: 0,
        horizon30: {
          horizonDays: 30,
          endDate: "2026-05-15",
          openingCash: 10_000,
          expectedInflows: 0,
          expectedOutflows: 0,
          netFlow: 0,
          projectedClosingCash: 10_000,
          minimumProjectedCash: 10_000,
          lowCashWarning: false,
        },
        horizon60: {
          horizonDays: 60,
          endDate: "2026-06-14",
          openingCash: 10_000,
          expectedInflows: 0,
          expectedOutflows: 0,
          netFlow: 0,
          projectedClosingCash: 10_000,
          minimumProjectedCash: 10_000,
          lowCashWarning: false,
        },
        horizon90: {
          horizonDays: 90,
          endDate: "2026-07-14",
          openingCash: 10_000,
          expectedInflows: 0,
          expectedOutflows: 0,
          netFlow: 0,
          projectedClosingCash: 10_000,
          minimumProjectedCash: 10_000,
          lowCashWarning: false,
        },
        buckets: [
          {
            bucket: "overdue",
            inflows: 0,
            outflows: 0,
            netFlow: 0,
            itemCount: 0,
          },
          {
            bucket: "days_0_30",
            inflows: 0,
            outflows: 0,
            netFlow: 0,
            itemCount: 0,
          },
          {
            bucket: "days_31_60",
            inflows: 0,
            outflows: 0,
            netFlow: 0,
            itemCount: 0,
          },
          {
            bucket: "days_61_90",
            inflows: 0,
            outflows: 0,
            netFlow: 0,
            itemCount: 0,
          },
          {
            bucket: "beyond_90",
            inflows: 0,
            outflows: 0,
            netFlow: 0,
            itemCount: 0,
          },
        ],
        excludedOtherCurrencies: [],
        items: [],
      },
    },
  },
});

export type CashForecastRequestInput = typeof GET.types.RequestInput;
export type CashForecastRequestOutput = typeof GET.types.RequestOutput;
export type CashForecastResponseInput = typeof GET.types.ResponseInput;
export type CashForecastResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
