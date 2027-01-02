/**
 * Sales Order Update
 * PATCH: change customer, delivery address, warehouse, dates, terms or notes
 * of a DRAFT order. Lines change through the line endpoints.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { SalesOrderStatusDB, SalesOrderStatusOptions } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
  salesLineInputSchema,
} from "../../shared/endpoint-basics";

const OrderUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["sales", "order", "[orderId]", "update"],
  aliases: ["sales-order-update"],
  title: "orderUpdate.title" as const,
  titleShort: "orderUpdate.titleShort" as const,
  description: "orderUpdate.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "pencil" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
  allowedRoles: salesAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
  },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshSalesOrder } = await import("../../shared/refresh");
        await refreshSalesOrder(data.logger, data.pathParams.orderId);
      },
    },
  },

  fields: customWidgetObject({
    render: OrderUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.orderId.label" as const,
        description: "fields.orderId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "orderNumber",
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
        label: "fields.partnerId.label" as const,
        description: "fields.partnerId.description" as const,
        placeholder: "fields.partnerId.placeholder" as const,
        columns: 6,
        schema: z.uuid().optional(),
      }),
      deliveryPartnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
        label: "fields.deliveryPartnerId.label" as const,
        description: "fields.deliveryPartnerId.description" as const,
        placeholder: "fields.deliveryPartnerId.placeholder" as const,
        emptyLabel: "fields.deliveryPartnerId.placeholder" as const,
        columns: 6,
        schema: z.uuid().nullable().optional(),
      }),
      projectId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/projects/project/list/definition")).default.GET,
        labelField: "name",
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
        placeholder: "fields.projectId.placeholder" as const,
        emptyLabel: "fields.projectId.placeholder" as const,
        columns: 6,
        schema: z.uuid().nullable().optional(),
      }),
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
        label: "fields.warehouseId.label" as const,
        description: "fields.warehouseId.description" as const,
        placeholder: "fields.warehouseId.placeholder" as const,
        columns: 6,
        schema: z.uuid().nullable().optional(),
      }),
      commitmentDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.commitmentDate.label" as const,
        description: "fields.commitmentDate.description" as const,
        placeholder: "fields.commitmentDate.placeholder" as const,
        columns: 6,
        schema: accountingDateSchema.nullable().optional(),
      }),
      paymentTermsDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.paymentTermsDays.label" as const,
        description: "fields.paymentTermsDays.description" as const,
        placeholder: "fields.paymentTermsDays.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().int().min(0).max(365).nullable().optional(),
      }),
      customerReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.customerReference.label" as const,
        description: "fields.customerReference.description" as const,
        placeholder: "fields.customerReference.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(120).nullable().optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes.label" as const,
        description: "fields.notes.description" as const,
        placeholder: "fields.notes.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(2000).nullable().optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.lines.label" as const,
        description: "fields.lines.replaceDescription" as const,
        schema: z
          .array(
            salesLineInputSchema.extend({
              unitPrice: salesLineInputSchema.shape.unitPrice.optional(),
            }),
          )
          .max(200)
          .optional(),
      }),

      order: objectField(scopedTranslation, {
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
          orderNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.orderNumber" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.status" as const,
            enumOptions: SalesOrderStatusOptions,
            schema: z.enum(SalesOrderStatusDB),
          }),
          paymentTermsDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.paymentTermsDays" as const,
            schema: z.number().nullable(),
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderUpdate.success.title" as const,
    description: "orderUpdate.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    requests: {
      default: { customerReference: "PO 4712", paymentTermsDays: 30 },
    },
    responses: {
      default: {
        order: {
          id: SALES_EXAMPLE_IDS.order,
          orderNumber: "SO-2026-0001",
          status: "enums.orderStatus.draft",
          paymentTermsDays: 30,
        },
      },
    },
  },
});

export type SalesOrderUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type SalesOrderUpdateResponseOutput = typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;
