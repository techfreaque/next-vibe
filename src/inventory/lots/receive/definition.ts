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

import { stockValuationSchema } from "../../stock/valuation-enum";
import { LOT_STATUSES, LOT_TRACKING_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";

const InventoryLotReceiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryLotReceiveWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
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
const EXAMPLE_MOVEMENT_ID = "00000000-0000-4000-8000-000000000050";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "lots", "receive"],
  aliases: ["inventory-lots-receive"] as const,
  allowedRoles,
  title: "receive.title" as const,
  titleShort: "receive.titleShort" as const,
  description: "receive.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "plus" as const,
  tags: ["tags.inventory" as const, "tags.lots" as const, "tags.fifo" as const],
  ui: { kind: "action", recordOf: "inventory-lot", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, valuationDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../../valuation/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(valuationDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: InventoryLotReceiveWidgetLazy,
    usage: { request: "data", response: true } as const,
    children: {
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.warehouseId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
      }),
      productId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.productId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/products/catalog/list/definition")).default.GET,
        labelField: "name",
      }),
      binId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.binId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/inventory/bins/list/definition")).default.GET,
        labelField: "code",
      }),
      trackingType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.trackingType" as const,
        options: [...trackingTypeOptions],
        schema: z.enum(LOT_TRACKING_TYPES).default("BATCH_LOT"),
      }),
      lotNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.lotNumber" as const,
        placeholder: "placeholders.lotNumber" as const,
        schema: z.string().trim().min(1).max(120),
      }),
      serialNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.serialNumber" as const,
        placeholder: "placeholders.serialNumber" as const,
        schema: z.string().trim().max(120).optional(),
      }),
      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quantity" as const,
        schema: z.coerce.number().positive(),
      }),
      unitCostCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.unitCostCents" as const,
        schema: z.coerce.number().int().nonnegative(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.currency" as const,
        schema: z.string().trim().length(3).optional(),
      }),
      receivedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.receivedAt" as const,
        schema: z.string().trim().min(10).max(40).optional(),
      }),
      expiresAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.expiresAt" as const,
        placeholder: "placeholders.expiresAt" as const,
        schema: z.iso.date().optional(),
      }),
      sourceReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.sourceReference" as const,
        placeholder: "placeholders.sourceReference" as const,
        schema: z.string().trim().max(120).optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        placeholder: "placeholders.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      counterAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.counterAccountId" as const,
        description: "fields.counterAccountIdHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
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
      warehouseIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      warehouseName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warehouseName" as const,
        schema: z.string(),
      }),
      productIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      binIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      trackingTypeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.trackingType" as const,
        schema: z.enum(LOT_TRACKING_TYPES),
      }),
      lotNumberOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lotNumber" as const,
        schema: z.string(),
      }),
      serialNumberOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.serialNumber" as const,
        schema: z.string().nullable(),
      }),
      initialQty: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.initialQty" as const,
        schema: z.number(),
      }),
      remainingQty: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remainingQty" as const,
        schema: z.number(),
      }),
      unitCostCentsOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unitCostCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      receivedAtOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.receivedAt" as const,
        schema: z.string(),
      }),
      expiresAtOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.expiresAt" as const,
        schema: z.string().nullable(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(LOT_STATUSES),
      }),
      movementId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.movementId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      quantityOnHand: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quantityOnHand" as const,
        schema: z.number(),
      }),
      valuation: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.valuation" as const,
        hidden: true,
        schema: stockValuationSchema.nullable(),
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
    title: "receive.success" as const,
    description: "receive.description" as const,
  },
  examples: {
    requests: {
      default: {
        warehouseId: EXAMPLE_WAREHOUSE_ID,
        productId: EXAMPLE_PRODUCT_ID,
        binId: EXAMPLE_BIN_ID,
        trackingType: "BATCH_LOT",
        lotNumber: "LOT-2026-001",
        quantity: 5,
        unitCostCents: 1000,
        currency: "EUR",
        expiresAt: "2026-12-31",
        sourceReference: "PO-2026-001",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_LOT_ID,
        companyId: EXAMPLE_COMPANY_ID,
        warehouseIdOut: EXAMPLE_WAREHOUSE_ID,
        warehouseName: "Main Warehouse",
        productIdOut: EXAMPLE_PRODUCT_ID,
        binIdOut: EXAMPLE_BIN_ID,
        trackingTypeOut: "BATCH_LOT",
        lotNumberOut: "LOT-2026-001",
        serialNumberOut: null,
        initialQty: 5,
        remainingQty: 5,
        unitCostCentsOut: 1000,
        currencyOut: "EUR",
        receivedAtOut: "2026-01-15T10:00:00.000Z",
        expiresAtOut: "2026-12-31",
        status: "OPEN",
        movementId: EXAMPLE_MOVEMENT_ID,
        valuation: {
          posted: true,
          journalEntryId: "ddeeff22-e89b-12d3-a456-426614174001",
          reason: null,
        },
        quantityOnHand: 5,
      },
    },
  },
});

export type InventoryLotReceiveRequest = typeof POST.types.RequestOutput;
export type InventoryLotReceiveResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
