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
  requestDataArrayOptionalField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { LineType } from "../../enum";
import { INTERNAL_VOUCHER_STATUSES, INTERNAL_VOUCHER_TYPES } from "./enum";
import { scopedTranslation } from "./i18n";

const InternalVoucherListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InternalVoucherListWidget })),
);

const InternalVoucherCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InternalVoucherCreateWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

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

const voucherTypeOptions = [
  { value: "GENERAL", label: "voucherType.GENERAL" as const },
  { value: "ACCRUAL", label: "voucherType.ACCRUAL" as const },
  { value: "DEFERRAL", label: "voucherType.DEFERRAL" as const },
  { value: "PROVISION", label: "voucherType.PROVISION" as const },
  { value: "ESTIMATED_ITEM", label: "voucherType.ESTIMATED_ITEM" as const },
  { value: "ADJUSTMENT", label: "voucherType.ADJUSTMENT" as const },
] as const;

const voucherStatusOptions = [
  { value: "POSTED", label: "voucherStatus.POSTED" as const },
  { value: "REVERSED", label: "voucherStatus.REVERSED" as const },
] as const;

const lineSideSchema = z.enum([
  "DEBIT",
  "CREDIT",
  LineType.DEBIT,
  LineType.CREDIT,
]);

const voucherLineResponseSchema = z.object({
  accountId: z.uuid(),
  accountCode: z.string(),
  accountName: z.string(),
  type: z.enum(["DEBIT", "CREDIT"]),
  amount: z.number(),
  currency: z.string(),
  description: z.string().nullable(),
});

const voucherSummarySchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  voucherNumber: z.string(),
  templateId: z.uuid().nullable(),
  voucherType: z.enum(INTERNAL_VOUCHER_TYPES),
  accountingDate: z.string(),
  currency: z.string(),
  description: z.string(),
  evidenceReference: z.string(),
  journalEntryId: z.uuid(),
  journalEntryNumber: z.string(),
  periodId: z.uuid(),
  status: z.enum(INTERNAL_VOUCHER_STATUSES),
  totalDebit: z.number(),
  totalCredit: z.number(),
  lines: z.array(voucherLineResponseSchema),
  createdAt: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_VOUCHER_ID = "00000000-0000-4000-8000-000000000040";
