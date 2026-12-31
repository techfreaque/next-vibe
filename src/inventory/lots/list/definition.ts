import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
import { z } from "zod";

import productGet from "@/products/catalog/[productId]/get/definition";

import { EXPIRY_STATUSES, LOT_STATUSES, LOT_TRACKING_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";
import { INVENTORY_LOTS_LIST_ALIAS } from "./layout";

const InventoryLotsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryLotsListWidget })),
);

const InventoryLotsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryLotsControls })),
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

const expiryStatusOptions = [
  { value: "EXPIRED", label: "expiryStatus.EXPIRED" as const },
  { value: "EXPIRING_SOON", label: "expiryStatus.EXPIRING_SOON" as const },
  { value: "OK", label: "expiryStatus.OK" as const },
  { value: "NONE", label: "expiryStatus.NONE" as const },
] as const;

const trackingTypeOptions = [
  { value: "BATCH_LOT", label: "trackingType.BATCH_LOT" as const },
  { value: "SERIAL", label: "trackingType.SERIAL" as const },
] as const;

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_BIN_ID = "00000000-0000-4000-8000-000000000030";
const EXAMPLE_LOT_ID = "00000000-0000-4000-8000-000000000040";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.asOfDate",
});

const fields = customWidgetObject({
  render: InventoryLotsListWidgetLazy,
  usage: { request: "data", response: true } as const,
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.asOfDate",
      figures: "fields.totalValue",
    }),
    lotValueByCurrency: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.lotValueByCurrency",
    }),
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
      schema: z.string().trim().max(100).optional(),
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
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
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
    openCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.openLabel" as const,
      schema: z.number().int().nonnegative(),
    }),
    expiringCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.expiringLabel" as const,
      schema: z.number().int().nonnegative(),
    }),
    lots: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.companyId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          warehouseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.warehouseId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          productId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.productId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          binId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.binId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          lotNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.lotNumber" as const,
            schema: z.string(),
          }),
          productName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.productName" as const,
            schema: z.string(),
          }),
          productSku: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.productSku" as const,
            schema: z.string().nullable(),
          }),
          serialNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.serialNumber" as const,
            schema: z.string().nullable(),
          }),
          warehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.warehouseName" as const,
            schema: z.string(),
          }),
          binCode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.binCode" as const,
            schema: z.string().nullable(),
          }),
          remainingQty: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.remainingQty" as const,
            schema: z.number(),
          }),
          initialQty: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.initialQty" as const,
            schema: z.number(),
          }),
          unitCost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.unitCost" as const,
            schema: z.number().nonnegative(),
          }),
          totalValue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalValue" as const,
            schema: z.number().nonnegative(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: z.string(),
          }),
          receivedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.receivedAt" as const,
            schema: z.string(),
          }),
          expiresAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.expiresAt" as const,
            schema: z.string().nullable(),
          }),
          daysUntilExpiry: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.daysUntilExpiry" as const,
            schema: z.number().int().nullable(),
          }),
          expiryStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.expiryStatus" as const,
            options: [...expiryStatusOptions],
            schema: z.enum(EXPIRY_STATUSES),
          }),
          trackingType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.trackingType" as const,
            options: [...trackingTypeOptions],
            schema: z.enum(LOT_TRACKING_TYPES),
          }),
          sourceReference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.sourceReference" as const,
            schema: z.string().nullable(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...statusOptions],
            schema: z.enum(LOT_STATUSES),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.createdAt" as const,
            hidden: true,
            schema: z.string(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "lots", "list"],
  aliases: [INVENTORY_LOTS_LIST_ALIAS] as const,
  allowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "layers" as const,
  tags: ["tags.inventory" as const, "tags.lots" as const, "tags.fifo" as const],
  ui: {
    kind: "collection",
    recordOf: "inventory-lot",
    scope: "company",
    view: {
      rows: "lots",
      identity: "id",
      title: "lotNumber",
      presentation: {
        reference: "productName",
        priority: [
          "remainingQty",
          "expiresAt",
          "expiryStatus",
          "warehouseName",
        ],
      },
      columns: [
        "lotNumber",
        "productName",
        "warehouseName",
        "binCode",
        "expiresAt",
        "expiryStatus",
        "remainingQty",
        "initialQty",
        "unitCost",
        "totalValue",
        "status",
      ],
      money: [{ field: "unitCost", currency: "currency" }],
      sums: [
        { field: "totalValue", currency: "currency", selectionOnly: true },
      ],
      filters: [
        "search",
        "warehouseId",
        "productId",
        "binId",
        "status",
        "trackingType",
        "expiringWithinDays",
        "asOfDate",
      ],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["status", "trackingType", "warehouseId"],
      presets: [
        {
          id: "in-stock",
          title: "list.openLabel",
          request: { status: "OPEN" },
          count: "openCount",
        },
        {
          id: "expiring",
          title: "list.expiringLabel",
          request: { status: "OPEN", expiringWithinDays: 30 },
          count: "expiringCount",
        },
      ],
      empty: { title: "list.empty", hint: "list.emptyHint" },
      controls: InventoryLotsControls,
      open: resourceViewRef(fields, "lots", productGet.GET, {
        urlPathParams: { productId: "productId" },
      }),
    },
  },
  options: {
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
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
        openCount: 1,
        expiringCount: 0,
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
            unitCost: 12,
            totalValue: 420,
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
