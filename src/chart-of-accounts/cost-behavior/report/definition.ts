/**
 * Break-even and contribution margin report for one company and period.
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

import { accountingAllowedRoles } from "../../shared/allowed-roles";
import { accountingDateSchema } from "../../shared/calendar-date";
import {
  costBehaviorErrorTypes,
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_COMPANY_ID,
} from "../definition-shared";
import {
  BreakEvenRoleDB,
  BreakEvenStatusDB,
  BreakEvenStatusOptions,
  CostClassDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { BREAK_EVEN_DASHBOARD_ALIAS } from "./layout";

const BreakEvenReportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BreakEvenReportWidget })),
);

const accountLineSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  role: z.enum(BreakEvenRoleDB),
  roleSuggested: z.boolean(),
  costClass: z.enum(CostClassDB).nullable(),
  costClassSuggested: z.boolean(),
  amount: z.number(),
});

const perUnitSchema = z
  .object({
    unitsSold: z.number(),
    revenuePerUnit: z.number(),
    variableCostPerUnit: z.number(),
    contributionPerUnit: z.number(),
    breakEvenUnits: z.number().int().nullable(),
  })
  .nullable();

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "cost-behavior", "report"],
  aliases: [BREAK_EVEN_DASHBOARD_ALIAS, "break-even"],
  allowedRoles: accountingAllowedRoles,
  title: "report.title" as const,
  titleShort: "report.titleShort" as const,
  description: "report.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "trending-up" as const,
  tags: [
    "tags.accounting" as const,
    "tags.reports" as const,
    "tags.costs" as const,
  ],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: BreakEvenReportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.from" as const,
        schema: accountingDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.to" as const,
        schema: accountingDateSchema.optional(),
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
          (await import("../../dimensions/manage/definition")).default.GET,
        labelField: "name",
      }),
      unitsSold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.unitsSold" as const,
        description: "fields.unitsSoldHelp" as const,
        schema: z.coerce.number().positive().max(1_000_000_000).optional(),
      }),

      ...dashboardFields(scopedTranslation, { period: "fields.from" }),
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
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fromResponse" as const,
        schema: z.string(),
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.toResponse" as const,
        schema: z.string(),
      }),
      revenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revenue" as const,
        schema: z.number(),
      }),
      variableCosts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.variableCosts" as const,
        schema: z.number(),
      }),
      contributionMargin: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contributionMargin" as const,
        schema: z.number(),
      }),
      contributionMarginPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contributionMarginPercent" as const,
        schema: z.number().nullable(),
      }),
      fixedCosts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fixedCosts" as const,
        schema: z.number(),
      }),
      operatingResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.operatingResult" as const,
        schema: z.number(),
      }),
      breakEvenRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.breakEvenRevenue" as const,
        schema: z.number().nullable(),
      }),
      marginOfSafety: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.marginOfSafety" as const,
        schema: z.number().nullable(),
      }),
      marginOfSafetyPercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.marginOfSafetyPercent" as const,
        schema: z.number().nullable(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.status" as const,
        options: BreakEvenStatusOptions,
        schema: z.enum(BreakEvenStatusDB),
      }),
      directCosts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.directCosts" as const,
        schema: z.number(),
      }),
      indirectCosts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.indirectCosts" as const,
        schema: z.number(),
      }),
      excludedNet: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.excludedNet" as const,
        schema: z.number(),
      }),
      unclassifiedAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unclassifiedAccounts" as const,
        schema: z.number().int(),
      }),
      perUnit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.perUnit" as const,
        schema: perUnitSchema,
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.accounts" as const,
        schema: z.array(accountLineSchema),
      }),
    },
  }),
  errorTypes: costBehaviorErrorTypes,
  successTypes: {
    title: "report.success" as const,
    description: "report.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        from: "2026-01-01",
        to: "2026-06-30",
        unitsSold: 400,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: BREAK_EVEN_DASHBOARD_ALIAS,
          title: "Break-even",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          blocks: [],
          actions: [],
          links: [],
        },
        reportCompanyName: "Example s.r.o.",
        reportCurrency: "EUR",
        fromResponse: "2026-01-01",
        toResponse: "2026-06-30",
        revenue: 40_000,
        variableCosts: 16_000,
        contributionMargin: 24_000,
        contributionMarginPercent: 60,
        fixedCosts: 18_000,
        operatingResult: 6000,
        breakEvenRevenue: 30_000,
        marginOfSafety: 10_000,
        marginOfSafetyPercent: 25,
        status: "enums.status.reached",
        directCosts: 16_000,
        indirectCosts: 18_000,
        excludedNet: 0,
        unclassifiedAccounts: 0,
        perUnit: {
          unitsSold: 400,
          revenuePerUnit: 100,
          variableCostPerUnit: 40,
          contributionPerUnit: 60,
          breakEvenUnits: 300,
        },
        accounts: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            code: "604",
            name: "Sales of goods",
            role: "enums.role.revenue",
            roleSuggested: false,
            costClass: null,
            costClassSuggested: false,
            amount: 40_000,
          },
        ],
      },
    },
  },
});

export type BreakEvenReportRequest = typeof POST.types.RequestOutput;
export type BreakEvenDashboardResponse = typeof POST.types.ResponseOutput;
export type BreakEvenReportResponse = Omit<BreakEvenDashboardResponse, "view">;

export default { POST };
