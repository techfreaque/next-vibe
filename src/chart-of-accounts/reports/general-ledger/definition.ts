/**
 * Chart of Accounts — General Ledger Report
 * GET — every account with opening balance, each posting with its source
 * document and partner, running balance and closing balance for a period.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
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

import { reportDay, reportPeriodRange } from "@/finance/report-period";

import { AccountType, AccountTypeDB } from "../../enum";
import { accountingDateSchema } from "../../shared/calendar-date";
import { journalSourceLinkSchema } from "../source-link";
import { scopedTranslation } from "./i18n";

const GeneralLedgerWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.GeneralLedgerWidget })),
);

const accountTypeOptions = [
  { value: AccountType.ASSET, label: "accountTypes.ASSET" as const },
  { value: AccountType.LIABILITY, label: "accountTypes.LIABILITY" as const },
  { value: AccountType.EQUITY, label: "accountTypes.EQUITY" as const },
  { value: AccountType.REVENUE, label: "accountTypes.REVENUE" as const },
  { value: AccountType.EXPENSE, label: "accountTypes.EXPENSE" as const },
];

const amountField = { type: WidgetType.TEXT, schema: z.number() } as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "reports", "general-ledger"],
  aliases: ["coa-general-ledger", "general-ledger"],
  ui: { kind: "report", scope: "company", job: "close-month" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "book-open",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tag"],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: GeneralLedgerWidget,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        includeInCacheKey: true,
        label: "company.label",
        description: "company.description",
        placeholder: "company.placeholder",
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        schema: z.uuid().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "currency.label",
        description: "currency.description",
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^(?:[A-Z]{3})?$/)
          .optional(),
      }),
      dateFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "dateFrom.label",
        description: "dateFrom.description",
        columns: 6,
        schema: accountingDateSchema.prefault(() =>
          reportDay(reportPeriodRange("yearToDate").from),
        ),
      }),
      dateTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "dateTo.label",
        description: "dateTo.description",
        columns: 6,
        schema: accountingDateSchema.prefault(() =>
          reportDay(reportPeriodRange("yearToDate").to),
        ),
      }),
      accountCodeFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "accountCodeFrom.label",
        description: "accountCodeFrom.description",
        columns: 4,
        schema: z.string().trim().max(32).optional(),
      }),
      accountCodeTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "accountCodeTo.label",
        description: "accountCodeTo.description",
        columns: 4,
        schema: z.string().trim().max(32).optional(),
      }),
      accountType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "accountType.label",
        description: "accountType.description",
        columns: 4,
        options: accountTypeOptions,
        schema: z.enum(AccountTypeDB).optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "page.label",
        columns: 6,
        schema: z.coerce.number().int().min(1).default(1),
      }),
      pageSize: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "pageSize.label",
        description: "pageSize.description",
        columns: 6,
        schema: z.coerce.number().int().min(1).max(100).default(20),
      }),

      reportCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      reportCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company.label",
        schema: z.string(),
      }),
      reportCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "currency.label",
        schema: z.string(),
      }),
      fromResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dateFrom.label",
        schema: z.iso.date(),
      }),
      toResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dateTo.label",
        schema: z.iso.date(),
      }),
      accounts: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            accountId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            code: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "columns.code",
              schema: z.string(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "columns.account",
              schema: z.string(),
            }),
            type: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "accountType.label",
              options: accountTypeOptions,
              schema: z.string(),
            }),
            openingBalance: responseField(scopedTranslation, {
              ...amountField,
              label: "columns.opening",
            }),
            debitTotal: responseField(scopedTranslation, {
              ...amountField,
              label: "columns.debit",
            }),
            creditTotal: responseField(scopedTranslation, {
              ...amountField,
              label: "columns.credit",
            }),
            closingBalance: responseField(scopedTranslation, {
              ...amountField,
              label: "columns.closing",
            }),
            lines: responseArrayField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: objectField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                layoutType: LayoutType.GRID,
                usage: { response: true },
                children: {
                  lineId: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    hidden: true,
                    schema: z.uuid(),
                  }),
                  entryId: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    hidden: true,
                    schema: z.uuid(),
                  }),
                  date: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "columns.date",
                    schema: z.iso.date(),
                  }),
                  entryNumber: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "columns.entry",
                    schema: z.string(),
                  }),
                  sourceType: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "columns.source",
                    schema: z.string(),
                  }),
                  sourceId: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    hidden: true,
                    schema: z.string().nullable(),
                  }),
                  sourceLink: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    hidden: true,
                    schema: journalSourceLinkSchema,
                  }),
                  partner: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "columns.partner",
                    schema: z.string().nullable(),
                  }),
                  description: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "columns.description",
                    schema: z.string().nullable(),
                  }),
                  debit: responseField(scopedTranslation, {
                    ...amountField,
                    label: "columns.debit",
                  }),
                  credit: responseField(scopedTranslation, {
                    ...amountField,
                    label: "columns.credit",
                  }),
                  runningBalance: responseField(scopedTranslation, {
                    ...amountField,
                    label: "columns.balance",
                  }),
                },
              }),
            }),
          },
        }),
      }),
      totalAccounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "totals.accounts",
        schema: z.number().int(),
      }),
      totalDebits: responseField(scopedTranslation, {
        ...amountField,
        label: "totals.debits",
      }),
      totalCredits: responseField(scopedTranslation, {
        ...amountField,
        label: "totals.credits",
      }),
      isPartialLedger: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      isBalanced: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "totals.balanced",
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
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

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },

  successTypes: { title: "success.title", description: "success.description" },

  examples: {
    requests: {
      default: {
        companyId: "36578b2b-c5cb-46ba-ad7e-0c2b73828739",
        dateFrom: new Date("2026-01-01T00:00:00.000Z"),
        dateTo: new Date("2026-01-31T00:00:00.000Z"),
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        reportCompanyId: "36578b2b-c5cb-46ba-ad7e-0c2b73828739",
        reportCompanyName: "Example Company",
        reportCurrency: "EUR",
        fromResponse: "2026-01-01",
        toResponse: "2026-01-31",
        accounts: [
          {
            accountId: "00000000-0000-4000-8000-000000000020",
            code: "1200",
            name: "Bank",
            type: "enums.accountType.ASSET",
            openingBalance: 1000,
            debitTotal: 119,
            creditTotal: 0,
            closingBalance: 1119,
            lines: [
              {
                lineId: "00000000-0000-4000-8000-000000000031",
                entryId: "00000000-0000-4000-8000-000000000030",
                date: "2026-01-15",
                entryNumber: "JE-2026-0001",
                sourceType: "enums.journalSourceType.AR_PAYMENT",
                sourceId: "00000000-0000-4000-8000-000000000040",
                sourceLink: {
                  kind: "invoice",
                  id: "00000000-0000-4000-8000-000000000040",
                  companyId: "36578b2b-c5cb-46ba-ad7e-0c2b73828739",
                },
                partner: "Example Customer",
                description: "INV-0001",
                debit: 119,
                credit: 0,
                runningBalance: 1119,
              },
            ],
          },
        ],
        totalAccounts: 1,
        totalDebits: 119,
        totalCredits: 119,
        isBalanced: true,
      },
    },
  },
});

export type GeneralLedgerRequestOutput = typeof GET.types.RequestOutput;
export type GeneralLedgerResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
