import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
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

import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";

import { CURRENCY_CODE_REGEX } from "../enum";
import { provisionErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";

const BadDebtWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BadDebtWidget })),
);

const BadDebtControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.BadDebtControls })),
);

const tierSchema = z.object({
  minDaysOverdue: z.number().int().nonnegative(),
  maxDaysOverdue: z.number().int().nonnegative().nullable(),
  ratePercent: z.number().min(0).max(100),
  invoiceCount: z.number().int().nonnegative(),
  overdueAmountCents: z.number().int().nonnegative(),
  suggestedAllowanceCents: z.number().int().nonnegative(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_INVOICE_ID = "00000000-0000-4000-8000-000000000080";

export const BAD_DEBT_ALIAS = "coa-provisions-bad-debt" as const;

const fields = customWidgetObject({
  render: BadDebtWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "fields.agingTier"),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    asOfDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "fields.asOfDate" as const,
      includeInCacheKey: true,
      schema: z.iso.date().optional(),
    }),
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.currency" as const,
      includeInCacheKey: true,
      schema: z
        .union([
          z
            .string()
            .trim()
            .transform((v) => v.toUpperCase())
            .pipe(z.string().regex(CURRENCY_CODE_REGEX)),
          z.literal(""),
        ])
        .optional()
        .transform((v) => (v === "" ? undefined : v)),
    }),
    tier91To180RatePercent: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "percent-points",
      label: "fields.tier91To180RatePercent" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().min(0).max(100).optional(),
    }),
    tier181To365RatePercent: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "percent-points",
      label: "fields.tier181To365RatePercent" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().min(0).max(100).optional(),
    }),
    tierOver365RatePercent: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "percent-points",
      label: "fields.tierOver365RatePercent" as const,
      includeInCacheKey: true,
      schema: z.coerce.number().min(0).max(100).optional(),
    }),
    scopeCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    date: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.asOfDate" as const,
      schema: z.string(),
    }),
    scopeCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency" as const,
      schema: z.string(),
    }),
    otherCurrencyCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "badDebt.otherCurrencies" as const,
      schema: z.number().int().nonnegative(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.invoiceCount" as const,
      schema: z.number().int().nonnegative(),
    }),
    suggestedAllowanceCents: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.suggestedAllowance" as const,
      schema: z.number().int().nonnegative(),
    }),
    tiers: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.agingTier" as const,
      schema: z.array(tierSchema),
    }),
    invoices: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceNumber" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceNumber" as const,
            schema: z.string(),
          }),
          customer: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.counterpartyName" as const,
            schema: z.string().nullable(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.dueDate" as const,
            schema: z.string(),
          }),
          daysOverdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.daysOverdue" as const,
            schema: z.number().int(),
          }),
          ratePercent: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.ratePercent" as const,
            schema: z.number(),
          }),
          rowCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          openAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.overdueAmount" as const,
            schema: z.string(),
          }),
          suggestedAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.suggestedAllowance" as const,
            schema: z.string(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "provisions", "bad-debt"],
  aliases: [BAD_DEBT_ALIAS],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "badDebt.title" as const,
  titleShort: "badDebt.titleShort" as const,
  description: "badDebt.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "shield" as const,
  tags: ["tags.provisions" as const, "tags.accounting" as const],
  ui: {
    kind: "collection",
    recordOf: "invoice",
    scope: "company",
    view: {
      rows: "invoices",
      identity: "invoiceId",
      title: "invoiceNumber",
      presentation: {
        reference: "customer",
        priority: ["suggestedAmount", "daysOverdue", "ratePercent"],
      },
      columns: [
        "invoiceNumber",
        "customer",
        "dueDate",
        "daysOverdue",
        "ratePercent",
        "openAmount",
        "suggestedAmount",
      ],
      sums: [
        { field: "openAmount", currency: "rowCurrency" },
        { field: "suggestedAmount", currency: "rowCurrency" },
      ],
      filters: [
        "asOfDate",
        "currency",
        "tier91To180RatePercent",
        "tier181To365RatePercent",
        "tierOver365RatePercent",
      ],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      empty: { title: "badDebt.empty", hint: "badDebt.emptyHint" },
      controls: BadDebtControls,
      open: resourceViewRef(fields, "invoices", invoiceDetail.GET, {
        urlPathParams: { invoiceId: "invoiceId" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: provisionErrorTypes,
  successTypes: {
    title: "badDebt.title" as const,
    description: "badDebt.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        date: "2026-12-31",
        scopeCurrency: "EUR",
        otherCurrencyCount: 0,
        total: 1,
        suggestedAllowanceCents: 50000,
        tiers: [
          {
            minDaysOverdue: 181,
            maxDaysOverdue: 365,
            ratePercent: 50,
            invoiceCount: 1,
            overdueAmountCents: 100000,
            suggestedAllowanceCents: 50000,
          },
        ],
        invoices: [
          {
            invoiceId: EXAMPLE_INVOICE_ID,
            invoiceNumber: "INV-2026-042",
            customer: "Example Industrial Ltd.",
            dueDate: "2026-05-31",
            daysOverdue: 214,
            ratePercent: 50,
            rowCurrency: "EUR",
            openAmount: "1000.00",
            suggestedAmount: "500.00",
          },
        ],
      },
    },
  },
});

export type BadDebtRequest = typeof GET.types.RequestOutput;
export type BadDebtResponse = typeof GET.types.ResponseOutput;

export default { GET };
