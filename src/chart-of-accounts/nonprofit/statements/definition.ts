/**
 * Non-profit statements (draft for accountant review): income and expenses
 * by activity sphere of the company's country profile, and assets and
 * liabilities at the period end, with the checks to clear before filing.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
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
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_DIMENSION_ID,
  nonprofitErrorTypes,
} from "../definition-shared";
import { NonprofitControlDB, NonprofitSphereDB } from "../enum";
import { scopedTranslation } from "../i18n";

const NonprofitStatementsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NonprofitStatementsWidget })),
);

const sphereTotalSchema = z.object({
  sphere: z.enum(NonprofitSphereDB),
  revenue: z.number(),
  expenses: z.number(),
  result: z.number(),
  taxable: z.boolean(),
});

const incomeLineSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  isRevenue: z.boolean(),
  amounts: z.array(z.number()),
  total: z.number(),
});

const balanceLineSchema = z.object({
  accountId: z.uuid(),
  code: z.string(),
  name: z.string(),
  amount: z.number(),
});

const sphereDimensionSchema = z.object({
  sphere: z.enum(NonprofitSphereDB),
  dimensionId: z.uuid().nullable(),
  dimensionName: z.string().nullable(),
  isDefault: z.boolean(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "nonprofit", "statements"],
  aliases: ["nonprofit-statements", "coa-nonprofit-statements"],
  allowedRoles: accountingAllowedRoles,
  title: "statements.title" as const,
  titleShort: "statements.titleShort" as const,
  description: "statements.description" as const,
  category: "accounting",
  subCategory: "Ledger" as const,
  icon: "heart" as const,
  tags: [
    "tags.accounting" as const,
    "tags.nonprofit" as const,
    "tags.statements" as const,
  ],
  ui: { kind: "report", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: NonprofitStatementsWidgetLazy,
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
        description: "fields.fromHelp" as const,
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
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country" as const,
        schema: z.string(),
      }),
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.from" as const,
        schema: z.string(),
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.to" as const,
        schema: z.string(),
      }),
      draft: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.draft" as const,
        schema: z.boolean(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.array(z.string()),
      }),
      isNonprofit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isNonprofit" as const,
        schema: z.boolean(),
      }),
      sphereDimensions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sphereDimensions" as const,
        schema: z.array(sphereDimensionSchema),
      }),
      spheres: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.spheres" as const,
        schema: z.array(sphereTotalSchema),
      }),
      incomeAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.incomeAccounts" as const,
        schema: z.array(incomeLineSchema),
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
      assets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.assets" as const,
        schema: z.array(balanceLineSchema),
      }),
      liabilities: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.liabilities" as const,
        schema: z.array(balanceLineSchema),
      }),
      totalAssets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalAssets" as const,
        schema: z.number(),
      }),
      totalLiabilities: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalLiabilities" as const,
        schema: z.number(),
      }),
      netAssets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netAssets" as const,
        schema: z.number(),
      }),
      isBalanced: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isBalanced" as const,
        schema: z.boolean(),
      }),
      controls: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.controls" as const,
        schema: z.array(
          z.object({
            control: z.enum(NonprofitControlDB),
            sphere: z.enum(NonprofitSphereDB).nullable(),
            amount: z.number().nullable(),
          }),
        ),
      }),
    },
  }),
  errorTypes: nonprofitErrorTypes,
  successTypes: {
    title: "statements.success" as const,
    description: "statements.description" as const,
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
        reportCompanyName: "Example o.z.",
        reportCurrency: "EUR",
        country: "SK",
        fromResponse: "2026-01-01",
        toResponse: "2026-12-31",
        draft: true,
        legalBasis: ["SK Act 431/2002 Coll. on accounting"],
        isNonprofit: true,
        sphereDimensions: [
          {
            sphere: "enums.sphere.main",
            dimensionId: null,
            dimensionName: null,
            isDefault: true,
          },
          {
            sphere: "enums.sphere.business",
            dimensionId: EXAMPLE_DIMENSION_ID,
            dimensionName: "Shop",
            isDefault: false,
          },
        ],
        spheres: [
          {
            sphere: "enums.sphere.main",
            revenue: 18_000,
            expenses: 17_000,
            result: 1000,
            taxable: false,
          },
          {
            sphere: "enums.sphere.business",
            revenue: 4000,
            expenses: 2500,
            result: 1500,
            taxable: true,
          },
        ],
        incomeAccounts: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            code: "662",
            name: "Donations",
            isRevenue: true,
            amounts: [18_000, 0],
            total: 18_000,
          },
        ],
        totalRevenue: 22_000,
        totalExpenses: 19_500,
        totalResult: 2500,
        assets: [
          {
            accountId: EXAMPLE_ACCOUNT_ID,
            code: "221",
            name: "Bank",
            amount: 9000,
          },
        ],
        liabilities: [],
        totalAssets: 9000,
        totalLiabilities: 0,
        netAssets: 9000,
        isBalanced: true,
        controls: [
          {
            control: "enums.control.taxableProfit",
            sphere: "enums.sphere.business",
            amount: 1500,
          },
        ],
      },
    },
  },
});

export type NonprofitStatementsRequest = typeof POST.types.RequestOutput;
export type NonprofitStatementsResponse = typeof POST.types.ResponseOutput;

export default { POST };
