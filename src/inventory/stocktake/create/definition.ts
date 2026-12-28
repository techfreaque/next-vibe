import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestDataArrayOptionalField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { STOCKTAKE_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";

const InventoryStocktakeCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InventoryStocktakeCreateWidget,
  })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const stocktakeLineResponseSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  productName: z.string(),
  binId: z.uuid().nullable(),
  lotId: z.uuid().nullable(),
  systemQty: z.number(),
  countedQty: z.number(),
  varianceQty: z.number(),
  unitCostCents: z.number().int().nonnegative(),
  varianceValueCents: z.number().int(),
  reason: z.string().nullable(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";
const EXAMPLE_SESSION_ID = "00000000-0000-4000-8000-000000000080";
const EXAMPLE_LINE_ID = "00000000-0000-4000-8000-000000000081";
const EXAMPLE_ASSET_ACC = "00000000-0000-4000-8000-000000000090";
const EXAMPLE_VAR_ACC = "00000000-0000-4000-8000-000000000091";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "stocktake", "create"],
  aliases: ["inventory-stocktake-create"] as const,
  allowedRoles,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "plus" as const,
  tags: [
    "tags.inventory" as const,
    "tags.stocktake" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "action", recordOf: "inventory-stocktake", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: InventoryStocktakeCreateWidgetLazy,
    usage: { request: "data", response: true } as const,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      warehouseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.warehouseId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/inventory/warehouse/list/definition")).default.GET,
        labelField: "name",
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        placeholder: "placeholders.asOfDate" as const,
        schema: z.iso.date(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        placeholder: "placeholders.currency" as const,
        schema: z.enum(CurrenciesArr).optional(),
      }),
      inventoryAssetAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.inventoryAssetAccountId" as const,
        emptyLabel: "create.defaultAccount" as const,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      varianceAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.varianceAccountId" as const,
        emptyLabel: "create.defaultAccount" as const,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        placeholder: "placeholders.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),
      lines: requestDataArrayOptionalField(
        scopedTranslation,
        {
          type: WidgetType.CONTAINER,
          title: "fields.lines" as const,
        },
        objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.lines" as const,
          usage: { request: "data" },
          children: {
            productId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.productId" as const,
              schema: z.uuid(),
            }),
            binId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.binId" as const,
              schema: z.uuid().optional(),
            }),
            lotId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.lotId" as const,
              schema: z.uuid().optional(),
            }),
            countedQty: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.countedQty" as const,
              schema: z.coerce.number().nonnegative(),
            }),
            unitCostCents: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.unitCostCents" as const,
              schema: z.coerce.number().int().nonnegative().optional(),
            }),
            reason: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.reason" as const,
              placeholder: "placeholders.reason" as const,
              schema: z.string().trim().max(240).optional(),
            }),
          },
        }),
      ),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyIdOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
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
      sessionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sessionNumber" as const,
        schema: z.string(),
      }),
      asOfDateOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.string(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(STOCKTAKE_STATUSES),
      }),
      netVarianceValueCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netVarianceValue" as const,
        schema: z.number().int(),
      }),
      linesOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lines" as const,
        schema: z.array(stocktakeLineResponseSchema),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.createdAt" as const,
        schema: z.string(),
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
    title: "create.success" as const,
    description: "create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        warehouseId: EXAMPLE_WAREHOUSE_ID,
        asOfDate: "2026-03-31",
        inventoryAssetAccountId: EXAMPLE_ASSET_ACC,
        varianceAccountId: EXAMPLE_VAR_ACC,
        notes: "Q1 physical count",
        lines: [
          {
            productId: EXAMPLE_PRODUCT_ID,
            countedQty: 2,
            reason: "Damaged box",
          },
        ],
      },
    },
    responses: {
      default: {
        id: EXAMPLE_SESSION_ID,
        companyIdOut: EXAMPLE_COMPANY_ID,
        warehouseIdOut: EXAMPLE_WAREHOUSE_ID,
        warehouseName: "Main Warehouse",
        sessionNumber: "STK-2026-0001",
        asOfDateOut: "2026-03-31",
        currencyOut: "EUR",
        status: "COUNTING",
        netVarianceValueCents: -1500,
        linesOut: [
          {
            id: EXAMPLE_LINE_ID,
            productId: EXAMPLE_PRODUCT_ID,
            productName: "Organic Espresso Beans",
            binId: null,
            lotId: null,
            systemQty: 3,
            countedQty: 2,
            varianceQty: -1,
            unitCostCents: 1500,
            varianceValueCents: -1500,
            reason: "Damaged box",
          },
        ],
        createdAt: "2026-03-31T15:00:00.000Z",
      },
    },
  },
});

export type InventoryStocktakeCreateRequest = typeof POST.types.RequestOutput;
export type InventoryStocktakeCreateResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
