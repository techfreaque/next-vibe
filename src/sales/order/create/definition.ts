/**
 * Sales Order Create
 * POST: create a draft sales order for a customer partner with its lines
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
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  SalesInvoiceStatusDB,
  SalesInvoiceStatusOptions,
  SalesOrderStatusDB,
  SalesOrderStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
  salesLineInputSchema,
} from "../shared/endpoint-basics";

const OrderCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "order", "create"],
  aliases: ["sales-order-create"],
  title: "orderCreate.title" as const,
  titleShort: "orderCreate.titleShort" as const,
  description: "orderCreate.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "file-plus" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
  allowedRoles: salesAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
  },
  options: { formOptions: { persistForm: false } },

  fields: customWidgetObject({
    render: OrderCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
        columns: 6,
        schema: z.uuid(),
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
        schema: z.uuid(),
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
        schema: z.uuid().optional(),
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
        schema: z.uuid().optional(),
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
        schema: z.uuid().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency.label" as const,
        description: "fields.currency.description" as const,
        placeholder: "fields.currency.placeholder" as const,
        columns: 4,
        schema: z.enum(CurrenciesArr).optional(),
      }),
      commitmentDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.commitmentDate.label" as const,
        description: "fields.commitmentDate.description" as const,
        placeholder: "fields.commitmentDate.placeholder" as const,
        columns: 4,
        schema: accountingDateSchema.optional(),
      }),
      paymentTermsDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.paymentTermsDays.label" as const,
        description: "fields.paymentTermsDays.description" as const,
        placeholder: "fields.paymentTermsDays.placeholder" as const,
        columns: 4,
        schema: z.coerce.number().int().min(0).max(365).optional(),
      }),
      customerReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.customerReference.label" as const,
        description: "fields.customerReference.description" as const,
        placeholder: "fields.customerReference.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(120).optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes.label" as const,
        description: "fields.notes.description" as const,
        placeholder: "fields.notes.placeholder" as const,
        columns: 12,
        schema: z.string().trim().max(2000).optional(),
      }),
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.lines.label" as const,
        description: "fields.lines.description" as const,
        schema: z
          .array(
            salesLineInputSchema.extend({
              unitPrice: salesLineInputSchema.shape.unitPrice.optional(),
            }),
          )
          .max(200)
          .default([]),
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
          invoiceStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.invoiceStatus" as const,
            enumOptions: SalesInvoiceStatusOptions,
            schema: z.enum(SalesInvoiceStatusDB),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.currency" as const,
            schema: z.string(),
          }),
          subtotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.subtotal" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.taxAmount" as const,
            schema: z.number(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.total" as const,
            schema: z.number(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATETIME,
            label: "response.createdAt" as const,
            schema: dateSchema,
          }),
        },
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderCreate.success.title" as const,
    description: "orderCreate.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: SALES_EXAMPLE_IDS.company,
        partnerId: SALES_EXAMPLE_IDS.partner,
        warehouseId: SALES_EXAMPLE_IDS.warehouse,
        currency: "EUR",
        paymentTermsDays: 14,
        customerReference: "PO 4711",
        lines: [
          {
            productId: SALES_EXAMPLE_IDS.product,
            description: "Oak table 180 cm",
            quantity: 2,
            unitPrice: 450,
            discountPercent: 10,
            taxRate: 0.19,
          },
          {
            description: "Assembly on site",
            quantity: 3,
            unitPrice: 60,
            discountPercent: 0,
            taxRate: 0.19,
          },
        ],
      },
    },
    responses: {
      default: {
        order: {
          id: SALES_EXAMPLE_IDS.order,
          orderNumber: "SO-2026-0001",
          status: "enums.orderStatus.draft",
          invoiceStatus: "enums.invoiceStatus.nothing",
          currency: "EUR",
          subtotal: 990,
          taxAmount: 188.1,
          total: 1178.1,
          createdAt: new Date("2026-12-07T09:00:00.000Z"),
        },
      },
    },
  },
});

export type SalesOrderCreateRequestOutput = typeof POST.types.RequestOutput;
export type SalesOrderCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
