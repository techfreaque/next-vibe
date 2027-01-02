/**
 * Sales Order List
 * GET: a company's sales orders with search, status filters, paging and
 * status groups (list and kanban in the Sales app).
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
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

import {
  SalesInvoiceStatus,
  SalesInvoiceStatusDB,
  SalesInvoiceStatusOptions,
  SalesOrderStatus,
  SalesOrderStatusDB,
  SalesOrderStatusOptions,
} from "../../enum";
import { type SalesTranslationKey, scopedTranslation } from "../../i18n";
import orderCancel from "../[orderId]/cancel/definition";
import orderConfirm from "../[orderId]/confirm/definition";
import orderDetail from "../[orderId]/get/definition";
import orderInvoice from "../[orderId]/invoice/definition";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
} from "../shared/endpoint-basics";
import { SALES_ORDERS_ALIAS } from "./constants";

const OrderListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderListWidget })),
);

const SalesOrderListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderListControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "response.orderDate",
});

const fields = customWidgetObject({
  render: OrderListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "response.orderDate",
      figures: "response.total",
    }),
    matchingOrders: senseFigureField(scopedTranslation, "scalar", {
      label: "figureNames.matchingOrders",
    }),
    visibleOrderValue: senseFigureField(scopedTranslation, "records", {
      label: "response.total",
      onlyOn: "ownScreen",
    }),
    orderWindow: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z
        .object({ from: z.coerce.date(), to: z.coerce.date() })
        .optional(),
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "fields.companyId.label" as const,
      description: "fields.companyId.description" as const,
      placeholder: "fields.companyId.placeholder" as const,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.status.description" as const,
      placeholder: "fields.status.placeholder" as const,
      options: SalesOrderStatusOptions,
      schema: z.enum(SalesOrderStatusDB).optional(),
    }),
    invoiceStatus: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.invoiceStatus.label" as const,
      description: "fields.invoiceStatus.description" as const,
      placeholder: "fields.invoiceStatus.placeholder" as const,
      options: SalesInvoiceStatusOptions,
      schema: z.enum(SalesInvoiceStatusDB).optional(),
    }),
    partnerId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.partnerId.label" as const,
      description: "fields.partnerId.description" as const,
      hidden: true,
      schema: z.uuid().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(100).default(50),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.lineCount" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.page.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.pageSize.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    orders: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          canConfirm: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean().optional(),
          }),
          canInvoice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean().optional(),
          }),
          canCancel: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean().optional(),
          }),
          orderNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.orderNumber" as const,
            schema: z.string(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partnerId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.partnerName" as const,
            schema: z.string(),
          }),
          customerReference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.customerReference" as const,
            schema: z.string().nullable(),
          }),
          orderDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.orderDate" as const,
            schema: dateSchema,
          }),
          commitmentDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.commitmentDate" as const,
            schema: dateSchema.nullable(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: SalesOrderStatusOptions,
            schema: z.enum(SalesOrderStatusDB),
          }),
          invoiceStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.invoiceStatus" as const,
            enumOptions: SalesInvoiceStatusOptions,
            schema: z.enum(SalesInvoiceStatusDB),
          }),
        },
      }),
    }),
  },
});

type SalesListPreset = NonNullable<
  ResourceViewConfig<SalesTranslationKey, typeof fields>["presets"]
>[number];

const presets: SalesListPreset[] = [
  {
    id: "drafts",
    title: "orderList.widget.presetDrafts",
    request: { status: SalesOrderStatus.DRAFT },
  },
  {
    id: "to-deliver",
    title: "orderList.widget.presetToDeliver",
    request: { status: SalesOrderStatus.CONFIRMED },
  },
  {
    id: "to-invoice",
    title: "orderList.widget.presetToInvoice",
    request: { invoiceStatus: SalesInvoiceStatus.TO_INVOICE },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "order", "list"],
  aliases: [SALES_ORDERS_ALIAS] as const,
  title: "orderList.title" as const,
  titleShort: "orderList.titleShort" as const,
  description: "orderList.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "list" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
  allowedRoles: salesAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
    view: {
      controls: SalesOrderListControlsLazy,
      rows: "orders",
      identity: "id",
      title: "orderNumber",
      presentation: {
        heading: "partnerName",
        reference: "orderNumber",
        priority: ["commitmentDate", "invoiceStatus", "total"],
      },
      columns: [
        "orderNumber",
        "partnerName",
        "orderDate",
        "commitmentDate",
        "total",
        "status",
        "invoiceStatus",
      ],
      filters: ["search", "status", "invoiceStatus"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status" },
      calendar: { field: "commitmentDate", basis: "date" },
      savable: ["status", "invoiceStatus"],
      presets,
      sums: [{ field: "total", currency: "currency", selectionOnly: true }],
      empty: { title: "orderList.widget.empty" },
      open: resourceViewRef(fields, "orders", orderDetail.GET, {
        urlPathParams: { orderId: "id" },
      }),
      // The next step of an order is a button; the rest stays in its menu.
      actions: [
        resourceViewRef(
          fields,
          "orders",
          orderConfirm.POST,
          { urlPathParams: { orderId: "id" } },
          {
            openForm: true,
            placement: "button",
            when: { field: "canConfirm", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "orders",
          orderInvoice.POST,
          { urlPathParams: { orderId: "id" } },
          {
            openForm: true,
            placement: "button",
            when: { field: "canInvoice", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "orders",
          orderCancel.POST,
          {
            urlPathParams: { orderId: "id" },
          },
          { when: { field: "canCancel", in: [true] } },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderList.success.title" as const,
    description: "orderList.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: SALES_EXAMPLE_IDS.company, page: 1, pageSize: 50 },
    },
    responses: {
      default: {
        selectedCompanyId: SALES_EXAMPLE_IDS.company,
        canWrite: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        orders: [
          {
            id: SALES_EXAMPLE_IDS.order,
            orderNumber: "SO-2026-0001",
            partnerId: SALES_EXAMPLE_IDS.partner,
            partnerName: "Muster Möbel GmbH",
            customerReference: "PO 4711",
            orderDate: new Date("2026-12-07T09:00:00.000Z"),
            commitmentDate: new Date("2026-12-14T00:00:00.000Z"),
            total: 1178.1,
            currency: "EUR",
            status: "enums.orderStatus.confirmed",
            invoiceStatus: "enums.invoiceStatus.toInvoice",
          },
        ],
      },
    },
  },
});

export type SalesOrderListRequestOutput = typeof GET.types.RequestOutput;
export type SalesOrderListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
