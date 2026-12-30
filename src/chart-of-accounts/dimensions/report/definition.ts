import { dateSchema } from "next-vibe/core/definition/common.schema";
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

import { accountingDateSchema } from "../../shared/calendar-date";
import { DIMENSION_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";
import { DIMENSIONS_REPORT_ALIAS } from "./layout";

const DimensionReportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DimensionReportWidget })),
);

const dimensionTypeOptions = [
  { value: "COST_CENTRE", label: "dimensionType.COST_CENTRE" as const },
  { value: "PROJECT", label: "dimensionType.PROJECT" as const },
  { value: "DEPARTMENT", label: "dimensionType.DEPARTMENT" as const },
] as const;

const accountLineSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  type: z.enum(["REVENUE", "EXPENSE"]),
  amount: z.number(),
});

const dimensionBucketSchema = z.object({
  dimensionId: z.uuid(),
  dimensionType: z.enum(DIMENSION_TYPES),
  code: z.string(),
  name: z.string(),
  isActive: z.boolean(),
  revenue: z.number(),
  expenses: z.number(),
  netResult: z.number(),
  shareOfRevenuePercent: z.number().nullable(),
  shareOfExpensesPercent: z.number().nullable(),
  accounts: z.array(accountLineSchema),
});

const unallocatedBucketSchema = z.object({
  revenue: z.number(),
  expenses: z.number(),
  netResult: z.number(),
  shareOfRevenuePercent: z.number().nullable(),
  shareOfExpensesPercent: z.number().nullable(),
  accounts: z.array(accountLineSchema),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";

const { view, ...dashboard } = dashboardFields(scopedTranslation, {
  period: "fields.from",
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "dimensions", "report"],
  aliases: [DIMENSIONS_REPORT_ALIAS],
  ui: { kind: "report", scope: "company", job: "close-month" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "report.title" as const,
  titleShort: "report.titleShort" as const,
  description: "report.description" as const,
  icon: "pie-chart" as const,
  category: "accounting",
  subCategory: "Ledger",
  tags: [
    "tags.accounting" as const,
    "tags.dimensions" as const,
    "tags.reports" as const,
  ],
  options: { formOptions: { autoSubmit: true, debounceMs: 300 } },
  fields: customWidgetObject({
    render: DimensionReportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      recordsPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "report.title",
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().int().positive().optional(),
      }),
      view: { ...view, schema: view.schema.optional() },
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
      dimensionType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        includeInCacheKey: true,
        label: "fields.dimensionType" as const,
        options: [...dimensionTypeOptions],
        schema: z.enum(DIMENSION_TYPES).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        placeholder: "placeholders.currency" as const,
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
        label: "fields.from" as const,
        placeholder: "placeholders.from" as const,
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to" as const,
        placeholder: "placeholders.to" as const,
        schema: accountingDateSchema.optional(),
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
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.from" as const,
        schema: dateSchema,
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.to" as const,
        schema: dateSchema,
      }),
      dimensionTypeFilter: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensionType" as const,
        schema: z.enum(DIMENSION_TYPES).nullable(),
      }),
      dimensions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dimensions" as const,
        schema: z.array(dimensionBucketSchema),
      }),
      unallocated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unallocated" as const,
        schema: unallocatedBucketSchema,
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
      netProfit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netProfit" as const,
        schema: z.number(),
      }),
      reconciles: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.reconciles" as const,
        schema: z.boolean(),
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
    title: "report.success" as const,
    description: "report.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        from: "2026-01-01",
        to: "2026-12-31",
      },
    },
    responses: {
      default: {
        reportCompanyId: EXAMPLE_COMPANY_ID,
        reportCompanyName: "Example company",
        reportCurrency: "EUR",
        fromResponse: "2026-01-01",
        toResponse: "2026-12-31",
        dimensionTypeFilter: null,
        dimensions: [],
        unallocated: {
          revenue: 0,
          expenses: 0,
          netResult: 0,
          shareOfRevenuePercent: null,
          shareOfExpensesPercent: null,
          accounts: [],
        },
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        reconciles: true,
      },
    },
  },
});

export type DimensionReportRequest = typeof GET.types.RequestOutput;
export type DimensionReportResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
