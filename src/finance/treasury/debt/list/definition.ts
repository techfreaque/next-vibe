import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  DEBT_AMORTIZATION_METHODS,
  DEBT_DAY_COUNT_BASES,
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DEBT_INSTALMENT_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const DebtListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtListWidget })),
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

const facilityTypeOptions = [
  { value: "BANK_LOAN", label: "facilityType.BANK_LOAN" as const },
  {
    value: "SHAREHOLDER_LOAN",
    label: "facilityType.SHAREHOLDER_LOAN" as const,
  },
  { value: "FINANCE_LEASE", label: "facilityType.FINANCE_LEASE" as const },
  { value: "OPERATING_LEASE", label: "facilityType.OPERATING_LEASE" as const },
] as const;

const facilityStatusOptions = [
  { value: "ACTIVE", label: "facilityStatus.ACTIVE" as const },
  { value: "PAID_OFF", label: "facilityStatus.PAID_OFF" as const },
  { value: "CANCELLED", label: "facilityStatus.CANCELLED" as const },
] as const;

const instalmentItemSchema = z.object({
  id: z.uuid(),
  instalmentNumber: z.number().int().min(1),
  dueDate: z.string(),
  openingBalance: z.string(),
  principalPayment: z.string(),
  interestPayment: z.string(),
  totalPayment: z.string(),
  closingBalance: z.string(),
  status: z.enum([...DEBT_INSTALMENT_STATUSES, "CANCELLED"]),
  journalEntryId: z.uuid().nullable(),
  journalEntryNumber: z.string().nullable(),
  postedAt: z.string().nullable(),
});

const nextDueInstalmentSchema = z.object({
  id: z.uuid(),
  instalmentNumber: z.number().int().min(1),
  dueDate: z.string(),
  principalPayment: z.string(),
  interestPayment: z.string(),
  totalPayment: z.string(),
});

const leaseSummarySchema = z.object({
  isDraftPolicyReview: z.boolean(),
  presentValue: z.string(),
  initialRouAsset: z.string(),
  monthlyRouAmortization: z.string(),
  finalMonthRouAmortization: z.string(),
  totalLeasePayments: z.string(),
  totalInterestUnwinding: z.string(),
  impliedMonthlyPayment: z.string(),
});

const currencyTotalSchema = z.object({
  currency: z.string(),
  facilityCount: z.number().int().nonnegative(),
  activeCount: z.number().int().nonnegative(),
  totalPrincipal: z.string(),
  remainingPrincipal: z.string(),
  remainingInterest: z.string(),
  totalScheduledOutflow: z.string(),
});

const facilityItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  facilityNumber: z.string(),
  facilityType: z.enum(DEBT_FACILITY_TYPES),
  amortizationMethod: z.enum(DEBT_AMORTIZATION_METHODS),
  dayCountBasis: z.enum(DEBT_DAY_COUNT_BASES),
  name: z.string(),
  lenderName: z.string(),
  currency: z.string(),
  principalAmount: z.string(),
  annualInterestRatePercent: z.string(),
  startDate: z.string(),
  termMonths: z.number().int().min(1).max(360),
  residualValue: z.string(),
  liabilityAccountId: z.uuid().nullable(),
  liabilityAccountCode: z.string().nullable(),
  liabilityAccountName: z.string().nullable(),
  interestExpenseAccountId: z.uuid().nullable(),
  interestExpenseAccountCode: z.string().nullable(),
  interestExpenseAccountName: z.string().nullable(),
  cashAccountId: z.uuid().nullable(),
  cashAccountCode: z.string().nullable(),
  cashAccountName: z.string().nullable(),
  status: z.enum(DEBT_FACILITY_STATUSES),
  postedCount: z.number().int().nonnegative(),
  scheduledCount: z.number().int().nonnegative(),
  remainingPrincipal: z.string(),
  remainingInterest: z.string(),
  remainingBalance: z.string(),
  nextDueInstalment: nextDueInstalmentSchema.nullable(),
  leaseSummary: leaseSummarySchema.nullable(),
  instalments: z.array(instalmentItemSchema),
  createdAt: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FACILITY_ID = "00000000-0000-4000-8000-000000000101";
