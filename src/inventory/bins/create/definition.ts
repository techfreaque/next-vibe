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

import { scopedTranslation } from "../i18n";

const InventoryBinCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InventoryBinCreateWidget })),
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

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "bins", "create"],
  aliases: ["inventory-bins-create"] as const,
  allowedRoles,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Warehouses" as const,
  icon: "plus" as const,
  tags: [
    "tags.inventory" as const,
    "tags.warehouse" as const,
    "tags.bins" as const,
  ],
  ui: { kind: "action", recordOf: "warehouse-bin", scope: "company" },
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
    render: InventoryBinCreateWidgetLazy,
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
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.code" as const,
        placeholder: "placeholders.code" as const,
        schema: z.string().trim().min(1).max(64),
      }),
      zone: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.zone" as const,
        placeholder: "placeholders.zone" as const,
        schema: z.string().trim().max(64).optional(),
      }),
      aisle: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.aisle" as const,
        placeholder: "placeholders.aisle" as const,
        schema: z.string().trim().max(64).optional(),
      }),
      shelf: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.shelf" as const,
        placeholder: "placeholders.shelf" as const,
        schema: z.string().trim().max(64).optional(),
      }),
      isActive: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isActive" as const,
        schema: z.boolean().default(true),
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
        label: "fields.warehouseId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      warehouseName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.warehouseName" as const,
        schema: z.string(),
      }),
      codeOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.code" as const,
        schema: z.string(),
      }),
      zoneOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.zone" as const,
        schema: z.string().nullable(),
      }),
      aisleOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.aisle" as const,
        schema: z.string().nullable(),
      }),
      shelfOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.shelf" as const,
        schema: z.string().nullable(),
      }),
      isActiveOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isActive" as const,
        schema: z.boolean(),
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
        warehouseId: EXAMPLE_WAREHOUSE_ID,
        code: "A-01-S2",
        zone: "Ambient",
        aisle: "01",
        shelf: "S2",
        isActive: true,
      },
    },
    responses: {
      default: {
        id: EXAMPLE_BIN_ID,
        companyId: EXAMPLE_COMPANY_ID,
        warehouseIdOut: EXAMPLE_WAREHOUSE_ID,
        warehouseName: "Main Warehouse",
        codeOut: "A-01-S2",
        zoneOut: "Ambient",
        aisleOut: "01",
        shelfOut: "S2",
        isActiveOut: true,
        createdAt: "2026-01-10T08:00:00.000Z",
      },
    },
  },
});

export type InventoryBinCreateRequest = typeof POST.types.RequestOutput;
export type InventoryBinCreateResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
