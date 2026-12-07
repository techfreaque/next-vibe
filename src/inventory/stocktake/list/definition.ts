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

import { STOCKTAKE_STATUSES } from "../enum";
import { scopedTranslation } from "../i18n";

const InventoryStocktakeListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryStocktakeListWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const statusOptions = [
  { value: "DRAFT", label: "status.DRAFT" as const },
  { value: "COUNTING", label: "status.COUNTING" as const },
  { value: "POSTED", label: "status.POSTED" as const },
  { value: "CANCELLED", label: "status.CANCELLED" as const },
] as const;

const sessionSummarySchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  warehouseId: z.uuid(),
  warehouseName: z.string(),
  warehouseCode: z.string(),
  sessionNumber: z.string(),
  asOfDate: z.string(),
  currency: z.string(),
  status: z.enum(STOCKTAKE_STATUSES),
  inventoryAssetAccountId: z.uuid().nullable(),
  varianceAccountId: z.uuid().nullable(),
  varianceJournalEntryId: z.uuid().nullable(),
  varianceJournalEntryNumber: z.string().nullable(),
  lineCount: z.number().int().nonnegative(),
  varianceLineCount: z.number().int().nonnegative(),
  netVarianceValueCents: z.number().int(),
  notes: z.string().nullable(),
  postedAt: z.string().nullable(),
  createdAt: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_SESSION_ID = "00000000-0000-4000-8000-000000000080";
const EXAMPLE_ASSET_ACC = "00000000-0000-4000-8000-000000000090";
const EXAMPLE_VAR_ACC = "00000000-0000-4000-8000-000000000091";
const EXAMPLE_JE_ID = "00000000-0000-4000-8000-000000000092";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "stocktake", "list"],
  aliases: ["inventory-stocktake-list"] as const,
  allowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "check-circle" as const,
  tags: [
    "tags.inventory" as const,
    "tags.stocktake" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "collection", recordOf: "inventory-stocktake", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: InventoryStocktakeListWidgetLazy,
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
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [...statusOptions],
        schema: z.enum(STOCKTAKE_STATUSES).optional(),
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.total" as const,
        schema: z.number().int().nonnegative(),
      }),
      sessions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sessions" as const,
        schema: z.array(sessionSummarySchema),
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
        total: 1,
        sessions: [
          {
            id: EXAMPLE_SESSION_ID,
            companyId: EXAMPLE_COMPANY_ID,
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            warehouseCode: "WH-01",
            sessionNumber: "STK-2026-0001",
            asOfDate: "2026-03-31",
            currency: "EUR",
            status: "POSTED",
            inventoryAssetAccountId: EXAMPLE_ASSET_ACC,
            varianceAccountId: EXAMPLE_VAR_ACC,
            varianceJournalEntryId: EXAMPLE_JE_ID,
            varianceJournalEntryNumber: "JE-2026-0005",
            lineCount: 2,
            varianceLineCount: 2,
            netVarianceValueCents: -1500,
            notes: "Q1 physical count",
            postedAt: "2026-03-31T16:00:00.000Z",
            createdAt: "2026-03-31T15:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type InventoryStocktakeListRequest = typeof GET.types.RequestOutput;
export type InventoryStocktakeListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
