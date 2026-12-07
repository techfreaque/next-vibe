import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { EXPIRY_STATUSES, LOT_STATUSES, LOT_TRACKING_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";

const InventoryLotsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryLotsListWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const statusOptions = [
  { value: "OPEN", label: "status.OPEN" as const },
  { value: "DEPLETED", label: "status.DEPLETED" as const },
  { value: "EXPIRED", label: "status.EXPIRED" as const },
  { value: "QUARANTINED", label: "status.QUARANTINED" as const },
] as const;

const trackingTypeOptions = [
  { value: "BATCH_LOT", label: "trackingType.BATCH_LOT" as const },
  { value: "SERIAL", label: "trackingType.SERIAL" as const },
] as const;

const lotItemSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  warehouseId: z.uuid(),
  warehouseName: z.string(),
  productId: z.uuid(),
  productName: z.string(),
  productSku: z.string().nullable(),
  binId: z.uuid().nullable(),
  binCode: z.string().nullable(),
  trackingType: z.enum(LOT_TRACKING_TYPES),
  lotNumber: z.string(),
  serialNumber: z.string().nullable(),
  receivedAt: z.string(),
  expiresAt: z.string().nullable(),
  initialQty: z.number(),
  remainingQty: z.number(),
  unitCostCents: z.number().int().nonnegative(),
  totalValueCents: z.number().int().nonnegative(),
  currency: z.string(),
  sourceReference: z.string().nullable(),
  status: z.enum(LOT_STATUSES),
  expiryStatus: z.enum(EXPIRY_STATUSES),
  daysUntilExpiry: z.number().int().nullable(),
  createdAt: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_BIN_ID = "00000000-0000-4000-8000-000000000030";
const EXAMPLE_LOT_ID = "00000000-0000-4000-8000-000000000040";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "lots", "list"],
  aliases: ["inventory-lots-list"] as const,
  allowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "layers" as const,
  tags: ["tags.inventory" as const, "tags.lots" as const, "tags.fifo" as const],
  ui: { kind: "collection", recordOf: "inventory-lot", scope: "company" },
  options: {
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: InventoryLotsListWidgetLazy,
    usage: { request: "data", response: true } as const,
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
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.warehouseId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
      }),
      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.productId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
      }),
      binId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.binId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/inventory/bins/list/definition")).default.GET,
        labelField: "code",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...statusOptions],
        schema: z.enum(LOT_STATUSES).optional(),
      }),
      trackingType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.trackingType" as const,
        includeInCacheKey: true,
        options: [...trackingTypeOptions],
        schema: z.enum(LOT_TRACKING_TYPES).optional(),
      }),
      expiringWithinDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.expiringWithinDays" as const,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(0).max(3650).optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        includeInCacheKey: true,
        schema: z.iso.date().optional(),
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      asOfDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.string(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int().nonnegative(),
      }),
      lots: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lots" as const,
        schema: z.array(lotItemSchema),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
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
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },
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
        asOfDateOut: "2026-03-01",
        total: 1,
        lots: [
          {
            id: EXAMPLE_LOT_ID,
            companyId: EXAMPLE_COMPANY_ID,
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            productId: EXAMPLE_PRODUCT_ID,
            productName: "Organic Espresso Beans",
            productSku: "ESP-001",
            binId: EXAMPLE_BIN_ID,
            binCode: "A-01-S2",
            trackingType: "BATCH_LOT",
            lotNumber: "LOT-2026-001",
            serialNumber: null,
            receivedAt: "2026-02-01T10:00:00.000Z",
            expiresAt: "2026-08-01",
            initialQty: 50,
            remainingQty: 35,
            unitCostCents: 1200,
            totalValueCents: 42000,
            currency: "EUR",
            sourceReference: "PO-2026-0012",
            status: "OPEN",
            expiryStatus: "OK",
            daysUntilExpiry: 153,
            createdAt: "2026-02-01T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type InventoryLotsListRequest = typeof GET.types.RequestOutput;
export type InventoryLotsListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
