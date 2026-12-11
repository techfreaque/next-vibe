import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { auditControlsEndpointErrors } from "../endpoint-errors";
import {
  AUDIT_CONTROL_RULES,
  AUDIT_FINDING_SEVERITIES,
  AUDIT_FINDING_STATUSES,
  auditFindingDtoSchema,
  auditRuleOptions,
  auditSeverityOptions,
  auditSeveritySummarySchema,
  auditStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const AuditControlsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditControlsListWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FINDING_ID = "00000000-0000-4000-8000-000000000090";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "audit-controls", "list"],
  aliases: ["audit-controls-list"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "shield" as const,
  tags: [
    "tags.audit" as const,
    "tags.anomalyDetection" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "collection", recordOf: "audit-finding", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: AuditControlsListWidgetLazy,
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
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...auditStatusOptions],
        schema: z.enum(AUDIT_FINDING_STATUSES).optional(),
      }),
      severity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.severity" as const,
        includeInCacheKey: true,
        options: [...auditSeverityOptions],
        schema: z.enum(AUDIT_FINDING_SEVERITIES).optional(),
      }),
      ruleCode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.ruleCode" as const,
        includeInCacheKey: true,
        options: [...auditRuleOptions],
        schema: z.enum(AUDIT_CONTROL_RULES).optional(),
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
      profileConfigured: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileConfigured" as const,
        schema: z.boolean(),
      }),
      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileId" as const,
        schema: z.string().nullable(),
      }),
      notConfiguredReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.enum(["country", "currency"]).nullable(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.summary" as const,
        schema: auditSeveritySummarySchema,
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int().nonnegative(),
      }),
      findings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.findings" as const,
        schema: z.array(auditFindingDtoSchema),
      }),
    },
  }),
  errorTypes: auditControlsEndpointErrors,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        status: "OPEN",
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        profileConfigured: true,
        profileId: "SK_AUDIT_CONTROLS_DRAFT_2026",
        notConfiguredReason: null,
        summary: {
          openHigh: 1,
          openMedium: 0,
          openLow: 0,
          openTotal: 1,
          investigatingTotal: 0,
          resolvedValidTotal: 0,
          confirmedIssueTotal: 0,
          total: 1,
        },
        total: 1,
        findings: [
          {
            id: EXAMPLE_FINDING_ID,
            companyId: EXAMPLE_COMPANY_ID,
            ruleCode: "SUPPLIER_IBAN_CHANGE",
            severity: "HIGH",
            status: "OPEN",
            fingerprint:
              "9f2c1d0e8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d",
            periodFrom: "2026-01-01",
            periodTo: "2026-12-31",
            entityType: "SUPPLIER_BILL",
            entityId: "00000000-0000-4000-8000-000000000091",
            title: "Supplier bank account changed",
            summary:
              "Bill BILL-2026-014 from Example Supplies Ltd. uses a different bank account than the last approved bill.",
            evidence: {
              subKinds: ["IBAN_CHANGED"],
              supplierName: "Example Supplies Ltd.",
              billNumber: "BILL-2026-014",
              previousIban: "XX00EXAMPLE0000000001",
              newIban: "XX00EXAMPLE0000000002",
              amount: 1200,
              currency: "EUR",
            },
            resolutionNote: null,
            resolvedByUserId: null,
            resolvedAt: null,
            detectedAt: "2026-12-07T09:00:00.000Z",
            updatedAt: "2026-12-07T09:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type AuditControlsListRequest = typeof GET.types.RequestOutput;
export type AuditControlsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
