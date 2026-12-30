import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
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

import findingGet from "../[findingId]/definition";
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
import { AUDIT_CONTROLS_LIST_ALIAS } from "./layout";

const AuditControlsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditControlsListWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FINDING_ID = "00000000-0000-4000-8000-000000000090";

const AuditControlsListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditControlsListControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.summary",
});

const fields = customWidgetObject({
  render: AuditControlsListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.summary",
      figures: "fields.summary",
    }),
    profileStatus: senseFigureField(scopedTranslation, "status", {
      label: "fields.profileConfigured",
    }),
    openHigh: senseFigureField(scopedTranslation, "scalar", {
      label: "list.openHigh",
    }),
    openMedium: senseFigureField(scopedTranslation, "scalar", {
      label: "list.openMedium",
    }),
    openLow: senseFigureField(scopedTranslation, "scalar", {
      label: "list.openLow",
    }),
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

    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(200).default(50),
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
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.status" as const,
      hidden: true,
      schema: z.record(z.string(), z.number()),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.total" as const,
      schema: z.number().int().nonnegative(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().min(1),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().min(1),
    }),
    findings: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: auditFindingDtoSchema.shape.id,
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.finding" as const,
            schema: auditFindingDtoSchema.shape.title,
          }),
          summary: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.details" as const,
            schema: auditFindingDtoSchema.shape.summary,
          }),
          ruleCode: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.ruleCode",
            hidden: true,
            options: [...auditRuleOptions],
            schema: auditFindingDtoSchema.shape.ruleCode,
          }),
          severity: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.severity",
            options: [...auditSeverityOptions],
            schema: auditFindingDtoSchema.shape.severity,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: [...auditStatusOptions],
            schema: auditFindingDtoSchema.shape.status,
          }),
          detectedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.detectedLabel" as const,
            fieldType: FieldDataType.DATE,
            schema: auditFindingDtoSchema.shape.detectedAt,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "audit-controls", "list"],
  aliases: [AUDIT_CONTROLS_LIST_ALIAS],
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
  ui: {
    kind: "collection",
    recordOf: "audit-finding",
    scope: "company",
    view: {
      rows: "findings",
      identity: "id",
      title: "title",
      presentation: { priority: ["severity", "status", "summary"] },
      columns: ["title", "summary", "severity", "status", "detectedAt"],
      filters: ["status", "severity", "ruleCode"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "scopeCompanyId" },
      group: {
        field: "status",
        filter: "status",
        counts: "statusCounts",
        tabs: true,
      },
      savable: ["status", "severity", "ruleCode"],
      create: false,
      empty: { title: "list.empty", hint: "list.emptyHint" },
      controls: AuditControlsListControlsLazy,
      open: resourceViewRef(fields, "findings", findingGet.GET, {
        urlPathParams: { findingId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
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
        statusCounts: { OPEN: 1 },
        currentPage: 1,
        pageSizeApplied: 50,
        findings: [
          {
            id: EXAMPLE_FINDING_ID,
            title: "Supplier bank account changed",
            summary:
              "Bill BILL-2026-014 from Example Supplies Ltd. uses a different bank account than the last approved bill.",
            ruleCode: "SUPPLIER_IBAN_CHANGE",
            severity: "HIGH",
            status: "OPEN",
            detectedAt: "2026-12-07T09:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type AuditControlsListRequest = typeof GET.types.RequestOutput;
export type AuditControlsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
