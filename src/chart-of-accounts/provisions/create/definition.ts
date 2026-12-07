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
  PROVISION_KINDS,
  PROVISION_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const ProvisionsCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionsCreateWidget })),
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

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_PROVISION_ID = "00000000-0000-4000-8000-000000000060";
const EXAMPLE_EXPENSE_ACCOUNT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_PROVISION_ACCOUNT_ID = "00000000-0000-4000-8000-000000000021";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "provisions", "create"],
  aliases: ["coa-provisions-create"],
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
    "tags.provisions" as const,
    "tags.impairment" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "action", recordOf: "provision", scope: "company" },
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
    render: ProvisionsCreateWidgetLazy,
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
        schema: z.enum(PROVISION_KINDS).default("BAD_DEBT_ALLOWANCE"),
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title" as const,
        placeholder: "placeholders.title" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.description" as const,
        placeholder: "placeholders.description" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      basisSummary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.basisSummary" as const,
        placeholder: "placeholders.basisSummary" as const,
        schema: z.string().trim().min(1).max(400),
      }),
      counterpartyName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.counterpartyName" as const,
        placeholder: "placeholders.counterpartyName" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      sourceDocumentRef: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.sourceDocumentRef" as const,
        placeholder: "placeholders.sourceDocumentRef" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.currency" as const,
        schema: z
          .string()
          .trim()
          .transform((v) => v.toUpperCase())
          .pipe(z.string().regex(CURRENCY_CODE_REGEX))
          .optional(),
      }),
      originalAmountCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.originalAmountCents" as const,
        schema: z.coerce.number().int().positive(),
      }),
      expenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.expenseAccountId" as const,
        schema: z.uuid(),
      }),
      provisionAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.provisionAccountId" as const,
        schema: z.uuid(),
      }),
      effectiveDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.effectiveDate" as const,
        placeholder: "placeholders.effectiveDate" as const,
        schema: z.string().regex(ISO_DATE_REGEX),
      }),
      reviewDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reviewDate" as const,
        placeholder: "placeholders.reviewDate" as const,
        schema: z
          .union([z.string().regex(ISO_DATE_REGEX), z.literal("")])
          .nullable()
          .optional()
          .transform((v) => (v === "" || v === undefined ? null : v)),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      provisionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionNumber" as const,
        schema: z.string(),
      }),
      kindOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.kind" as const,
        schema: z.enum(PROVISION_KINDS),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(PROVISION_STATUSES),
      }),
      titleOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title" as const,
        schema: z.string(),
      }),
      descriptionOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.description" as const,
        schema: z.string().nullable(),
      }),
      basisSummaryOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.basisSummary" as const,
        schema: z.string(),
      }),
      counterpartyNameOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.counterpartyName" as const,
        schema: z.string().nullable(),
      }),
      sourceDocumentRefOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sourceDocumentRef" as const,
        schema: z.string().nullable(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      originalAmountCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.originalAmountCents" as const,
        schema: z.number().int().positive(),
      }),
      releasedAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.releasedAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      utilizedAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.utilizedAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      remainingAmountCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingAmountCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      expenseAccountIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      expenseAccountCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expenseAccountId" as const,
        schema: z.string(),
      }),
      expenseAccountName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      provisionAccountIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      provisionAccountCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.provisionAccountId" as const,
        schema: z.string(),
      }),
      provisionAccountName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
      effectiveDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.effectiveDate" as const,
        schema: z.string(),
      }),
      reviewDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.reviewDate" as const,
        schema: z.string().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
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
        kind: "BAD_DEBT_ALLOWANCE",
        title: "FY2026 overdue receivable allowance",
        description: "50% impairment on invoices overdue more than 180 days",
        basisSummary: "AR aging > 180 days at 50%",
        counterpartyName: "Example Industrial Ltd.",
        sourceDocumentRef: "AR-AGING-2026-Q4",
        currency: "EUR",
        originalAmountCents: 250000,
        expenseAccountId: EXAMPLE_EXPENSE_ACCOUNT_ID,
        provisionAccountId: EXAMPLE_PROVISION_ACCOUNT_ID,
        effectiveDate: "2026-12-31",
        reviewDate: "2027-03-31",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_PROVISION_ID,
        companyIdOut: EXAMPLE_COMPANY_ID,
        provisionNumber: "PRV-2026-0001",
        kindOut: "BAD_DEBT_ALLOWANCE",
        status: "DRAFT",
        titleOut: "FY2026 overdue receivable allowance",
        descriptionOut: "50% impairment on invoices overdue more than 180 days",
        basisSummaryOut: "AR aging > 180 days at 50%",
        counterpartyNameOut: "Example Industrial Ltd.",
        sourceDocumentRefOut: "AR-AGING-2026-Q4",
        currencyOut: "EUR",
        originalAmountCentsOut: 250000,
        releasedAmountCents: 0,
        utilizedAmountCents: 0,
        remainingAmountCents: 250000,
        expenseAccountIdOut: EXAMPLE_EXPENSE_ACCOUNT_ID,
        expenseAccountCode: "547",
        expenseAccountName: "Bad debt allowance expense",
        provisionAccountIdOut: EXAMPLE_PROVISION_ACCOUNT_ID,
        provisionAccountCode: "391",
        provisionAccountName: "Allowance for doubtful receivables",
        effectiveDateOut: "2026-12-31",
        reviewDateOut: "2027-03-31",
        createdAt: "2026-12-31T09:00:00.000Z",
      },
    },
  },
});

export type ProvisionsCreateRequest = typeof POST.types.RequestOutput;
export type ProvisionsCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
