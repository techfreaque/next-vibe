/**
 * Sales Order Get
 * GET: one order with its lines, deliveries and invoices (Odoo form view).
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { lineShapeOutput } from "@/finance/line-shape";

import {
  SalesDeliveryKind,
  SalesDeliveryKindDB,
  SalesInvoiceStatus,
  SalesInvoiceStatusDB,
  SalesInvoiceStatusOptions,
  SalesOrderInvoiceKindDB,
  SalesOrderStatus,
  SalesOrderStatusDB,
  SalesOrderStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  SALES_EXAMPLE_IDS,
  salesAllowedRoles,
  salesErrorTypes,
} from "../../shared/endpoint-basics";

const OrderGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesOrderGetWidget })),
);

const lineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid().nullable(),
  description: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  discountPercent: z.number(),
  taxRate: z.number(),
  taxAmount: z.number(),
  lineTotal: z.number(),
  ...lineShapeOutput,
  quantityDelivered: z.number(),
  quantityInvoiced: z.number(),
  /** Came back without a replacement. */
  quantityReturned: z.number(),
  /** Physical product: ships from stock, invoiced by delivered quantity. */
  stocked: z.boolean(),
});

const deliverySchema = z.object({
  id: z.uuid(),
  /** DELIVERY to the customer or RETURN from them. */
  kind: z.enum(SalesDeliveryKindDB),
  deliveryNumber: z.string(),
  deliveredAt: dateSchema,
  warehouseName: z.string().nullable(),
  journalEntryId: z.uuid().nullable(),
  notes: z.string().nullable(),
  totalCogs: z.number(),
  lines: z.array(
    z.object({
      orderLineId: z.uuid(),
      quantity: z.number(),
      unitCost: z.number().nullable(),
    }),
  ),
});

const invoiceSchema = z.object({
  invoiceId: z.uuid(),
  kind: z.enum(SalesOrderInvoiceKindDB),
  amount: z.number(),
  invoiceNumber: z.string().nullable(),
  invoiceStatus: z.string().nullable(),
  invoiceTotal: z.number().nullable(),
  /** What the customer still owes on it, null while it is a draft. */
  openAmount: z.number().nullable(),
  createdAt: dateSchema,
});

/** Where the order can ship from, with the free stock of its goods. */
const warehouseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  isDefault: z.boolean(),
  blocksShortage: z.boolean(),
  stock: z.array(z.object({ productId: z.uuid(), available: z.number() })),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "order", "[orderId]", "get"],
  aliases: ["sales-order"],
  title: "orderGet.title" as const,
  titleShort: "orderGet.titleShort" as const,
  description: "orderGet.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "file-text" as const,
  tags: ["tags.sales" as const, "tags.order" as const],
  allowedRoles: salesAllowedRoles,
  ui: {
    kind: "record",
    job: "get-paid",
    recordOf: "sales-order",
    scope: "company",
  },

  fields: customWidgetObject({
    render: OrderGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      orderId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.orderId.label" as const,
        description: "fields.orderId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "orderNumber",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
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
      deliveryPartnerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.deliveryPartnerId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      shipToName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.deliveryPartnerName" as const,
        schema: z.string(),
      }),
      shipToAddress: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.deliveryPartnerId.label" as const,
        schema: z.array(z.string()),
      }),
      warehouseId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warehouseId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      warehouseName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.warehouseName" as const,
        schema: z.string().nullable(),
      }),
      estimateId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.estimateId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      orderDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "response.orderDate" as const,
        schema: dateSchema,
      }),
      projectId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.projectName" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      projectName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.projectName" as const,
        schema: z.string().nullable(),
      }),
      commitmentDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "response.commitmentDate" as const,
        schema: dateSchema.nullable(),
      }),
      customerReference: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.customerReference" as const,
        schema: z.string().nullable(),
      }),
      paymentTermsDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.paymentTermsDays" as const,
        schema: z.number().nullable(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.notes.label" as const,
        schema: z.string().nullable(),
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
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canInvoice: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canInvoice" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.lines" as const,
        schema: z.array(lineSchema),
      }),
      deliveries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.deliveries" as const,
        schema: z.array(deliverySchema),
      }),
      invoices: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.invoices" as const,
        schema: z.array(invoiceSchema),
      }),
      warehouses: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.warehouseName" as const,
        hidden: true,
        schema: z.array(warehouseSchema),
      }),
    },
  }),

  errorTypes: salesErrorTypes,

  successTypes: {
    title: "orderGet.success.title" as const,
    description: "orderGet.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { orderId: SALES_EXAMPLE_IDS.order } },
    responses: {
      default: {
        id: SALES_EXAMPLE_IDS.order,
        companyId: SALES_EXAMPLE_IDS.company,
        orderNumber: "SO-2026-0001",
        status: SalesOrderStatus.PARTIALLY_DELIVERED,
        invoiceStatus: SalesInvoiceStatus.TO_INVOICE,
        partnerId: SALES_EXAMPLE_IDS.partner,
        partnerName: "Muster Möbel GmbH",
        deliveryPartnerId: null,
        shipToName: "Muster Möbel GmbH",
        shipToAddress: ["Hauptstraße 1", "10115 Berlin", "Germany"],
        warehouseId: SALES_EXAMPLE_IDS.warehouse,
        warehouseName: "Main warehouse",
        projectId: null,
        projectName: null,
        estimateId: null,
        currency: "EUR",
        orderDate: new Date("2026-12-07T09:00:00.000Z"),
        commitmentDate: null,
        customerReference: "PO 4711",
        paymentTermsDays: 14,
        notes: null,
        subtotal: 810,
        taxAmount: 153.9,
        total: 963.9,
        canWrite: true,
        canInvoice: true,
        lines: [
          {
            id: SALES_EXAMPLE_IDS.line,
            productId: SALES_EXAMPLE_IDS.product,
            description: "Oak table 180 cm",
            quantity: 2,
            unitPrice: 450,
            unit: "H87",
            positionNumber: "1",
            section: "Furniture",
            discountPercent: 10,
            taxRate: 0.19,
            taxAmount: 153.9,
            lineTotal: 810,
            quantityDelivered: 1,
            quantityInvoiced: 0,
            quantityReturned: 0,
            stocked: true,
          },
        ],
        deliveries: [
          {
            id: SALES_EXAMPLE_IDS.delivery,
            kind: SalesDeliveryKind.DELIVERY,
            deliveryNumber: "DN-2026-0001",
            deliveredAt: new Date("2026-12-08T10:00:00.000Z"),
            warehouseName: "Main warehouse",
            journalEntryId: null,
            notes: null,
            totalCogs: 210,
            lines: [
              {
                orderLineId: SALES_EXAMPLE_IDS.line,
                quantity: 1,
                unitCost: 210,
              },
            ],
          },
        ],
        invoices: [],
        warehouses: [
          {
            id: SALES_EXAMPLE_IDS.warehouse,
            name: "Main warehouse",
            isDefault: true,
            blocksShortage: true,
            stock: [{ productId: SALES_EXAMPLE_IDS.product, available: 4 }],
          },
        ],
      },
    },
  },
});

export type SalesOrderGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