const EXAMPLE_ENTRY_ID = "00000000-0000-4000-8000-000000000041";
const EXAMPLE_PERIOD_ID = "00000000-0000-4000-8000-000000000042";
const EXAMPLE_DEBIT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_CREDIT_ID = "00000000-0000-4000-8000-000000000021";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "internal-voucher"],
  aliases: ["coa-internal-vouchers-list"],
  allowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "file-text" as const,
  tags: ["tags.journal" as const, "tags.voucher" as const],
  ui: { kind: "collection", recordOf: "internal-voucher", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: InternalVoucherListWidgetLazy,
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
      voucherId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.voucherId" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      voucherType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.voucherType" as const,
        includeInCacheKey: true,
        options: [...voucherTypeOptions],
        schema: z.enum(INTERNAL_VOUCHER_TYPES).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...voucherStatusOptions],
        schema: z.enum(INTERNAL_VOUCHER_STATUSES).optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.page" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().int().min(1).optional(),
      }),
      pageSize: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.pageSize" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().int().min(1).max(100).optional(),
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
      vouchers: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vouchers" as const,
        schema: z.array(voucherSummarySchema),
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
        vouchers: [
          {
            id: EXAMPLE_VOUCHER_ID,
            companyId: EXAMPLE_COMPANY_ID,
            voucherNumber: "IV-2026-0001",
            templateId: null,
            voucherType: "ACCRUAL",
            accountingDate: "2026-03-31",
            currency: "EUR",
            description: "Monthly utility accrual",
            evidenceReference: "MEMO-2026-03",
            journalEntryId: EXAMPLE_ENTRY_ID,
            journalEntryNumber: "JE-2026-0001",
            periodId: EXAMPLE_PERIOD_ID,
            status: "POSTED",
            totalDebit: 500,
            totalCredit: 500,
            lines: [
              {
                accountId: EXAMPLE_DEBIT_ID,
                accountCode: "502",
                accountName: "Utilities",
                type: "DEBIT",
                amount: 500,
                currency: "EUR",
                description: "Estimated electricity",
              },
              {
                accountId: EXAMPLE_CREDIT_ID,
                accountCode: "383",
                accountName: "Accrued expenses",
                type: "CREDIT",
                amount: 500,
                currency: "EUR",
                description: "Accrued utility liability",
              },
            ],
            createdAt: "2026-03-31T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "internal-voucher"],
  aliases: ["coa-internal-voucher-create"],
  allowedRoles,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "plus" as const,
  tags: ["tags.journal" as const, "tags.voucher" as const],
  ui: { kind: "action", recordOf: "internal-voucher", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpointVariants(GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: InternalVoucherCreateWidgetLazy,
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
      templateId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.templateId" as const,
        schema: z.uuid().optional(),
      }),
      voucherType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.voucherType" as const,
        options: [...voucherTypeOptions],
        schema: z.enum(INTERNAL_VOUCHER_TYPES).default("GENERAL"),
      }),
      accountingDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.accountingDate" as const,
        schema: z.iso.date(),
      }),
      evidenceReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.evidenceReference" as const,
        placeholder: "placeholders.evidenceReference" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        placeholder: "placeholders.description" as const,
        schema: z.string().trim().max(240).optional(),
      }),
      memo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.memo" as const,
        placeholder: "placeholders.memo" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.idempotencyKey" as const,
        placeholder: "placeholders.idempotencyKey" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      lines: requestDataArrayOptionalField(
        scopedTranslation,
        {
          type: WidgetType.CONTAINER,
          title: "fields.lines" as const,
        },
        objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.lines" as const,
          usage: { request: "data" },
          children: {
            accountId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.accountId" as const,
              schema: z.uuid(),
            }),
            type: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.side" as const,
              schema: lineSideSchema,
            }),
            amount: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.amount" as const,
              schema: z.number().positive(),
            }),
            currency: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.currency" as const,
              schema: z.string().trim().length(3).optional(),
            }),
            description: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.lineDescription" as const,
              placeholder: "placeholders.lineDescription" as const,
              schema: z.string().max(240).optional(),
            }),
          },
        }),
      ),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.voucherId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      voucherNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.voucherNumber" as const,
        schema: z.string(),
      }),
      templateIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.templateId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      voucherTypeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.voucherType" as const,
        schema: z.enum(INTERNAL_VOUCHER_TYPES),
      }),
      accountingDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.accountingDate" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      descriptionOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.description" as const,
        schema: z.string(),
      }),
      evidenceReferenceOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.evidenceReference" as const,
        schema: z.string(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntryNumber" as const,
        schema: z.string(),
      }),
      periodId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.periodId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(INTERNAL_VOUCHER_STATUSES),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      totalDebit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalDebit" as const,
        schema: z.number(),
      }),
      totalCredit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalCredit" as const,
        schema: z.number(),
      }),
      postedLines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(voucherLineResponseSchema),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.createdAt" as const,
        schema: z.string(),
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
        voucherType: "ACCRUAL",
        accountingDate: "2026-03-31",
        evidenceReference: "MEMO-2026-03",
        description: "Monthly utility accrual",
        lines: [
          {
            accountId: EXAMPLE_DEBIT_ID,
            type: "DEBIT",
            amount: 500,
            description: "Estimated electricity",
          },
          {
            accountId: EXAMPLE_CREDIT_ID,
            type: "CREDIT",
            amount: 500,
            description: "Accrued utility liability",
          },
        ],
      },
    },
    responses: {
      default: {
        id: EXAMPLE_VOUCHER_ID,
        companyIdOut: EXAMPLE_COMPANY_ID,
        voucherNumber: "IV-2026-0001",
        templateIdOut: null,
        voucherTypeOut: "ACCRUAL",
        accountingDateOut: "2026-03-31",
        currency: "EUR",
        descriptionOut: "Monthly utility accrual",
        evidenceReferenceOut: "MEMO-2026-03",
        journalEntryId: EXAMPLE_ENTRY_ID,
        journalEntryNumber: "JE-2026-0001",
        periodId: EXAMPLE_PERIOD_ID,
        status: "POSTED",
        idempotentReplay: false,
        totalDebit: 500,
        totalCredit: 500,
        postedLines: [
          {
            accountId: EXAMPLE_DEBIT_ID,
            accountCode: "502",
            accountName: "Utilities",
            type: "DEBIT",
            amount: 500,
            currency: "EUR",
            description: "Estimated electricity",
          },
          {
            accountId: EXAMPLE_CREDIT_ID,
            accountCode: "383",
            accountName: "Accrued expenses",
            type: "CREDIT",
            amount: 500,
            currency: "EUR",
            description: "Accrued utility liability",
          },
        ],
        createdAt: "2026-03-31T10:00:00.000Z",
      },
    },
  },
});

export type InternalVoucherListRequest = typeof GET.types.RequestOutput;
export type InternalVoucherListResponse = typeof GET.types.ResponseOutput;
export type InternalVoucherCreateRequest = typeof POST.types.RequestOutput;
export type InternalVoucherCreateResponse = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
