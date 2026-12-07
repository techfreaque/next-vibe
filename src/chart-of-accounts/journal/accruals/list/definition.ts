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
} from "../enum";
import { scopedTranslation } from "../i18n";

const AccrualsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AccrualsListWidget })),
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

const installmentItemSchema = z.object({
  id: z.uuid(),
  installmentIndex: z.number().int().min(1),
  periodMonth: z.string(),
  postingDate: z.string(),
  amount: z.string(),
  status: z.enum(ACCRUAL_INSTALLMENT_STATUSES),
  journalEntryId: z.uuid().nullable(),
  journalEntryNumber: z.string().nullable(),
  lastError: z.string().nullable(),
  postedAt: z.string().nullable(),
});

const scheduleItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  scheduleNumber: z.string(),
  kind: z.enum(ACCRUAL_SCHEDULE_KINDS),
  name: z.string(),
  description: z.string(),
  evidenceReference: z.string(),
  debitAccountId: z.uuid(),
  debitAccountCode: z.string(),
  debitAccountName: z.string(),
  creditAccountId: z.uuid(),
  creditAccountCode: z.string(),
  creditAccountName: z.string(),
  currency: z.string(),
  totalAmount: z.string(),
  startMonth: z.string(),
  installmentCount: z.number().int().min(1),
  autoPost: z.boolean(),
  status: z.enum(ACCRUAL_SCHEDULE_STATUSES),
  postedCount: z.number().int().nonnegative(),
  pendingCount: z.number().int().nonnegative(),
  postedAmount: z.string(),
  remainingAmount: z.string(),
  installments: z.array(installmentItemSchema),
  createdAt: z.string(),
});

const kindOptions = [
  { value: "PREPAID_EXPENSE", label: "kind.PREPAID_EXPENSE" as const },
  { value: "DEFERRED_REVENUE", label: "kind.DEFERRED_REVENUE" as const },
  { value: "ACCRUED_EXPENSE", label: "kind.ACCRUED_EXPENSE" as const },
  { value: "ACCRUED_REVENUE", label: "kind.ACCRUED_REVENUE" as const },
  { value: "ESTIMATED_ITEM", label: "kind.ESTIMATED_ITEM" as const },
  { value: "RECURRING", label: "kind.RECURRING" as const },
] as const;

const statusOptions = [
  { value: "ACTIVE", label: "scheduleStatus.ACTIVE" as const },
  { value: "COMPLETED", label: "scheduleStatus.COMPLETED" as const },
  { value: "PAUSED", label: "scheduleStatus.PAUSED" as const },
  { value: "CANCELLED", label: "scheduleStatus.CANCELLED" as const },
] as const;

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_SCHEDULE_ID = "00000000-0000-4000-8000-000000000050";
const EXAMPLE_INST_ID = "00000000-0000-4000-8000-000000000051";
const EXAMPLE_DEBIT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_CREDIT_ID = "00000000-0000-4000-8000-000000000021";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "accruals", "list"],
  aliases: ["coa-journal-accruals-list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "calendar" as const,
  tags: [
    "tags.journal" as const,
    "tags.accruals" as const,
    "tags.recurring" as const,
  ],
  ui: { kind: "collection", recordOf: "accrual-schedule", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: AccrualsListWidgetLazy,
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
      scheduleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.scheduleId" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        includeInCacheKey: true,
        options: [...kindOptions],
        schema: z.enum(ACCRUAL_SCHEDULE_KINDS).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...statusOptions],
        schema: z.enum(ACCRUAL_SCHEDULE_STATUSES).optional(),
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
      schedules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.schedules" as const,
        schema: z.array(scheduleItemSchema),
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
        schedules: [
          {
            id: EXAMPLE_SCHEDULE_ID,
            companyId: EXAMPLE_COMPANY_ID,
            scheduleNumber: "ACC-2026-0001",
            kind: "PREPAID_EXPENSE",
            name: "Annual insurance amortization",
            description: "Monthly insurance release",
            evidenceReference: "POL-2026-01",
            debitAccountId: EXAMPLE_DEBIT_ID,
            debitAccountCode: "548",
            debitAccountName: "Insurance expense",
            creditAccountId: EXAMPLE_CREDIT_ID,
            creditAccountCode: "381",
            creditAccountName: "Prepaid expenses",
            currency: "EUR",
            totalAmount: "100.00",
            startMonth: "2026-01",
            installmentCount: 3,
            autoPost: false,
            status: "ACTIVE",
            postedCount: 0,
            pendingCount: 3,
            postedAmount: "0.00",
            remainingAmount: "100.00",
            installments: [
              {
                id: EXAMPLE_INST_ID,
                installmentIndex: 1,
                periodMonth: "2026-01",
                postingDate: "2026-01-31",
                amount: "33.33",
                status: "PENDING",
                journalEntryId: null,
                journalEntryNumber: null,
                lastError: null,
                postedAt: null,
              },
            ],
            createdAt: "2026-01-05T09:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type AccrualsListRequest = typeof GET.types.RequestOutput;
export type AccrualsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
