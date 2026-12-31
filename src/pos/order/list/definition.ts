/**
 * POS Order List API Route Definition
 * Lists orders for a session with optional status filter and pagination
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
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { collectionAmountSchema } from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import { posAllowedRoles } from "@/pos/allowed-roles";

import {
  PosOrderStatus,
  PosOrderStatusDB,
  PosOrderStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import orderGet from "../[orderId]/get/definition";
import { POS_ORDER_LIST_ALIAS } from "./constants";

const PosOrderListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PosOrderListWidget })),
);

const fields = customWidgetObject({
  render: PosOrderListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(
      scopedTranslation,
      "figureNames.collectionSummary",
    ),
    summarySessionId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "orderList.get.sessionId.label",
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    summaryStatus: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "orderList.get.status.label",
      options: PosOrderStatusOptions,
      hidden: true,
      includeInCacheKey: true,
      schema: z.enum(PosOrderStatusDB).optional(),
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "orderList.get.companyId.label",
      description: "orderList.get.companyId.description",
      hidden: true,
      schema: z.uuid().optional(),
    }),
    receiptNumber: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "orderList.get.widget.receiptNumber",
      description: "orderList.get.widget.receiptNumberHint",
      schema: z.string().trim().max(100).optional(),
    }),
    completedOn: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "shared.salesDate",
      description: "orderList.get.widget.completedOnHint",
      schema: z.iso.date().optional(),
    }),
    input: objectOptionalField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      layoutType: LayoutType.GRID_2_COLUMNS,
      usage: { request: "data" },
      children: {
        sessionId: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.TEXT,
          label: "orderList.get.sessionId.label",
          description: "orderList.get.sessionId.description",
          schema: z.uuid().optional(),
        }),
        status: requestField(scopedTranslation, {
          type: WidgetType.FORM_FIELD,
          fieldType: FieldDataType.SELECT,
          label: "orderList.get.status.label",
          description: "orderList.get.status.description",
          placeholder: "orderList.get.status.placeholder",
          options: PosOrderStatusOptions,
          schema: z.enum(PosOrderStatusDB).optional(),
        }),
      },
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "orderList.get.page.label",
      description: "orderList.get.page.description",
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "orderList.get.pageSize.label",
      description: "orderList.get.pageSize.description",
      schema: z.number().int().min(1).max(100).optional(),
    }),

    count: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.response.count",
      schema: z.number(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.companyId.label",
      hidden: true,
      schema: z.uuid().nullable().optional(),
    }),
    totals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.response.total",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "orderList.get.response.status",
      hidden: true,
      schema: z.record(z.string(), z.number()).optional(),
    }),

    orders: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          orderNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.orderNumber",
            schema: z.string(),
          }),
          products: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.products",
            schema: z.string().optional(),
          }),
          refundedTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.refundedTotal",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().optional(),
          }),
          sessionId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.sessionId",
            hidden: true,
            schema: z.uuid(),
          }),
          terminalName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.terminalName",
            schema: z.string().optional(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "orderList.get.response.status",
            options: PosOrderStatusOptions,
            schema: z.enum(PosOrderStatusDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.currency",
            schema: z.string(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.total",
            fieldType: FieldDataType.NUMBER,
            schema: z.number(),
          }),
          completedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.widget.completedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().optional(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "orderList.get.response.createdAt",
            fieldType: FieldDataType.DATETIME,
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
  path: ["pos", "order", "list"],
  aliases: [POS_ORDER_LIST_ALIAS] as const,
  title: "orderList.get.title",
  titleShort: "orderList.get.titleShort" as const,
  description: "orderList.get.description",
  category: "pos",
  subCategory: "POS: Orders",
  tags: ["tags.pos", "tags.order", "tags.list"],
  allowedRoles: posAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN],
  icon: "list",

  fields,
  ui: {
    kind: "collection",
    recordOf: "pos-order",
    scope: "company",
    view: {
      rows: "orders",
      identity: "id",
      title: "orderNumber",
      presentation: {
        heading: "products",
        wrapTitle: true,
        reference: "orderNumber",
        priority: [
          "createdAt",
          "status",
          "total",
          "refundedTotal",
          "terminalName",
        ],
      },
      columns: [
        "orderNumber",
        "products",
        "terminalName",
        "total",
        "refundedTotal",
        "createdAt",
        "completedAt",
        "status",
      ],
      filters: ["receiptNumber", "input.status", "completedOn"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "count",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: {
        field: "status",
        filter: "input.status",
        counts: "statusCounts",
      },
      // Voided sales stay out of the totals unless that status is picked.
      sums: [{ field: "total", currency: "currency", total: "totals" }],
      money: [{ field: "refundedTotal", currency: "currency" }],
      savable: ["input.status"],
      // Sales come from the till, not from a form here.
      create: false,
      presets: [
        {
          id: "completed",
          title: "enums.orderStatus.completed",
          request: { "input.status": PosOrderStatus.COMPLETED },
        },
        {
          id: "open",
          title: "enums.orderStatus.open",
          request: { "input.status": PosOrderStatus.OPEN },
        },
        {
          id: "voided",
          title: "enums.orderStatus.voided",
          request: { "input.status": PosOrderStatus.VOIDED },
        },
      ],
      empty: {
        title: "orderList.get.widget.empty",
        hint: "orderList.get.widget.emptyHint",
      },
      open: resourceViewRef(fields, "orders", orderGet.GET, {
        urlPathParams: { orderId: "id" },
      }),
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "orderList.get.errors.validation.title",
      description: "orderList.get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "orderList.get.errors.unauthorized.title",
      description: "orderList.get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "orderList.get.errors.forbidden.title",
      description: "orderList.get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "orderList.get.errors.conflict.title",
      description: "orderList.get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "orderList.get.errors.server.title",
      description: "orderList.get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "orderList.get.errors.unknown.title",
      description: "orderList.get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "orderList.get.errors.network.title",
      description: "orderList.get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "orderList.get.errors.notFound.title",
      description: "orderList.get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "orderList.get.errors.unsavedChanges.title",
      description: "orderList.get.errors.unsavedChanges.description",
    },
  },

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 250,
    },
  },

  successTypes: {
    title: "orderList.get.success.title",
    description: "orderList.get.success.description",
  },

  examples: {
    requests: {
      default: {
        input: {
          sessionId: "ccddee00-e89b-12d3-a456-426614174002",
          status: undefined,
        },
        page: 1,
        pageSize: 20,
      },
    },
    responses: {
      default: {
        count: 0,
        orders: [],
      },
    },
  },
});

export type PosOrderListRequestOutput = typeof GET.types.RequestOutput;
export type PosOrderListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
