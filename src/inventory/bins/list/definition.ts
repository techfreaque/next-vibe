import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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

import lotsList from "../../lots/list/definition";
import { scopedTranslation } from "../i18n";

const InventoryBinsListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryBinsListWidget })),
);

const InventoryBinsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryBinsControls })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_WAREHOUSE_ID = "00000000-0000-4000-8000-000000000010";
const EXAMPLE_BIN_ID = "00000000-0000-4000-8000-000000000020";

const fields = customWidgetObject({
  render: InventoryBinsListWidgetLazy,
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
    isActive: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.isActive" as const,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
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
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.total" as const,
      schema: z.number().int().nonnegative(),
    }),
    bins: responseArrayField(scopedTranslation, {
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
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.code" as const,
            schema: z.string(),
          }),
          warehouseName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.warehouseName" as const,
            schema: z.string(),
          }),
          warehouseCode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.warehouseCode" as const,
            schema: z.string(),
          }),
          zone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.zone" as const,
            schema: z.string().nullable(),
          }),
          aisle: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.aisle" as const,
            schema: z.string().nullable(),
          }),
          shelf: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.shelf" as const,
            schema: z.string().nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive" as const,
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.createdAt" as const,
            hidden: true,
            schema: z.string(),
          }),
          updatedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.updatedAt" as const,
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
  path: ["inventory", "bins", "list"],
  aliases: ["inventory-bins-list"] as const,
  allowedRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Warehouses" as const,
  icon: "archive" as const,
  tags: [
    "tags.inventory" as const,
    "tags.warehouse" as const,
    "tags.bins" as const,
  ],
  ui: {
    kind: "collection",
    recordOf: "warehouse-bin",
    scope: "company",
    view: {
      rows: "bins",
      identity: "id",
      title: "code",
      presentation: {
        reference: "warehouseName",
        priority: ["zone"],
      },
      columns: ["code", "warehouseName", "zone", "aisle", "shelf", "isActive"],
      filters: ["search", "warehouseId", "isActive"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["warehouseId", "isActive"],
      empty: { title: "list.empty", hint: "list.emptyHint" },
      controls: InventoryBinsControls,
      related: [
        resourceViewRef(fields, "bins", lotsList.GET, {
          data: {
            companyId: "companyId",
            warehouseId: "warehouseId",
            binId: "id",
          },
        }),
      ],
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
        total: 1,
        bins: [
          {
            id: EXAMPLE_BIN_ID,
            companyId: EXAMPLE_COMPANY_ID,
            warehouseId: EXAMPLE_WAREHOUSE_ID,
            warehouseName: "Main Warehouse",
            warehouseCode: "WH-01",
            code: "A-01-S2",
            zone: "Ambient",
            aisle: "01",
            shelf: "S2",
            isActive: true,
            createdAt: "2026-01-10T08:00:00.000Z",
            updatedAt: "2026-01-10T08:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type InventoryBinsListRequest = typeof GET.types.RequestOutput;
export type InventoryBinsListResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
