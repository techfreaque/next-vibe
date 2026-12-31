import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { PaymentProviderDB } from "@/payment/enum";
import subscriptions from "@/subscription/admin/list/definition";
import { SubscriptionPlanDB } from "@/subscription/enum";

import invoiceGet from "../../[invoiceId]/get/definition";
import recurringGet from "../[scheduleId]/get/definition";
import {
  RECURRING_FREQUENCIES,
  recurringFrequencyOptions,
  RecurringListStatusDB,
  RecurringStatus,
  RecurringStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  RECURRING_EXAMPLE_IDS,
  recurringErrorTypes,
  recurringRoles,
} from "../shared/endpoint-basics";
import { RECURRING_INVOICES_ALIAS } from "./layout";

const RecurringListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringListWidget })),
);

const RecurringListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringListControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "list.monthly",
});

const fields = customWidgetObject({
  render: RecurringListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search" as const,
      includeInCacheKey: true,
      schema: z.string().trim().max(200).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: RecurringStatusOptions,
      schema: z.enum(RecurringListStatusDB).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.page",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "list.pageSize",
      includeInCacheKey: true,
      schema: z.coerce.number().int().min(1).max(100).optional(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    companyEnabled: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyEnabled" as const,
      schema: z.boolean(),
    }),
    hasRunningSchedules: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.count",
      schema: z.number(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.page",
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.pageSize",
      schema: z.number(),
    }),
    canShare: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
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
            hidden: true,
            schema: z.uuid(),
          }),
          ownScheduleId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          planId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.enum(SubscriptionPlanDB).nullable(),
          }),
          customerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId" as const,
            schema: z.string(),
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.plan",
            schema: z.string(),
          }),
          frequency: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.frequency" as const,
            options: recurringFrequencyOptions,
            schema: z.enum(RECURRING_FREQUENCIES),
          }),
          nextRunDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.next",
            schema: z.string().nullable(),
          }),
          endDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.endDate",
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: z.string().nullable(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.total" as const,
            schema: z.number().nullable(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: RecurringStatusOptions,
            schema: z.enum(RecurringListStatusDB),
          }),
          source: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.source",
            schema: z.enum(["own", ...PaymentProviderDB]),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "invoice", "recurring", "list"],
  aliases: [RECURRING_INVOICES_ALIAS],
  title: "recurring.listTitle" as const,
  titleShort: "recurring.listTitle" as const,
  description: "recurring.listDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "repeat" as const,
  tags: ["tags.payment" as const, "tags.recurring" as const],
  allowedRoles: recurringRoles,
  ui: {
    kind: "collection",
    scope: "company",
    recordOf: "recurring-invoice",
    view: {
      rows: "schedules",
      identity: "id",
      title: "customerName",
      presentation: {
        priority: ["nextRunDate", "frequency", "status", "total"],
      },
      columns: [
        "customerName",
        "title",
        "frequency",
        "nextRunDate",
        "total",
        "status",
        "source",
      ],
      money: [{ field: "total", currency: "currency" }],
      filters: ["search", "status"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      savable: ["status"],
      presets: [
        {
          id: "active",
          title: "enums.status.active",
          request: { status: RecurringStatus.ACTIVE },
        },
        {
          id: "overdue",
          title: "enums.status.overdue",
          request: { status: RecurringStatus.OVERDUE },
        },
        {
          id: "paused",
          title: "list.pausedOrEnding",
          request: { status: RecurringStatus.PAUSED },
        },
      ],
      empty: { title: "recurring.empty", hint: "recurring.emptyHint" },
      controls: RecurringListControls,
      open: resourceViewRef(fields, "schedules", recurringGet.GET, {
        urlPathParams: { scheduleId: { row: "ownScheduleId" } },
      }),
      actions: [
        resourceViewRef(
          fields,
          "schedules",
          subscriptions.GET,
          { data: { userId: { row: "userId" } } },
          { placement: "button", showOnPhone: true },
        ),
        resourceViewRef(fields, "schedules", invoiceGet.GET, {
          urlPathParams: { invoiceId: { row: "invoiceId" } },
        }),
      ],
    },
  },
  options: {
    formOptions: { autoSubmit: true, persistForm: false, debounceMs: 300 },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: recurringErrorTypes,
  examples: {
    requests: { default: { companyId: RECURRING_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: RECURRING_EXAMPLE_IDS.company,
        canManage: true,
        companyEnabled: true,
        hasRunningSchedules: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        canShare: true,
        schedules: [
          {
            id: RECURRING_EXAMPLE_IDS.schedule,
            ownScheduleId: RECURRING_EXAMPLE_IDS.schedule,
            userId: null,
            invoiceId: null,
            planId: null,
            customerName: "Example Retail GmbH",
            title: "Website care",
            frequency: "MONTHLY",
            nextRunDate: "2027-01-01",
            endDate: null,
            currency: "EUR",
            total: 178.5,
            status: RecurringStatus.ACTIVE,
            source: "own",
          },
        ],
      },
    },
  },
  successTypes: {
    title: "recurring.listSuccess" as const,
    description: "recurring.listDescription" as const,
  },
});

export type RecurringListRequest = typeof GET.types.RequestOutput;
export type RecurringListResponse = typeof GET.types.ResponseOutput;

export default { GET };
