/**
 * External Payroll Journal Import Endpoint Definition
 * POST - parses a CSV_STANDARD / JSON_V1 / MANUAL_SUMMARY payroll payload into
 * exact integer cents, fingerprints it (SHA-256), verifies the payroll
 * accounting identity and persists a RECONCILED batch (balanced) or a DRAFT
 * batch with explicit discrepancy lines (unbalanced).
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
  CURRENCY_CODE_REGEX,
  ISO_DATE_REGEX,
  PAYROLL_BATCH_STATUSES,
  PAYROLL_IMPORT_FORMATS,
  PAYROLL_PERIOD_REGEX,
  PayrollImportFormatOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { MAX_CENTS_SAFE, MAX_PAYROLL_LINES } from "../parser";

const PayrollImportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayrollImportWidget })),
);

const centsSchema = z.number().int().nonnegative().max(MAX_CENTS_SAFE);

const manualLineSchema = z.object({
  employeeRef: z.string().trim().min(1).max(120),
  costCentreCode: z.string().trim().max(80).nullable().optional(),
  grossCents: centsSchema,
  employerSocialCents: centsSchema,
  employerHealthCents: centsSchema,
  employeeSocialCents: centsSchema,
  employeeHealthCents: centsSchema,
  incomeTaxCents: centsSchema,
  otherDeductionsCents: centsSchema,
  netPayableCents: centsSchema,
});

const EXAMPLE_COMPANY_ID = "11111111-1111-4111-8111-111111111111";
const EXAMPLE_BATCH_ID = "33333333-3333-4333-8333-333333333333";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "payroll-import", "import"],
  aliases: ["finance-payroll-import"],
  title: "import.title" as const,
  titleShort: "import.titleShort" as const,
  description: "import.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "upload" as const,
  tags: [
    "tags.finance" as const,
    "tags.payroll" as const,
    "tags.import" as const,
    "tags.reconciliation" as const,
  ],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  ui: { kind: "action", job: "close-month", scope: "company" },

  fields: customWidgetObject({
    render: PayrollImportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "import.fields.companyId.label" as const,
        description: "import.fields.companyId.description" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      sourceFormat: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "import.fields.sourceFormat.label" as const,
        description: "import.fields.sourceFormat.description" as const,
        options: PayrollImportFormatOptions,
        schema: z.enum(PAYROLL_IMPORT_FORMATS).default("CSV_STANDARD"),
      }),
      payrollPeriod: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "import.fields.payrollPeriod.label" as const,
        description: "import.fields.payrollPeriod.description" as const,
        placeholder: "import.fields.payrollPeriod.placeholder" as const,
        schema: z.string().trim().regex(PAYROLL_PERIOD_REGEX),
      }),
      payDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "import.fields.payDate.label" as const,
        description: "import.fields.payDate.description" as const,
        placeholder: "import.fields.payDate.placeholder" as const,
        schema: z.string().trim().regex(ISO_DATE_REGEX),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "import.fields.currency.label" as const,
        description: "import.fields.currency.description" as const,
        placeholder: "import.fields.currency.placeholder" as const,
        schema: z
          .string()
          .trim()
          .toUpperCase()
          .regex(CURRENCY_CODE_REGEX)
          .optional(),
      }),
      sourceFileName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "import.fields.sourceFileName.label" as const,
        description: "import.fields.sourceFileName.description" as const,
        placeholder: "import.fields.sourceFileName.placeholder" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      rawPayload: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "import.fields.rawPayload.label" as const,
        description: "import.fields.rawPayload.description" as const,
        placeholder: "import.fields.rawPayload.placeholder" as const,
        schema: z.string().max(1_500_000).optional(),
      }),
      manualLines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "import.fields.manualLines.label" as const,
        description: "import.fields.manualLines.description" as const,
        schema: z.array(manualLineSchema).max(MAX_PAYROLL_LINES).optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "import.fields.notes.label" as const,
        description: "import.fields.notes.description" as const,
        placeholder: "import.fields.notes.placeholder" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "import.fields.idempotencyKey.label" as const,
        description: "import.fields.idempotencyKey.description" as const,
        placeholder: "import.fields.idempotencyKey.placeholder" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "import.response.id" as const,
        schema: z.uuid(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.batchNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.status" as const,
        schema: z.enum(PAYROLL_BATCH_STATUSES),
      }),
      payrollPeriodResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.payrollPeriod" as const,
        schema: z.string(),
      }),
      payDateResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.payDate" as const,
        schema: z.string(),
      }),
      currencyResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.currency" as const,
        schema: z.string(),
      }),
      sourceSha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.sourceSha256" as const,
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
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "import.response.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      disclaimer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.response.disclaimer" as const,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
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
  },

  successTypes: {
    title: "import.success.title" as const,
    description: "import.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        sourceFormat: "CSV_STANDARD",
        payrollPeriod: "2026-01",
        payDate: "2026-02-10",
        sourceFileName: "payroll-2026-01.csv",
        rawPayload:
          "employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable\nEMP-001,CC-ENG,3000.00,756.00,300.00,282.00,120.00,418.00,0.00,2180.00",
        idempotencyKey: "import-2026-01-v1",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_BATCH_ID,
        batchNumber: "PAY-2026-01-001",
        status: "RECONCILED",
        payrollPeriodResponse: "2026-01",
        payDateResponse: "2026-02-10",
        currencyResponse: "EUR",
        sourceSha256:
          "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
        employeeCount: 1,
        totalGrossCents: 300_000,
        totalEmployerSocialCents: 75_600,
        totalEmployerHealthCents: 30_000,
        totalEmployeeSocialCents: 28_200,
        totalEmployeeHealthCents: 12_000,
        totalIncomeTaxCents: 41_800,
        totalOtherDeductionsCents: 0,
        totalNetPayableCents: 218_000,
        isBalanced: true,
        discrepancyCents: 0,
        discrepantLines: [],
        idempotentReplay: false,
        disclaimer:
          "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.",
      },
    },
  },
});

export type PayrollImportRequestOutput = typeof POST.types.RequestOutput;
export type PayrollImportResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
