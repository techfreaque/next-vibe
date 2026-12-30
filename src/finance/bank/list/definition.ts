import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { scopedTranslation } from "../i18n";
import { bankErrorTypes } from "../shared/endpoint-errors";
import {
  bankAccountStatusSchema,
  bankLineSchema,
  statementComparisonSchema,
  statementPeriodSchema,
} from "../shared/schemas";
import { BANK_LIST_ALIAS } from "./layout";

const BankListWidgetLazy = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.BankListWidget })),
);

export const bankListScopeFields = {
  companyId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.company",
    includeInCacheKey: true,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/companies/list/definition")).default.GET,
    labelField: "name",
  }),
  accountId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.account",
    includeInCacheKey: true,
    schema: z.uuid().optional(),
    listEndpoint: async () =>
      (await import("@/chart-of-accounts/account/list/definition")).default.GET,
    labelField: "name",
  }),
  bookedFrom: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.bookedDate",
    includeInCacheKey: true,
    hidden: true,
    schema: z.iso.date().optional(),
  }),
  bookedThrough: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.bookedDate",
    includeInCacheKey: true,
    hidden: true,
    schema: z.iso.date().optional(),
  }),
  statementId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "balances.period",
    includeInCacheKey: true,
    schema: z.union([z.uuid(), z.literal("all")]).optional(),
  }),
  status: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.status",
    includeInCacheKey: true,
    options: [
      { value: "open", label: "ui.unmatched" as const },
      { value: "matched", label: "ui.matched" as const },
      { value: "all", label: "ui.allLines" as const },
    ],
    schema: z.enum(["open", "matched", "all"]).optional(),
  }),
  search: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "ui.search",
    placeholder: "ui.searchPlaceholder",
    includeInCacheKey: true,
    schema: z.string().trim().max(120).optional(),
  }),
};

const { GET } = createEndpoint({
  scopedTranslation,
  path: ["finance", "bank", "list"],
  aliases: [BANK_LIST_ALIAS],
  method: Methods.GET,
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  category: "finance",
  subCategory: "Bank reconciliation",
  icon: "list",
  tags: ["tags.bank", "tags.reconciliation"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER],
  fields: customWidgetObject({
    render: BankListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...bankListScopeFields,
      ...dashboardFields(scopedTranslation, { period: "balances.period" }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.page",
        schema: z.coerce.number().int().min(1).default(1),
      }),
      appliedSearch: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.search",
        hidden: true,
        schema: z.string().optional(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.line",
        schema: z.array(bankLineSchema),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total",
        schema: z.number().int(),
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.page",
        schema: z.number().int(),
      }),
      bookingRange: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bookedDate",
        schema: z
          .object({
            from: z.iso.date().optional(),
            through: z.iso.date().optional(),
          })
          .optional(),
      }),
      pageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.page",
        schema: z.number().int(),
      }),
      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.company",
        schema: z.uuid().nullable(),
      }),
      selectedAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account",
        schema: z.uuid().nullable(),
      }),
      selectedCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency",
        hidden: true,
        schema: z.string().optional(),
      }),
      settings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "adjustment.settings",
        hidden: true,
        schema: z
          .object({
            bookedCurrency: z.string(),
            foreignCurrency: z.string().nullable(),
            maxFxDifference: z.string().nullable(),
            maxFxBps: z.number().nullable(),
            maxDateDistanceDays: z.number(),
            gainAccountId: z.uuid().nullable(),
            lossAccountId: z.uuid().nullable(),
            feeAccountId: z.uuid().nullable(),
          })
          .optional(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.confirm",
        schema: z.boolean().optional(),
      }),
      selectedCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.company",
        schema: z.string().nullable(),
      }),
      selectedAccountName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account",
        schema: z.string().nullable(),
      }),
      reconciliationStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "reconciliation.statusTitle",
        schema: bankAccountStatusSchema.optional(),
      }),
      accountStatuses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "reconciliation.accountsTitle",
        schema: z.array(bankAccountStatusSchema).optional(),
      }),
      statementPeriods: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.period",
        schema: z.array(statementPeriodSchema).optional(),
      }),
      statementComparison: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.title",
        schema: statementComparisonSchema.optional(),
      }),
      statementCounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "reconciliation.matchedLines",
        schema: z
          .object({ total: z.number().int(), matched: z.number().int() })
          .optional(),
      }),
    },
  }),
  errorTypes: bankErrorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        accountId: "00000000-0000-4000-8000-000000000002",
        page: 1,
      },
    },
    responses: {
      default: {
        view: {
          dashboard: BANK_LIST_ALIAS,
          title: "Bank statement lines",
          companyId: "00000000-0000-4000-8000-000000000001",
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        lines: [
          {
            id: "00000000-0000-4000-8000-000000000003",
            transactionId: "bank-14",
            bookedDate: "2026-11-25",
            amount: "125.3400",
            currency: "EUR",
          },
        ],
        total: 1,
        currentPage: 1,
        pageCount: 1,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedAccountId: "00000000-0000-4000-8000-000000000002",
        selectedCompanyName: "Tatra Ledger Studio",
        selectedAccountName: "Operating account",
      },
    },
  },
  successTypes: { title: "list.success", description: "list.description" },
});

export type BankListRequest = typeof GET.types.RequestOutput;
export type BankListResponse = typeof GET.types.ResponseOutput;

export default { GET };
