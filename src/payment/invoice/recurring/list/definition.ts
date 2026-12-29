import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import recurringGet from "../[scheduleId]/get/definition";
import {
  RECURRING_FREQUENCIES,
  recurringFrequencyOptions,
  RecurringStatus,
  RecurringStatusDB,
  RecurringStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  RECURRING_EXAMPLE_IDS,
  recurringErrorTypes,
  recurringRoles,
} from "../shared/endpoint-basics";

const RecurringListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringListWidget })),
);

const RecurringListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringListControls })),
);

const fields = customWidgetObject({
  render: RecurringListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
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
      schema: z.enum(RecurringStatusDB).optional(),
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
          customerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId" as const,
            schema: z.string(),
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.title" as const,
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
            label: "fields.nextRunDate" as const,
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.total" as const,
            schema: z.number(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: RecurringStatusOptions,
            schema: z.enum(RecurringStatusDB),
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
  aliases: ["recurring-invoices"],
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
        reference: "title",
        priority: ["nextRunDate", "status", "total"],
      },
      columns: [
        "customerName",
        "title",
        "frequency",
        "nextRunDate",
        "total",
        "status",
      ],
      money: [{ field: "total", currency: "currency" }],
      filters: ["search", "status"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      savable: ["status"],
      presets: [
        {
          id: "active",
          title: "enums.status.active",
          request: { status: RecurringStatus.ACTIVE },
        },
        {
          id: "paused",
          title: "enums.status.paused",
          request: { status: RecurringStatus.PAUSED },
        },
      ],
      empty: { title: "recurring.empty", hint: "recurring.emptyHint" },
      controls: RecurringListControls,
      open: resourceViewRef(fields, "schedules", recurringGet.GET, {
        urlPathParams: { scheduleId: "id" },
      }),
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
        schedules: [
          {
            id: RECURRING_EXAMPLE_IDS.schedule,
            customerName: "Example Retail GmbH",
            title: "Website care",
            frequency: "MONTHLY",
            nextRunDate: "2027-01-01",
            currency: "EUR",
            total: 178.5,
            status: RecurringStatus.ACTIVE,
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
