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
  ISO_DATE_REGEX,
  PROVISION_EVENT_TYPES,
  PROVISION_KINDS,
  PROVISION_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const ProvisionsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionsListWidget })),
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
  { value: "BAD_DEBT_ALLOWANCE", label: "kind.BAD_DEBT_ALLOWANCE" as const },
  {
    value: "INVENTORY_IMPAIRMENT",
    label: "kind.INVENTORY_IMPAIRMENT" as const,
  },
  { value: "ASSET_IMPAIRMENT", label: "kind.ASSET_IMPAIRMENT" as const },
  { value: "LEGAL_PROVISION", label: "kind.LEGAL_PROVISION" as const },
  { value: "WARRANTY_PROVISION", label: "kind.WARRANTY_PROVISION" as const },
  { value: "TAX_PROVISION", label: "kind.TAX_PROVISION" as const },
  {
    value: "UNUSED_VACATION_PROVISION",
    label: "kind.UNUSED_VACATION_PROVISION" as const,
  },
  { value: "OTHER_PROVISION", label: "kind.OTHER_PROVISION" as const },
] as const;

const statusOptions = [
  { value: "DRAFT", label: "status.DRAFT" as const },
  { value: "POSTED", label: "status.POSTED" as const },
  { value: "PARTIALLY_RELEASED", label: "status.PARTIALLY_RELEASED" as const },
  { value: "RELEASED", label: "status.RELEASED" as const },
  { value: "UTILIZED", label: "status.UTILIZED" as const },
] as const;

const provisionEventItemSchema = z.object({
  id: z.uuid(),
  eventType: z.enum(PROVISION_EVENT_TYPES),
  eventDate: z.string(),
  amountCents: z.number().int().positive(),
  counterAccountId: z.uuid().nullable(),
  counterAccountCode: z.string().nullable(),
  counterAccountName: z.string().nullable(),
  journalEntryId: z.uuid(),
  journalEntryNumber: z.string(),
  notes: z.string().nullable(),
  idempotencyKey: z.string(),
  createdAt: z.string(),
});

const provisionItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  provisionNumber: z.string(),
  kind: z.enum(PROVISION_KINDS),
  status: z.enum(PROVISION_STATUSES),
  title: z.string(),
  description: z.string().nullable(),
  basisSummary: z.string(),
  counterpartyName: z.string().nullable(),
  sourceDocumentRef: z.string().nullable(),
  currency: z.string(),
  originalAmountCents: z.number().int().positive(),
  releasedAmountCents: z.number().int().nonnegative(),
  utilizedAmountCents: z.number().int().nonnegative(),
  remainingAmountCents: z.number().int().nonnegative(),
  expenseAccountId: z.uuid(),
  expenseAccountCode: z.string(),
  expenseAccountName: z.string(),
  provisionAccountId: z.uuid(),
  provisionAccountCode: z.string(),
  provisionAccountName: z.string(),
  effectiveDate: z.string(),
  reviewDate: z.string().nullable(),
  eventCount: z.number().int().nonnegative(),
  lastEventDate: z.string().nullable(),
  lastEventType: z.enum(PROVISION_EVENT_TYPES).nullable(),
  events: z.array(provisionEventItemSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const reconciliationRowSchema = z.object({
  currency: z.string(),
  activeCount: z.number().int().nonnegative(),
  draftCount: z.number().int().nonnegative(),
  totalOriginalCents: z.number().int().nonnegative(),
  totalReleasedCents: z.number().int().nonnegative(),
  totalUtilizedCents: z.number().int().nonnegative(),
  totalRemainingCents: z.number().int().nonnegative(),
  glPostedNetCreditCents: z.number().int(),
  varianceCents: z.number().int(),
});

const agingTierSchema = z.object({
  label: z.string(),
  minDaysOverdue: z.number().int().nonnegative(),
  maxDaysOverdue: z.number().int().nonnegative().nullable(),
  ratePercent: z.number().min(0).max(100),
  invoiceCount: z.number().int().nonnegative(),
  overdueAmountCents: z.number().int().nonnegative(),
  suggestedAllowanceCents: z.number().int().nonnegative(),
});

const agingCurrencySchema = z.object({
  currency: z.string(),
  overdueInvoiceCount: z.number().int().nonnegative(),
  totalOverdueAmountCents: z.number().int().nonnegative(),
  suggestedAllowanceCents: z.number().int().nonnegative(),
});

const agingInvoiceSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string().nullable(),
  counterpartyName: z.string().nullable(),
  dueDate: z.string(),
  daysOverdue: z.number().int().positive(),
  currency: z.string(),
  openAmountCents: z.number().int().positive(),
  tierLabel: z.string(),
  ratePercent: z.number().min(0).max(100),
  suggestedAllowanceCents: z.number().int().nonnegative(),
});

