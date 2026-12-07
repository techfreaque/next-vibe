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
import { LOT_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";

const InventoryLotConsumeFifoWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InventoryLotConsumeFifoWidget,
  })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const fifoSliceSchema = z.object({
  allocationId: z.uuid(),
  lotId: z.uuid(),
  lotNumber: z.string(),
  serialNumber: z.string().nullable(),
  quantityIssued: z.number(),
  remainingAfter: z.number(),
  newStatus: z.enum(LOT_STATUSES),
  unitCostCents: z.number().int().nonnegative(),
  totalCostCents: z.number().int().nonnegative(),
  currency: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_LOT_1 = "00000000-0000-4000-8000-000000000040";
const EXAMPLE_LOT_2 = "00000000-0000-4000-8000-000000000041";
const EXAMPLE_ALLOC_1 = "00000000-0000-4000-8000-000000000060";
const EXAMPLE_ALLOC_2 = "00000000-0000-4000-8000-000000000061";
const EXAMPLE_MOVEMENT_ID = "00000000-0000-4000-8000-000000000070";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "lots", "consume-fifo"],
  aliases: ["inventory-lots-consume-fifo"] as const,
  allowedRoles,
  title: "consume.title" as const,
  titleShort: "consume.titleShort" as const,
  description: "consume.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "trending-down" as const,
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
    render: InventoryLotConsumeFifoWidgetLazy,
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
      quantity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.quantity" as const,
        schema: z.coerce.number().positive(),
      }),
      movementReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.movementReference" as const,
        placeholder: "placeholders.movementReference" as const,
        schema: z.string().trim().min(1).max(120),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.idempotencyKey" as const,
        placeholder: "placeholders.idempotencyKey" as const,
        schema: z.string().trim().min(1).max(128),
      }),
      issuedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.issuedAt" as const,
        schema: z.string().trim().min(10).max(40).optional(),
      }),
      includeExpired: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.includeExpired" as const,
        schema: z.boolean().default(false),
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
      productIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      idempotencyKeyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.idempotencyKey" as const,
        schema: z.string(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      totalQuantityIssued: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quantity" as const,
        schema: z.number(),
      }),
      totalCostCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalCostCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      weightedUnitCostCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.weightedUnitCostCents" as const,
        schema: z.number().int().nonnegative(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      movementId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.movementId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      slices: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.slices" as const,
        schema: z.array(fifoSliceSchema),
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
    title: "consume.success" as const,
    description: "consume.description" as const,
  },
  examples: {
    requests: {
      default: {
        warehouseId: EXAMPLE_WAREHOUSE_ID,
        productId: EXAMPLE_PRODUCT_ID,
        quantity: 7,
        movementReference: "SO-2026-0001",
        idempotencyKey: "fifo-so-2026-0001",
        includeExpired: false,
      },
    },
    responses: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        warehouseIdOut: EXAMPLE_WAREHOUSE_ID,
        productIdOut: EXAMPLE_PRODUCT_ID,
        idempotencyKeyOut: "fifo-so-2026-0001",
        idempotentReplay: false,
        totalQuantityIssued: 7,
        totalCostCents: 8000,
        weightedUnitCostCents: 1143,
        currency: "EUR",
        movementId: EXAMPLE_MOVEMENT_ID,
        valuation: {
          posted: true,
          journalEntryId: "ddeeff22-e89b-12d3-a456-426614174001",
          reason: null,
        },
        slices: [
          {
            allocationId: EXAMPLE_ALLOC_1,
            lotId: EXAMPLE_LOT_1,
            lotNumber: "LOT-001",
            serialNumber: null,
            quantityIssued: 5,
            remainingAfter: 0,
            newStatus: "DEPLETED",
            unitCostCents: 1000,
            totalCostCents: 5000,
            currency: "EUR",
          },
          {
            allocationId: EXAMPLE_ALLOC_2,
            lotId: EXAMPLE_LOT_2,
            lotNumber: "LOT-002",
            serialNumber: null,
            quantityIssued: 2,
            remainingAfter: 3,
            newStatus: "OPEN",
            unitCostCents: 1500,
            totalCostCents: 3000,
            currency: "EUR",
          },
        ],
      },
    },
  },
});

export type InventoryLotConsumeFifoRequest = typeof POST.types.RequestOutput;
export type InventoryLotConsumeFifoResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
