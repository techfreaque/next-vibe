import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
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

import provision from "../[provisionId]/definition";
import {
  PROVISION_KINDS,
  PROVISION_STATUSES,
  ProvisionKindOptions,
  ProvisionStatusOptions,
} from "../enum";
import { provisionErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";

const ProvisionsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionsListWidget })),
);

const ProvisionsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProvisionsControls })),
);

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

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_PROVISION_ID = "00000000-0000-4000-8000-000000000060";

export const PROVISIONS_ALIAS = "coa-provisions-list" as const;

const fields = customWidgetObject({
  render: ProvisionsListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "list.reconciliationTitle"),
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
      options: [...ProvisionKindOptions],
      schema: z.enum(PROVISION_KINDS).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: [...ProvisionStatusOptions],
      schema: z.enum(PROVISION_STATUSES).optional(),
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
    draftCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "status.DRAFT" as const,
      schema: z.number().int().nonnegative(),
    }),
    reconciliationByCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.reconciliationByCurrency" as const,
      schema: z.array(reconciliationRowSchema),
    }),
    provisions: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.provisionId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.title" as const,
            schema: z.string(),
          }),
          provisionNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.provisionNumber" as const,
            schema: z.string(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.kind" as const,
            options: [...ProvisionKindOptions],
            schema: z.enum(PROVISION_KINDS),
          }),
          counterpartyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.counterpartyName" as const,
            schema: z.string().nullable(),
          }),
          effectiveDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.effectiveDate" as const,
            schema: z.string(),
          }),
          reviewDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.reviewDate" as const,
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          originalAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.originalAmount" as const,
            schema: z.string(),
          }),
          remainingAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.remainingAmount" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...ProvisionStatusOptions],
            schema: z.enum(PROVISION_STATUSES),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "provisions", "list"],
  aliases: [PROVISIONS_ALIAS],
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
  ui: {
    kind: "collection",
    recordOf: "provision",
    scope: "company",
    view: {
      rows: "provisions",
      identity: "id",
      title: "title",
      presentation: {
        reference: "provisionNumber",
        priority: ["remainingAmount", "status", "kind", "originalAmount"],
      },
      columns: [
        "title",
        "provisionNumber",
        "kind",
        "counterpartyName",
        "effectiveDate",
        "reviewDate",
        "originalAmount",
        "remainingAmount",
        "status",
      ],
      money: [{ field: "originalAmount", currency: "currency" }],
      sums: [{ field: "remainingAmount", currency: "currency" }],
      filters: ["status", "kind"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["status", "kind"],
      presets: [
        {
          id: "drafts",
          title: "status.DRAFT",
          request: { status: "DRAFT" },
          count: "draftCount",
        },
      ],
      empty: { title: "list.empty", hint: "list.description" },
      controls: ProvisionsControls,
      open: resourceViewRef(fields, "provisions", provision.GET, {
        urlPathParams: { provisionId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: provisionErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        total: 1,
        draftCount: 0,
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
            title: "Overdue invoices 2026",
            provisionNumber: "PRV-2026-0001",
            kind: "BAD_DEBT_ALLOWANCE",
            counterpartyName: "Example Industrial Ltd.",
            effectiveDate: "2026-12-31",
            reviewDate: "2027-03-31",
            currency: "EUR",
            originalAmount: "2500.00",
            remainingAmount: "2500.00",
            status: "POSTED",
          },
        ],
      },
    },
  },
});

export type ProvisionsListRequest = typeof GET.types.RequestOutput;
export type ProvisionsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
