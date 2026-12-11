/**
 * External Payroll Journal Import List Endpoint Definition
 *
 * GET  - lists payroll import batches (with discrepancy lines and the balanced
 *        GL preview of reconciled batches), the company's payroll account
 *        mapping and the country profile state.
 * POST - saves the per-company payroll GL account mapping (every account must
 *        belong to the company).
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

import {
  PAYROLL_BATCH_STATUSES,
  PAYROLL_GL_LINE_SIDES,
  PAYROLL_IMPORT_FORMATS,
  PAYROLL_LEG_KEYS,
  PAYROLL_PROFILE_STATUSES,
  PayrollBatchStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const PayrollImportListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayrollImportListWidget })),
);

const PayrollMappingWidgetLazy = lazyWidget(() =>
  import("./mapping-widget").then((m) => ({ default: m.PayrollMappingWidget })),
);

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

const tags = [
  "tags.finance" as const,
  "tags.payroll" as const,
  "tags.import" as const,
  "tags.reconciliation" as const,
];

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const EXAMPLE_COMPANY_ID = "11111111-1111-4111-8111-111111111111";
const EXAMPLE_ACCOUNT_ID = "22222222-2222-4222-8222-222222222222";
const EXAMPLE_BATCH_ID = "33333333-3333-4333-8333-333333333333";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "payroll-import", "list"],
  aliases: ["finance-payroll-import-list"],
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "users" as const,
  tags,
  allowedRoles,
  ui: { kind: "collection", job: "close-month", scope: "company" },

  fields: customWidgetObject({
    render: PayrollImportListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "list.fields.companyId.label" as const,
        description: "list.fields.companyId.description" as const,
        schema: z.uuid().optional(),
        includeInCacheKey: true,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "list.fields.status.label" as const,
        description: "list.fields.status.description" as const,
        placeholder: "list.fields.status.placeholder" as const,
        options: PayrollBatchStatusOptions,
        includeInCacheKey: true,
        schema: z.enum(PAYROLL_BATCH_STATUSES).optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "list.fields.page.label" as const,
        description: "list.fields.page.description" as const,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).default(1),
      }),
      pageSize: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "list.fields.pageSize.label" as const,
        description: "list.fields.pageSize.description" as const,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(100).default(20),
      }),

      totalCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.totalCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      currentPage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.page.label" as const,
        schema: z.number().int().min(1),
      }),
      pageSizeApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.pageSize.label" as const,
        schema: z.number().int().min(1),
      }),
      pageCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.page.label" as const,
        schema: z.number().int().min(1),
      }),
      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.selectedCompanyId" as const,
        schema: z.uuid().nullable(),
      }),
      selectedCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.selectedCompanyName" as const,
        schema: z.string().nullable(),
      }),
      selectedCompanyCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.selectedCompanyCurrency" as const,
        schema: z.string().nullable(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      profileStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.profileStatus" as const,
        schema: z.enum(PAYROLL_PROFILE_STATUSES),
      }),
      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.profileId" as const,
        schema: z.string().nullable(),
      }),
      mappingConfigured: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.mappingConfigured" as const,
        schema: z.boolean(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.disclaimer" as const,
        schema: z.string(),
      }),

      mappingLegs: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            legKey: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.legKey" as const,
              schema: z.enum(PAYROLL_LEG_KEYS),
            }),
            accountId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            accountCode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.accountCode" as const,
              schema: z.string().nullable(),
            }),
            accountName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.accountName" as const,
              schema: z.string().nullable(),
            }),
            suggestedAccountId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            suggestedAccountCode: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.suggestedAccountCode" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),

      batches: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            companyId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            companyName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.selectedCompanyName" as const,
              schema: z.string().nullable(),
            }),
            batchNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.batchNumber" as const,
              schema: z.string(),
            }),
            payrollPeriod: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.payrollPeriod" as const,
              schema: z.string(),
            }),
            payDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.payDate" as const,
              schema: z.string(),
            }),
            sourceFormat: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.sourceFormat" as const,
              schema: z.enum(PAYROLL_IMPORT_FORMATS),
            }),
            sourceFileName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.sourceFileName" as const,
              schema: z.string().nullable(),
            }),
            sourceSha256: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.sourceSha256" as const,
              schema: z.string().nullable(),
            }),
            currency: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.currency" as const,
              schema: z.string(),
            }),
            employeeCount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.employeeCount" as const,
              schema: z.number().int().min(1),
            }),
            totalGrossCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalGross" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalEmployerSocialCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalEmployerSocial" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalEmployerHealthCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalEmployerHealth" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalEmployeeSocialCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalEmployeeSocial" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalEmployeeHealthCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalEmployeeHealth" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalIncomeTaxCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalIncomeTax" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalOtherDeductionsCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalOtherDeductions" as const,
              schema: z.number().int().nonnegative(),
            }),
            totalNetPayableCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.totalNetPayable" as const,
              schema: z.number().int().nonnegative(),
            }),
            isBalanced: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.isBalanced" as const,
              schema: z.boolean(),
            }),
            discrepancyCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.discrepancy" as const,
              schema: z.number().int(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.status" as const,
              schema: z.enum(PAYROLL_BATCH_STATUSES),
            }),
            journalEntryId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            reversalJournalEntryId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            notes: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.notes" as const,
              schema: z.string().nullable(),
            }),
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.createdAt" as const,
              schema: z.coerce.date(),
            }),
            postedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.postedAt" as const,
              schema: z.coerce.date().nullable(),
            }),
            reversedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.reversedAt" as const,
              schema: z.coerce.date().nullable(),
            }),
            discrepantLines: responseArrayField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: objectField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                layoutType: LayoutType.GRID_2_COLUMNS,
                usage: { response: true },
                children: {
                  employeeRef: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.employeeRef" as const,
                    schema: z.string(),
                  }),
                  lineDiscrepancyCents: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.discrepancy" as const,
                    schema: z.number().int(),
                  }),
                },
              }),
            }),
            glPreview: responseArrayField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              child: objectField(scopedTranslation, {
                type: WidgetType.CONTAINER,
                layoutType: LayoutType.GRID_2_COLUMNS,
                usage: { response: true },
                children: {
                  legKey: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.legKey" as const,
                    schema: z.enum(PAYROLL_LEG_KEYS),
                  }),
                  side: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.side" as const,
                    schema: z.enum(PAYROLL_GL_LINE_SIDES),
                  }),
                  accountCode: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.accountCode" as const,
                    schema: z.string().nullable(),
                  }),
                  accountName: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.accountName" as const,
                    schema: z.string().nullable(),
                  }),
                  amountCents: responseField(scopedTranslation, {
                    type: WidgetType.TEXT,
                    label: "list.response.amount" as const,
                    schema: z.number().int().positive(),
                  }),
                },
              }),
            }),
          },
        }),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, page: 1, pageSize: 20 },
    },
    responses: {
      default: {
        totalCount: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        pageCount: 1,
        selectedCompanyId: EXAMPLE_COMPANY_ID,
        selectedCompanyName: "Example Company s.r.o.",
        selectedCompanyCurrency: "EUR",
        canManage: true,
        profileStatus: "DRAFT_NEEDS_REVIEW",
        profileId: "SK_PAYROLL_DRAFT_2026",
        mappingConfigured: true,
        disclaimer:
          "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.",
        mappingLegs: [
          {
            legKey: "GROSS_WAGE_EXPENSE",
            accountId: EXAMPLE_ACCOUNT_ID,
            accountCode: "521",
            accountName: "Wage costs",
            suggestedAccountId: EXAMPLE_ACCOUNT_ID,
            suggestedAccountCode: "521",
          },
        ],
        batches: [
          {
            id: EXAMPLE_BATCH_ID,
            companyId: EXAMPLE_COMPANY_ID,
            companyName: "Example Company s.r.o.",
            batchNumber: "PAY-2026-01-001",
            payrollPeriod: "2026-01",
            payDate: "2026-02-10",
            sourceFormat: "CSV_STANDARD",
            sourceFileName: "payroll-2026-01.csv",
            sourceSha256:
              "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
            currency: "EUR",
            employeeCount: 2,
            totalGrossCents: 550_000,
            totalEmployerSocialCents: 138_600,
            totalEmployerHealthCents: 55_000,
            totalEmployeeSocialCents: 51_700,
            totalEmployeeHealthCents: 22_000,
            totalIncomeTaxCents: 73_300,
            totalOtherDeductionsCents: 5_000,
            totalNetPayableCents: 398_000,
            isBalanced: true,
            discrepancyCents: 0,
            status: "RECONCILED",
            journalEntryId: null,
            reversalJournalEntryId: null,
            notes: null,
            createdAt: new Date("2026-02-01T09:00:00.000Z"),
            postedAt: null,
            reversedAt: null,
            discrepantLines: [],
            glPreview: [
              {
                legKey: "GROSS_WAGE_EXPENSE",
                side: "DEBIT",
                accountCode: "521",
                accountName: "Wage costs",
                amountCents: 550_000,
              },
            ],
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "payroll-import", "list"],
  aliases: ["finance-payroll-mapping-save"],
  title: "mapping.title" as const,
  titleShort: "mapping.titleShort" as const,
  description: "mapping.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "settings" as const,
  tags,
  allowedRoles,
  ui: { kind: "action", job: "close-month", scope: "company" },

  fields: customWidgetObject({
    render: PayrollMappingWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "mapping.fields.companyId.label" as const,
        description: "mapping.fields.companyId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      grossWageExpenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.GROSS_WAGE_EXPENSE" as const,
        description: "mapping.fields.expenseAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      employerSocialExpenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.EMPLOYER_SOCIAL_EXPENSE" as const,
        description: "mapping.fields.expenseAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      employerHealthExpenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.EMPLOYER_HEALTH_EXPENSE" as const,
        description: "mapping.fields.expenseAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      netWagesPayableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.NET_WAGES_PAYABLE" as const,
        description: "mapping.fields.liabilityAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      incomeTaxPayableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.INCOME_TAX_PAYABLE" as const,
        description: "mapping.fields.liabilityAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      socialFundPayableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.SOCIAL_FUND_PAYABLE" as const,
        description: "mapping.fields.liabilityAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      healthFundPayableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.HEALTH_FUND_PAYABLE" as const,
        description: "mapping.fields.liabilityAccount.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      otherDeductionsPayableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "enums.legKey.OTHER_DEDUCTIONS_PAYABLE" as const,
        description:
          "mapping.fields.otherDeductionsAccount.description" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),

      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mapping.response.saved" as const,
        schema: z.boolean(),
      }),
      mappingId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mapping.response.mappingId" as const,
        schema: z.uuid(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "mapping.response.updatedAt" as const,
        schema: z.coerce.date(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.disclaimer" as const,
        schema: z.string(),
      }),
    },
  }),

  errorTypes,

  successTypes: {
    title: "mapping.success.title" as const,
    description: "mapping.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        grossWageExpenseAccountId: EXAMPLE_ACCOUNT_ID,
        employerSocialExpenseAccountId: EXAMPLE_ACCOUNT_ID,
        employerHealthExpenseAccountId: EXAMPLE_ACCOUNT_ID,
        netWagesPayableAccountId: EXAMPLE_ACCOUNT_ID,
        incomeTaxPayableAccountId: EXAMPLE_ACCOUNT_ID,
        socialFundPayableAccountId: EXAMPLE_ACCOUNT_ID,
        healthFundPayableAccountId: EXAMPLE_ACCOUNT_ID,
      },
    },
    responses: {
      default: {
        saved: true,
        mappingId: EXAMPLE_BATCH_ID,
        updatedAt: new Date("2026-02-01T09:00:00.000Z"),
        disclaimer:
          "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.",
      },
    },
  },
});

export type PayrollImportListRequestOutput = typeof GET.types.RequestOutput;
export type PayrollImportListResponseOutput = typeof GET.types.ResponseOutput;
export type PayrollMappingSaveRequestOutput = typeof POST.types.RequestOutput;
export type PayrollMappingSaveResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
