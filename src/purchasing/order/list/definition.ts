/**
 * Purchase Order List API Route Definition
 * GET — list purchase orders for a company
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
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
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import { purchasingAllowedRoles } from "@/purchasing/allowed-roles";

import {
  PurchaseOrderStatus,
  PurchaseOrderStatusDB,
  PurchaseOrderStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import orderDetail from "../[poId]/get/definition";
import { PURCHASING_ORDERS_ALIAS } from "./constants";

const OrderListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.OrderListWidget })),
);

const OrderListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.OrderListControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "orderList.get.response.createdAt",
});

const fields = customWidgetObject({
  render: OrderListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "orderList.get.response.createdAt",
      figures: "orderList.get.response.total",
    }),
    ordersNeedingAttention: senseFigureField(scopedTranslation, "scalar", {
      label: "orderList.get.widget.attentionTitle",
    }),
    ordersReadyToBill: senseFigureField(scopedTranslation, "scalar", {
      label: "orderList.get.widget.readyToBill",
    }),
    overdueOrders: senseFigureField(scopedTranslation, "scalar", {
      label: "figureNames.overdueOrders",
    }),
    orderTotalsByCurrency: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.orderTotalsByCurrency",
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "orderList.get.companyId.label" as const,
      description: "orderList.get.companyId.description" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "orderList.get.search.label" as const,
      description: "orderList.get.search.description" as const,
      placeholder: "orderList.get.search.placeholder" as const,
      schema: z.string().trim().max(100).optional(),
    }),
    vendorId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "orderList.get.response.vendorId",
      hidden: true,
      schema: z.uuid().optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "orderList.get.status.label" as const,
      description: "orderList.get.status.description" as const,
      options: PurchaseOrderStatusOptions,
      schema: z.enum(PurchaseOrderStatusDB).optional(),
    }),
    eligibleStatuses: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT_ARRAY,
      label: "orderList.get.status.label" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.array(z.enum(PurchaseOrderStatusDB)).min(1).optional(),
    }),
    readyToBill: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "orderList.get.widget.readyToBill",
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    outstanding: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "deliveryProgress.openDeliveries",
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    overdue: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "orderList.get.lateDeliveries" as const,
      schema: z.boolean().optional(),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable().optional(),
    }),
    totals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.response.total" as const,
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.response.status" as const,
      hidden: true,
      schema: z.record(z.string(), z.number()).optional(),
    }),
    result: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          poNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.poNumber" as const,
            schema: z.string(),
          }),
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.vendorId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          vendorName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.vendorName" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "orderList.get.response.status" as const,
            options: PurchaseOrderStatusOptions,
            schema: z.enum(PurchaseOrderStatusDB),
          }),
          readyToBill: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.widget.readyToBill",
            hidden: true,
            schema: z.boolean().optional(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.currency" as const,
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.total" as const,
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          outstandingItems: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "deliveryProgress.openItems",
            schema: z.string().optional(),
          }),
          outstandingValue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "deliveryProgress.openAmount",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().optional(),
          }),
          expectedDeliveryDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.expectedDeliveryDate" as const,
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date().nullable(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.createdAt" as const,
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "order", "list"],
  aliases: [PURCHASING_ORDERS_ALIAS] as const,
  title: "orderList.get.title" as const,
  titleShort: "orderList.get.titleShort" as const,
  description: "orderList.get.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Orders",
  icon: "file-text" as const,
  tags: [
    "tags.purchasing" as const,
    "tags.order" as const,
    "tags.list" as const,
  ],
  allowedRoles: purchasingAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "purchase-order",
    scope: "company",
    view: {
      controls: OrderListControlsLazy,
      rows: "result" as const,
      identity: "id",
      title: "poNumber",
      presentation: {
        heading: "vendorName",
        reference: "poNumber",
        priority: [
          "outstandingItems",
          "outstandingValue",
          "expectedDeliveryDate",
          "status",
          "total",
        ],
      },
      // Kanban cards show the first three facts after the title: supplier,
      // delivery date and amount; the created date only matters in the table.
      columns: [
        "poNumber",
        "vendorName",
        "expectedDeliveryDate",
        "outstandingItems",
        "outstandingValue",
        "total",
        "status",
        "createdAt",
      ],
      filters: ["search", "status", "outstanding", "overdue", "readyToBill"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "status", filter: "status", counts: "statusCounts" },
      sums: [{ field: "total", currency: "currency", selectionOnly: true }],
      money: [{ field: "outstandingValue", currency: "currency" }],
      calendar: { field: "expectedDeliveryDate", basis: "date" },
      savable: ["status", "outstanding", "overdue", "readyToBill"],
      presets: [
        {
          id: "outstanding",
          title: "deliveryProgress.openShort",
          request: { outstanding: true },
        },
        {
          id: "late",
          title: "deliveryProgress.lateShort",
          request: { overdue: true },
        },
        {
          id: "ready-to-bill",
          title: "deliveryProgress.billShort",
          request: { readyToBill: true },
        },
      ],
      empty: { title: "orderList.get.widget.empty" },
      open: resourceViewRef(fields, "result", orderDetail.GET, {
        urlPathParams: { poId: "id" },
      }),
    },
  },

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "orderList.get.errors.validation.title" as const,
      description: "orderList.get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "orderList.get.errors.unauthorized.title" as const,
      description: "orderList.get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "orderList.get.errors.forbidden.title" as const,
      description: "orderList.get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "orderList.get.errors.conflict.title" as const,
      description: "orderList.get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "orderList.get.errors.server.title" as const,
      description: "orderList.get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "orderList.get.errors.unknown.title" as const,
      description: "orderList.get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "orderList.get.errors.network.title" as const,
      description: "orderList.get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "orderList.get.errors.notFound.title" as const,
      description: "orderList.get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "orderList.get.errors.unsavedChanges.title" as const,
      description: "orderList.get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "orderList.get.success.title" as const,
    description: "orderList.get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: undefined,
        status: undefined,
      },
    },
    responses: {
      default: {
        selectedCompanyId: null,
        totals: [{ currency: "EUR", amount: "1190.0000" }],
        statusCounts: { [PurchaseOrderStatus.DRAFT]: 1 },
        result: [
          {
            id: "789e1234-e89b-12d3-a456-426614174000",
            poNumber: "PO-2024-0001",
            vendorId: "456e7890-e89b-12d3-a456-426614174000",
            vendorName: "Acme GmbH",
            status: PurchaseOrderStatus.DRAFT,
            currency: "EUR",
            total: 1190.0,
            expectedDeliveryDate: null,
            createdAt: new Date("2024-06-01"),
          },
        ],
      },
    },
  },
});

export type OrderListRequestOutput = typeof GET.types.RequestOutput;
export type OrderListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
