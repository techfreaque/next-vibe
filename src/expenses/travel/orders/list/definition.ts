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

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";
import expenseReportGet from "@/expenses/report/[reportId]/get/definition";

import {
  TravelOrderStatus,
  TravelOrderStatusDB,
  TravelOrderStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  TRAVEL_ORDERS_ALIAS,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../shared/endpoint-basics";
import travelOrderDecide from "../[orderId]/decide/definition";
import travelOrderGet from "../[orderId]/get/definition";
import travelOrderSettle from "../[orderId]/settle/definition";
import {
  EXAMPLE_ORDER_ROW,
  travelOrderRowFields,
} from "../shared/order-fields";

/** Newest trips a list reads at once. */
export const TRAVEL_ORDERS_LIMIT = 500;

const TravelOrdersListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrdersListWidget })),
);

const TravelOrdersListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrdersListControls })),
);

const fields = customWidgetObject({
  render: TravelOrdersListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      schema: z.uuid(),
      includeInCacheKey: true,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "list.search" as const,
      placeholder: "list.search" as const,
      schema: z.string().trim().max(160).optional(),
      includeInCacheKey: true,
    }),
    from: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "list.from" as const,
      schema: accountingDateSchema.optional(),
      includeInCacheKey: true,
    }),
    to: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "list.to" as const,
      schema: accountingDateSchema.optional(),
      includeInCacheKey: true,
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      options: TravelOrderStatusOptions,
      schema: z.enum(TravelOrderStatusDB).optional(),
      includeInCacheKey: true,
    }),

    profileId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.profileId" as const,
      schema: z.string(),
    }),
    orders: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: travelOrderRowFields,
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["expenses", "travel", "orders", "list"],
  aliases: [TRAVEL_ORDERS_ALIAS],
  allowedRoles: travelAllowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "map" as const,
  tags: ["tags.travel" as const],
  ui: {
    kind: "collection",
    recordOf: "travel-order",
    scope: "company",
    view: {
      controls: TravelOrdersListControls,
      rows: "orders" as const,
      identity: "id",
      title: "orderNumber",
      presentation: {
        heading: "destination",
        reference: "orderNumber",
        priority: [
          "employeeName",
          "purpose",
          "departAt",
          "returnAt",
          "status",
          "total",
        ],
      },
      columns: [
        "orderNumber",
        "employeeName",
        "destination",
        "purpose",
        "departAt",
        "returnAt",
        "total",
        "status",
      ],
      money: [{ field: "total", currency: "currency" }],
      filters: ["search", "status", "from", "to"],
      paging: { kind: "complete", max: TRAVEL_ORDERS_LIMIT },
      company: { request: "companyId" },
      group: { field: "status", filter: "status" },
      calendar: { field: "departAt", basis: "date" },
      savable: ["status"],
      presets: [
        {
          id: "requested",
          title: "enums.status.requested",
          request: { status: TravelOrderStatus.REQUESTED },
        },
        {
          id: "approved",
          title: "enums.status.approved",
          request: { status: TravelOrderStatus.APPROVED },
        },
        {
          id: "settled",
          title: "enums.status.settled",
          request: { status: TravelOrderStatus.SETTLED },
        },
        {
          id: "rejected",
          title: "enums.status.rejected",
          request: { status: TravelOrderStatus.REJECTED },
        },
        {
          id: "withdrawn",
          title: "enums.status.withdrawn",
          request: { status: TravelOrderStatus.WITHDRAWN },
        },
      ],
      empty: { title: "list.empty", hint: "create.description" },
      open: resourceViewRef(fields, "orders", travelOrderGet.GET, {
        urlPathParams: { orderId: "id" },
      }),
      related: [
        resourceViewRef(fields, "orders", expenseReportGet.GET, {
          urlPathParams: { reportId: { row: "expenseReportId" } },
        }),
      ],
      actions: [
        resourceViewRef(
          fields,
          "orders",
          travelOrderDecide.POST,
          { urlPathParams: { orderId: "id" } },
          {
            ask: ["decision"],
            openForm: true,
            placement: "button",
            when: { field: "canDecide", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "orders",
          travelOrderSettle.POST,
          { urlPathParams: { orderId: "id" } },
          {
            openForm: true,
            placement: "button",
            when: { field: "canSettle", in: [true] },
          },
        ),
      ],
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields,
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        profileId: "SK_TRAVEL_DRAFT_2026",
        orders: [EXAMPLE_ORDER_ROW],
      },
    },
  },
});

export type TravelOrdersListRequest = typeof GET.types.RequestOutput;
export type TravelOrdersListResponse = typeof GET.types.ResponseOutput;

export default { GET };
