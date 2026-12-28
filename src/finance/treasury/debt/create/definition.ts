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
  CURRENCY_CODE_REGEX,
  DEBT_AMORTIZATION_METHODS,
  DEBT_DAY_COUNT_BASES,
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DEBT_INSTALMENT_STATUSES,
  ISO_DATE_REGEX,
} from "../enum";
import { scopedTranslation } from "../i18n";

const DebtCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtCreateWidget })),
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

const amortizationMethodOptions = [
  { value: "ANNUITY", label: "amortizationMethod.ANNUITY" as const },
  {
    value: "LINEAR_PRINCIPAL",
    label: "amortizationMethod.LINEAR_PRINCIPAL" as const,
  },
  {
    value: "INTEREST_ONLY",
    label: "amortizationMethod.INTEREST_ONLY" as const,
  },
] as const;

const dayCountBasisOptions = [
  { value: "30_360", label: "dayCountBasis.30_360" as const },
  { value: "ACT_365", label: "dayCountBasis.ACT_365" as const },
  { value: "ACT_360", label: "dayCountBasis.ACT_360" as const },
] as const;

const createdInstalmentSchema = z.object({
  id: z.uuid().nullable(),
  instalmentNumber: z.number().int().min(1),
  dueDate: z.string(),
  openingBalance: z.string(),
  principalPayment: z.string(),
  interestPayment: z.string(),
  totalPayment: z.string(),
  closingBalance: z.string(),
  status: z.enum(DEBT_INSTALMENT_STATUSES),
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

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FACILITY_ID = "00000000-0000-4000-8000-000000000101";
const EXAMPLE_INSTALMENT_1 = "00000000-0000-4000-8000-000000000102";
const EXAMPLE_INSTALMENT_2 = "00000000-0000-4000-8000-000000000103";
const EXAMPLE_INSTALMENT_3 = "00000000-0000-4000-8000-000000000104";
const EXAMPLE_LIABILITY_ACC = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_INTEREST_ACC = "00000000-0000-4000-8000-000000000021";
const EXAMPLE_CASH_ACC = "00000000-0000-4000-8000-000000000022";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "treasury", "debt", "create"],
  aliases: ["treasury-debt-create"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "plus" as const,
  tags: [
    "tags.finance" as const,
    "tags.treasury" as const,
    "tags.debt" as const,
    "tags.leases" as const,
  ],
  ui: { kind: "action", recordOf: "treasury-debt", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: DebtCreateWidgetLazy,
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
      facilityType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.facilityType" as const,
        options: [...facilityTypeOptions],
        schema: z.enum(DEBT_FACILITY_TYPES).default("BANK_LOAN"),
      }),
      amortizationMethod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.amortizationMethod" as const,
        options: [...amortizationMethodOptions],
        schema: z.enum(DEBT_AMORTIZATION_METHODS).default("ANNUITY"),
      }),
      dayCountBasis: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.dayCountBasis" as const,
        options: [...dayCountBasisOptions],
        schema: z.enum(DEBT_DAY_COUNT_BASES).default("30_360"),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name" as const,
        placeholder: "placeholders.name" as const,
        schema: z.string().trim().min(1).max(160),
      }),
      lenderName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.lenderName" as const,
        placeholder: "placeholders.lenderName" as const,
        schema: z.string().trim().min(1).max(160),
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
          .regex(CURRENCY_CODE_REGEX)
          .optional(),
      }),
      principalAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.principalAmount" as const,
        schema: z.coerce.number().positive(),
      }),
      annualInterestRatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.annualInterestRatePercent" as const,
        schema: z.coerce.number().min(0).max(100).default(0),
      }),
      startDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.startDate" as const,
        placeholder: "placeholders.startDate" as const,
        schema: z.string().regex(ISO_DATE_REGEX),
      }),
      termMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.termMonths" as const,
        schema: z.coerce.number().int().min(1).max(360),
      }),
      residualValue: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.residualValue" as const,
        schema: z.coerce.number().min(0).default(0),
      }),
      liabilityAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.liabilityAccountId" as const,
        schema: z.uuid().optional(),
      }),
      interestExpenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.interestExpenseAccountId" as const,
        schema: z.uuid().optional(),
      }),
      cashAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.cashAccountId" as const,
        schema: z.uuid().optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.dryRun" as const,
        schema: z.boolean().default(false),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      dryRunOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dryRun" as const,
        schema: z.boolean(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      facilityNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityNumber" as const,
        schema: z.string(),
      }),
      facilityTypeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityType" as const,
        schema: z.enum(DEBT_FACILITY_TYPES),
      }),
      amortizationMethodOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amortizationMethod" as const,
        schema: z.enum(DEBT_AMORTIZATION_METHODS),
      }),
      dayCountBasisOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.dayCountBasis" as const,
        schema: z.enum(DEBT_DAY_COUNT_BASES),
      }),
      nameOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string(),
      }),
      lenderNameOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lenderName" as const,
        schema: z.string(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      principalAmountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.principalAmount" as const,
        schema: z.string(),
      }),
      annualInterestRatePercentOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.annualInterestRatePercent" as const,
        schema: z.string(),
      }),
      startDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startDate" as const,
        schema: z.string(),
      }),
      termMonthsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.termMonths" as const,
        schema: z.number().int().min(1).max(360),
      }),
      residualValueOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.residualValue" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(DEBT_FACILITY_STATUSES),
      }),
      totalPrincipal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalPrincipal" as const,
        schema: z.string(),
      }),
      totalInterest: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalInterest" as const,
        schema: z.string(),
      }),
      totalPayments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalPayments" as const,
        schema: z.string(),
      }),
      leaseSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.presentValue" as const,
        schema: leaseSummarySchema.nullable(),
      }),
      instalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.instalments" as const,
        schema: z.array(createdInstalmentSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "create.success" as const,
    description: "create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        facilityType: "BANK_LOAN",
        amortizationMethod: "LINEAR_PRINCIPAL",
        dayCountBasis: "30_360",
        name: "Working capital term loan",
        lenderName: "Tatra banka",
        currency: "EUR",
        principalAmount: 3000,
        annualInterestRatePercent: 6,
        startDate: "2026-01-01",
        termMonths: 3,
        residualValue: 0,
        liabilityAccountId: EXAMPLE_LIABILITY_ACC,
        interestExpenseAccountId: EXAMPLE_INTEREST_ACC,
        cashAccountId: EXAMPLE_CASH_ACC,
        dryRun: false,
      },
    },
    responses: {
      default: {
        id: EXAMPLE_FACILITY_ID,
        dryRunOut: false,
        companyIdOut: EXAMPLE_COMPANY_ID,
        facilityNumber: "LOAN-2026-0001",
        facilityTypeOut: "BANK_LOAN",
        amortizationMethodOut: "LINEAR_PRINCIPAL",
        dayCountBasisOut: "30_360",
        nameOut: "Working capital term loan",
        lenderNameOut: "Tatra banka",
        currencyOut: "EUR",
        principalAmountOut: "3000.00",
        annualInterestRatePercentOut: "6.000",
        startDateOut: "2026-01-01",
        termMonthsOut: 3,
        residualValueOut: "0.00",
        status: "ACTIVE",
        totalPrincipal: "3000.00",
        totalInterest: "30.00",
        totalPayments: "3030.00",
        leaseSummary: null,
        instalments: [
          {
            id: EXAMPLE_INSTALMENT_1,
            instalmentNumber: 1,
            dueDate: "2026-02-01",
            openingBalance: "3000.00",
            principalPayment: "1000.00",
            interestPayment: "15.00",
            totalPayment: "1015.00",
            closingBalance: "2000.00",
            status: "SCHEDULED",
          },
          {
            id: EXAMPLE_INSTALMENT_2,
            instalmentNumber: 2,
            dueDate: "2026-03-01",
            openingBalance: "2000.00",
            principalPayment: "1000.00",
            interestPayment: "10.00",
            totalPayment: "1010.00",
            closingBalance: "1000.00",
            status: "SCHEDULED",
          },
          {
            id: EXAMPLE_INSTALMENT_3,
            instalmentNumber: 3,
            dueDate: "2026-04-01",
            openingBalance: "1000.00",
            principalPayment: "1000.00",
            interestPayment: "5.00",
            totalPayment: "1005.00",
            closingBalance: "0.00",
            status: "SCHEDULED",
          },
        ],
      },
    },
  },
});

export type DebtCreateRequest = typeof POST.types.RequestOutput;
export type DebtCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
