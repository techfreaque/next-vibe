import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AGEING_BUCKETS,
  EXPIRY_STATUSES,
  LOT_STATUSES,
  LOT_TRACKING_TYPES,
} from "../lots/enum";
import { INVENTORY_VALUATION_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const InventoryValuationWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryValuationWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const ageingBucketSummarySchema = z.object({
  bucket: z.enum(AGEING_BUCKETS),
  quantity: z.number(),
  valueCents: z.number().int().nonnegative(),
  lotCount: z.number().int().nonnegative(),
});

const currencySummarySchema = z.object({
  currency: z.string(),
  totalQuantity: z.number(),
  totalValueCents: z.number().int().nonnegative(),
  openLotCount: z.number().int().nonnegative(),
  expiringSoonLotCount: z.number().int().nonnegative(),
  expiringSoonValueCents: z.number().int().nonnegative(),
  expiredLotCount: z.number().int().nonnegative(),
  expiredValueCents: z.number().int().nonnegative(),
  ageingBuckets: z.array(ageingBucketSummarySchema),
});

const warehouseSummarySchema = z.object({
  warehouseId: z.uuid(),
  warehouseName: z.string(),
  warehouseCode: z.string(),
  currency: z.string(),
  totalQuantity: z.number(),
  totalValueCents: z.number().int().nonnegative(),
  lotCount: z.number().int().nonnegative(),
  expiringSoonCount: z.number().int().nonnegative(),
  expiredCount: z.number().int().nonnegative(),
});

const productSummarySchema = z.object({
  productId: z.uuid(),
  productName: z.string(),
  productSku: z.string().nullable(),
  warehouseId: z.uuid(),
  warehouseName: z.string(),
  currency: z.string(),
  totalQuantity: z.number(),
  totalValueCents: z.number().int().nonnegative(),
  weightedUnitCostCents: z.number().int().nonnegative(),
  lotCount: z.number().int().nonnegative(),
  oldestReceivedAt: z.string(),
  nearestExpiresAt: z.string().nullable(),
  expiringSoonCount: z.number().int().nonnegative(),
  expiredCount: z.number().int().nonnegative(),
});

const valuationLotSchema = z.object({
  id: z.uuid(),
  warehouseId: z.uuid(),
  warehouseName: z.string(),
  binId: z.uuid().nullable(),
  binCode: z.string().nullable(),
  productId: z.uuid(),
  productName: z.string(),
  productSku: z.string().nullable(),
  trackingType: z.enum(LOT_TRACKING_TYPES),
  lotNumber: z.string(),
  serialNumber: z.string().nullable(),
  receivedAt: z.string(),
  expiresAt: z.string().nullable(),
  remainingQty: z.number(),
  unitCostCents: z.number().int().nonnegative(),
  totalValueCents: z.number().int().nonnegative(),
  currency: z.string(),
  ageDays: z.number().int().nonnegative(),
  ageingBucket: z.enum(AGEING_BUCKETS),
  expiryStatus: z.enum(EXPIRY_STATUSES),
  daysUntilExpiry: z.number().int().nullable(),
  status: z.enum(LOT_STATUSES),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_BIN_ID = "00000000-0000-4000-8000-000000000030";
const EXAMPLE_LOT_ID = "00000000-0000-4000-8000-000000000040";

export const valuationScopeFields = {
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
  asOfDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.asOfDate" as const,
    includeInCacheKey: true,
    schema: z.iso.date().optional(),
  }),
  expiringWithinDays: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.expiringWithinDays" as const,
    includeInCacheKey: true,
    schema: z.coerce.number().int().min(1).max(365).optional(),
  }),
};

const { view: valuationView, ...valuationDashboardRequest } = dashboardFields(
  scopedTranslation,
  { period: "fields.asOfDate" },
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "valuation"],
  aliases: [INVENTORY_VALUATION_ALIAS] as const,
  allowedRoles,
  title: "report.title" as const,
  titleShort: "report.titleShort" as const,
  description: "report.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "bar-chart-3" as const,
  tags: [
    "tags.inventory" as const,
    "tags.valuation" as const,
    "tags.ageing" as const,
  ],
  ui: { kind: "report", recordOf: "inventory-valuation", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: InventoryValuationWidgetLazy,
    usage: { request: "data", response: true } as const,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...valuationScopeFields,
      ...valuationDashboardRequest,
      view: { ...valuationView, schema: valuationView.schema.optional() },
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      asOfDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.string(),
      }),
      expiringWithinDaysOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expiringWithinDays" as const,
        schema: z.number().int().positive(),
      }),
      currencySummaries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currencySummaries" as const,
        schema: z.array(currencySummarySchema),
      }),
      warehouseSummaries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warehouseSummaries" as const,
        schema: z.array(warehouseSummarySchema),
      }),
      productSummaries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.productSummaries" as const,
        schema: z.array(productSummarySchema),
      }),
      lots: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lots" as const,
        schema: z.array(valuationLotSchema),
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
    title: "report.success" as const,
    description: "report.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, asOfDate: "2026-03-31" },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        asOfDateOut: "2026-03-31",
        expiringWithinDaysOut: 30,
        currencySummaries: [
          {
            currency: "EUR",
            totalQuantity: 3,
            totalValueCents: 4500,
            openLotCount: 1,
            expiringSoonLotCount: 1,
            expiringSoonValueCents: 4500,
            expiredLotCount: 0,
            expiredValueCents: 0,
            ageingBuckets: [
              { bucket: "0-30", quantity: 3, valueCents: 4500, lotCount: 1 },
              { bucket: "31-60", quantity: 0, valueCents: 0, lotCount: 0 },
              { bucket: "61-90", quantity: 0, valueCents: 0, lotCount: 0 },
              { bucket: "91-180", quantity: 0, valueCents: 0, lotCount: 0 },
              { bucket: "180+", quantity: 0, valueCents: 0, lotCount: 0 },
            ],
          },
        ],
        warehouseSummaries: [
          {
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            warehouseCode: "WH-01",
            currency: "EUR",
            totalQuantity: 3,
            totalValueCents: 4500,
            lotCount: 1,
            expiringSoonCount: 1,
            expiredCount: 0,
          },
        ],
        productSummaries: [
          {
            productId: EXAMPLE_PRODUCT_ID,
            productName: "Organic Espresso Beans",
            productSku: "ESP-001",
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            currency: "EUR",
            totalQuantity: 3,
            totalValueCents: 4500,
            weightedUnitCostCents: 1500,
            lotCount: 1,
            oldestReceivedAt: "2026-03-15T10:00:00.000Z",
            nearestExpiresAt: "2026-04-20",
            expiringSoonCount: 1,
            expiredCount: 0,
          },
        ],
        lots: [
          {
            id: EXAMPLE_LOT_ID,
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            binId: EXAMPLE_BIN_ID,
            binCode: "A-01-S2",
            productId: EXAMPLE_PRODUCT_ID,
            productName: "Organic Espresso Beans",
            productSku: "ESP-001",
            trackingType: "BATCH_LOT",
            lotNumber: "LOT-2026-002",
            serialNumber: null,
            receivedAt: "2026-03-15T10:00:00.000Z",
            expiresAt: "2026-04-20",
            remainingQty: 3,
            unitCostCents: 1500,
            totalValueCents: 4500,
            currency: "EUR",
            ageDays: 16,
            ageingBucket: "0-30",
            expiryStatus: "EXPIRING_SOON",
            daysUntilExpiry: 20,
            status: "OPEN",
          },
        ],
      },
    },
  },
});

export type InventoryValuationRequest = typeof GET.types.RequestOutput;
export type InventoryValuationResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
