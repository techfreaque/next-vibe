import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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

import accrualSchedule from "../[scheduleId]/definition";
import {
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
  AccrualKindOptions,
  AccrualStatusOptions,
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

const AccrualsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AccrualsControls })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_SCHEDULE_ID = "00000000-0000-4000-8000-000000000050";

const fields = customWidgetObject({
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
    kind: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.kind" as const,
      includeInCacheKey: true,
      options: [...AccrualKindOptions],
      schema: z.enum(ACCRUAL_SCHEDULE_KINDS).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: [...AccrualStatusOptions],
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
    activeCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "scheduleStatus.ACTIVE" as const,
      schema: z.number().int().nonnegative(),
    }),
    completedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "scheduleStatus.COMPLETED" as const,
      schema: z.number().int().nonnegative(),
    }),
    schedules: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.scheduleNumber" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name" as const,
            schema: z.string(),
          }),
          scheduleNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.scheduleNumber" as const,
            schema: z.string(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.kind" as const,
            options: [...AccrualKindOptions],
            schema: z.enum(ACCRUAL_SCHEDULE_KINDS),
          }),
          startMonth: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.startMonth" as const,
            schema: z.string(),
          }),
          installmentCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.installmentCount" as const,
            schema: z.number().int(),
          }),
          postedCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.postedInstallments" as const,
            schema: z.number().int(),
          }),
          pendingCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.pendingInstallments" as const,
            schema: z.number().int(),
          }),
          autoPost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.autoPost" as const,
            schema: z.boolean(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          totalAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalAmount" as const,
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
            options: [...AccrualStatusOptions],
            schema: z.enum(ACCRUAL_SCHEDULE_STATUSES),
          }),
        },
      }),
    }),
  },
});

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
  ui: {
    kind: "collection",
    recordOf: "accrual-schedule",
    scope: "company",
    view: {
      rows: "schedules",
      identity: "id",
      title: "name",
      presentation: {
        reference: "scheduleNumber",
        priority: ["pendingCount", "remainingAmount", "status", "totalAmount"],
      },
      columns: [
        "name",
        "scheduleNumber",
        "kind",
        "startMonth",
        "installmentCount",
        "postedCount",
        "pendingCount",
        "totalAmount",
        "remainingAmount",
        "status",
      ],
      money: [
        { field: "totalAmount", currency: "currency" },
        { field: "remainingAmount", currency: "currency" },
      ],
      filters: ["status", "kind"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["status", "kind"],
      presets: [
        {
          id: "active",
          title: "list.activeSchedules",
          request: { status: "ACTIVE" },
          count: "activeCount",
        },
        {
          id: "completed",
          title: "scheduleStatus.COMPLETED",
          request: { status: "COMPLETED" },
          count: "completedCount",
        },
      ],
      empty: { title: "list.empty", hint: "list.description" },
      controls: AccrualsControls,
      open: resourceViewRef(fields, "schedules", accrualSchedule.GET, {
        urlPathParams: { scheduleId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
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
        activeCount: 1,
        completedCount: 0,
        schedules: [
          {
            id: EXAMPLE_SCHEDULE_ID,
            scheduleNumber: "ACC-2026-0001",
            kind: "PREPAID_EXPENSE",
            name: "Annual insurance",
            startMonth: "2026-01",
            autoPost: false,
            status: "ACTIVE",
            installmentCount: 3,
            postedCount: 0,
            pendingCount: 3,
            currency: "EUR",
            totalAmount: "100.00",
            remainingAmount: "100.00",
          },
        ],
      },
    },
  },
});

export type AccrualsListRequest = typeof GET.types.RequestOutput;
export type AccrualsListResponse = typeof GET.types.ResponseOutput;

export default { GET };