const EXAMPLE_INSTALMENT_ID = "00000000-0000-4000-8000-000000000102";
const EXAMPLE_LIABILITY_ACC = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_INTEREST_ACC = "00000000-0000-4000-8000-000000000021";
const EXAMPLE_CASH_ACC = "00000000-0000-4000-8000-000000000022";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "treasury", "debt", "list"],
  aliases: ["treasury-debt-list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "wallet" as const,
  tags: [
    "tags.finance" as const,
    "tags.treasury" as const,
    "tags.debt" as const,
    "tags.leases" as const,
  ],
  ui: { kind: "collection", recordOf: "treasury-debt", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: DebtListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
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
      facilityId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.facilityId" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      facilityType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.facilityType" as const,
        includeInCacheKey: true,
        options: [...facilityTypeOptions],
        schema: z.enum(DEBT_FACILITY_TYPES).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...facilityStatusOptions],
        schema: z.enum(DEBT_FACILITY_STATUSES).optional(),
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
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int().nonnegative(),
      }),
      currencyTotals: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currencyTotals" as const,
        schema: z.array(currencyTotalSchema),
      }),
      facilities: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilities" as const,
        schema: z.array(facilityItemSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        total: 1,
        currencyTotals: [
          {
            currency: "EUR",
            facilityCount: 1,
            activeCount: 1,
            totalPrincipal: "12000.00",
            remainingPrincipal: "12000.00",
            remainingInterest: "393.56",
            totalScheduledOutflow: "12393.56",
          },
        ],
        facilities: [
          {
            id: EXAMPLE_FACILITY_ID,
            companyId: EXAMPLE_COMPANY_ID,
            facilityNumber: "LOAN-2026-0001",
            facilityType: "BANK_LOAN",
            amortizationMethod: "ANNUITY",
            dayCountBasis: "30_360",
            name: "Working capital term loan",
            lenderName: "Tatra banka",
            currency: "EUR",
            principalAmount: "12000.00",
            annualInterestRatePercent: "6.000",
            startDate: "2026-01-01",
            termMonths: 12,
            residualValue: "0.00",
            liabilityAccountId: EXAMPLE_LIABILITY_ACC,
            liabilityAccountCode: "461",
            liabilityAccountName: "Bank loans",
            interestExpenseAccountId: EXAMPLE_INTEREST_ACC,
            interestExpenseAccountCode: "562",
            interestExpenseAccountName: "Interest expense",
            cashAccountId: EXAMPLE_CASH_ACC,
            cashAccountCode: "221",
            cashAccountName: "Bank account",
            status: "ACTIVE",
            postedCount: 0,
            scheduledCount: 12,
            remainingPrincipal: "12000.00",
            remainingInterest: "393.56",
            remainingBalance: "12000.00",
            nextDueInstalment: {
              id: EXAMPLE_INSTALMENT_ID,
              instalmentNumber: 1,
              dueDate: "2026-02-01",
              principalPayment: "972.80",
              interestPayment: "60.00",
              totalPayment: "1032.80",
            },
            leaseSummary: null,
            instalments: [
              {
                id: EXAMPLE_INSTALMENT_ID,
                instalmentNumber: 1,
                dueDate: "2026-02-01",
                openingBalance: "12000.00",
                principalPayment: "972.80",
                interestPayment: "60.00",
                totalPayment: "1032.80",
                closingBalance: "11027.20",
                status: "SCHEDULED",
                journalEntryId: null,
                journalEntryNumber: null,
                postedAt: null,
              },
            ],
            createdAt: "2026-01-01T09:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type DebtListRequest = typeof GET.types.RequestOutput;
export type DebtListResponse = typeof GET.types.ResponseOutput;

export default { GET };
