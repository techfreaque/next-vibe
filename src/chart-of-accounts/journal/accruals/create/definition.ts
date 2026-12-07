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
  ACCRUAL_INSTALLMENT_STATUSES,
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
  YEAR_MONTH_REGEX,
} from "../enum";
import { scopedTranslation } from "../i18n";

const AccrualsCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AccrualsCreateWidget })),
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

const kindOptions = [
  { value: "PREPAID_EXPENSE", label: "kind.PREPAID_EXPENSE" as const },
  { value: "DEFERRED_REVENUE", label: "kind.DEFERRED_REVENUE" as const },
  { value: "ACCRUED_EXPENSE", label: "kind.ACCRUED_EXPENSE" as const },
  { value: "ACCRUED_REVENUE", label: "kind.ACCRUED_REVENUE" as const },
  { value: "ESTIMATED_ITEM", label: "kind.ESTIMATED_ITEM" as const },
  { value: "RECURRING", label: "kind.RECURRING" as const },
] as const;

const createdInstallmentSchema = z.object({
  id: z.uuid(),
  installmentIndex: z.number().int().min(1),
  periodMonth: z.string(),
  postingDate: z.string(),
  amount: z.string(),
  status: z.enum(ACCRUAL_INSTALLMENT_STATUSES),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_SCHEDULE_ID = "00000000-0000-4000-8000-000000000050";
const EXAMPLE_DEBIT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_CREDIT_ID = "00000000-0000-4000-8000-000000000021";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "accruals", "create"],
  aliases: ["coa-journal-accruals-create"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "plus" as const,
  tags: [
    "tags.journal" as const,
    "tags.accruals" as const,
    "tags.recurring" as const,
  ],
  ui: { kind: "action", recordOf: "accrual-schedule", scope: "company" },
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
    render: AccrualsCreateWidgetLazy,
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
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        options: [...kindOptions],
        schema: z.enum(ACCRUAL_SCHEDULE_KINDS).default("PREPAID_EXPENSE"),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name" as const,
        placeholder: "placeholders.name" as const,
        schema: z.string().trim().min(1).max(160),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        placeholder: "placeholders.description" as const,
        schema: z.string().trim().min(1).max(240),
      }),
      evidenceReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.evidenceReference" as const,
        placeholder: "placeholders.evidenceReference" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      debitAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.debitAccountId" as const,
        schema: z.uuid(),
      }),
      creditAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.creditAccountId" as const,
        schema: z.uuid(),
      }),
      totalAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.totalAmount" as const,
        schema: z.coerce.number().positive(),
      }),
      startMonth: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.startMonth" as const,
        placeholder: "placeholders.startMonth" as const,
        schema: z.string().regex(YEAR_MONTH_REGEX),
      }),
      installmentCount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.installmentCount" as const,
        schema: z.coerce.number().int().min(1).max(120),
      }),
      autoPost: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.autoPost" as const,
        schema: z.boolean().default(false),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scheduleId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      scheduleNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scheduleNumber" as const,
        schema: z.string(),
      }),
      kindOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.kind" as const,
        schema: z.enum(ACCRUAL_SCHEDULE_KINDS),
      }),
      nameOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      totalAmountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalAmount" as const,
        schema: z.string(),
      }),
      startMonthOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startMonth" as const,
        schema: z.string(),
      }),
      installmentCountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.installmentCount" as const,
        schema: z.number().int().min(1),
      }),
      autoPostOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.autoPost" as const,
        schema: z.boolean(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(ACCRUAL_SCHEDULE_STATUSES),
      }),
      installments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.installments" as const,
        schema: z.array(createdInstallmentSchema),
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
        kind: "PREPAID_EXPENSE",
        name: "Annual insurance amortization",
        description: "Monthly release of prepaid insurance",
        evidenceReference: "POL-2026-01",
        debitAccountId: EXAMPLE_DEBIT_ID,
        creditAccountId: EXAMPLE_CREDIT_ID,
        totalAmount: 100,
        startMonth: "2026-01",
        installmentCount: 3,
        autoPost: false,
      },
    },
    responses: {
      default: {
        id: EXAMPLE_SCHEDULE_ID,
        companyIdOut: EXAMPLE_COMPANY_ID,
        scheduleNumber: "ACC-2026-0001",
        kindOut: "PREPAID_EXPENSE",
        nameOut: "Annual insurance amortization",
        currency: "EUR",
        totalAmountOut: "100.00",
        startMonthOut: "2026-01",
        installmentCountOut: 3,
        autoPostOut: false,
        status: "ACTIVE",
        installments: [
          {
            id: "00000000-0000-4000-8000-000000000051",
            installmentIndex: 1,
            periodMonth: "2026-01",
            postingDate: "2026-01-31",
            amount: "33.33",
            status: "PENDING",
          },
          {
            id: "00000000-0000-4000-8000-000000000052",
            installmentIndex: 2,
            periodMonth: "2026-02",
            postingDate: "2026-02-28",
            amount: "33.33",
            status: "PENDING",
          },
          {
            id: "00000000-0000-4000-8000-000000000053",
            installmentIndex: 3,
            periodMonth: "2026-03",
            postingDate: "2026-03-31",
            amount: "33.34",
            status: "PENDING",
          },
        ],
      },
    },
  },
});

export type AccrualsCreateRequest = typeof POST.types.RequestOutput;
export type AccrualsCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
