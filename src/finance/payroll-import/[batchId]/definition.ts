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
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  PAYROLL_BATCH_STATUSES,
  PAYROLL_GL_LINE_SIDES,
  PAYROLL_IMPORT_FORMATS,
  PAYROLL_LEG_KEYS,
} from "../enum";
import { scopedTranslation } from "../i18n";

const PayrollBatchWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayrollBatchWidget })),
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
const EXAMPLE_BATCH_ID = "33333333-3333-4333-8333-333333333333";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "payroll-import", "[batchId]"],
  aliases: ["finance-payroll-import-batch"],
  title: "list.widget.details",
  titleShort: "list.widget.details",
  description: "list.description",
  category: "payroll",
  icon: "users",
  tags,
  allowedRoles,
  ui: { kind: "record", recordOf: "payroll-batch", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: PayrollBatchWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "post.fields.batchId.label",
        schema: z.uuid(),
        hidden: true,
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      mappingConfigured: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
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
      people: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID_2_COLUMNS,
          usage: { response: true },
          children: {
            employeeRef: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.response.employeeRef",
              schema: z.string(),
            }),
            employerCostCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "statement.employerCost",
              schema: z.number().int().nonnegative(),
            }),
            netPayableCents: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "statement.staffPayment",
              schema: z.number().int().nonnegative(),
            }),
          },
        }),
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
  errorTypes,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    urlPathParams: { default: { batchId: EXAMPLE_BATCH_ID } },
    responses: {
      default: {
        canManage: true,
        mappingConfigured: true,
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
        people: [
          {
            employeeRef: "Alex Meyer",
            employerCostCents: 400_000,
            netPayableCents: 210_000,
          },
          {
            employeeRef: "Robin Weber",
            employerCostCents: 343_600,
            netPayableCents: 188_000,
          },
        ],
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
    },
  },
});

export type PayrollBatchRecord = typeof GET.types.ResponseOutput;
export default { GET } as const;