const agingPreviewSchema = z.object({
  asOfDate: z.string(),
  currency: z.string(),
  excludedOtherCurrencyCount: z.number().int().nonnegative(),
  disclaimer: z.string(),
  totalOverdueInvoiceCount: z.number().int().nonnegative(),
  totalOverdueAmountCents: z.number().int().nonnegative(),
  totalSuggestedAllowanceCents: z.number().int().nonnegative(),
  tiers: z.array(agingTierSchema),
  byCurrency: z.array(agingCurrencySchema),
  invoices: z.array(agingInvoiceSchema),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_PROVISION_ID = "00000000-0000-4000-8000-000000000060";
const EXAMPLE_EVENT_ID = "00000000-0000-4000-8000-000000000061";
const EXAMPLE_EXPENSE_ACCOUNT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_PROVISION_ACCOUNT_ID = "00000000-0000-4000-8000-000000000021";
const EXAMPLE_JOURNAL_ENTRY_ID = "00000000-0000-4000-8000-000000000070";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "provisions", "list"],
  aliases: ["coa-provisions-list"],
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
  icon: "shield" as const,
  tags: [
    "tags.provisions" as const,
    "tags.impairment" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "collection", recordOf: "provision", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: ProvisionsListWidgetLazy,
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
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        includeInCacheKey: true,
        options: [...kindOptions],
        schema: z.enum(PROVISION_KINDS).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...statusOptions],
        schema: z.enum(PROVISION_STATUSES).optional(),
      }),
      includeAgingPreview: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.includeAgingPreview" as const,
        includeInCacheKey: true,
        schema: z
          .union([
            z.boolean(),
            z.enum(["true", "false"]).transform((v) => v === "true"),
          ])
          .optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        placeholder: "placeholders.asOfDate" as const,
        includeInCacheKey: true,
        schema: z.string().regex(ISO_DATE_REGEX).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.currency" as const,
        includeInCacheKey: true,
        schema: z
          .union([
            z
              .string()
              .trim()
              .transform((v) => v.toUpperCase())
              .pipe(z.string().regex(CURRENCY_CODE_REGEX)),
            z.literal(""),
          ])
          .optional()
          .transform((v) => (v === "" ? undefined : v)),
      }),
      tier91To180RatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.tier91To180RatePercent" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      tier181To365RatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.tier181To365RatePercent" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      tierOver365RatePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.tierOver365RatePercent" as const,
        includeInCacheKey: true,
        hidden: true,
        schema: z.coerce.number().min(0).max(100).optional(),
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
      reconciliationByCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reconciliationByCurrency" as const,
        schema: z.array(reconciliationRowSchema),
      }),
      provisions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisions" as const,
        schema: z.array(provisionItemSchema),
      }),
      agingPreview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.agingPreview" as const,
        schema: agingPreviewSchema.nullable(),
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
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        includeAgingPreview: false,
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        total: 1,
        reconciliationByCurrency: [
          {
            currency: "EUR",
            activeCount: 1,
            draftCount: 0,
            totalOriginalCents: 250000,
            totalReleasedCents: 0,
            totalUtilizedCents: 0,
            totalRemainingCents: 250000,
            glPostedNetCreditCents: 250000,
            varianceCents: 0,
          },
        ],
        provisions: [
          {
            id: EXAMPLE_PROVISION_ID,
            companyId: EXAMPLE_COMPANY_ID,
            provisionNumber: "PRV-2026-0001",
            kind: "BAD_DEBT_ALLOWANCE",
            status: "POSTED",
            title: "FY2026 overdue receivable allowance",
            description: "50% allowance on invoices overdue >180 days",
            basisSummary: "AR aging > 180 days at 50%",
            counterpartyName: "Example Industrial Ltd.",
            sourceDocumentRef: "AR-AGING-2026-Q4",
            currency: "EUR",
            originalAmountCents: 250000,
            releasedAmountCents: 0,
            utilizedAmountCents: 0,
            remainingAmountCents: 250000,
            expenseAccountId: EXAMPLE_EXPENSE_ACCOUNT_ID,
            expenseAccountCode: "547",
            expenseAccountName: "Bad debt allowance expense",
            provisionAccountId: EXAMPLE_PROVISION_ACCOUNT_ID,
            provisionAccountCode: "391",
            provisionAccountName: "Allowance for doubtful receivables",
            effectiveDate: "2026-12-31",
            reviewDate: "2027-03-31",
            eventCount: 1,
            lastEventDate: "2026-12-31",
            lastEventType: "POST",
            events: [
              {
                id: EXAMPLE_EVENT_ID,
                eventType: "POST",
                eventDate: "2026-12-31",
                amountCents: 250000,
                counterAccountId: null,
                counterAccountCode: null,
                counterAccountName: null,
                journalEntryId: EXAMPLE_JOURNAL_ENTRY_ID,
                journalEntryNumber: "JE-2026-0001",
                notes: null,
                idempotencyKey: "prv-2026-0001-post",
                createdAt: "2026-12-31T09:15:00.000Z",
              },
            ],
            createdAt: "2026-12-31T09:00:00.000Z",
            updatedAt: "2026-12-31T09:15:00.000Z",
          },
        ],
        agingPreview: null,
      },
    },
  },
});

export type ProvisionsListRequest = typeof GET.types.RequestOutput;
export type ProvisionsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
