import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  DEBT_AMORTIZATION_METHODS,
  DEBT_DAY_COUNT_BASES,
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DebtAmortizationMethodOptions,
  DebtDayCountBasisOptions,
  DebtFacilityStatusOptions,
  DebtFacilityTypeOptions,
  DebtInstalmentStatusOptions,
  SHOWN_INSTALMENT_STATUSES,
} from "../enum";
import { debtErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";

const DebtFacilityWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtFacilityWidget })),
);

const leaseSummarySchema = z.object({
  presentValue: z.string(),
  initialRouAsset: z.string(),
  monthlyRouAmortization: z.string(),
  finalMonthRouAmortization: z.string(),
  totalLeasePayments: z.string(),
  totalInterestUnwinding: z.string(),
  impliedMonthlyPayment: z.string(),
});

const EXAMPLE_ID = "00000000-0000-4000-8000-000000000";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "treasury", "debt", "[facilityId]"],
  aliases: ["treasury-debt-get"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "wallet" as const,
  tags: ["tags.finance" as const, "tags.debt" as const],
  ui: { kind: "record", recordOf: "treasury-debt", scope: "company" },
  fields: customWidgetObject({
    render: DebtFacilityWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      facilityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.titleShort" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "name",
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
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
      facilityNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.facilityNumber" as const,
        schema: z.string(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string(),
      }),
      facilityType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.facilityType" as const,
        options: [...DebtFacilityTypeOptions],
        schema: z.enum(DEBT_FACILITY_TYPES),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.status" as const,
        options: [...DebtFacilityStatusOptions],
        schema: z.enum(DEBT_FACILITY_STATUSES),
      }),
      lenderName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lenderName" as const,
        schema: z.string(),
      }),
      amortizationMethod: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.amortizationMethod" as const,
        options: [...DebtAmortizationMethodOptions],
        schema: z.enum(DEBT_AMORTIZATION_METHODS),
      }),
      dayCountBasis: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.dayCountBasis" as const,
        options: [...DebtDayCountBasisOptions],
        schema: z.enum(DEBT_DAY_COUNT_BASES),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      principalAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.principalAmount" as const,
        schema: z.string(),
      }),
      annualInterestRatePercent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.annualInterestRatePercent" as const,
        schema: z.string(),
      }),
      startDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startDate" as const,
        schema: z.string(),
      }),
      termMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.termMonths" as const,
        schema: z.number().int(),
      }),
      residualValue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.residualValue" as const,
        schema: z.string(),
      }),
      liabilityAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.liabilityAccountId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      liabilityAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.liabilityAccountId" as const,
        schema: z.string().nullable(),
      }),
      interestExpenseAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.interestExpenseAccountId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      interestExpenseAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.interestExpenseAccountId" as const,
        schema: z.string().nullable(),
      }),
      cashAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cashAccountId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      cashAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.cashAccountId" as const,
        schema: z.string().nullable(),
      }),
      postedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.booked" as const,
        schema: z.number().int(),
      }),
      remainingPrincipal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.remainingPrincipal" as const,
        schema: z.string(),
      }),
      remainingInterest: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.remainingInterest" as const,
        schema: z.string(),
      }),
      remainingPayments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.totalScheduledOutflow" as const,
        schema: z.string(),
      }),
      leaseSummary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.leaseSectionTitle" as const,
        schema: leaseSummarySchema.nullable(),
      }),
      instalments: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.instalments" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            instalmentNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.instalmentNumber" as const,
              schema: z.number().int(),
            }),
            dueDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.dueDate" as const,
              schema: z.string(),
            }),
            openingBalance: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.openingBalance" as const,
              schema: z.string(),
            }),
            principalPayment: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.principalPayment" as const,
              schema: z.string(),
            }),
            interestPayment: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.interestPayment" as const,
              schema: z.string(),
            }),
            totalPayment: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.totalPayment" as const,
              schema: z.string(),
            }),
            closingBalance: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.closingBalance" as const,
              schema: z.string(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "fields.status" as const,
              options: [...DebtInstalmentStatusOptions],
              schema: z.enum(SHOWN_INSTALMENT_STATUSES),
            }),
            journalEntryId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              hidden: true,
              schema: z.uuid().nullable(),
            }),
            journalEntryNumber: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.journalEntryNumber" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes: debtErrorTypes,
  successTypes: {
    title: "get.title" as const,
    description: "get.description" as const,
  },
  examples: {
    urlPathParams: { default: { facilityId: `${EXAMPLE_ID}101` } },
    responses: {
      default: {
        id: `${EXAMPLE_ID}101`,
        companyId: `${EXAMPLE_ID}001`,
        canWrite: true,
        facilityNumber: "LOAN-2026-0001",
        name: "Working capital loan 2026",
        facilityType: "BANK_LOAN",
        status: "ACTIVE",
        lenderName: "Example Bank",
        amortizationMethod: "LINEAR_PRINCIPAL",
        dayCountBasis: "30_360",
        currency: "EUR",
        principalAmount: "1000.00",
        annualInterestRatePercent: "6.0000",
        startDate: "2026-01-01",
        termMonths: 1,
        residualValue: "0.00",
        liabilityAccountId: `${EXAMPLE_ID}020`,
        liabilityAccount: "461 Bank loans",
        interestExpenseAccountId: `${EXAMPLE_ID}021`,
        interestExpenseAccount: "562 Interest",
        cashAccountId: `${EXAMPLE_ID}022`,
        cashAccount: "221 Bank",
        postedCount: 0,
        remainingPrincipal: "1000.00",
        remainingInterest: "5.00",
        remainingPayments: "1005.00",
        leaseSummary: null,
        instalments: [
          {
            id: `${EXAMPLE_ID}102`,
            instalmentNumber: 1,
            dueDate: "2026-02-01",
            openingBalance: "1000.00",
            principalPayment: "1000.00",
            interestPayment: "5.00",
            totalPayment: "1005.00",
            closingBalance: "0.00",
            status: "SCHEDULED",
            journalEntryId: null,
            journalEntryNumber: null,
          },
        ],
      },
    },
  },
});

export type DebtFacilityResponse = typeof GET.types.ResponseOutput;

export default { GET };
